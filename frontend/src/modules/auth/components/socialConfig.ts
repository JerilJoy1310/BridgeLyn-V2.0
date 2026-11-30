/**
 * Social sign-in configuration.
 *
 * The OAuth client IDs are public and baked in at build time (CI reads them
 * from the repo variables VITE_GOOGLE_OAUTH_CLIENT_ID / VITE_LINKEDIN_CLIENT_ID;
 * the deploy also hands them to the API). An unconfigured provider shows a
 * setup hint in development and nothing in production builds, so the public
 * site never shows a sign-in button that cannot work.
 */
export const GOOGLE_CLIENT_ID: string = import.meta.env.VITE_GOOGLE_OAUTH_CLIENT_ID ?? "";
export const LINKEDIN_CLIENT_ID: string = import.meta.env.VITE_LINKEDIN_CLIENT_ID ?? "";

/** Whether a provider's button (or, in development, its setup hint) renders. */
export function socialButtonVisible(
  clientId: string,
  isDev: boolean = import.meta.env.DEV,
): boolean {
  return clientId !== "" || isDev;
}

export const GOOGLE_BUTTON_VISIBLE = socialButtonVisible(GOOGLE_CLIENT_ID);
export const LINKEDIN_BUTTON_VISIBLE = socialButtonVisible(LINKEDIN_CLIENT_ID);
