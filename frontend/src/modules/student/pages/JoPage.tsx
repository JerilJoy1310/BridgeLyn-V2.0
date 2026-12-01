import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Gauge, Map as MapIcon, Sparkles } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  Button,
  Chip,
  EmptyState,
  Field,
  Grid,
  HeroMark,
  HeroPanel,
  JoMascot,
  LinearProgress,
  RouteTrack,
  SectionCard,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@bridgelyn/maya-kit";
import {
  joApi,
  type CareerRoadmap,
  type SkillGapReport,
} from "@bridgelyn/jo-ai";

import { roadmapWeeks, routeFrom } from "../utils/route";

const schema = z.object({
  target_role: z.string().min(2, "Tell Jo your target role"),
  current_skills: z.string().min(0),
  goals: z.string().optional(),
});

type Input = z.infer<typeof schema>;

export function JoPage() {
  const [roadmap, setRoadmap] = useState<CareerRoadmap | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [gap, setGap] = useState<SkillGapReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"none" | "roadmap" | "gap">("none");

  const {
    register,
    handleSubmit,
    getValues,
    reset,
    formState: { errors },
  } = useForm<Input>({
    resolver: zodResolver(schema),
    defaultValues: {
      target_role: "",
      current_skills: "python, react",
      goals: "",
    },
  });

  useEffect(() => {
    void joApi
      .latestRoadmap()
      .then((latest) => {
        if (latest) {
          setRoadmap((current) => current ?? latest);
          reset({
            target_role: latest.target_role,
            current_skills: getValues("current_skills"),
            goals: "",
          });
        }
      })
      .catch(() => undefined)
      .finally(() => setLoaded(true));
  }, [getValues, reset]);

  // MUI TextField needs RHF's ref on `inputRef` for the multiline fields.
  const { ref: skillsRef, ...skillsField } = register("current_skills");
  const { ref: goalsRef, ...goalsField } = register("goals");

  const skillsAsList = (s: string): string[] =>
    s
      .split(/[,\n]/g)
      .map((x) => x.trim())
      .filter(Boolean);

  const onRoadmap = handleSubmit(async (values) => {
    setBusy("roadmap");
    setError(null);
    try {
      const result = await joApi.roadmap({
        target_role: values.target_role,
        current_skills: skillsAsList(values.current_skills),
        goals: values.goals ?? "",
      });
      setRoadmap(result);
    } catch {
      setError("Jo couldn't plan a route right now. Try again in a minute.");
    } finally {
      setBusy("none");
    }
  });

  const onGap = async () => {
    const values = getValues();
    if (!values.target_role) {
      setError("Add a target role first.");
      return;
    }
    setBusy("gap");
    setError(null);
    try {
      const result = await joApi.skillGap({
        target_role: values.target_role,
        current_skills: skillsAsList(values.current_skills),
      });
      setGap(result);
    } catch {
      setError(
        "Jo couldn't check your skill gap right now. Try again in a minute.",
      );
    } finally {
      setBusy("none");
    }
  };

  return (
    <DashboardShell
      title="Jo · your career companion"
      description="Tell Jo your target role and current skills. Get a personalised roadmap and gap analysis."
    >
      <Stack spacing={2.5}>
        <HeroPanel
          accent="jo"
          eyebrow="Jo · AI career companion"
          title={
            <>
              Tell Jo where you want to go. <HeroMark>Get the route.</HeroMark>
            </>
          }
          description="A week-by-week plan from the skills you have to the role you want, and an honest read on what's still missing."
          stats={[
            {
              label: "Target role",
              value: roadmap ? roadmap.target_role : loaded ? "Not set" : null,
            },
            {
              label: "Milestones",
              value: roadmap
                ? roadmap.payload.milestones.length
                : loaded
                  ? 0
                  : null,
            },
            {
              label: "Weeks",
              value: roadmap ? roadmapWeeks(roadmap) : loaded ? 0 : null,
            },
            {
              label: "Readiness",
              value: gap ? `${gap.payload.overall_readiness}%` : "—",
            },
          ]}
          loading={!loaded}
          aside={<JoMascot size={104} />}
        />

        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, lg: 4 }}>
            <SectionCard
              title="Plan with Jo"
              icon={Sparkles}
              sx={{ position: { lg: "sticky" }, top: { lg: 88 } }}
            >
              <Box component="form" onSubmit={onRoadmap}>
                <Stack spacing={2}>
                  <Field
                    label="Target role"
                    placeholder="e.g. ML Engineer"
                    {...register("target_role")}
                    error={errors.target_role?.message}
                  />
                  <TextField
                    label="Current skills (comma-separated)"
                    multiline
                    rows={3}
                    inputRef={skillsRef}
                    {...skillsField}
                    error={Boolean(errors.current_skills)}
                    helperText={errors.current_skills?.message}
                  />
                  <TextField
                    label="Goals (optional)"
                    placeholder="What would success in 6 months look like?"
                    multiline
                    rows={2}
                    inputRef={goalsRef}
                    {...goalsField}
                    error={Boolean(errors.goals)}
                    helperText={errors.goals?.message}
                  />
                  <Button type="submit" loading={busy === "roadmap"}>
                    {roadmap ? "Re-plan my route" : "Plan my route"}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    loading={busy === "gap"}
                    onClick={onGap}
                  >
                    Check my skill gap
                  </Button>
                  {error ? <Alert severity="error">{error}</Alert> : null}
                </Stack>
              </Box>
            </SectionCard>
          </Grid>

          <Grid size={{ xs: 12, lg: 8 }}>
            <Stack spacing={2.5}>
              {roadmap ? (
                <RoadmapView roadmap={roadmap} />
              ) : (
                <SectionCard>
                  <EmptyState
                    art="jo"
                    title="No route yet"
                    description="Add the role you want and the skills you have. Jo plans the weeks in between."
                  />
                </SectionCard>
              )}
              {gap ? <GapView gap={gap} /> : null}
            </Stack>
          </Grid>
        </Grid>
      </Stack>
    </DashboardShell>
  );
}

