import { useState } from "react";

import { atsApi, type ResumeAnalysis } from "@bridgelyn/ats";
import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@bridgelyn/maya-kit";

const FILE_ACCEPT =
  ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

type TileColor = "primary" | "secondary" | "warning" | "error";

export function ATSPage() {
  const [file, setFile] = useState<File | null>(null);
  const [targetRole, setTargetRole] = useState("");
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Pick a PDF or DOCX résumé first.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const result = await atsApi.analyse(file, targetRole);
      setAnalysis(result);
    } catch (err) {
      const detail =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { detail?: string } } }).response?.data
              ?.detail ?? "Analysis failed"
          : "Analysis failed";
      setError(detail);
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardShell
      title="ATS résumé intelligence"
      description="Upload your résumé and a target role. We score it for ATS compatibility, quality, and industry match — and tell you what's missing."
    >
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ position: { lg: "sticky" }, top: { lg: 88 } }}>
            <CardContent>
              <Box component="form" onSubmit={onSubmit}>
                <Stack spacing={2}>
                  <TextField
                    label="Target role"
                    placeholder="e.g. Backend Engineer"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                  />
                  <TextField
                    type="file"
                    label="Résumé (PDF or DOCX, ≤5 MB)"
                    onChange={(e) =>
                      setFile((e.target as HTMLInputElement).files?.[0] ?? null)
                    }
                    slotProps={{
                      inputLabel: { shrink: true },
                      htmlInput: { accept: FILE_ACCEPT },
                    }}
                  />
                  <Button type="submit" loading={busy}>
                    Analyse résumé
                  </Button>
                  {error ? <Alert severity="error">{error}</Alert> : null}
                </Stack>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 8 }}>
          {analysis ? <Result analysis={analysis} /> : <Empty />}
        </Grid>
      </Grid>
    </DashboardShell>
  );
}

function Empty() {
  return (
    <Card sx={{ borderStyle: "dashed" }}>
      <CardContent>
        <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
          Upload a résumé to see ATS score, quality breakdown, industry match, and missing skills.
        </Typography>
      </CardContent>
    </Card>
  );
}

function Result({ analysis }: { analysis: ResumeAnalysis }) {
  return (
    <Stack spacing={3}>
      <Grid container spacing={2}>
        <ScoreTile label="ATS compatibility" value={analysis.ats_compatibility} color="primary" />
        <ScoreTile label="Quality" value={analysis.quality_score} color="secondary" />
        <ScoreTile label="Industry match" value={analysis.industry_match} color="warning" />
        <ScoreTile label="Length" value={analysis.length_score} color="error" />
      </Grid>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Panel title="Sections detected">
            {analysis.sections_found.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No standard sections detected.
              </Typography>
            ) : (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                {analysis.sections_found.map((s) => (
                  <Chip key={s} size="small" color="success" variant="outlined" label={s} />
                ))}
              </Box>
            )}
          </Panel>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Panel title={`Missing skills for ${analysis.target_role || "this role"}`}>
            {analysis.missing_skills.length === 0 ? (
              <Typography variant="body2" color="success.main">
                Strong coverage — no high-priority missing skills detected.
              </Typography>
            ) : (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                {analysis.missing_skills.map((s) => (
                  <Chip key={s} size="small" color="error" variant="outlined" label={s} />
                ))}
              </Box>
            )}
          </Panel>
        </Grid>
      </Grid>

      <Typography variant="caption" color="text.secondary">
        {analysis.filename} · {analysis.word_count} words · {analysis.source_format.toUpperCase()}
      </Typography>
    </Stack>
  );
}

function ScoreTile({ label, value, color }: { label: string; value: number; color: TileColor }) {
  return (
    <Grid size={{ xs: 6, lg: 3 }}>
      <Card sx={{ bgcolor: `${color}.main`, color: `${color}.contrastText`, border: "none" }}>
        <CardContent>
          <Typography variant="caption" sx={{ fontWeight: 600, textTransform: "uppercase", opacity: 0.85 }}>
            {label}
          </Typography>
          <Typography variant="h4" sx={{ mt: 0.5, fontWeight: 700 }}>
            {value}
          </Typography>
          <Typography variant="caption" sx={{ opacity: 0.85 }}>
            / 100
          </Typography>
        </CardContent>
      </Card>
    </Grid>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card sx={{ height: "100%" }}>
      <CardContent>
        <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
        <Box sx={{ mt: 1.5 }}>{children}</Box>
      </CardContent>
    </Card>
  );
}
