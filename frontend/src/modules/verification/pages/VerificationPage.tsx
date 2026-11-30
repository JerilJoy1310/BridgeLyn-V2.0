import { useEffect, useState } from "react";
import { BadgeCheck } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@bridgelyn/maya-kit";

import {
  VERIFICATION_STATUS_COLOR,
  verificationApi,
  type VerificationKind,
  type VerificationRequest,
} from "../api/verification";

const KINDS: { value: VerificationKind; label: string }[] = [
  { value: "professional", label: "Professional background" },
  { value: "identity", label: "Identity" },
  { value: "skill", label: "Skill" },
  { value: "project", label: "Project" },
];

export function VerificationPage() {
  const [requests, setRequests] = useState<VerificationRequest[]>([]);
  const [badges, setBadges] = useState<VerificationKind[]>([]);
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
      verificationApi.myRequests().then(setRequests).catch(() => setRequests([])),
      verificationApi.badges().then(setBadges).catch(() => setBadges([])),
    ]);

  useEffect(() => {
    void refresh();
  }, []);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await verificationApi.request(form);
      setForm({ kind: "professional", subject: "", evidence_url: "", note: "" });
      await refresh();
    } catch (err) {
      const detail =
        err && typeof err === "object" && "response" in err
          ? ((err as { response?: { data?: { detail?: string } } }).response?.data?.detail ??
            "Couldn't submit.")
          : "Couldn't submit.";
      setError(detail);
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardShell
      title="Verification"
      description="Get your background, identity, skills, or projects verified to build trust."
    >
      {badges.length > 0 ? (
        <Box sx={{ mb: 2, display: "flex", gap: 0.75, flexWrap: "wrap", alignItems: "center" }}>
          <Typography variant="overline" color="text.secondary">
            Verified
          </Typography>
          {badges.map((b) => (
            <Chip
              key={b}
              size="small"
              color="success"
              icon={<BadgeCheck size={15} />}
              label={b}
            />
          ))}
        </Box>
      ) : null}

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stack spacing={2}>
            <TextField
              select
              label="What to verify"
              value={form.kind}
              onChange={(e) => setForm((f) => ({ ...f, kind: e.target.value as VerificationKind }))}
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
              onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
            />
            <TextField
              label="Evidence URL (LinkedIn, certificate, repo…)"
              value={form.evidence_url}
              onChange={(e) => setForm((f) => ({ ...f, evidence_url: e.target.value }))}
            />
            <TextField
              label="Note (optional)"
              value={form.note}
              onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
              multiline
              rows={2}
            />
            <Button loading={busy} onClick={() => void submit()}>
              Submit request
            </Button>
            {error ? <Alert severity="error">{error}</Alert> : null}
          </Stack>
        </CardContent>
      </Card>

      <Typography variant="overline" color="text.secondary">
        My requests
      </Typography>
      <Stack spacing={1.5} sx={{ mt: 1 }}>
        {requests.map((r) => (
          <Card key={r.id}>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1, flexWrap: "wrap" }}>
                <Box>
                  <Typography sx={{ fontWeight: 600 }}>
                    {r.kind}
                    {r.subject ? ` · ${r.subject}` : ""}
                  </Typography>
                  {r.decision_note ? (
                    <Typography variant="caption" color="text.secondary">
                      {r.decision_note}
                    </Typography>
                  ) : null}
                </Box>
                <Chip size="small" color={VERIFICATION_STATUS_COLOR[r.status]} label={r.status} />
              </Box>
            </CardContent>
          </Card>
        ))}
        {requests.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No requests yet.
          </Typography>
        ) : null}
      </Stack>
    </DashboardShell>
  );
}