function RoadmapView({ roadmap }: { roadmap: CareerRoadmap }) {
  const { payload } = roadmap;
  return (
    <SectionCard
      title={`Your route to ${payload.target_role}`}
      subtitle={payload.summary}
      icon={MapIcon}
      action={roadmap.mocked ? <SampleBadge /> : undefined}
    >
      {payload.milestones.length > 0 ? (
        <Box sx={{ mb: 3 }}>
          <RouteTrack stations={routeFrom(roadmap)} currentLabel="Start here" />
        </Box>
      ) : null}

      <Stack component="ol" spacing={0} sx={{ listStyle: "none", m: 0, p: 0 }}>
        {payload.milestones.map((m, idx) => {
          const last = idx === payload.milestones.length - 1;
          return (
            <Box
              key={`${m.title}-${idx}`}
              component="li"
              sx={{ display: "flex", gap: 2 }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  flexShrink: 0,
                }}
              >
                <Box
                  aria-hidden
                  sx={{
                    width: 30,
                    height: 30,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 13,
                    fontWeight: 800,
                    bgcolor: idx === 0 ? "secondary.main" : "action.selected",
                    color:
                      idx === 0 ? "secondary.contrastText" : "primary.main",
                  }}
                >
                  {idx + 1}
                </Box>
                {!last ? (
                  <Box
                    sx={{
                      width: 2,
                      flex: 1,
                      minHeight: 16,
                      my: 0.5,
                      bgcolor: "divider",
                    }}
                  />
                ) : null}
              </Box>
              <Box sx={{ minWidth: 0, flex: 1, pb: last ? 0 : 2.5 }}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 1,
                    flexWrap: "wrap",
                    pt: 0.5,
                  }}
                >
                  <Typography sx={{ fontWeight: 700 }}>{m.title}</Typography>
                  <Chip
                    size="small"
                    color="primary"
                    variant="outlined"
                    label={`${m.estimated_weeks} wk`}
                  />
                </Box>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 0.75 }}
                >
                  {m.description}
                </Typography>
                {m.skills_built.length > 0 ? (
                  <Box
                    sx={{
                      mt: 1.25,
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 0.75,
                    }}
                  >
                    {m.skills_built.map((s) => (
                      <Chip key={s} size="small" variant="outlined" label={s} />
                    ))}
                  </Box>
                ) : null}
              </Box>
            </Box>
          );
        })}
      </Stack>

      {payload.closing_advice ? (
        <Box
          sx={{
            mt: 2.5,
            p: 2,
            borderRadius: "12px",
            bgcolor: "action.hover",
            display: "flex",
            gap: 1.5,
            alignItems: "flex-start",
          }}
        >
          <JoMascot size={32} />
          <Typography variant="body2" sx={{ pt: 0.5 }}>
            {payload.closing_advice}
          </Typography>
        </Box>
      ) : null}
    </SectionCard>
  );
}

