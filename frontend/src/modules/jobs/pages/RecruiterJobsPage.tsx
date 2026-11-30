import { useEffect, useState } from "react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@bridgelyn/maya-kit";

import {
  APPLICATION_STATUS_COLOR,
  jobsApi,
  type ApplicationStatus,
  type EmploymentType,
  type Job,
  type JobApplication,
} from "../api/jobs";

const STATUSES: ApplicationStatus[] = [
  "applied",
  "screening",
  "shortlisted",
  "rejected",
  "hired",
];

export function RecruiterJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    employment_type: "full_time" as EmploymentType,
    skills: "",
  });
  const [busy, setBusy] = useState(false);
  const [openJob, setOpenJob] = useState<string | null>(null);
  const [applicants, setApplicants] = useState<Record<string, JobApplication[]>>({});

  const refresh = () => jobsApi.myJobs().then(setJobs).catch(() => setJobs([]));

  useEffect(() => {
    void refresh();
  }, []);

  const post = async () => {
    if (!form.title.trim()) return;
    setBusy(true);
    try {
      await jobsApi.create({
        title: form.title.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        employment_type: form.employment_type,
        skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
      });
      setForm({ title: "", description: "", location: "", employment_type: "full_time", skills: "" });
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  const toggleApplicants = async (jobId: string) => {
    if (openJob === jobId) {
      setOpenJob(null);
      return;
    }
    setOpenJob(jobId);
    setApplicants((prev) => ({ ...prev, [jobId]: prev[jobId] ?? [] }));
    const list = await jobsApi.applicants(jobId);
    setApplicants((prev) => ({ ...prev, [jobId]: list }));
  };

  const changeStatus = async (jobId: string, appId: string, status: ApplicationStatus) => {
    const updated = await jobsApi.setStatus(appId, status);
    setApplicants((prev) => ({
      ...prev,
      [jobId]: (prev[jobId] ?? []).map((a) => (a.id === appId ? updated : a)),
    }));
  };

  const [screening, setScreening] = useState<Record<string, boolean>>({});

  const screen = async (jobId: string, appId: string) => {
    setScreening((prev) => ({ ...prev, [appId]: true }));
    try {
      const updated = await jobsApi.screen(appId);
      setApplicants((prev) => ({
        ...prev,
        [jobId]: (prev[jobId] ?? []).map((a) => (a.id === appId ? updated : a)),
      }));
    } finally {
      setScreening((prev) => ({ ...prev, [appId]: false }));
    }
  };

  return (
    <DashboardShell
      title="Post & manage jobs"
      description="Publish roles and move candidates through your pipeline."
    >
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ position: { lg: "sticky" }, top: { lg: 88 } }}>
            <CardContent>
              <Stack spacing={2}>
                <TextField
                  label="Job title"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                />
                <TextField
                  label="Description"
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  multiline
                  rows={3}
                />
                <TextField
                  label="Location"
                  value={form.location}
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                />
                <TextField
                  select
                  label="Type"
                  value={form.employment_type}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, employment_type: e.target.value as EmploymentType }))
                  }
                >
                  <MenuItem value="full_time">Full-time</MenuItem>
                  <MenuItem value="part_time">Part-time</MenuItem>
                  <MenuItem value="internship">Internship</MenuItem>
                  <MenuItem value="contract">Contract</MenuItem>
                </TextField>
                <TextField
                  label="Skills (comma-separated)"
                  value={form.skills}
                  onChange={(e) => setForm((f) => ({ ...f, skills: e.target.value }))}
                />
                <Button loading={busy} onClick={() => void post()}>
                  Post job
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 8 }}>
          {jobs.length === 0 ? (
            <Card sx={{ borderStyle: "dashed" }}>
              <CardContent>
                <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                  No jobs posted yet — create your first on the left.
                </Typography>
              </CardContent>
            </Card>
          ) : (
            <Stack spacing={1.5}>
              {jobs.map((job) => (
                <Card key={job.id}>
                  <CardContent>
                    <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                          {job.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {job.application_count} applicant(s) · {job.is_open ? "open" : "closed"}
                        </Typography>
                      </Box>
                      <Button
                        variant="secondary"
                        fullWidth={false}
                        onClick={() => void toggleApplicants(job.id)}
                      >
                        {openJob === job.id ? "Hide" : "View"} applicants
                      </Button>
                    </Box>

                    {openJob === job.id ? (
                      <Stack spacing={1} sx={{ mt: 2 }}>
                        {(applicants[job.id] ?? []).length === 0 ? (
                          <Typography variant="body2" color="text.secondary">
                            No applicants yet.
                          </Typography>
                        ) : (
                          (applicants[job.id] ?? []).map((a) => (
                            <Box
                              key={a.id}
                              sx={{ bgcolor: "action.hover", borderRadius: 2, p: 1.5 }}
                            >
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  gap: 1,
                                  flexWrap: "wrap",
                                }}
                              >
                                <Box sx={{ minWidth: 0 }}>
                                  <Typography sx={{ fontWeight: 600 }}>
                                    {a.applicant_name || "Candidate"}
                                  </Typography>
                                  {a.cover_note ? (
                                    <Typography variant="caption" color="text.secondary">
                                      {a.cover_note}
                                    </Typography>
                                  ) : null}
                                </Box>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                  <Chip
                                    size="small"
                                    color={APPLICATION_STATUS_COLOR[a.status]}
                                    label={a.status}
                                  />
                                  <TextField
                                    select
                                    size="small"
                                    value={a.status}
                                    onChange={(e) =>
                                      void changeStatus(
                                        job.id,
                                        a.id,
                                        e.target.value as ApplicationStatus,
                                      )
                                    }
                                    sx={{ minWidth: 130 }}
                                  >
                                    {STATUSES.map((s) => (
                                      <MenuItem key={s} value={s}>
                                        {s}
                                      </MenuItem>
                                    ))}
                                  </TextField>
                                </Box>
                              </Box>

                              <Box sx={{ mt: 1 }}>
                                {a.ai_score === null ? (
                                  <Button
                                    variant="text"
                                    fullWidth={false}
                                    loading={screening[a.id]}
                                    onClick={() => void screen(job.id, a.id)}
                                  >
                                    Screen with AI
                                  </Button>
                                ) : (
                                  <Box>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                                      <Chip
                                        size="small"
                                        color={
                                          a.ai_score >= 75
                                            ? "success"
                                            : a.ai_score >= 60
                                              ? "warning"
                                              : "default"
                                        }
                                        label={`AI fit ${a.ai_score}/100`}
                                      />
                                      {a.ai_details.recommendation ? (
                                        <Chip
                                          size="small"
                                          variant="outlined"
                                          label={a.ai_details.recommendation}
                                        />
                                      ) : null}
                                      {a.ai_details.mocked ? (
                                        <Typography variant="caption" color="text.disabled">
                                          mock
                                        </Typography>
                                      ) : null}
                                    </Box>
                                    {a.ai_summary ? (
                                      <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: "block" }}>
                                        {a.ai_summary}
                                      </Typography>
                                    ) : null}
                                  </Box>
                                )}
                              </Box>
                            </Box>
                          ))
                        )}
                      </Stack>
                    ) : null}
                  </CardContent>
                </Card>
              ))}
            </Stack>
          )}
        </Grid>
      </Grid>
    </DashboardShell>
  );
}
