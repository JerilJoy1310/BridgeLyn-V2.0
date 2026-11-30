import { useEffect, useRef, useState } from "react";

import type { SocialRole } from "@bridgelyn/shared-types";
import { Alert, Box } from "@bridgelyn/maya-kit";

import { oauthApi } from "../api/auth";
import { tokenStorage } from "../api/client";
import { ROLE_HOME } from "../routing/portals";
import { GOOGLE_CLIENT_ID as CLIENT_ID } from "./socialConfig";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
            ux_mode?: "popup" | "redirect";
            auto_select?: boolean;
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: {
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "small" | "medium" | "large";
              type?: "standard" | "icon";
              shape?: "rectangular" | "pill";
              text?: "signin_with" | "signup_with" | "continue_with" | "signin";
              logo_alignment?: "left" | "center";
              width?: number;
            },
          ) => void;
        };
      };
    };
  }
}

interface GoogleButtonProps {
  role?: SocialRole;
  onSuccess?: (result: { created: boolean }) => void;
  onError?: (message: string) => void;
  label?: "signin_with" | "signup_with" | "continue_with";
}

const GIS_SCRIPT = "https://accounts.google.com/gsi/client";

export function GoogleButton({
  role,
  onSuccess,
  onError,
  label = "continue_with",
}: GoogleButtonProps) {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  // Load the GIS script once
  useEffect(() => {
    if (!CLIENT_ID) return;
    if (window.google?.accounts?.id) {
      // Syncing to an already-loaded external SDK at mount — not derived state.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setReady(true);
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GIS_SCRIPT}"]`);
    if (existing) {
      existing.addEventListener("load", () => setReady(true), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = GIS_SCRIPT;
    script.async = true;
    script.defer = true;
    script.onload = () => setReady(true);
    script.onerror = () => onError?.("Could not load Google Sign-In.");
    document.head.appendChild(script);
  }, [onError]);

  // Initialise + render the button
  useEffect(() => {
    if (!ready || !window.google || !container.current || !CLIENT_ID) return;
    window.google.accounts.id.initialize({
      client_id: CLIENT_ID,
      callback: async (response) => {
        try {
          const result = await oauthApi.google(response.credential, role);
          tokenStorage.set(result.access, result.refresh);
          // Hard refresh so RTK bootstrap picks up the new session.
          window.location.assign(ROLE_HOME[result.user.role]);
          onSuccess?.({ created: result.created });
        } catch (err) {
          const detail =
            err && typeof err === "object" && "response" in err
              ? ((err as { response?: { data?: { detail?: string } } }).response?.data
                  ?.detail ?? "Google sign-in failed.")
              : "Google sign-in failed.";
          onError?.(detail);
        }
      },
    });
    window.google.accounts.id.renderButton(container.current, {
      theme: "outline",
      size: "large",
      type: "standard",
      shape: "rectangular",
      text: label,
      logo_alignment: "center",
      width: container.current.offsetWidth || 320,
    });
  }, [ready, role, label, onSuccess, onError]);

  if (!CLIENT_ID) {
    // Setup hint for developers only; production builds render nothing.
    return import.meta.env.DEV ? (
      <Alert severity="info" variant="outlined" role="status">
        Google sign-in disabled — set VITE_GOOGLE_OAUTH_CLIENT_ID to enable.
      </Alert>
    ) : null;
  }

  return (
    <Box
      ref={container}
      aria-label="Continue with Google"
      sx={{
        display: "flex",
        minHeight: 44,
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
      }}
    />
  );
}
