import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Award, CheckCircle2, Circle, CircleDot, Clock3, Hammer, Send } from "lucide-react";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  ButtonBase,
  Card,
  CardContent,
  Chip,
  EmptyState,
  LinearProgress,
  Link,
  MuiButton,
  SectionCard,
  Skeleton,
  Stack,
  Stamp,
  TextField,
  Typography,
  useTranslation,
} from "@bridgelyn/maya-kit";

import { learnApi, type ChallengeReview, type PathChallenge, type PathDetail } from "../api/learn";
import { CareerPanel } from "../components/CareerPanel";
import { duration, levelLabel, reviewStatusLabel } from "../components/labels";
import { LabsPanel } from "../components/LabsPanel";
import { PathArt } from "../components/PathArt";
import { VideoLessons } from "../components/VideoLessons";

/** One path: its modules and lessons with your status in each, and each module's project. */
export function PathPage() {
  const { slug = "" } = useParams();
  const { t } = useTranslation("learn");
  const navigate = useNavigate();
  const [path, setPath] = useState<PathDetail | null>(null);
  const [missing, setMissing] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    learnApi
      .path(slug)
      .then((data) => live && setPath(data))
      .catch(() => live && setMissing(true));
    return () => {
      live = false;
    };
  }, [slug]);

  const enroll = async () => {
    setBusy(true);
    try {
      setPath(await learnApi.enroll(slug));
    } finally {
      setBusy(false);
    }
  };

  const lessons = path?.modules.flatMap((m) => m.concepts) ?? [];
  const upNext = lessons.find((c) => c.status !== "completed") ?? lessons[0];
  const progress = path?.progress;

  return (
    <DashboardShell title={path?.title ?? t("Learn")} description={path?.summary ?? ""}>
      <Stack spacing={2.5}>
        <Link component={RouterLink} to="/learn" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, fontWeight: 600, minHeight: 44, alignSelf: "flex-start" }}>
          <ArrowLeft size={16} aria-hidden /> {t("All of Learn")}
        </Link>

        {missing ? (
          <Card>
            <EmptyState title={t("This path isn't available")} description={t("It may have been moved. Pick another from Learn.")} />
          </Card>
        ) : !path ? (
          <Skeleton variant="rounded" height={160} />
        ) : (
          <>
            <Card>
              <Box sx={{ p: { xs: 1.5, sm: 2 }, pb: 0 }}>
                <PathArt art={path.art} seed={path.slug} height={150} />
              </Box>
              <CardContent sx={{ p: { xs: 2.5, sm: 3 }, display: "flex", flexDirection: "column", gap: 1.5 }}>
                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", alignItems: "center" }}>
                  <Chip size="small" color="primary" variant="outlined" label={levelLabel(t, path.level)} />
                  <Chip size="small" variant="outlined" label={path.track} />
                  <Typography variant="caption" color="text.secondary" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
                    <Clock3 size={14} aria-hidden /> {duration(t, path.hours * 60)}
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
                  {path.skills.map((skill) => (
                    <Chip key={skill} size="small" variant="outlined" label={skill} />
                  ))}
                </Box>
                {path.enrolled && progress ? (
                  <Box>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5, gap: 1, flexWrap: "wrap" }}>
                      <Typography variant="body2" color="text.secondary">
                        {t("{{done}} of {{total}} lessons done", { done: progress.completed, total: progress.total })} ·{" "}
                        {t("Mastery {{n}}%", { n: progress.mastery })}
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {progress.percent}%
                      </Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={progress.percent} sx={{ height: 10, borderRadius: 5 }} />
                  </Box>
                ) : null}
                {path.certificate ? (
                  <Alert
                    severity="success"
                    icon={<Award size={20} />}
                    action={
                      <MuiButton
                        color="inherit"
                        component={RouterLink}
                        to={`/certificates/${path.certificate.code}`}
                        sx={{ minHeight: 44, whiteSpace: "nowrap" }}
                      >
                        {t("View and share")}
                      </MuiButton>
                    }
                    sx={{ alignItems: "center", flexWrap: "wrap" }}
                  >
                    <Typography sx={{ fontWeight: 800, fontSize: 15 }}>{t("You've earned a certificate")}</Typography>
                    {!path.certificate.has_name ? (
                      <Typography variant="body2">{t("Add your name in your profile so it appears on your certificate.")}</Typography>
                    ) : null}
                  </Alert>
                ) : path.enrolled ? (
                  <Typography variant="body2" color="text.secondary" sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}>
                    <Award size={16} aria-hidden /> {t("Pass every lesson check to earn a certificate.")}
                  </Typography>
                ) : null}
                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                  {path.enrolled ? (
                    upNext ? (
                      <MuiButton
                        variant="contained"
                        onClick={() => navigate(`/learn/lessons/${upNext.slug}`)}
                        endIcon={<ArrowRight size={16} />}
                        sx={{ minHeight: 44 }}
                      >
                        {progress && progress.completed > 0 ? t("Continue") : t("Start the first lesson")}
                      </MuiButton>
                    ) : null
                  ) : (
                    <MuiButton variant="contained" disabled={busy} onClick={() => void enroll()} sx={{ minHeight: 44 }}>
                      {t("Start this path")}
                    </MuiButton>
                  )}
                </Box>
              </CardContent>
            </Card>

            {path.careers || path.labs.length ? (
              <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 2fr) minmax(0, 1fr)" }, alignItems: "start" }}>
                {path.careers ? <CareerPanel careers={path.careers} /> : null}
                <LabsPanel labs={path.labs} />
              </Box>
            ) : null}

            <VideoLessons videos={path.video_lessons ?? []} />

            {path.modules.map((module) => (
              <SectionCard
                key={module.order}
                title={t("Module {{n}} · {{title}}", { n: module.order, title: module.title })}
                subtitle={module.summary}
                flush
              >
                <Box component="ol" sx={{ m: 0, p: 0, listStyle: "none" }}>
                  {module.concepts.map((concept) => {
                    const Icon = concept.status === "completed" ? CheckCircle2 : concept.status === "started" ? CircleDot : Circle;
                    const statusText =
                      concept.status === "completed"
                        ? t("Passed")
                        : concept.status === "started"
                          ? t("Started")
                          : t("Not started");
                    return (
                      <Box component="li" key={concept.slug} sx={{ borderTop: "1px solid", borderColor: "divider" }}>
                        <ButtonBase
                          onClick={() => navigate(`/learn/lessons/${concept.slug}`)}
                          sx={{
                            width: "100%",
                            justifyContent: "flex-start",
                            textAlign: "left",
                            gap: 1.5,
                            px: { xs: 2.5, sm: 3 },
                            py: 1.5,
                            minHeight: 60,
                            "&:hover": { bgcolor: "action.hover" },
                            "&.Mui-focusVisible": { bgcolor: "action.focus" },
                          }}
                        >
                          <Box
                            sx={{ display: "flex", color: concept.status === "new" ? "text.disabled" : "primary.main" }}
                            aria-label={statusText}
                            role="img"
                          >
                            <Icon size={22} />
                          </Box>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography sx={{ fontWeight: 600, fontSize: 15 }}>{concept.title}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              {duration(t, concept.minutes)}
                              {concept.status !== "new" ? ` · ${t("Mastery {{n}}%", { n: concept.mastery })}` : ""}
                            </Typography>
                          </Box>
                          <ArrowRight size={18} aria-hidden />
                        </ButtonBase>
                      </Box>
                    );
                  })}
                </Box>
                {module.challenge ? <ChallengeBlock challenge={module.challenge} /> : null}
              </SectionCard>
            ))}
          </>
        )}
      </Stack>
    </DashboardShell>
  );
}

