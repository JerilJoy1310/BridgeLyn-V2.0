import { useEffect, useId, useState } from "react";
import {
  CircleAlert,
  FileSearch,
  FileText,
  ListChecks,
  UploadCloud,
} from "lucide-react";

import { atsApi, type ResumeAnalysis } from "@bridgelyn/ats";
import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  Button,
  Chip,
  EmptyState,
  Grid,
  HeroMark,
  HeroPanel,
  PeopleScene,
  LinearProgress,
  SectionCard,
  Stack,
  Stamp,
  TextField,
  Typography,
  brand,
} from "@bridgelyn/maya-kit";

const FILE_ACCEPT =
  ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export function ATSPage() {
  const [file, setFile] = useState<File | null>(null);
  const [targetRole, setTargetRole] = useState("");
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [checks, setChecks] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileId = useId();

  useEffect(() => {
    void atsApi
      .history()
      .then((h) => {
        setChecks(h.count);
        setAnalysis((current) => current ?? h.results[0] ?? null);
      })
      .catch(() => setChecks(0));
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Choose a PDF or DOCX résumé first.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const result = await atsApi.analyse(file, targetRole);
      setAnalysis(result);
      setChecks((n) => (n ?? 0) + 1);
    } catch (err) {
      const detail =
        err && typeof err === "object" && "response" in err
          ? ((err as { response?: { data?: { detail?: string } } }).response
              ?.data?.detail ??
            "We couldn't read that résumé. Upload a PDF or DOCX under 5 MB.")
          : "We couldn't read that résumé. Upload a PDF or DOCX under 5 MB.";
      setError(detail);
    } finally {
      setBusy(false);
    }
  };

  const score = analysis ? Math.round(analysis.ats_compatibility) : null;

  return (
    <DashboardShell
      title="ATS résumé intelligence"
      description="Upload your résumé and a target role. We score it for ATS compatibility, quality, and industry match — and tell you what's missing."
    >
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow="Résumé check"
          title={
            score !== null ? (
              <>
                Your résumé scores <HeroMark>{score}</HeroMark> with applicant
                tracking systems
              </>
            ) : (
              <>
                Get past the <HeroMark>robots</HeroMark> before you meet the
                recruiter
              </>
            )
          }
          description="Most companies filter résumés by software first. See what it reads, what it misses for your target role, and fix it before you apply."
          stats={[
            { label: "ATS score", value: score },
            {
              label: "Quality",
              value: analysis ? Math.round(analysis.quality_score) : null,
            },
            {
              label: "Role match",
              value: analysis ? Math.round(analysis.industry_match) : null,
            },
            { label: "Checks run", value: checks },
          ]}
          loading={checks === null}
          aside={
            score !== null ? (
              <ScoreRing value={score} />
            ) : (
              <PeopleScene
                seeds={["ananya", "rahul", "neha-recruiter"]}
                badge={
                  <Stamp tone="outline" onDark tilt={-3}>
                    ATS-ready
                  </Stamp>
                }
              />
            )
          }
        />

        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, lg: 5 }}>
            <SectionCard
              title="Check a résumé"
              subtitle="PDF or DOCX, up to 5 MB."
              icon={FileText}
              sx={{ position: { lg: "sticky" }, top: { lg: 88 } }}
            >
              <Box component="form" onSubmit={onSubmit}>
                <Stack spacing={2}>
                  <TextField
                    label="Target role"
                    placeholder="e.g. Backend Engineer"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                  />
                  <Box
                    component="label"
                    htmlFor={fileId}
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 0.75,
                      textAlign: "center",
                      px: 2,
                      py: 3,
                      borderRadius: "14px",
                      border: "1.5px dashed",
                      borderColor: file ? "primary.main" : "divider",
                      bgcolor: file ? "action.selected" : "transparent",
                      cursor: "pointer",
                      transition: "border-color 150ms",
                      "&:hover": { borderColor: "primary.main" },
                      "&:focus-within": {
                        outline: "2px solid",
                        outlineColor: "secondary.main",
                        outlineOffset: 2,
                      },
                    }}
                  >
                    <Box
                      sx={{ color: "primary.main", display: "flex" }}
                      aria-hidden
                    >
                      <UploadCloud size={26} />
                    </Box>
                    <Typography sx={{ fontWeight: 600, fontSize: 15 }}>
                      {file ? file.name : "Choose your résumé"}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {file
                        ? "Tap to pick a different file"
                        : "PDF or DOCX · up to 5 MB"}
                    </Typography>
                    <Box
                      component="input"
                      id={fileId}
                      type="file"
                      accept={FILE_ACCEPT}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setFile(e.target.files?.[0] ?? null)
                      }
                      sx={{
                        position: "absolute",
                        width: 1,
                        height: 1,
                        opacity: 0,
                        overflow: "hidden",
                      }}
                    />
                  </Box>
                  <Button type="submit" loading={busy}>
                    Analyse résumé
                  </Button>
                  {error ? <Alert severity="error">{error}</Alert> : null}
                </Stack>
              </Box>
            </SectionCard>
          </Grid>

          <Grid size={{ xs: 12, lg: 7 }}>
            {analysis ? (
              <Result analysis={analysis} />
            ) : (
              <SectionCard>
                <EmptyState
                  icon={FileSearch}
                  title="No résumé checked yet"
                  description="Upload one to see your ATS score, a quality breakdown, how well it matches your target role, and the skills it's missing."
                />
              </SectionCard>
            )}
          </Grid>
        </Grid>
      </Stack>
    </DashboardShell>
  );
}

