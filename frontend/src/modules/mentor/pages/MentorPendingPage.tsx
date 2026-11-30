import { DashboardShell } from "@bridgelyn/auth";

export function MentorPendingPage(): React.ReactNode {
  return (
    <DashboardShell
      title="Application received"
      description="Our team will verify your credentials in 2–5 business days. We'll email once your profile goes live."
    />
  );
}
