import { useEffect, useState } from "react";

import type { SocialRole } from "@bridgelyn/shared-types";
import { Alert, Box, Button } from "@bridgelyn/maya-kit";

import { oauthApi } from "../api/auth";
import { tokenStorage } from "../api/client";
import { ROLE_HOME } from "../routing/portals";
import { LINKEDIN_CLIENT_ID as CLIENT_ID } from "./socialConfig";

interface LinkedInButtonProps {
  role?: SocialRole;
  label?: string;
  onError?: (message: string) => void;
}

const REDIRECT_URI =
  import.meta.env.VITE_LINKEDIN_REDIRECT_URI ?? "http://localhost:5173/auth/linkedin/callback";
const STATE_KEY = "bridgelyn.linkedin_state";

function randomState(): string {
  const buf = new Uint8Array(16);
  crypto.getRandomValues(buf);
  return Array.from(buf, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function LinkedInButton({
  role,
  label = "Continue with LinkedIn",
  onError,
}: LinkedInButtonProps) {
  const [busy, setBusy] = useState(false);

  // If we land back here with ?code= , finish the exchange.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const state = params.get("state");
    if (!code || window.location.pathname !== new URL(REDIRECT_URI).pathname) return;

    const expected = sessionStorage.getItem(STATE_KEY);
    sessionStorage.removeItem(STATE_KEY);
    if (!expected || expected !== state) {
      onError?.("LinkedIn state mismatch. Please try again.");
      return;
    }

    const storedRole = sessionStorage.getItem("bridgelyn.linkedin_role") as SocialRole | null;
    sessionStorage.removeItem("bridgelyn.linkedin_role");

    // Entering the OAuth-callback exchange — external sync, not derived state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBusy(true);
    oauthApi
      .linkedin(code, REDIRECT_URI, storedRole ?? undefined)
      .then((result) => {
        tokenStorage.set(result.access, result.refresh);
        window.location.assign(ROLE_HOME[result.user.role]);
      })
      .catch((err) => {
        const detail =
          err && typeof err === "object" && "response" in err
            ? ((err as { response?: { data?: { detail?: string } } }).response?.data
                ?.detail ?? "LinkedIn sign-in failed.")
            : "LinkedIn sign-in failed.";
        onError?.(detail);
      })
      .finally(() => setBusy(false));
  }, [onError]);

  const begin = () => {
    if (!CLIENT_ID) {
      onError?.("LinkedIn client ID not configured.");
      return;
    }
    const state = randomState();
    sessionStorage.setItem(STATE_KEY, state);
    if (role) sessionStorage.setItem("bridgelyn.linkedin_role", role);
    const url = new URL("https://www.linkedin.com/oauth/v2/authorization");
    url.searchParams.set("response_type", "code");
    url.searchParams.set("client_id", CLIENT_ID);
    url.searchParams.set("redirect_uri", REDIRECT_URI);
    url.searchParams.set("state", state);
    url.searchParams.set("scope", "openid profile email");
    window.location.assign(url.toString());
  };

  if (!CLIENT_ID) {
    // Setup hint for developers only; production builds render nothing.
    return import.meta.env.DEV ? (
      <Alert severity="info" variant="outlined" role="status">
        LinkedIn sign-in disabled — set VITE_LINKEDIN_CLIENT_ID to enable.
      </Alert>
    ) : null;
  }

  return (
    <Button variant="secondary" loading={busy} onClick={begin}>
      <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
        <LinkedInGlyph />
        {label}
      </Box>
    </Button>
  );
}

function LinkedInGlyph() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={16}
      height={16}
      fill="#0A66C2"
      aria-hidden
    >
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.95v5.66H9.36V9h3.41v1.56h.05c.48-.9 1.65-1.85 3.39-1.85 3.63 0 4.3 2.39 4.3 5.49v6.25zM5.34 7.43a2.06 2.06 0 1 1 .01-4.12 2.06 2.06 0 0 1-.01 4.12zm1.78 13.02H3.55V9h3.57v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}
