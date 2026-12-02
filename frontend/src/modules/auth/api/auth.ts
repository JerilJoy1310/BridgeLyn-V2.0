import type { LoginResponse, SocialRole, User } from "@bridgelyn/shared-types";

import type { Portal } from "../routing/portals";

import { api } from "./client";

/**
 * Login response shape — discriminated by twoFactorRequired.
 * - Normal user: 200 with access/refresh + user.
 * - Super admin with confirmed device: 202 with `challenge` (no user yet).
 * - Super admin without device: 200 with `must_setup_2fa: true`.
 */
export type LoginOutcome =
  | {
      twoFactorRequired: false;
      access: string;
      refresh: string;
      user: User;
      mustSetup2fa?: boolean;
    }
  | { twoFactorRequired: true; challenge: string };

export const authApi = {
  registerStudent: async (payload: {
    email: string;
    full_name: string;
    password: string;
  }): Promise<{ user: User; detail: string }> => {
    const { data } = await api.post("/auth/register/student/", payload);
    return data;
  },

  login: async (email: string, password: string, portal?: Portal): Promise<LoginOutcome> => {
    const response = await api.post<LoginResponse & {
      challenge?: string;
      must_setup_2fa?: boolean;
    }>("/auth/login/", portal ? { email, password, portal } : { email, password });
    if (response.status === 202 && response.data.challenge) {
      return { twoFactorRequired: true, challenge: response.data.challenge };
    }
    return {
      twoFactorRequired: false,
      access: response.data.access,
      refresh: response.data.refresh,
      user: response.data.user,
      mustSetup2fa: response.data.must_setup_2fa,
    };
  },

  verifyTwoFactor: async (
    challenge: string,
    otp: string,
  ): Promise<{ user: User; access: string; refresh: string }> => {
    const { data } = await api.post("/auth/2fa/verify/", { challenge, otp });
    return data;
  },

  setupTwoFactor: async (): Promise<{
    device_id: number;
    config_url: string;
    detail: string;
  }> => {
    const { data } = await api.post("/auth/2fa/setup/");
    return data;
  },

  confirmTwoFactorSetup: async (otp: string): Promise<{ detail: string }> => {
    const { data } = await api.post("/auth/2fa/setup/confirm/", { otp });
    return data;
  },

  me: async (): Promise<User> => {
    const { data } = await api.get<User>("/auth/me/");
    return data;
  },

  /** Change your own name or language (ADR-029). Email can't be changed here. */
  updateMe: async (changes: Partial<Pick<User, "full_name" | "language">>): Promise<User> => {
    const { data } = await api.patch<User>("/auth/me/", changes);
    return data;
  },

  verifyEmail: async (token: string): Promise<{ detail: string }> => {
    const { data } = await api.post("/auth/verify-email/", { token });
    return data;
  },

  logout: async (refresh: string): Promise<void> => {
    // SPA: cookies are sent automatically; body is optional fallback for
    // non-cookie callers.
    await api.post("/auth/logout/", refresh ? { refresh } : {});
  },
};

export const oauthApi = {
  google: async (
    idToken: string,
    role?: SocialRole,
  ): Promise<LoginResponse & { created: boolean }> => {
    const { data } = await api.post("/auth/google/", {
      id_token: idToken,
      ...(role ? { role } : {}),
    });
    return data;
  },

  linkedin: async (
    code: string,
    redirectUri: string,
    role?: SocialRole,
  ): Promise<LoginResponse & { created: boolean }> => {
    const { data } = await api.post("/auth/linkedin/", {
      code,
      redirect_uri: redirectUri,
      ...(role ? { role } : {}),
    });
    return data;
  },
};
