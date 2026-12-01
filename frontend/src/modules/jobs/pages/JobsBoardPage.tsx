import { useEffect, useState } from "react";
import { Briefcase, MapPin, Search } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  EmptyState,
  HeroMark,
  HeroPanel,
  PeopleScene,
  InitialTile,
  MuiButton,
  Stack,
  Stamp,
  TextField,
  Typography,
} from "@bridgelyn/maya-kit";

import { jobsApi, type Job, type JobApplication } from "../api/jobs";

const TYPE_LABEL: Record<string, string> = {
  full_time: "Full-time",
  part_time: "Part-time",
  internship: "Internship",
  contract: "Contract",
};

const MODE_LABEL: Record<string, string> = {
  remote: "Remote",
  hybrid: "Hybrid",
  onsite: "On-site",
};

export function JobsBoardPage() {
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [mine, setMine] = useState<JobApplication[] | null>(null);
  const [skill, setSkill] = useState("");
  const [applied, setApplied] = useState<Record<string, boolean>>({});
  const [openApply, setOpenApply] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = (skillFilter = "") =>
    jobsApi
      .browse(skillFilter ? { skill: skillFilter } : undefined)
      .then(setJobs)
      .catch(() => setJobs([]));

  useEffect(() => {
    void load();
    void jobsApi
      .myApplications()
      .then((apps) => {
        setMine(apps);
        setApplied(Object.fromEntries(apps.map((a) => [a.job, true])));
      })
      .catch(() => setMine([]));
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
          ? ((err as { response?: { data?: { detail?: string } } }).response
              ?.data?.detail ??
            "We couldn't send your application. Try again in a moment.")
          : "We couldn't send your application. Try again in a moment.";
      setError(detail);
    }
  };

  const shortlisted =
    mine?.filter((a) => a.status === "shortlisted" || a.status === "hired")
      .length ?? null;

  return (
    <DashboardShell
      title="Jobs board"
      description="Browse open roles and apply with one click."
    >
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow="Open roles"
          title={
            <>
              Roles that hire on <HeroMark>proof</HeroMark>, not pedigree
            </>
          }
          description="Every application carries your Talent Passport: verified skills, projects, endorsements and scores."
          stats={[
            { label: "Open roles", value: jobs ? jobs.length : null },
            { label: "Applied", value: mine ? mine.length : null },
            { label: "Shortlisted", value: shortlisted },
          ]}
          loading={jobs === null || mine === null}
          aside={
            <PeopleScene
              seeds={["vikram-recruiter", "ananya", "rahul", "neha"]}
              badge={
                <Stamp tone="proof" onDark tilt={-3}>
                  Verified skills
                </Stamp>
              }
            />
          }
        />

        <Card>
          <CardContent
            component="form"
            onSubmit={(e: React.FormEvent) => {
              e.preventDefault();
              void load(skill.trim());
            }}
            sx={{
              display: "flex",
              gap: 1.25,
              alignItems: "center",
              p: { xs: 2, sm: 2.5 },
              "&:last-child": { pb: { xs: 2, sm: 2.5 } },
            }}
          >
            <TextField
              label="Filter by skill"
              placeholder="e.g. react, python"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              fullWidth
              size="small"
            />
            <MuiButton
              type="submit"
              variant="contained"
              startIcon={<Search size={16} aria-hidden />}
              sx={{ flexShrink: 0 }}
            >
              Filter
            </MuiButton>
          </CardContent>
        </Card>

        {error ? <Alert severity="error">{error}</Alert> : null}

        <Stack spacing={1.5}>
          {(jobs ?? []).map((job) => (
            <Card key={job.id}>
              <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                <Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
                  <InitialTile name={job.company_name} size={48} />
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 1.5,
                        flexWrap: "wrap",
                      }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          component="h2"
                          sx={{
                            fontSize: 18,
                            fontWeight: 700,
                            letterSpacing: "-0.01em",
                          }}
                        >
                          {job.title}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 1,
                            alignItems: "center",
                            mt: 0.25,
                          }}
                        >
                          <span>{job.company_name}</span>
                          {job.location ? (
                            <Box
                              component="span"
                              sx={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 0.4,
                              }}
                            >
                              <MapPin size={13} aria-hidden /> {job.location}
                            </Box>
                          ) : null}
                        </Typography>
                      </Box>
                      <Box
                        sx={{
                          display: "flex",
                          gap: 0.75,
                          flexWrap: "wrap",
                          alignItems: "flex-start",
                        }}
                      >
                        <Chip
                          size="small"
                          color="primary"
                          label={
                            TYPE_LABEL[job.employment_type] ??
                            job.employment_type
                          }
                        />
                        <Chip
                          size="small"
                          variant="outlined"
                          label={MODE_LABEL[job.work_mode] ?? job.work_mode}
                        />
                      </Box>
                    </Box>

                    {job.description ? (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 1.25 }}
                      >
                        {job.description}
                      </Typography>
                    ) : null}
                    {job.skills.length > 0 ? (
                      <Box
                        sx={{
                          mt: 1.5,
                          display: "flex",
                          flexWrap: "wrap",
                          gap: 0.75,
                        }}
                      >
                        {job.skills.map((s) => (
                          <Chip
                            key={s}
                            size="small"
                            variant="outlined"
                            label={s}
                          />
                        ))}
                      </Box>
                    ) : null}

                    <Box sx={{ mt: 2 }}>
                      {applied[job.id] ? (
                        <Stamp tone="proof">Applied</Stamp>
                      ) : openApply === job.id ? (
                        <Stack spacing={1.25}>
                          <TextField
                            label="Cover note (optional)"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            multiline
                            rows={2}
                          />
                          <Box
                            sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}
                          >
                            <Button
                              fullWidth={false}
                              onClick={() => void apply(job.id)}
                            >
                              Send application
                            </Button>
                            <Button
                              variant="text"
                              fullWidth={false}
                              onClick={() => setOpenApply(null)}
                            >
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
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))}
          {jobs !== null && jobs.length === 0 ? (
            <Card>
              <EmptyState
                icon={Briefcase}
                title={
                  skill.trim()
                    ? "No roles match that skill"
                    : "No open roles right now"
                }
                description={
                  skill.trim()
                    ? "Try a broader skill, or clear the filter to see every open role."
                    : "New roles appear here as recruiters post them."
                }
              />
            </Card>
          ) : null}
        </Stack>
      </Stack>
    </DashboardShell>
  );
}