function GapView({ gap }: { gap: SkillGapReport }) {
  const { payload } = gap;
  return (
    <SectionCard
      title={`Skill gap for ${payload.target_role}`}
      subtitle={`${payload.overall_readiness}/100 ready today`}
      icon={Gauge}
      action={gap.mocked ? <SampleBadge /> : undefined}
    >
      <LinearProgress
        variant="determinate"
        value={Math.max(0, Math.min(100, payload.overall_readiness))}
        aria-label={`Readiness ${payload.overall_readiness} out of 100`}
        sx={{ height: 10, borderRadius: 5 }}
      />
      <Grid container spacing={2.5} sx={{ mt: 1 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Typography variant="overline" color="text.secondary" component="h3">
            Gaps to close
          </Typography>
          <Stack spacing={1.25} sx={{ mt: 1 }}>
            {payload.gaps.map((g) => (
              <Box
                key={g.skill}
                sx={{
                  border: 1,
                  borderColor: "divider",
                  borderRadius: "12px",
                  p: 1.75,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 1,
                    flexWrap: "wrap",
                  }}
                >
                  <Typography sx={{ fontWeight: 600 }}>{g.skill}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {g.current_level} → {g.required_level}
                  </Typography>
                </Box>
                {g.learning_path.length > 0 ? (
                  <Box component="ul" sx={{ mt: 0.75, mb: 0, pl: 2.5 }}>
                    {g.learning_path.map((step) => (
                      <Typography
                        key={step}
                        component="li"
                        variant="body2"
                        color="text.secondary"
                      >
                        {step}
                      </Typography>
                    ))}
                  </Box>
                ) : null}
              </Box>
            ))}
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Typography variant="overline" color="text.secondary" component="h3">
            Strengths
          </Typography>
          <Stack spacing={1} sx={{ mt: 1 }}>
            {payload.strengths.map((s) => (
              <Alert
                key={s}
                severity="success"
                variant="outlined"
                icon={false}
                sx={{ py: 0.5 }}
              >
                {s}
              </Alert>
            ))}
          </Stack>
        </Grid>
      </Grid>
    </SectionCard>
  );
}

function SampleBadge() {
  return (
    <Tooltip
      title={
        import.meta.env.DEV
          ? "No LLM API key configured — Jo returned a deterministic mock so the flow stays clickable. Add GEMINI_API_KEY (or another provider) to the backend .env to enable real responses."
          : "Jo's AI isn't switched on yet, so this is a sample plan."
      }
    >
      <Chip
        size="small"
        color="warning"
        variant="outlined"
        label="Sample"
        tabIndex={0}
      />
    </Tooltip>
  );
}
