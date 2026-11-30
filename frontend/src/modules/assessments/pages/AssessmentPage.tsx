import { useEffect, useState } from "react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  LinearProgress,
  Stack,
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

function ResultView({ result, onRetake }: { result: AssessmentResult; onRetake: () => void }) {
  const scores = result.scores!;
  return (
    <Stack spacing={2}>
      <Typography variant="body2" color="text.secondary">
        Your Big Five (OCEAN) profile:
      </Typography>
      {(Object.keys(scores) as (keyof typeof scores)[]).map((k) => (
        <Box key={k}>
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {result.labels[k] ?? k}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {scores[k]}
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={scores[k]}
            sx={{ mt: 0.5, height: 8, borderRadius: 4 }}
          />
        </Box>
      ))}
      <Box>
        <Button variant="secondary" fullWidth={false} onClick={onRetake}>
          Retake assessment
        </Button>
      </Box>
    </Stack>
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
      setError("Please answer every question.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await assessmentsApi.submit(answers);
      setResult(res);
      setTaking(false);
    } catch {
      setError("Couldn't submit — please try again.");
    } finally {
      setBusy(false);
    }
  };

  const answered = Object.keys(answers).length;

  return (
    <DashboardShell
      title="Assessment Center"
      description="A 20-question Big Five (OCEAN) personality assessment — open-licensed Mini-IPIP."
    >
      {!taking && result?.scores ? (
        <Card>
          <CardContent>
            <ResultView result={result} onRetake={() => void start()} />
          </CardContent>
        </Card>
      ) : !taking ? (
        <Card>
          <CardContent>
            <Typography sx={{ mb: 2 }}>
              Take a quick 20-question assessment to discover your personality profile across the
              five major traits. Takes about 3 minutes.
            </Typography>
            <Button fullWidth={false} onClick={() => void start()}>
              Start assessment
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={2}>
          <LinearProgress
            variant="determinate"
            value={(answered / Math.max(items.length, 1)) * 100}
            sx={{ height: 8, borderRadius: 4 }}
          />
          <Typography variant="caption" color="text.secondary">
            {answered} / {items.length} answered
          </Typography>
          {items.map((item, idx) => (
            <Card key={item.id}>
              <CardContent>
                <Typography sx={{ mb: 1.5 }}>
                  {idx + 1}. {item.text}
                </Typography>
                <ToggleButtonGroup
                  exclusive
                  size="small"
                  value={answers[item.id] ?? null}
                  onChange={(_e, v) => v && setAnswers((a) => ({ ...a, [item.id]: v }))}
                  sx={{ flexWrap: "wrap" }}
                >
                  {LIKERT.map((l) => (
                    <ToggleButton key={l.value} value={l.value} sx={{ textTransform: "none" }}>
                      {l.label}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
              </CardContent>
            </Card>
          ))}
          {error ? <Alert severity="error">{error}</Alert> : null}
          <Box>
            <Button fullWidth={false} loading={busy} onClick={() => void submit()}>
              See my results
            </Button>
          </Box>
        </Stack>
      )}
    </DashboardShell>
  );
}
