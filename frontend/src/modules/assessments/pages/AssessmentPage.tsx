import { useEffect, useState } from "react";
import { Brain, ListChecks } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  HeroMark,
  HeroPanel,
  PeopleScene,
  LinearProgress,
  MuiButton,
  SectionCard,
  Stack,
  Stamp,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@bridgelyn/maya-kit";

import {
  LIKERT,
  assessmentsApi,
  type AssessmentItem,
  type AssessmentResult,
} from "../api/assessments";

function ResultView({ result }: { result: AssessmentResult }) {
  const scores = result.scores!;
  return (
    <SectionCard
      title="Your Big Five profile"
      subtitle="Scores from 0 to 100 on each trait."
      icon={Brain}
    >
      <Stack spacing={2.25}>
        {(Object.keys(scores) as (keyof typeof scores)[]).map((k) => (
          <Box key={k}>
            <Box
              sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}
            >
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {result.labels[k] ?? k}
              </Typography>
              <Typography
                variant="body2"
                sx={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}
              >
                {scores[k]}
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={scores[k]}
              aria-label={`${result.labels[k] ?? k}: ${scores[k]} out of 100`}
              sx={{ mt: 0.75, height: 10, borderRadius: 5 }}
            />
          </Box>
        ))}
      </Stack>
    </SectionCard>
  );
}

export function AssessmentPage() {
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [items, setItems] = useState<AssessmentItem[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [taking, setTaking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void assessmentsApi
      .me()
      .then(setResult)
      .catch(() => setResult({ scores: null, labels: {} }));
  }, []);

  const start = async () => {
    setItems(await assessmentsApi.items());
    setAnswers({});
    setError(null);
    setTaking(true);
  };

  const submit = async () => {
    if (Object.keys(answers).length !== items.length) {
      setError("Answer every statement to see your profile.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await assessmentsApi.submit(answers);
      setResult(res);
      setTaking(false);
    } catch {
      setError("We couldn't save your answers. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  const answered = Object.keys(answers).length;
  const done = Boolean(result?.scores);

  return (
    <DashboardShell
      title="Assessment Center"
      description="A 20-question Big Five (OCEAN) personality assessment — open-licensed Mini-IPIP."
    >
      <Stack spacing={2.5}>
        {!taking ? (
          <HeroPanel
            accent="jo"
            eyebrow="Big Five · Mini-IPIP"
            title={
              done ? (
                <>
                  Your work style, <HeroMark>on record</HeroMark>
                </>
              ) : (
                <>
                  Know how you <HeroMark>work best</HeroMark>
                </>
              )
            }
            description="Twenty quick statements across openness, conscientiousness, extraversion, agreeableness and neuroticism. Jo uses your profile to match you to roles, teams and mentors."
            stats={[
              { label: "Questions", value: 20 },
              { label: "Minutes", value: "~3" },
              {
                label: "Status",
                value: result === null ? null : done ? "Done" : "Not taken",
              },
            ]}
            loading={result === null}
            actions={
              <MuiButton variant="proof" onClick={() => void start()}>
                {done ? "Retake assessment" : "Start assessment"}
              </MuiButton>
            }
            aside={
              <PeopleScene
                seeds={["meera", "arjun", "zoya", "kabir"]}
                badge={
                  done ? (
                    <Stamp tone="ai" onDark tilt={-4}>
                      Assessed · Big Five
                    </Stamp>
                  ) : undefined
                }
              />
            }
          />
        ) : null}

        {!taking && result && done ? <ResultView result={result} /> : null}

        {taking ? (
          <>
            <Card sx={{ position: "sticky", top: 72, zIndex: 1 }}>
              <CardContent
                sx={{
                  p: { xs: 2, sm: 2.5 },
                  "&:last-child": { pb: { xs: 2, sm: 2.5 } },
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                  <ListChecks size={18} aria-hidden />
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {answered} of {items.length} answered
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={(answered / Math.max(items.length, 1)) * 100}
                  aria-label="Assessment progress"
                  sx={{ mt: 1.25, height: 8, borderRadius: 4 }}
                />
              </CardContent>
            </Card>
            {items.map((item, idx) => (
              <Card key={item.id}>
                <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                  <Box
                    sx={{
                      display: "flex",
                      gap: 1.5,
                      alignItems: "flex-start",
                      mb: 1.75,
                    }}
                  >
                    <Box
                      aria-hidden
                      sx={{
                        width: 28,
                        height: 28,
                        flexShrink: 0,
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 13,
                        fontWeight: 800,
                        bgcolor: answers[item.id]
                          ? "primary.main"
                          : "action.selected",
                        color: answers[item.id]
                          ? "primary.contrastText"
                          : "primary.main",
                      }}
                    >
                      {idx + 1}
                    </Box>
                    <Typography sx={{ fontWeight: 500, pt: 0.25 }}>
                      {item.text}
                    </Typography>
                  </Box>
                  <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={answers[item.id] ?? null}
                    onChange={(_e, v) =>
                      v && setAnswers((a) => ({ ...a, [item.id]: v }))
                    }
                    aria-label={`Answer to statement ${idx + 1}`}
                    sx={{
                      flexWrap: "wrap",
                      gap: 0.75,
                      "& .MuiToggleButtonGroup-grouped": {
                        borderRadius: "999px !important",
                        border: 1,
                        borderColor: "divider",
                        minHeight: 40,
                        px: 1.75,
                      },
                    }}
                  >
                    {LIKERT.map((l) => (
                      <ToggleButton
                        key={l.value}
                        value={l.value}
                        sx={{ textTransform: "none" }}
                      >
                        {l.label}
                      </ToggleButton>
                    ))}
                  </ToggleButtonGroup>
                </CardContent>
              </Card>
            ))}
            {error ? <Alert severity="error">{error}</Alert> : null}
            <Box sx={{ display: "flex", gap: 1.25, flexWrap: "wrap" }}>
              <Button
                fullWidth={false}
                loading={busy}
                onClick={() => void submit()}
              >
                See my results
              </Button>
              <Button
                variant="secondary"
                fullWidth={false}
                onClick={() => setTaking(false)}
              >
                Cancel
              </Button>
            </Box>
          </>
        ) : null}
      </Stack>
    </DashboardShell>
  );
}
