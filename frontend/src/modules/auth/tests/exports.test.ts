/**
 * Smoke test for @bridgelyn/auth public API.
 */
import { describe, expect, it } from "vitest";

import {
  DashboardShell,
  GOOGLE_BUTTON_VISIBLE,
  GoogleButton,
  LINKEDIN_BUTTON_VISIBLE,
  LinkedInButton,
  LinkedInCallbackPage,
  LoginPage,
  OAuthDivider,
  ProtectedRoute,
  VerifyEmailPage,
  api,
  authApi,
  authReducer,
  bootstrapAuthThunk,
  loginThunk,
  logoutThunk,
  oauthApi,
  socialButtonVisible,
  store,
  tokenStorage,
} from "@bridgelyn/auth";

describe("@bridgelyn/auth public API", () => {
  it("exports components", () => {
    expect(typeof LoginPage).toBe("function");
    expect(typeof VerifyEmailPage).toBe("function");
    expect(typeof LinkedInCallbackPage).toBe("function");
    expect(typeof GoogleButton).toBe("function");
    expect(typeof LinkedInButton).toBe("function");
    expect(typeof OAuthDivider).toBe("function");
    expect(typeof DashboardShell).toBe("function");
    expect(typeof ProtectedRoute).toBe("function");
  });

  it("exports social sign-in visibility", () => {
    expect(typeof GOOGLE_BUTTON_VISIBLE).toBe("boolean");
    expect(typeof LINKEDIN_BUTTON_VISIBLE).toBe("boolean");
    expect(socialButtonVisible).toBeTypeOf("function");
  });

  it("exports store + thunks", () => {
    expect(typeof authReducer).toBe("function");
    expect(typeof loginThunk).toBe("function");
    expect(typeof logoutThunk).toBe("function");
    expect(typeof bootstrapAuthThunk).toBe("function");
    expect(store).toBeDefined();
    expect(store.dispatch).toBeDefined();
  });

  it("exports API clients", () => {
    expect(api).toBeDefined();
    expect(authApi.login).toBeTypeOf("function");
    expect(authApi.me).toBeTypeOf("function");
    expect(oauthApi.google).toBeTypeOf("function");
    expect(oauthApi.linkedin).toBeTypeOf("function");
  });

  it("tokenStorage clear+get cycle works", () => {
    tokenStorage.clear();
    expect(tokenStorage.getAccess()).toBeNull();
    tokenStorage.set("a", "r");
    expect(tokenStorage.getAccess()).toBe("a");
    tokenStorage.clear();
  });
});
