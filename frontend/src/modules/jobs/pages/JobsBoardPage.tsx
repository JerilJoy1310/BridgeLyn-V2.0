import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  TextField,
  Typography,
} from "@bridgelyn/maya-kit";

import { jobsApi, type Job } from "../api/jobs";

const TYPE_LABEL: Record<string, string> = {
  full_time: "Full-time",
  part_time: "Part-time",
  internship: "Internship",
  contract: "Contract",
};

export function JobsBoardPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [skill, setSkill] = useState("");
  const [applied, setApplied] = useState<Record<string, boolean>>({});
  const [openApply, setOpenApply] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = (skillFilter = "") =>
    jobsApi.browse(skillFilter ? { skill: skillFilter } : undefined).then(setJobs);

  useEffect(() => {
    void load();
  }, []);

  const apply = async (jobId: string) => {
    setError(null);
    try {
      await jobsApi.apply(jobId, note);
      setApplied((prev) => ({ ...prev, [jobId]: true }));
      setOpenApply(null);
      setNote("");
    } catch (err) {
      const detail =
        err && typeof err === "object" && "response" in err
          ? ((err as { response?: { data?: { detail?: string } } }).response?.data?.detail ??
            "Couldn't apply.")
          : "Couldn't apply.";
      setError(detail);
    }
  };

  return (
    <DashboardShell title="Jobs board" description="Browse open roles and apply with one click.">
      <Box sx={{ mb: 2, display: "flex", gap: 1 }}>
        <TextField
          label="Filter by skill"
          value={skill}
          onChange={(e) => setSkill(e.target.value)}
          fullWidth
        />
        <Button fullWidth={false} onClick={() => void load(skill.trim())}>
          Filter
        </Button>
      </Box>
      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      <Stack spacing={1.5}>
        {jobs.map((job) => (
          <Card key={job.id}>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {job.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {job.company_name}
                    {job.location ? (
                      <Box component="span" sx={{ ml: 1, display: "inline-flex", alignItems: "center", gap: 0.3 }}>
                        <MapPin size={13} /> {job.location}
                      </Box>
                    ) : null}
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", alignItems: "flex-start" }}>
                  <Chip size="small" label={TYPE_LABEL[job.employment_type]} />
                  <Chip size="small" variant="outlined" label={job.work_mode} />
                </Box>
              </Box>

              {job.description ? (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {job.description}
                </Typography>
              ) : null}
              {job.skills.length > 0 ? (
                <Box sx={{ mt: 1, display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                  {job.skills.map((s) => (
                    <Chip key={s} size="small" variant="outlined" label={s} />
                  ))}
                </Box>
              ) : null}

              <Box sx={{ mt: 1.5 }}>
                {applied[job.id] ? (
                  <Chip size="small" color="success" label="Applied" />
                ) : openApply === job.id ? (
                  <Stack spacing={1}>
                    <TextField
                      label="Cover note (optional)"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      multiline
                      rows={2}
                    />
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <Button fullWidth={false} onClick={() => void apply(job.id)}>
                        Submit application
                      </Button>
                      <Button variant="text" fullWidth={false} onClick={() => setOpenApply(null)}>
                        Cancel
                      </Button>
                    </Box>
                  </Stack>
                ) : (
                  <Button
                    variant="secondary"
                    fullWidth={false}
                    onClick={() => {
                      setOpenApply(job.id);
                      setNote("");
                    }}
                  >
                    Apply
                  </Button>
                )}
              </Box>
            </CardContent>
          </Card>
        ))}
        {jobs.length === 0 ? (
          <Card sx={{ borderStyle: "dashed" }}>
            <CardContent>
              <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                No open jobs match your search.
              </Typography>
            </CardContent>
          </Card>
        ) : null}
      </Stack>
    </DashboardShell>
  );
}
