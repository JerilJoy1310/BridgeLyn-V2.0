import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, PartyPopper, Repeat2 } from "lucide-react";
import { Link as RouterLink } from "react-router-dom";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  EmptyState,
  LinearProgress,
  Link,
  MuiButton,
  Skeleton,
  Stack,
  Typography,
  useTranslation,
} from "@bridgelyn/maya-kit";

import { learnApi, type ReviewItem, type ReviewResult } from "../api/learn";
import { questionLevelLabel } from "../components/labels";
import { OptionList } from "../components/OptionList";

/**
 * Spaced review (SM-2): questions return just before they'd be forgotten. A
 * right answer pushes the next showing further out; a miss brings it back soon.
 */
export function ReviewPage() {
  const { t } = useTranslation("learn");
  const [queue, setQueue] = useState<ReviewItem[] | null>(null);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [right, setRight] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    learnApi
      .reviews()
      .then(setQueue)
      .catch(() => {
        setQueue([]);
        setError(true);
      });
  }, []);

  const card = queue?.[index];
  const finished = queue !== null && queue.length > 0 && index >= queue.length;

  const answer = async () => {
    if (!card || choice === null) return;
    setBusy(true);
    try {
      const marked = await learnApi.answerReview(card.id, choice);
      setResult(marked);
      if (marked.correct) setRight((n) => n + 1);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  const next = () => {
    setIndex((i) => i + 1);
    setChoice(null);
    setResult(null);
  };

  return (
    <DashboardShell
      title={t("Spaced review")}
      description={t("Questions you've answered come back just before you'd forget them. A right answer pushes the next one further out.")}
    >
      <Stack spacing={2.5} sx={{ maxWidth: 720 }}>
        <Link component={RouterLink} to="/learn" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, fontWeight: 600, minHeight: 44, alignSelf: "flex-start" }}>
          <ArrowLeft size={16} aria-hidden /> {t("All of Learn")}
        </Link>

        {error ? <Alert severity="error">{t("Review couldn't load or save. Check your connection and try again.")}</Alert> : null}

        {queue === null ? (
          <Skeleton variant="rounded" height={280} />
        ) : queue.length === 0 ? (
          <Card>
            <EmptyState
              icon={Repeat2}
              title={t("Nothing to review right now")}
              description={t("Pass a lesson's check and its questions will come back here at the right time.")}
              action={
                <MuiButton component={RouterLink} to="/learn" variant="contained" sx={{ minHeight: 44 }}>
                  {t("Go to Learn")}
                </MuiButton>
              }
            />
          </Card>
        ) : finished ? (
          <Card>
            <EmptyState
              icon={PartyPopper}
              title={t("Review done: {{right}} of {{total}} right", { right, total: queue.length })}
              description={t("Come back tomorrow. The ones you missed will be waiting.")}
              action={
                <MuiButton component={RouterLink} to="/learn" variant="contained" sx={{ minHeight: 44 }}>
                  {t("Back to Learn")}
                </MuiButton>
              }
            />
          </Card>
        ) : card ? (
          <>
            <Box>
              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                <Typography variant="body2" color="text.secondary">
                  {t("Question {{n}} of {{total}}", { n: index + 1, total: queue.length })}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("{{n}} right so far", { n: right })}
                </Typography>
              </Box>
              <LinearProgress variant="determinate" value={(index / queue.length) * 100} sx={{ height: 8, borderRadius: 4 }} />
            </Box>
            <Card>
              <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", alignItems: "center", mb: 1.5 }}>
                  <Link component={RouterLink} to={`/learn/lessons/${card.concept.slug}`} sx={{ fontWeight: 700, fontSize: 14 }}>
                    {card.concept.title}
                  </Link>
                  <Chip size="small" variant="outlined" label={questionLevelLabel(t, card.level)} />
                </Box>
                <Box component="fieldset" sx={{ border: 0, m: 0, p: 0, minWidth: 0 }}>
                  <Typography component="legend" lang="en" sx={{ fontWeight: 700, fontSize: 17, mb: 1.5, p: 0 }}>
                    {card.prompt}
                  </Typography>
                  <OptionList
                    name={`review-${card.id}`}
                    options={card.options}
                    value={choice}
                    lang="en"
                    onChange={setChoice}
                    disabled={Boolean(result) || busy}
                    answer={result ? result.answer : null}
                  />
                </Box>
                {result ? (
                  <Alert severity={result.correct ? "success" : "warning"} sx={{ mt: 2 }}>
                    <strong>{result.correct ? t("Right.") : t("Not quite.")}</strong> {result.explanation}{" "}
                    {result.interval_days > 0
                      ? t("Next time: in {{n}} days.", { n: result.interval_days })
                      : t("It comes back in a few minutes.")}
                  </Alert>
                ) : null}
                <Box sx={{ mt: 2 }}>
                  {result ? (
                    <MuiButton variant="contained" onClick={next} endIcon={<ArrowRight size={16} />} sx={{ minHeight: 44 }}>
                      {index + 1 < queue.length ? t("Next question") : t("Finish")}
                    </MuiButton>
                  ) : (
                    <MuiButton variant="contained" disabled={choice === null || busy} onClick={() => void answer()} sx={{ minHeight: 44 }}>
                      {t("Check")}
                    </MuiButton>
                  )}
                </Box>
              </CardContent>
            </Card>
          </>
        ) : null}
      </Stack>
    </DashboardShell>
  );
}
