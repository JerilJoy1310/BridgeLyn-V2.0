import { useState } from "react";

import { Alert, AuthShell, Stack } from "@bridgelyn/maya-kit";

import { LinkedInButton } from "../components/LinkedInButton";

export function LinkedInCallbackPage() {
  const [error, setError] = useState<string | null>(null);
  return (
    <AuthShell
      title="Finishing LinkedIn sign-in…"
      subtitle="One moment while we verify your account."
    >
      <Stack spacing={2}>
        <LinkedInButton onError={setError} label="Try again" />
        {error ? <Alert severity="error">{error}</Alert> : null}
      </Stack>
    </AuthShell>
  );
}
