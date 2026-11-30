import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { AuthShell, Link as MuiLink, Stack, Typography } from "@bridgelyn/maya-kit";

import { authApi } from "../api/auth";

type Status = "checking" | "ok" | "failed";

export function VerifyEmailPage(): React.ReactNode {
  const [params] = useSearchParams();
  const [status, setStatus] = useState<Status>("checking");
  const [message, setMessage] = useState("Verifying your email…");

  useEffect(() => {
    const token = params.get("token");
    if (!token) {
      // Guard for a malformed verification link — synchronous by necessity.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStatus("failed");
      setMessage("Missing token.");
      return;
    }
    authApi
      .verifyEmail(token)
      .then((res) => {
        setStatus("ok");
        setMessage(res.detail);
      })
      .catch(() => {
        setStatus("failed");
        setMessage("This link is invalid or has already been used.");
      });
  }, [params]);

  return (
    <AuthShell title="Email verification" subtitle={message}>
      <Stack spacing={2} sx={{ textAlign: "center" }}>
        <Typography
          sx={{
            fontWeight: 600,
            color:
              status === "ok"
                ? "success.main"
                : status === "failed"
                  ? "error.main"
                  : "text.secondary",
          }}
        >
          {status === "checking" ? "Working…" : status === "ok" ? "Verified" : "Failed"}
        </Typography>
        <MuiLink component={Link} to="/login" color="primary" underline="hover">
          Continue to sign in
        </MuiLink>
      </Stack>
    </AuthShell>
  );
}
