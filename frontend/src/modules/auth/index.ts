/**
 * @bridgelyn/auth — public API.
 *
 * Federation target: shared module. Provides the AuthProvider, the JWT-aware
 * axios client, the auth slice, and the route guard. Persona apps depend on
 * this. This module depends only on @bridgelyn/maya-kit and
 * @bridgelyn/shared-types.
 */
export { api, tokenStorage } from "./api/client";
export { authApi, oauthApi } from "./api/auth";

export { DashboardShell } from "./components/DashboardShell";
export { useProfileLanguage } from "./hooks/useProfileLanguage";
export { GoogleButton } from "./components/GoogleButton";
export { LinkedInButton } from "./components/LinkedInButton";
export { OAuthDivider } from "./components/OAuthDivider";
export {
  GOOGLE_BUTTON_VISIBLE,
  LINKEDIN_BUTTON_VISIBLE,
  socialButtonVisible,
} from "./components/socialConfig";

export { LinkedInCallbackPage } from "./pages/LinkedInCallbackPage";
export { LoginPage } from "./pages/LoginPage";
export { PortalChooserPage } from "./pages/PortalChooserPage";
export { LOGIN_PATH, PORTAL_FOR_ROLE, ROLE_HOME } from "./routing/portals";
export type { Portal } from "./routing/portals";
export { VerifyEmailPage } from "./pages/VerifyEmailPage";

export { ProtectedRoute } from "./routing/ProtectedRoute";

export {
  bootstrapAuthThunk,
  default as authReducer,
  loginThunk,
  logoutThunk,
  setUser,
} from "./store/authSlice";
export { useAppDispatch, useAppSelector } from "./store/hooks";
export { store } from "./store";

export type { AuthState } from "./store/authSlice";
