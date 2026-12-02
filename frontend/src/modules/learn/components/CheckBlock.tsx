import { useState } from "react";
import { ArrowRight, ListChecks, RotateCcw } from "lucide-react";

import {
  Alert,
  Box,
  Chip,
  MuiButton,
  SectionCard,
  Stack,
  Stamp,
  Typography,
  useTranslation,
} from "@bridgelyn/maya-kit";

import { learnApi, type CheckResult, type Question } from "../api/learn";
import { questionLevelLabel } from "./labels";
import { OptionList } from "./OptionList";

export interface CheckBlockProps {
  slug: string;
  questions: Question[];
  /** Translated prompts and options, when the lesson is shown in another language. */
  shown?: { id: string; prompt: string; options: string[] }[];
  lang?: string;
  onDone?: (result: CheckResult) => void;
  onNext?: () => void;
  nextLabel?: string;
}

/**
 * The three-level check after a lesson: recall, understand, apply. Answers are
 * marked on the server; 70% passes. Every question then joins spaced review.
 */
export function CheckBlock({ slug, questions, shown, lang, onDone, onNext, nextLabel }: CheckBlockProps) {
  const { t } = useTranslation("learn");
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const ready = answers.every((a) => a !== null);

  const submit = async () => {
    if (!ready) {
      setError(t("Answer all {{n}} questions first.", { n: questions.length }));
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const marked = await learnApi.check(slug, answers as number[]);
      setResult(marked);
      onDone?.(marked);
    } catch {
      setError(t("Your answers didn't reach us. Try again."));
    } finally {
      setBusy(false);
    }
  };

  const retry = () => {
    setResult(null);
    setAnswers(questions.map(() => null));
  };

  return (
    <SectionCard
      title={t("Check your understanding")}
      subtitle={t("Three questions: recall, understand, apply. 70% passes.")}
      icon={ListChecks}
    >
      <Stack spacing={3}>
        {questions.map((question, index) => {
          const view = shown?.find((s) => s.id === question.id) ?? question;
          const marked = result?.results[index];
          return (
            <Box key={question.id} component="fieldset" sx={{ border: 0, m: 0, p: 0, minWidth: 0 }}>
              <Box sx={{ display: "flex", gap: 1, alignItems: "center", mb: 1, flexWrap: "wrap" }}>
                <Typography variant="overline" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                  {t("Question {{n}} of {{total}}", { n: index + 1, total: questions.length })}
                </Typography>
                <Chip size="small" variant="outlined" label={questionLevelLabel(t, question.level)} />
              </Box>
              <Typography component="legend" lang={lang} sx={{ fontWeight: 700, fontSize: 16, mb: 1.25, p: 0 }}>
                {view.prompt}
              </Typography>
              <OptionList
                name={`q-${question.id}`}
                options={view.options}
                value={answers[index]}
                lang={lang}
                disabled={Boolean(result) || busy}
                answer={marked ? marked.answer : null}
                onChange={(choice) => setAnswers((prev) => prev.map((a, i) => (i === index ? choice : a)))}
              />
              {marked ? (
                <Alert severity={marked.correct ? "success" : "warning"} sx={{ mt: 1.25 }}>
                  <strong>{marked.correct ? t("Right.") : t("Not quite.")}</strong> {marked.explanation}
                </Alert>
              ) : null}
            </Box>
          );
        })}

        {error ? <Alert severity="error">{error}</Alert> : null}

        {result ? (
          <Box
            role="status"
            sx={{
              display: "flex",
              gap: 1.5,
              alignItems: "center",
              flexWrap: "wrap",
              p: 2,
              borderRadius: "12px",
              bgcolor: "action.hover",
            }}
          >
            <Typography sx={{ fontWeight: 800, fontSize: 20, fontVariantNumeric: "tabular-nums" }}>
              {t("{{correct}} of {{total}} right", { correct: result.correct, total: result.total })}
            </Typography>
            {result.passed ? (
              <Stamp tone="proof" tilt={-2}>
                {t("Passed")}
              </Stamp>
            ) : (
              <Stamp tone="outline">{t("Not passed yet")}</Stamp>
            )}
            {result.xp_awarded > 0 ? <Typography sx={{ fontWeight: 700 }}>{t("+{{n}} XP", { n: result.xp_awarded })}</Typography> : null}
            <Typography variant="body2" color="text.secondary" sx={{ flexBasis: "100%" }}>
              {result.passed
                ? t("Mastery is now {{n}}%. These questions will come back in review to keep it there.", { n: result.mastery })
                : t("Read the explanations, then try again. The questions you missed come back in review soon.")}
            </Typography>
          </Box>
        ) : null}

        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          {result ? (
            <>
              {onNext ? (
                <MuiButton variant="contained" onClick={onNext} endIcon={<ArrowRight size={16} />} sx={{ minHeight: 44 }}>
                  {nextLabel ?? t("Next lesson")}
                </MuiButton>
              ) : null}
              <MuiButton variant="outlined" color="inherit" onClick={retry} startIcon={<RotateCcw size={16} />} sx={{ minHeight: 44 }}>
                {t("Try again")}
              </MuiButton>
            </>
          ) : (
            <MuiButton variant="contained" disabled={busy} onClick={() => void submit()} sx={{ minHeight: 44 }}>
              {t("Check my answers")}
            </MuiButton>
          )}
        </Box>
      </Stack>
    </SectionCard>
  );
}
