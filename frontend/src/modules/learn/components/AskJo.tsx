import { useState } from "react";
import { Send } from "lucide-react";

import {
  Alert,
  Box,
  JoMascot,
  MuiButton,
  SectionCard,
  Stack,
  TextField,
  Typography,
  useTranslation,
} from "@bridgelyn/maya-kit";

import { learnApi, type AskResult } from "../api/learn";

/** Splits "… [1] … [2]" so each citation renders as a small numbered marker. */
function withCitations(text: string) {
  return text.split(/(\[\d+\])/g).map((part, i) =>
    /^\[\d+\]$/.test(part) ? (
      <Box
        key={i}
        component="sup"
        sx={{ fontWeight: 800, color: "secondary.main", px: 0.25, fontSize: "0.72em" }}
      >
        {part}
      </Box>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

/**
 * Ask Jo about this lesson. Jo answers only from the lesson's own text, cites
 * the excerpts it used, and writes in the learner's language.
 */
export function AskJo({ slug, title }: { slug: string; title: string }) {
  const { t } = useTranslation("learn");
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState<AskResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const ask = async () => {
    const q = question.trim();
    if (q.length < 3) return;
    setBusy(true);
    setError(null);
    try {
      setReply(await learnApi.ask(slug, q));
    } catch {
      setError(t("Jo couldn't answer just now. Try again in a moment."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionCard title={t("Ask Jo about this lesson")} subtitle={t("Answers come from this lesson, with sources.")}>
      <Stack spacing={1.5}>
        <Box sx={{ display: "flex", gap: 1.25, alignItems: "flex-start" }}>
          <JoMascot size={40} />
          <Typography variant="body2" color="text.secondary">
            {t("Stuck on something in “{{title}}”? Ask in any language.", { title })}
          </Typography>
        </Box>
        <TextField
          label={t("Your question")}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void ask();
            }
          }}
          multiline
          minRows={2}
          slotProps={{ htmlInput: { maxLength: 500, sx: { fontSize: { xs: 16, sm: 14 } } } }}
        />
        <MuiButton
          variant="contained"
          color="secondary"
          disabled={busy || question.trim().length < 3}
          onClick={() => void ask()}
          startIcon={<Send size={16} />}
          sx={{ minHeight: 44, alignSelf: "flex-start" }}
        >
          {busy ? t("Jo is reading the lesson…") : t("Ask Jo")}
        </MuiButton>
        {error ? <Alert severity="error">{error}</Alert> : null}
        {reply ? (
          <Box aria-live="polite" sx={{ borderLeft: "3px solid", borderColor: "secondary.main", pl: 1.5 }}>
            <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>
              {withCitations(reply.answer)}
            </Typography>
            <Box component="ol" sx={{ m: 0, mt: 1.25, p: 0, listStyle: "none", display: "grid", gap: 0.75 }}>
              {reply.sources.map((source) => (
                <Box component="li" key={source.n} sx={{ fontSize: 12.5, color: "text.secondary" }}>
                  <Box component="span" sx={{ fontWeight: 800, color: "secondary.main", mr: 0.5 }}>
                    [{source.n}]
                  </Box>
                  <Box component="span" sx={{ fontWeight: 700, mr: 0.5 }}>
                    {source.label === "Lesson"
                      ? t("Lesson")
                      : source.label === "Check explanation"
                        ? t("Check explanation")
                        : source.label.replace("Key point", t("Key point"))}
                    :
                  </Box>
                  {source.text.length > 160 ? `${source.text.slice(0, 157)}…` : source.text}
                </Box>
              ))}
            </Box>
            {reply.mocked ? (
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
                {t("Jo's AI isn't switched on yet, so this answer is the lesson's own words.")}
              </Typography>
            ) : null}
          </Box>
        ) : null}
      </Stack>
    </SectionCard>
  );
}
