/**
 * Sign-in portals (ADR-026): one identity, four doors. Each page sends its
 * portal, a wrong door points to the right one, and admins get the
 * authenticator step with no public sign-up or social buttons.
 */
import { configureStore } from "@reduxjs/toolkit";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AxiosError, AxiosHeaders, type AxiosResponse } from "axios";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const login = vi.hoisted(() => vi.fn());
const verifyTwoFactor = vi.hoisted(() => vi.fn());

vi.mock("../api/auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api/auth")>();
  return { ...actual, authApi: { ...actual.authApi, login, verifyTwoFactor } };
});

import { LoginPage } from "../pages/LoginPage";
import { PortalChooserPage } from "../pages/PortalChooserPage";
import { ProtectedRoute } from "../routing/ProtectedRoute";
import { LOGIN_PATH, ROLE_HOME, loginPathFor } from "../routing/portals";
import authReducer from "../store/authSlice";

function makeStore(preloaded?: Partial<ReturnType<typeof authReducer>>) {
  const base = authReducer(undefined, { type: "init" });
  return configureStore({
    reducer: { auth: authReducer },
    preloadedState: { auth: { ...base, ...preloaded } },
  });
}

function renderAt(path: string, store = makeStore()) {
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/login" element={<PortalChooserPage />} />
          <Route
            path="/login/student"
            element={<LoginPage portal="student" />}
          />
          <Route path="/login/mentor" element={<LoginPage portal="mentor" />} />
          <Route
            path="/login/recruiter"
            element={<LoginPage portal="recruiter" />}
          />
          <Route path="/admin/login" element={<LoginPage portal="admin" />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allow={["super_admin"]}>
                <p>Admin home</p>
              </ProtectedRoute>
            }
          />
          <Route path="/student/dashboard" element={<p>Student home</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
  return store;
}

function axiosError(status: number, data: unknown) {
  const response = {
    status,
    data,
    statusText: "",
    headers: {},
    config: { headers: new AxiosHeaders() },
  } as AxiosResponse;
  return new AxiosError(
    "Request failed",
    String(status),
    undefined,
    undefined,
    response,
  );
}

async function submit(email = "a@b.co", password = "pw") {
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: email },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: password },
  });
  fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
}

describe("portal routing helpers", () => {
  it("maps roles to homes and protected areas to their doors", () => {
    expect(ROLE_HOME.super_admin).toBe("/admin/dashboard");
    expect(loginPathFor(["super_admin"])).toBe(LOGIN_PATH.admin);
    expect(loginPathFor(["mentor"])).toBe("/login/mentor");
    expect(loginPathFor(["student", "mentor"])).toBe("/login");
  });
});

describe("sign-in doors", () => {
  beforeEach(() => {
    login.mockReset();
    verifyTwoFactor.mockReset();
  });

  it("lists the three public doors and never the admin one", () => {
    renderAt("/login");
    expect(screen.getByRole("link", { name: /I'm a student/ })).toHaveAttribute(
      "href",
      "/login/student",
    );
    expect(screen.getByRole("link", { name: /I'm a mentor/ })).toHaveAttribute(
      "href",
      "/login/mentor",
    );
    expect(
      screen.getByRole("link", { name: /I'm a recruiter/ }),
    ).toHaveAttribute("href", "/login/recruiter");
    expect(screen.queryByText(/admin/i)).not.toBeInTheDocument();
  });

  it("sends the page's portal with the credentials", async () => {
    login.mockResolvedValue({
      twoFactorRequired: false,
      access: "a",
      refresh: "r",
      user: { id: "1", email: "a@b.co", full_name: "A", role: "recruiter" },
    });
    renderAt("/login/recruiter");
    expect(screen.getByText("Recruiter sign-in")).toBeInTheDocument();
    await submit();
    await waitFor(() =>
      expect(login).toHaveBeenCalledWith("a@b.co", "pw", "recruiter"),
    );
  });

  it("points a wrong-door account to its own sign-in", async () => {
    login.mockRejectedValue(
      axiosError(403, {
        detail: "This is a mentor account. Sign in through the mentor sign-in.",
        code: "wrong_portal",
        portal: "mentor",
      }),
    );
    renderAt("/login/student");
    await submit();
    expect(
      await screen.findByText(/This is a mentor account/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Go to the mentor sign-in" }),
    ).toHaveAttribute("href", "/login/mentor");
  });

  it("shows a plain message for wrong passwords", async () => {
    login.mockRejectedValue(
      axiosError(401, {
        detail: "No active account found with the given credentials",
      }),
    );
    renderAt("/login/student");
    await submit();
    expect(
      await screen.findByText(
        "No active account found with the given credentials",
      ),
    ).toBeInTheDocument();
  });

  it("admin door: no sign-up or social, then the authenticator step", async () => {
    login.mockResolvedValue({ twoFactorRequired: true, challenge: "chal-1" });
    verifyTwoFactor.mockResolvedValue({
      access: "a",
      refresh: "r",
      user: {
        id: "9",
        email: "boss@bridgelyn.in",
        full_name: "Boss",
        role: "super_admin",
      },
    });
    renderAt("/admin/login");
    expect(screen.getByText("Admin sign-in")).toBeInTheDocument();
    expect(screen.queryByText(/Create a/)).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /LinkedIn/ }),
    ).not.toBeInTheDocument();

    await submit("boss@bridgelyn.in", "pw");
    await waitFor(() =>
      expect(login).toHaveBeenCalledWith("boss@bridgelyn.in", "pw", "admin"),
    );
    const code = await screen.findByLabelText("Authenticator code");
    fireEvent.change(code, { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: "Verify and sign in" }));
    await waitFor(() =>
      expect(verifyTwoFactor).toHaveBeenCalledWith("chal-1", "123456"),
    );
  });

  it("sends signed-out visitors of the admin area to the admin door", () => {
    renderAt("/admin/dashboard", makeStore({ initialized: true, user: null }));
    expect(screen.getByText("Admin sign-in")).toBeInTheDocument();
  });
});
