import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { User } from "@bridgelyn/shared-types";

import { isAxiosError } from "axios";

import { authApi } from "../api/auth";
import { tokenStorage } from "../api/client";
import { isPortal, type Portal } from "../routing/portals";

export interface AuthState {
  user: User | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  initialized: boolean;
  /** True when /login returns 202 (super admin needs to enter TOTP). */
  twoFactorPending: boolean;
  /** Challenge token returned by /login when 2FA is required. */
  twoFactorChallenge: string | null;
  /** True when the user logged in but has no confirmed TOTP device yet. */
  mustSetup2fa: boolean;
  /** Set when credentials were right but the account belongs to another door. */
  errorPortal: Portal | null;
}

const initialState: AuthState = {
  user: null,
  status: "idle",
  error: null,
  initialized: false,
  twoFactorPending: false,
  twoFactorChallenge: null,
  mustSetup2fa: false,
  errorPortal: null,
};

/** A readable message (and, for `wrong_portal`, the right door) from an API error. */
export interface AuthFailure {
  message: string;
  portal: Portal | null;
}

function authFailure(error: unknown, fallback: string): AuthFailure {
  if (isAxiosError(error)) {
    const data = error.response?.data as { detail?: unknown; code?: unknown; portal?: unknown } | undefined;
    const detail = typeof data?.detail === "string" ? data.detail : null;
    if (error.response?.status === 401) return { message: detail ?? "Email or password is incorrect.", portal: null };
    if (detail) return { message: detail, portal: data?.code === "wrong_portal" && isPortal(data.portal) ? data.portal : null };
  }
  return { message: fallback, portal: null };
}

type LoginThunkResult =
  | { kind: "logged-in"; user: User; mustSetup2fa: boolean }
  | { kind: "2fa-required"; challenge: string };

export const loginThunk = createAsyncThunk<
  LoginThunkResult,
  { email: string; password: string; portal?: Portal },
  { rejectValue: AuthFailure }
>(
  "auth/login",
  async (creds, { rejectWithValue }) => {
    try {
      const result = await authApi.login(creds.email, creds.password, creds.portal);
      if (result.twoFactorRequired) {
        return { kind: "2fa-required", challenge: result.challenge } as const;
      }
      // Browsers: cookies already set by the server. Tokens are mirrored to
      // localStorage as a fallback for non-cookie consumers; harmless here.
      if (result.access && result.refresh) {
        tokenStorage.set(result.access, result.refresh);
      }
      return {
        kind: "logged-in",
        user: result.user!,
        mustSetup2fa: result.mustSetup2fa ?? false,
      } as const;
    } catch (error) {
      return rejectWithValue(authFailure(error, "Sign-in failed. Try again."));
    }
  },
);

/** Complete a 2FA challenge after a 202 from /login. */
export const verifyTwoFactorThunk = createAsyncThunk<
  User,
  { challenge: string; otp: string },
  { rejectValue: AuthFailure }
>("auth/verifyTwoFactor", async ({ challenge, otp }, { rejectWithValue }) => {
  try {
    const result = await authApi.verifyTwoFactor(challenge, otp);
    if (result.access && result.refresh) {
      tokenStorage.set(result.access, result.refresh);
    }
    return result.user;
  } catch (error) {
    return rejectWithValue(authFailure(error, "That code didn't work. Try the newest one."));
  }
});

export const bootstrapAuthThunk = createAsyncThunk("auth/bootstrap", async () => {
  // With HttpOnly cookies we cannot know "are we authed?" from JS.
  // Just ask the server — `withCredentials` sends the cookie automatically.
  try {
    return await authApi.me();
  } catch {
    tokenStorage.clear();
    return null;
  }
});

export const logoutThunk = createAsyncThunk("auth/logout", async () => {
  try {
    await authApi.logout(tokenStorage.getRefresh() ?? "");
  } catch {
    // ignore — server may have already invalidated; we still clear local state
  }
  tokenStorage.clear();
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<User>) {
      state.user = action.payload;
    },
    clearTwoFactor(state) {
      state.twoFactorPending = false;
      state.twoFactorChallenge = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginThunk.pending, (state) => {
        state.status = "loading";
        state.error = null;
        state.errorPortal = null;
        state.twoFactorPending = false;
        state.twoFactorChallenge = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        if (action.payload.kind === "2fa-required") {
          state.status = "idle";
          state.twoFactorPending = true;
          state.twoFactorChallenge = action.payload.challenge;
          return;
        }
        state.status = "succeeded";
        state.user = action.payload.user;
        state.mustSetup2fa = action.payload.mustSetup2fa;
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message ?? "Sign-in failed. Try again.";
        state.errorPortal = action.payload?.portal ?? null;
      })
      .addCase(verifyTwoFactorThunk.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
        state.twoFactorPending = false;
        state.twoFactorChallenge = null;
      })
      .addCase(verifyTwoFactorThunk.rejected, (state, action) => {
        state.error = action.payload?.message ?? "Verification failed";
      })
      .addCase(bootstrapAuthThunk.fulfilled, (state, action) => {
        state.user = action.payload;
        state.initialized = true;
      })
      .addCase(bootstrapAuthThunk.rejected, (state) => {
        state.initialized = true;
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        state.user = null;
        state.status = "idle";
        state.error = null;
        state.twoFactorPending = false;
        state.twoFactorChallenge = null;
        state.mustSetup2fa = false;
      });
  },
});

export const { setUser, clearTwoFactor } = authSlice.actions;
export default authSlice.reducer;
