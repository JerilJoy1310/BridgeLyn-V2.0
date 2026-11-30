import axios, { AxiosError, type AxiosRequestConfig } from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api";

const ACCESS_KEY = "bridgelyn.access";
const REFRESH_KEY = "bridgelyn.refresh";

/**
 * Token storage — HttpOnly-cookies-first (browser SPA), with an optional
 * localStorage path for non-cookie clients (Swagger playground or future
 * mobile webview embedding). In normal browser use, no JS ever sees the
 * tokens; this object's `set`/`get` are effectively no-ops for the SPA.
 *
 * Why we keep the interface: existing callers (and the auth tests) treat
 * `tokenStorage` as the single switch for "are we logged in." Removing it
 * outright would scatter cookie-existence checks across the app. Leaving
 * the interface lets us layer cookies without rewriting every caller.
 */
export const tokenStorage = {
  getAccess: (): string | null => localStorage.getItem(ACCESS_KEY),
  getRefresh: (): string | null => localStorage.getItem(REFRESH_KEY),
  set: (access: string, refresh: string): void => {
    localStorage.setItem(ACCESS_KEY, access);
    localStorage.setItem(REFRESH_KEY, refresh);
  },
  clear: (): void => {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

/**
 * Read a non-HttpOnly cookie by name. We use this for `csrftoken` only —
 * everything sensitive (access_token, refresh_token) is HttpOnly and
 * unreadable from JS by design.
 */
function readCookie(name: string): string | null {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    return parts.pop()?.split(";").shift() ?? null;
  }
  return null;
}

const MUTATING_METHODS = new Set(["post", "put", "patch", "delete"]);

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  // Send + receive cookies on every request. Required for HttpOnly JWT auth.
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  // Bearer fallback for non-cookie callers (mobile, Swagger).
  const access = tokenStorage.getAccess();
  if (access) {
    config.headers.Authorization = `Bearer ${access}`;
  }

  // CSRF — mirror the csrftoken cookie into X-CSRFToken on mutating requests.
  if (config.method && MUTATING_METHODS.has(config.method.toLowerCase())) {
    const csrf = readCookie("csrftoken");
    if (csrf) {
      config.headers["X-CSRFToken"] = csrf;
    }
  }
  return config;
});

let isRefreshing = false;
let pendingQueue: Array<(ok: boolean) => void> = [];

function flushQueue(ok: boolean): void {
  pendingQueue.forEach((cb) => cb(ok));
  pendingQueue = [];
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as AxiosRequestConfig & { _retry?: boolean };
    if (!original || error.response?.status !== 401 || original._retry) {
      return Promise.reject(error);
    }
    original._retry = true;

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push((ok) => {
          if (!ok) {
            reject(error);
            return;
          }
          resolve(api(original));
        });
      });
    }
    isRefreshing = true;
    try {
      // Refresh reads the refresh_token cookie automatically because
      // withCredentials: true. We fall back to the Bearer body for
      // non-cookie clients via the optional refresh value.
      const fallbackRefresh = tokenStorage.getRefresh();
      const { data } = await axios.post(
        `${BASE_URL}/auth/refresh/`,
        fallbackRefresh ? { refresh: fallbackRefresh } : {},
        { withCredentials: true },
      );
      // If the server also returned tokens in the body (mobile clients),
      // remember them. Browsers ignore this — cookies are the source of truth.
      if (data?.access) {
        tokenStorage.set(data.access, data.refresh ?? fallbackRefresh ?? "");
      }
      flushQueue(true);
      return api(original);
    } catch (refreshError) {
      flushQueue(false);
      tokenStorage.clear();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);