function Result({ analysis }: { analysis: ResumeAnalysis }) {
  const rows = [
    { label: "ATS compatibility", value: analysis.ats_compatibility },
    { label: "Quality", value: analysis.quality_score },
    { label: "Industry match", value: analysis.industry_match },
    { label: "Length", value: analysis.length_score },
  ];
  return (
    <Stack spacing={2.5}>
      <SectionCard
        title="Score breakdown"
        subtitle={`${analysis.filename} · ${analysis.word_count} words · ${analysis.source_format.toUpperCase()}`}
        icon={ListChecks}
        action={
          <Stamp tone="outline">
            ATS {Math.round(analysis.ats_compatibility)}
          </Stamp>
        }
      >
        <Stack spacing={2}>
          {rows.map((r) => (
            <Box key={r.label}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 2,
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {r.label}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}
                >
                  {Math.round(r.value)}
                  <Typography
                    component="span"
                    variant="caption"
                    color="text.secondary"
                  >
                    {" "}
                    / 100
                  </Typography>
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={Math.max(0, Math.min(100, r.value))}
                aria-label={`${r.label}: ${Math.round(r.value)} out of 100`}
                sx={{ mt: 0.75, height: 10, borderRadius: 5 }}
              />
            </Box>
          ))}
        </Stack>
      </SectionCard>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard
            title="Sections found"
            icon={ListChecks}
            headingLevel="h3"
          >
            {analysis.sections_found.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No standard sections found. Use clear headings like Experience,
                Education and Skills.
              </Typography>
            ) : (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                {analysis.sections_found.map((s) => (
                  <Chip
                    key={s}
                    size="small"
                    color="success"
                    variant="outlined"
                    label={s}
                  />
                ))}
              </Box>
            )}
          </SectionCard>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <SectionCard
            title={`Missing for ${analysis.target_role || "this role"}`}
            icon={CircleAlert}
            headingLevel="h3"
          >
            {analysis.missing_skills.length === 0 ? (
              <Typography variant="body2" color="success.main">
                Strong coverage — no high-priority skills missing.
              </Typography>
            ) : (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                {analysis.missing_skills.map((s) => (
                  <Chip
                    key={s}
                    size="small"
                    color="error"
                    variant="outlined"
                    label={s}
                  />
                ))}
              </Box>
            )}
          </SectionCard>
        </Grid>
      </Grid>
    </Stack>
  );
}

/** The latest ATS score as a gold ring on the deep panel. */
function ScoreRing({ value }: { value: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value)) / 100;
  return (
    <Box
      sx={{ position: "relative", width: 140, height: 140 }}
      role="img"
      aria-label={`ATS score ${value} out of 100`}
    >
      <Box
        component="svg"
        viewBox="0 0 140 140"
        width={140}
        height={140}
        aria-hidden
        sx={{ display: "block" }}
      >
        <circle
          cx="70"
          cy="70"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="12"
        />
        <circle
          cx="70"
          cy="70"
          r={r}
          fill="none"
          stroke={brand.proof}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${c * pct} ${c}`}
          transform="rotate(-90 70 70)"
        />
      </Box>
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
        aria-hidden
      >
        <Typography
          sx={{
            fontSize: 36,
            fontWeight: 800,
            letterSpacing: "-0.03em",
            lineHeight: 1,
            color: brand.white,
          }}
        >
          {value}
        </Typography>
        <Typography
          sx={{
            mt: 0.5,
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.12em",
            color: brand.mutedOnDark,
          }}
        >
          ATS / 100
        </Typography>
      </Box>
    </Box>
  );
}
