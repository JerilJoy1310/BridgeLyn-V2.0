import { useEffect, useState } from "react";
import { Briefcase, ChevronDown, PenLine, Sparkles, Users } from "lucide-react";

import { DashboardShell, useAppSelector } from "@bridgelyn/auth";
import {
  Box,
  Button,
  Card,
  EmptyState,
  Grid,
  HeroMark,
  HeroPanel,
  InitialTile,
  MenuItem,
  MuiButton,
  PeopleScene,
  PersonAvatar,
  SectionCard,
  Skeleton,
  Stack,
  Stamp,
  TextField,
  Typography,
  type StampTone,
} from "@bridgelyn/maya-kit";

import {
  jobsApi,
  type ApplicationStatus,
  type EmploymentType,
  type Job,
  type JobApplication,
} from "../api/jobs";

// The stages a recruiter moves people through, and how each one is stamped.
const STAGES: Record<ApplicationStatus, { label: string; tone: StampTone }> = {
  applied: { label: "Applied", tone: "outline" },
  screening: { label: "Screening", tone: "ai" },
  shortlisted: { label: "Shortlisted", tone: "proof" },
  hired: { label: "Hired", tone: "ink" },
  rejected: { label: "Rejected", tone: "outline" },
};
const STAGE_ORDER: ApplicationStatus[] = ["applied", "screening", "shortlisted", "hired", "rejected"];

const TYPE_LABEL: Record<EmploymentType, string> = {
  full_time: "Full-time",
  part_time: "Part-time",
  internship: "Internship",
  contract: "Contract",
};

const EMPTY_FORM = { title: "", description: "", location: "", employment_type: "full_time" as EmploymentType, skills: "" };

export function RecruiterJobsPage() {
  const user = useAppSelector((state) => state.auth.user);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const [openJob, setOpenJob] = useState<string | null>(null);
  const [applicants, setApplicants] = useState<Record<string, JobApplication[]>>({});
  const [screening, setScreening] = useState<Record<string, boolean>>({});

  const refresh = () =>
    jobsApi
      .myJobs()
      .then(setJobs)
      .catch(() => setJobs([]))
      .finally(() => setLoaded(true));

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
        skills: form.skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setForm(EMPTY_FORM);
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
    const list = await jobsApi.applicants(jobId).catch(() => [] as JobApplication[]);
    setApplicants((prev) => ({ ...prev, [jobId]: list }));
  };

  const replace = (jobId: string, updated: JobApplication) =>
    setApplicants((prev) => ({
      ...prev,
      [jobId]: (prev[jobId] ?? []).map((a) => (a.id === updated.id ? updated : a)),
    }));

  const changeStatus = async (jobId: string, appId: string, status: ApplicationStatus) => {
    replace(jobId, await jobsApi.setStatus(appId, status));
  };

  const screen = async (jobId: string, appId: string) => {
    setScreening((prev) => ({ ...prev, [appId]: true }));
    try {
      replace(jobId, await jobsApi.screen(appId));
    } finally {
      setScreening((prev) => ({ ...prev, [appId]: false }));
    }
  };

  const open = jobs.filter((j) => j.is_open);
  const total = jobs.reduce((sum, j) => sum + j.application_count, 0);

  return (
    <DashboardShell title="Post & manage jobs" description="Publish roles and move candidates through your pipeline.">
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow="Hiring pipeline"
          title={
            total > 0 ? (
              <>
                <HeroMark>{total}</HeroMark> {total === 1 ? "applicant" : "applicants"} across {open.length} open{" "}
                {open.length === 1 ? "role" : "roles"}
              </>
            ) : jobs.length > 0 ? (
              <>
                Your roles are live. <HeroMark>Applicants</HeroMark> land here.
              </>
            ) : (
              <>
                Post a role. Let <HeroMark>proof</HeroMark> do the shortlisting.
              </>
            )
          }
          description="Screen each applicant with AI for a fit score and a short summary, then move them through the stages."
          stats={[
            { label: "Open roles", value: open.length },
            { label: "Applicants", value: total },
            { label: "Closed roles", value: jobs.length - open.length },
          ]}
          loading={!loaded}
          aside={
            <PeopleScene
              seeds={["sana", "aditya", user?.full_name || user?.email || "recruiter", "ishita"]}
              label="Candidates applying to your roles"
              badge={
                <Stamp tone="ai" onDark tilt={-3}>
                  AI screening
                </Stamp>
              }
            />
          }
        />

        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, lg: 4 }} sx={{ order: { xs: jobs.length ? 2 : 1, lg: 1 } }}>
            <SectionCard
              title="Post a role"
              subtitle="It goes on the jobs board straight away."
              icon={PenLine}
              sx={{ position: { lg: "sticky" }, top: { lg: 88 }, height: "auto" }}
            >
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
                  onChange={(e) => setForm((f) => ({ ...f, employment_type: e.target.value as EmploymentType }))}
                >
                  {(Object.keys(TYPE_LABEL) as EmploymentType[]).map((t) => (
                    <MenuItem key={t} value={t}>
                      {TYPE_LABEL[t]}
                    </MenuItem>
                  ))}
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
            </SectionCard>
          </Grid>

          <Grid size={{ xs: 12, lg: 8 }} sx={{ order: { xs: jobs.length ? 1 : 2, lg: 2 } }}>
            {loaded && jobs.length === 0 ? (
              <SectionCard>
                <EmptyState
                  art="faces"
                  faces={["sana", "aditya", "ishita"]}
                  title="No roles posted yet"
                  description="Post your first role and verified students can apply to it today."
                />
              </SectionCard>
            ) : (
              <Stack spacing={2}>
                {jobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    expanded={openJob === job.id}
                    applicants={applicants[job.id]}
                    screening={screening}
                    onToggle={() => void toggleApplicants(job.id)}
                    onStatus={(appId, status) => void changeStatus(job.id, appId, status)}
                    onScreen={(appId) => void screen(job.id, appId)}
                  />
                ))}
              </Stack>
            )}
          </Grid>
        </Grid>
      </Stack>
    </DashboardShell>
  );
}

