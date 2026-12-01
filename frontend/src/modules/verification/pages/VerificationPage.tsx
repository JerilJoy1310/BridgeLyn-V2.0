import { useEffect, useState } from "react";
import { BadgeCheck, ListChecks, ShieldCheck } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  Button,
  EmptyState,
  Grid,
  HeroMark,
  HeroPanel,
  PeopleScene,
  MenuItem,
  SectionCard,
  Stack,
  Stamp,
  TextField,
  Typography,
  type StampTone,
} from "@bridgelyn/maya-kit";

import {
  verificationApi,
  type VerificationKind,
  type VerificationRequest,
  type VerificationStatus,
} from "../api/verification";

const KINDS: { value: VerificationKind; label: string }[] = [
  { value: "professional", label: "Professional background" },
  { value: "identity", label: "Identity" },
  { value: "skill", label: "Skill" },
  { value: "project", label: "Project" },
];

const KIND_LABEL = Object.fromEntries(
  KINDS.map((k) => [k.value, k.label]),
) as Record<VerificationKind, string>;

const STATUS: Record<VerificationStatus, { label: string; tone: StampTone }> = {
  pending: { label: "In review", tone: "ai" },
  approved: { label: "Verified", tone: "proof" },
  rejected: { label: "Not approved", tone: "outline" },
};

export function VerificationPage() {
  const [requests, setRequests] = useState<VerificationRequest[] | null>(null);
  const [badges, setBadges] = useState<VerificationKind[] | null>(null);
  const [form, setForm] = useState({
    kind: "professional" as VerificationKind,
    subject: "",
    evidence_url: "",
    note: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = () =>
    Promise.all([
      verificationApi
        .myRequests()
        .then(setRequests)
        .catch(() => setRequests([])),
      verificationApi
        .badges()
        .then(setBadges)
        .catch(() => setBadges([])),
    ]);

  useEffect(() => {
    void refresh();
  }, []);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await verificationApi.request(form);
      setForm({
        kind: "professional",
        subject: "",
        evidence_url: "",
        note: "",
      });
      await refresh();
    } catch (err) {
      const detail =
        err && typeof err === "object" && "response" in err
          ? ((err as { response?: { data?: { detail?: string } } }).response
              ?.data?.detail ??
            "We couldn't send your request. Check the link and try again.")
          : "We couldn't send your request. Check the link and try again.";
      setError(detail);
    } finally {
      setBusy(false);
    }
  };

  const pending = requests
    ? requests.filter((r) => r.status === "pending").length
    : null;

  return (
    <DashboardShell
      title="Verification"
      description="Get your background, identity, skills, or projects verified to build trust."
    >
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow="Get verified"
          title={
            <>
              Turn claims into <HeroMark>proof</HeroMark>
            </>
          }
          description="Send evidence for a skill, project, your identity or your work history. Once it's checked, a stamp goes on your Talent Passport for recruiters to see."
          stats={[
            { label: "Stamps earned", value: badges ? badges.length : null },
            { label: "In review", value: pending },
            {
              label: "Requests sent",
              value: requests ? requests.length : null,
            },
          ]}
          loading={badges === null || requests === null}
          aside={
            badges && badges.length > 0 ? (
              <Stack spacing={1} sx={{ alignItems: "flex-end" }}>
                {badges.map((b, i) => (
                  <Stamp
                    key={b}
                    tone="proof"
                    onDark
                    size="md"
                    tilt={i % 2 ? 2 : -3}
                  >
                    Verified · {KIND_LABEL[b] ?? b}
                  </Stamp>
                ))}
              </Stack>
            ) : (
              <PeopleScene
                seeds={["ananya", "arjun-mentor", "meera"]}
                badge={
                  <Stamp tone="outline" onDark tilt={-3}>
                    Your first stamp
                  </Stamp>
                }
              />
            )
          }
        />

        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, lg: 5 }}>
            <SectionCard
              title="Request verification"
              icon={ShieldCheck}
              sx={{ position: { lg: "sticky" }, top: { lg: 88 } }}
            >
              <Stack spacing={2}>
                <TextField
                  select
                  label="What to verify"
                  value={form.kind}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      kind: e.target.value as VerificationKind,
                    }))
                  }
                >
                  {KINDS.map((k) => (
                    <MenuItem key={k.value} value={k.value}>
                      {k.label}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  label="Subject (e.g. skill or project name)"
                  value={form.subject}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, subject: e.target.value }))
                  }
                />
                <TextField
                  label="Evidence URL (LinkedIn, certificate, repo…)"
                  value={form.evidence_url}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, evidence_url: e.target.value }))
                  }
                />
                <TextField
                  label="Note (optional)"
                  value={form.note}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, note: e.target.value }))
                  }
                  multiline
                  rows={2}
                />
                <Button loading={busy} onClick={() => void submit()}>
                  Send for review
                </Button>
                {error ? <Alert severity="error">{error}</Alert> : null}
              </Stack>
            </SectionCard>
          </Grid>

          <Grid size={{ xs: 12, lg: 7 }}>
            <SectionCard title="My requests" icon={ListChecks} flush>
              {requests !== null && requests.length === 0 ? (
                <EmptyState
                  dense
                  icon={BadgeCheck}
                  title="No requests yet"
                  description="Pick what to verify, add a link to your evidence, and send it. Reviews usually take a day or two."
                />
              ) : (
                <Stack component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
                  {(requests ?? []).map((r, i) => (
                    <Box
                      component="li"
                      key={r.id}
                      sx={{
                        px: { xs: 2.5, sm: 3 },
                        py: 2,
                        borderTop: i === 0 ? 0 : 1,
                        borderColor: "divider",
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: 1.5,
                          flexWrap: "wrap",
                          alignItems: "flex-start",
                        }}
                      >
                        <Box sx={{ minWidth: 0 }}>
                          <Typography sx={{ fontWeight: 700 }}>
                            {KIND_LABEL[r.kind] ?? r.kind}
                            {r.subject ? ` · ${r.subject}` : ""}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Sent{" "}
                            {new Date(r.created_at).toLocaleDateString(
                              undefined,
                              { day: "numeric", month: "short" },
                            )}
                          </Typography>
                          {r.decision_note ? (
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{ mt: 0.5 }}
                            >
                              {r.decision_note}
                            </Typography>
                          ) : null}
                        </Box>
                        <Stamp tone={STATUS[r.status].tone}>
                          {STATUS[r.status].label}
                        </Stamp>
                      </Box>
                    </Box>
                  ))}
                </Stack>
              )}
            </SectionCard>
          </Grid>
        </Grid>
      </Stack>
    </DashboardShell>
  );
}
