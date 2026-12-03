import { ArrowRight, Clock3, PlayCircle, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

import {
  Box,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  MuiButton,
  Stack,
  Typography,
  useTranslation,
} from "@bridgelyn/maya-kit";

import type { PathSummary, Reason } from "../api/learn";
import { duration, levelLabel, reasonText } from "./labels";
import { PathArt } from "./PathArt";

export interface PathCardProps {
  path: PathSummary;
  reasons?: Reason[];
  /** Start (enrol) straight from the card. Without it the card opens the path. */
  onStart?: (slug: string) => void;
  busy?: boolean;
}

/** One learning path: what it is, how long, the skills it builds and where you are in it. */
export function PathCard({ path, reasons, onStart, busy }: PathCardProps) {
  const { t } = useTranslation("learn");
  const navigate = useNavigate();
  const open = () => navigate(`/learn/paths/${path.slug}`);
  const progress = path.progress;
  return (
    <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Box sx={{ p: 1.25, pb: 0 }}>
        <PathArt art={path.art} seed={path.slug} height={104} />
      </Box>
      <CardContent sx={{ p: { xs: 2.5, sm: 3 }, flex: 1, display: "flex", flexDirection: "column", gap: 1.25 }}>
        <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap", alignItems: "center" }}>
          <Chip size="small" color="primary" variant="outlined" label={levelLabel(t, path.level)} />
          <Typography variant="caption" color="text.secondary" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
            <Clock3 size={14} aria-hidden /> {duration(t, path.hours * 60)}
          </Typography>
          {path.videos ? (
            <Typography variant="caption" color="text.secondary" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
              <PlayCircle size={14} aria-hidden /> {t("{{n}} video lessons", { n: path.videos })}
            </Typography>
          ) : null}
        </Box>
        <Typography component="h3" sx={{ fontSize: 18, fontWeight: 700, lineHeight: 1.3 }}>
          {path.title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {path.summary}
        </Typography>
        {reasons?.length ? (
          <Stack component="ul" spacing={0.5} sx={{ m: 0, p: 0, listStyle: "none" }}>
            {reasons.map((reason) => (
              <Box
                component="li"
                key={reason.code}
                sx={{ display: "flex", gap: 0.75, alignItems: "flex-start", fontSize: 13.5, color: "secondary.main" }}
              >
                <Box component="span" aria-hidden sx={{ display: "flex", mt: "2px", flexShrink: 0 }}>
                  <Sparkles size={14} />
                </Box>
                <span>{reasonText(t, reason)}</span>
              </Box>
            ))}
          </Stack>
        ) : null}
        <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
          {path.skills.slice(0, 6).map((skill) => (
            <Chip key={skill} size="small" variant="outlined" label={skill} />
          ))}
        </Box>
        {progress ? (
          <Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
              <Typography variant="caption" color="text.secondary">
                {t("{{done}} of {{total}} lessons done", { done: progress.completed, total: progress.total })}
              </Typography>
              <Typography variant="caption" sx={{ fontWeight: 700 }}>
                {progress.percent}%
              </Typography>
            </Box>
            <LinearProgress variant="determinate" value={progress.percent} sx={{ height: 8, borderRadius: 4 }} />
          </Box>
        ) : null}
        <Box sx={{ mt: "auto", pt: 0.5, display: "flex", gap: 1, flexWrap: "wrap" }}>
          {path.enrolled || !onStart ? (
            <MuiButton variant={path.enrolled ? "contained" : "outlined"} onClick={open} endIcon={<ArrowRight size={16} />} sx={{ minHeight: 44 }}>
              {path.enrolled ? t("Continue") : t("See the path")}
            </MuiButton>
          ) : (
            <>
              <MuiButton
                variant="contained"
                disabled={busy}
                onClick={() => onStart(path.slug)}
                endIcon={<ArrowRight size={16} />}
                sx={{ minHeight: 44 }}
              >
                {t("Start this path")}
              </MuiButton>
              <MuiButton variant="text" onClick={open} sx={{ minHeight: 44 }}>
                {t("See the path")}
              </MuiButton>
            </>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