function JobCard({
  job,
  expanded,
  applicants,
  screening,
  onToggle,
  onStatus,
  onScreen,
}: {
  job: Job;
  expanded: boolean;
  applicants: JobApplication[] | undefined;
  screening: Record<string, boolean>;
  onToggle: () => void;
  onStatus: (appId: string, status: ApplicationStatus) => void;
  onScreen: (appId: string) => void;
}) {
  const meta = [job.location, TYPE_LABEL[job.employment_type]].filter(Boolean).join(" · ");
  return (
    <Card>
      <Box sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Box sx={{ display: "flex", gap: 1.75, alignItems: "flex-start" }}>
          <InitialTile name={job.title} size={44} />
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
              <Typography component="h2" sx={{ fontWeight: 800, fontSize: 18, letterSpacing: "-0.01em" }}>
                {job.title}
              </Typography>
              <Stamp tone={job.is_open ? "proof" : "outline"}>{job.is_open ? "Open" : "Closed"}</Stamp>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              {meta}
            </Typography>
            {job.skills.length > 0 ? (
              <Box sx={{ mt: 1, display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                {job.skills.slice(0, 6).map((s) => (
                  <Stamp key={s} tone="outline">
                    {s}
                  </Stamp>
                ))}
              </Box>
            ) : null}
          </Box>
        </Box>

        <Box sx={{ mt: 2, display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
          <MuiButton
            variant="outlined"
            onClick={onToggle}
            aria-expanded={expanded}
            startIcon={<Users size={16} aria-hidden />}
            endIcon={
              <Box
                component="span"
                sx={{ display: "flex", transition: "transform .2s", transform: expanded ? "rotate(180deg)" : "none" }}
              >
                <ChevronDown size={16} aria-hidden />
              </Box>
            }
            sx={{ minHeight: 44 }}
          >
            {expanded ? "Hide" : "View"} {job.application_count}{" "}
            {job.application_count === 1 ? "applicant" : "applicants"}
          </MuiButton>
        </Box>
      </Box>

      {expanded ? (
        <Box sx={{ borderTop: 1, borderColor: "divider" }}>
          {applicants === undefined ? (
            <Stack spacing={1} sx={{ p: { xs: 2.5, sm: 3 } }}>
              <Skeleton height={56} />
              <Skeleton height={56} />
            </Stack>
          ) : applicants.length === 0 ? (
            <EmptyState
              dense
              icon={Briefcase}
              title="No applicants yet"
              description="Students see this role on the jobs board now. New applicants appear here."
            />
          ) : (
            <Stack component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
              {applicants.map((a, i) => (
                <ApplicantRow
                  key={a.id}
                  a={a}
                  first={i === 0}
                  screening={Boolean(screening[a.id])}
                  onStatus={(status) => onStatus(a.id, status)}
                  onScreen={() => onScreen(a.id)}
                />
              ))}
            </Stack>
          )}
        </Box>
      ) : null}
    </Card>
  );
}

function ApplicantRow({
  a,
  first,
  screening,
  onStatus,
  onScreen,
}: {
  a: JobApplication;
  first: boolean;
  screening: boolean;
  onStatus: (status: ApplicationStatus) => void;
  onScreen: () => void;
}) {
  const stage = STAGES[a.status];
  return (
    <Box
      component="li"
      sx={{ px: { xs: 2.5, sm: 3 }, py: 2, borderTop: first ? 0 : 1, borderColor: "divider", bgcolor: "action.hover" }}
    >
      <Box sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
        <PersonAvatar seed={a.applicant_name || a.applicant} size={40} />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
            <Typography sx={{ fontWeight: 700 }}>{a.applicant_name || "Candidate"}</Typography>
            <Stamp tone={stage.tone}>{stage.label}</Stamp>
          </Box>
          {a.cover_note ? (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 0.25, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}
            >
              {a.cover_note}
            </Typography>
          ) : null}
        </Box>
      </Box>

      <Box sx={{ mt: 1.5, pl: { sm: 6.5 }, display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
        <TextField
          select
          size="small"
          label="Stage"
          value={a.status}
          onChange={(e) => onStatus(e.target.value as ApplicationStatus)}
          sx={{ minWidth: 150, "& .MuiInputBase-root": { minHeight: 44 } }}
        >
          {STAGE_ORDER.map((s) => (
            <MenuItem key={s} value={s}>
              {STAGES[s].label}
            </MenuItem>
          ))}
        </TextField>
        {a.ai_score === null ? (
          <MuiButton
            onClick={onScreen}
            loading={screening}
            startIcon={<Sparkles size={16} aria-hidden />}
            sx={{ minHeight: 44, color: "secondary.main" }}
          >
            Screen with AI
          </MuiButton>
        ) : null}
      </Box>

      {a.ai_score !== null ? <AiFit a={a} /> : null}
    </Box>
  );
}

function AiFit({ a }: { a: JobApplication }) {
  const score = a.ai_score ?? 0;
  return (
    <Box sx={{ mt: 1.5, ml: { sm: 6.5 }, p: 1.75, borderRadius: "12px", bgcolor: "background.paper", border: 1, borderColor: "divider" }}>
      <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
        <Stamp tone="ai" icon={<Sparkles size={12} aria-hidden />}>
          AI fit {score}/100
        </Stamp>
        {a.ai_details.recommendation ? <Stamp tone="outline">{a.ai_details.recommendation}</Stamp> : null}
        {a.ai_details.mocked ? (
          <Typography variant="caption" color="text.secondary">
            Sample result
          </Typography>
        ) : null}
      </Box>
      <Box
        role="meter"
        aria-label="AI fit score"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score}
        sx={{ mt: 1.25, height: 6, borderRadius: 3, bgcolor: "action.selected", overflow: "hidden" }}
      >
        <Box sx={{ width: `${score}%`, height: "100%", bgcolor: score >= 75 ? "primary.main" : "secondary.main" }} />
      </Box>
      {a.ai_summary ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {a.ai_summary}
        </Typography>
      ) : null}
    </Box>
  );
}