function ChallengeBlock({ challenge }: { challenge: PathChallenge }) {
  const { t } = useTranslation("learn");
  const [url, setUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [review, setReview] = useState<ChallengeReview | null>(challenge.review);
  // A project with changes requested opens the form again for the reworked version.
  const [done, setDone] = useState(challenge.submitted && challenge.review?.status !== "changes");
  const [xp, setXp] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError(null);
    if (!/^https?:\/\/\S+\.\S+/.test(url.trim())) {
      setError(t("Add a link that starts with https://"));
      return;
    }
    setBusy(true);
    try {
      const receipt = await learnApi.submitChallenge(challenge.slug, url.trim(), notes.trim());
      setXp(receipt.xp_awarded);
      setReview(receipt.review);
      setDone(true);
    } catch {
      setError(t("That didn't go through. Check the link and try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box
      id={`challenge-${challenge.slug}`}
      sx={{ borderTop: "1px solid", borderColor: "divider", px: { xs: 2.5, sm: 3 }, py: 2.5, bgcolor: "action.hover" }}
    >
      <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap", mb: 1 }}>
        <Box sx={{ display: "flex", color: "primary.main" }} aria-hidden>
          <Hammer size={18} />
        </Box>
        <Typography component="h3" sx={{ fontWeight: 800, fontSize: 16 }}>
          {t("Project: {{title}}", { title: challenge.title })}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {duration(t, challenge.minutes)}
        </Typography>
      </Box>
      <Typography variant="body2" sx={{ mb: 1 }}>
        {challenge.brief}
      </Typography>
      <Box component="ul" sx={{ m: 0, mb: 1.5, pl: 2.5, "& li": { mb: 0.5, fontSize: 14 } }}>
        {challenge.checklist.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </Box>
      {done ? (
        <Stack spacing={1}>
          <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
            <Stamp tone={review?.status === "approved" ? "proof" : "outline"}>
              {review ? reviewStatusLabel(t, review.status) : t("Submitted")}
            </Stamp>
            {xp > 0 ? <Typography variant="body2">{t("+{{n}} XP", { n: xp })}</Typography> : null}
          </Box>
          {review?.status === "approved" && review.feedback ? (
            <Typography variant="body2" sx={{ borderLeft: "3px solid", borderColor: "divider", pl: 1.5 }}>
              {review.feedback}
            </Typography>
          ) : null}
          <Typography variant="body2" color="text.secondary">
            {review?.status === "approved"
              ? t("A mentor approved it, so its skills now count as assessed.")
              : t("A mentor will review it against the checklist.")}{" "}
            {t("Add it to your showcase so recruiters can see it.")}{" "}
            <Link component={RouterLink} to="/student/showcase" sx={{ fontWeight: 600 }}>
              {t("Open my showcase")}
            </Link>
          </Typography>
        </Stack>
      ) : (
        <Stack spacing={1.25}>
          {review?.status === "changes" ? (
            <Alert severity="warning">
              <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{t("Changes requested")}</Typography>
              {review.feedback}
            </Alert>
          ) : null}
          <TextField
            label={t("Link to your work (GitHub, a doc, a demo)")}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            inputMode="url"
            fullWidth
            slotProps={{ htmlInput: { sx: { fontSize: { xs: 16, sm: 14 } } } }}
          />
          <TextField
            label={t("Notes for a reviewer (optional)")}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            multiline
            minRows={2}
            fullWidth
            slotProps={{ htmlInput: { sx: { fontSize: { xs: 16, sm: 14 } } } }}
          />
          {error ? <Alert severity="error">{error}</Alert> : null}
          <MuiButton
            variant="contained"
            disabled={busy}
            onClick={() => void submit()}
            startIcon={<Send size={16} />}
            sx={{ minHeight: 44, alignSelf: "flex-start" }}
          >
            {review?.status === "changes" ? t("Send the reworked project") : t("Submit project")}
          </MuiButton>
        </Stack>
      )}
    </Box>
  );
}
