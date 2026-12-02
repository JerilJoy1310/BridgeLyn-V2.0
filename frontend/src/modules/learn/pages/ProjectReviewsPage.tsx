import { useEffect, useState } from "react";
import { Check, ClipboardCheck, ExternalLink, PenLine } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  Card,
  Chip,
  EmptyState,
  Link,
  MuiButton,
  SectionCard,
  Skeleton,
  Stack,
  TextField,
  Typography,
  useTranslation,
} from "@bridgelyn/maya-kit";

import { learnApi, type ProjectReview, type ReviewVerdict } from "../api/learn";

const MIN_FEEDBACK = 10;

function ReviewItem({ item, onDone }: { item: ProjectReview; onDone: (verdict: ReviewVerdict) => void }) {
  const { t } = useTranslation("learn");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const decide = async (verdict: ReviewVerdict) => {
    setError(null);
    if (verdict === "changes" && feedback.trim().length < MIN_FEEDBACK) {
      setError(t("Say what to change, in at least {{n}} characters.", { n: MIN_FEEDBACK }));
      return;
    }
    setBusy(true);
    try {
      await learnApi.reviewProject(item.id, verdict, feedback.trim());
      onDone(verdict);
    } catch {
      setError(t("That didn't save. Try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionCard title={item.challenge.title} subtitle={`${item.path.title} · ${item.student}`}>
      <Stack spacing={1.5}>
        <Typography variant="body2">{item.challenge.brief}</Typography>
        <Box>
          <Typography component="h3" sx={{ fontWeight: 800, fontSize: 15, mb: 0.5 }}>
            {t("Check against")}
          </Typography>
          <Box component="ul" sx={{ m: 0, pl: 2.5, "& li": { mb: 0.5, fontSize: 14 } }}>
            {item.challenge.checklist.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </Box>
        </Box>
        <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
          {item.challenge.skills.map((skill) => (
            <Chip key={skill} size="small" variant="outlined" label={skill} />
          ))}
        </Box>
        <Link
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, fontWeight: 700, minHeight: 44, alignSelf: "flex-start", wordBreak: "break-all" }}
        >
          {t("Open the work")} <ExternalLink size={14} aria-hidden />
        </Link>
        {item.notes ? (
          <Box sx={{ borderLeft: "3px solid", borderColor: "divider", pl: 1.5 }}>
            <Typography variant="caption" color="text.secondary">
              {t("Student's note")}
            </Typography>
            <Typography variant="body2">{item.notes}</Typography>
          </Box>
        ) : null}
        <TextField
          label={t("Feedback for the student")}
          helperText={t("Needed when you ask for changes: say what to fix and why.")}
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          multiline
          minRows={3}
          fullWidth
          slotProps={{ htmlInput: { maxLength: 2000, sx: { fontSize: { xs: 16, sm: 14 } } } }}
        />
        {error ? <Alert severity="error">{error}</Alert> : null}
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <MuiButton variant="contained" disabled={busy} startIcon={<Check size={16} />} onClick={() => void decide("approve")} sx={{ minHeight: 44 }}>
            {t("Approve")}
          </MuiButton>
          <MuiButton variant="outlined" disabled={busy} startIcon={<PenLine size={16} />} onClick={() => void decide("changes")} sx={{ minHeight: 44 }}>
            {t("Request changes")}
          </MuiButton>
        </Box>
      </Stack>
    </SectionCard>
  );
}

/**
 * Mentors' task list (ADR-030): students' module projects waiting for a review.
 * Approval counts the project's skills as assessed proof on the student's readiness.
 */
export function ProjectReviewsPage() {
  const { t } = useTranslation("learn");
  const [items, setItems] = useState<ProjectReview[] | null>(null);
  const [locked, setLocked] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    learnApi
      .projectReviews()
      .then((data) => live && setItems(data))
      .catch(() => live && setLocked(true));
    return () => {
      live = false;
    };
  }, []);

  const done = (item: ProjectReview, verdict: ReviewVerdict) => {
    setItems((current) => current?.filter((x) => x.id !== item.id) ?? null);
    setSaved(
      verdict === "approve"
        ? t("Approved. {{student}} has been told, and the skills now count as assessed.", { student: item.student })
        : t("Changes requested. {{student}} has your feedback.", { student: item.student }),
    );
  };

  return (
    <DashboardShell
      title={t("Project reviews")}
      description={t("Students' projects waiting for a mentor. Your approval counts their skills as assessed proof.")}
    >
      <Stack spacing={2.5}>
        {saved ? (
          <Alert severity="success" onClose={() => setSaved(null)}>
            {saved}
          </Alert>
        ) : null}
        {locked ? (
          <Card>
            <EmptyState
              icon={ClipboardCheck}
              title={t("Project reviews open once your mentor profile is verified.")}
              description={t("Verified mentors review students' projects against each project's checklist.")}
            />
          </Card>
        ) : items === null ? (
          <Skeleton variant="rounded" height={220} />
        ) : items.length === 0 ? (
          <Card>
            <EmptyState
              icon={ClipboardCheck}
              title={t("No projects waiting")}
              description={t("When students submit projects, they appear here.")}
            />
          </Card>
        ) : (
          items.map((item) => <ReviewItem key={item.id} item={item} onDone={(verdict) => done(item, verdict)} />)
        )}
      </Stack>
    </DashboardShell>
  );
}
