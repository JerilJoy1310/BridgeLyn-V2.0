import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Field,
  Grid,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@bridgelyn/maya-kit";
import { joApi, type CareerRoadmap, type SkillGapReport } from "@bridgelyn/jo-ai";

const schema = z.object({
  target_role: z.string().min(2, "Tell Jo your target role"),
  current_skills: z.string().min(0),
  goals: z.string().optional(),
});

type Input = z.infer<typeof schema>;

export function JoPage() {
  const [roadmap, setRoadmap] = useState<CareerRoadmap | null>(null);
  const [gap, setGap] = useState<SkillGapReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"none" | "roadmap" | "gap">("none");

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<Input>({
    resolver: zodResolver(schema),
    defaultValues: { target_role: "", current_skills: "python, react", goals: "" },
  });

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
      setError("Jo couldn't generate a roadmap right now.");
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
      setError("Jo couldn't analyse the skill gap right now.");
    } finally {
      setBusy("none");
    }
  };

  return (
    <DashboardShell
      title="Jo · your career companion"
      description="Tell Jo your target role and current skills. Get a personalised roadmap and gap analysis."
    >
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ position: { lg: "sticky" }, top: { lg: 88 } }}>
            <CardContent>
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
                    Generate roadmap
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    loading={busy === "gap"}
                    onClick={onGap}
                  >
                    Analyse skill gap
                  </Button>
                  {error ? <Alert severity="error">{error}</Alert> : null}
                </Stack>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={3}>
            {roadmap ? <RoadmapView roadmap={roadmap} /> : <Placeholder />}
            {gap ? <GapView gap={gap} /> : null}
          </Stack>
        </Grid>
      </Grid>
    </DashboardShell>
  );
}

function Placeholder() {
  return (
    <Card sx={{ borderStyle: "dashed" }}>
      <CardContent>
        <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
          Generate a roadmap to see Jo's plan here.
        </Typography>
      </CardContent>
    </Card>
  );
}

function RoadmapView({ roadmap }: { roadmap: CareerRoadmap }) {
  const { payload } = roadmap;
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="overline" color="primary">
              Career roadmap · {payload.target_role}
            </Typography>
            <Typography variant="h6" sx={{ mt: 0.5, fontWeight: 700 }}>
              {payload.summary}
            </Typography>
          </Box>
          {roadmap.mocked ? <MockedBadge /> : null}
        </Box>

        <Stack component="ol" spacing={2} sx={{ mt: 3, listStyle: "none", pl: 0 }}>
          {payload.milestones.map((m, idx) => (
            <Box
              key={`${m.title}-${idx}`}
              component="li"
              sx={{ bgcolor: "action.hover", borderRadius: 2, p: 2 }}
            >
              <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1, flexWrap: "wrap" }}>
                <Typography sx={{ fontWeight: 600 }}>
                  {idx + 1}. {m.title}
                </Typography>
                <Chip size="small" color="primary" variant="outlined" label={`${m.estimated_weeks} wk`} />
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {m.description}
              </Typography>
              {m.skills_built.length > 0 ? (
                <Box sx={{ mt: 1.5, display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                  {m.skills_built.map((s) => (
                    <Chip key={s} size="small" variant="outlined" label={s} />
                  ))}
                </Box>
              ) : null}
            </Box>
          ))}
        </Stack>

        {payload.closing_advice ? (
          <>
            <Divider sx={{ mt: 3 }} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2, fontStyle: "italic" }}>
              {payload.closing_advice}
            </Typography>
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}

function GapView({ gap }: { gap: SkillGapReport }) {
  const { payload } = gap;
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="overline" color="secondary">
              Skill gap · {payload.target_role}
            </Typography>
            <Typography variant="h6" sx={{ mt: 0.5, fontWeight: 700 }}>
              {payload.overall_readiness}/100 readiness
            </Typography>
          </Box>
          {gap.mocked ? <MockedBadge /> : null}
        </Box>

        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="overline" color="text.secondary">
              Gaps
            </Typography>
            <Stack spacing={1.5} sx={{ mt: 1 }}>
              {payload.gaps.map((g) => (
                <Box key={g.skill} sx={{ bgcolor: "action.hover", borderRadius: 2, p: 1.5 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1, flexWrap: "wrap" }}>
                    <Typography sx={{ fontWeight: 600 }}>{g.skill}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {g.current_level} → {g.required_level}
                    </Typography>
                  </Box>
                  {g.learning_path.length > 0 ? (
                    <Box component="ul" sx={{ mt: 0.5, pl: 2.5, m: 0 }}>
                      {g.learning_path.map((step) => (
                        <Typography key={step} component="li" variant="caption" color="text.secondary">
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
            <Typography variant="overline" color="text.secondary">
              Strengths
            </Typography>
            <Stack spacing={1} sx={{ mt: 1 }}>
              {payload.strengths.map((s) => (
                <Alert key={s} severity="success" variant="outlined" icon={false} sx={{ py: 0.5 }}>
                  {s}
                </Alert>
              ))}
            </Stack>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
}

function MockedBadge() {
  return (
    <Tooltip title="No LLM API key configured — Jo returned a deterministic mock so the flow stays clickable. Add GEMINI_API_KEY (or another provider) to the backend .env to enable real responses.">
      <Chip size="small" color="warning" variant="outlined" label="Mock response" />
    </Tooltip>
  );
}
