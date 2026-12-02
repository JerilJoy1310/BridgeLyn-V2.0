import { useState } from "react";
import { BookmarkCheck, BookmarkPlus, ExternalLink, Sparkles } from "lucide-react";

import {
  Box,
  Card,
  CardContent,
  Chip,
  JoMascot,
  Link,
  MuiButton,
  Typography,
  useTranslation,
} from "@bridgelyn/maya-kit";

import { researchApi, type Work } from "../api/research";

export interface WorkCardProps {
  work: Work;
  onSave: (work: Work) => Promise<void>;
}

/** One paper from OpenAlex: who, where, how cited, open or not; save it or have Jo explain it. */
export function WorkCard({ work, onSave }: WorkCardProps) {
  const { t } = useTranslation("research");
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [explained, setExplained] = useState<{ summary: string; mocked: boolean } | null>(null);
  const [explaining, setExplaining] = useState(false);
  const [failed, setFailed] = useState(false);

  const authors = work.authors.join(", ") + (work.more_authors ? ` ${t("+{{n}} more", { n: work.more_authors })}` : "");
  const meta = [work.year, work.venue].filter(Boolean).join(" · ");
  const abstract = work.abstract;
  const short = abstract.length > 280 && !open ? `${abstract.slice(0, 277)}…` : abstract;

  const save = async () => {
    setSaving(true);
    try {
      await onSave(work);
    } finally {
      setSaving(false);
    }
  };

  const explain = async () => {
    setExplaining(true);
    setFailed(false);
    try {
      setExplained(await researchApi.explain(work.title, abstract));
    } catch {
      setFailed(true);
    } finally {
      setExplaining(false);
    }
  };

  return (
    <Card component="article">
      <CardContent sx={{ p: { xs: 2.5, sm: 3 }, display: "flex", flexDirection: "column", gap: 1 }}>
        <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap" }}>
          {work.is_oa ? <Chip size="small" color="primary" label={t("Open access")} /> : null}
          {work.topic ? <Chip size="small" variant="outlined" label={work.topic} /> : null}
        </Box>
        <Typography component="h3" lang="en" sx={{ fontSize: 17, fontWeight: 700, lineHeight: 1.35 }}>
          {work.url ? (
            <Link href={work.url} target="_blank" rel="noopener noreferrer" color="inherit" sx={{ display: "inline" }}>
              {work.title}{" "}
              <Box component="span" sx={{ display: "inline-flex", verticalAlign: "middle", color: "primary.main" }} aria-hidden>
                <ExternalLink size={14} />
              </Box>
            </Link>
          ) : (
            work.title
          )}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {authors}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {meta}
          {meta ? " · " : ""}
          {t("Cited by {{n}}", { n: work.cited_by })}
        </Typography>
        {abstract ? (
          <Box>
            <Typography variant="body2" lang="en" sx={{ lineHeight: 1.65 }}>
              {short}
            </Typography>
            {abstract.length > 280 ? (
              <MuiButton size="small" onClick={() => setOpen((v) => !v)} sx={{ minHeight: 36, px: 0.5 }}>
                {open ? t("Show less") : t("Read the abstract")}
              </MuiButton>
            ) : null}
          </Box>
        ) : (
          <Typography variant="body2" color="text.secondary">
            {t("No abstract available. Open the paper to read it.")}
          </Typography>
        )}
        {explained ? (
          <Box aria-live="polite" sx={{ display: "flex", gap: 1.25, p: 1.5, borderRadius: "12px", bgcolor: "action.hover" }}>
            <JoMascot size={32} />
            <Box>
              <Typography variant="body2" sx={{ lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                {explained.summary}
              </Typography>
              {explained.mocked ? (
                <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                  {t("Jo's AI isn't switched on yet, so this is the abstract's opening.")}
                </Typography>
              ) : null}
            </Box>
          </Box>
        ) : null}
        {failed ? (
          <Typography variant="body2" color="error">
            {t("Jo couldn't explain this one just now. Try again.")}
          </Typography>
        ) : null}
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 0.5 }}>
          <MuiButton
            variant={work.saved ? "text" : "outlined"}
            color={work.saved ? "primary" : "inherit"}
            disabled={work.saved || saving}
            onClick={() => void save()}
            startIcon={work.saved ? <BookmarkCheck size={16} /> : <BookmarkPlus size={16} />}
            sx={{ minHeight: 44 }}
          >
            {work.saved ? t("On your reading list") : t("Save to reading list")}
          </MuiButton>
          {!explained ? (
            <MuiButton
              variant="text"
              color="secondary"
              disabled={explaining}
              onClick={() => void explain()}
              startIcon={<Sparkles size={16} />}
              sx={{ minHeight: 44 }}
            >
              {explaining ? t("Jo is reading…") : t("Explain simply")}
            </MuiButton>
          ) : null}
        </Box>
      </CardContent>
    </Card>
  );
}
