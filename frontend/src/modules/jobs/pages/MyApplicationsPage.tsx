import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardList } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Box,
  Card,
  CardContent,
  EmptyState,
  HeroMark,
  HeroPanel,
  PeopleScene,
  MuiButton,
  Stack,
  Stamp,
  Typography,
  type StampTone,
} from "@bridgelyn/maya-kit";

import {
  jobsApi,
  type ApplicationStatus,
  type JobApplication,
} from "../api/jobs";

const STATUS: Record<
  ApplicationStatus,
  { label: string; tone: StampTone; step: number }
> = {
  applied: { label: "Applied", tone: "outline", step: 1 },
  screening: { label: "Screening", tone: "ai", step: 2 },
  shortlisted: { label: "Shortlisted", tone: "proof", step: 3 },
  hired: { label: "Hired", tone: "ink", step: 4 },
  rejected: { label: "Not this time", tone: "outline", step: 0 },
};

const STEPS = ["Applied", "Screening", "Shortlisted", "Hired"];

export function MyApplicationsPage() {
  const [apps, setApps] = useState<JobApplication[] | null>(null);

  useEffect(() => {
    void jobsApi
      .myApplications()
      .then(setApps)
      .catch(() => setApps([]));
  }, []);

  const count = (pred: (a: JobApplication) => boolean) =>
    apps ? apps.filter(pred).length : null;

  return (
    <DashboardShell
      title="My applications"
      description="Track where each application stands."
    >
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow="Your pipeline"
          title={
            <>
              Every application, <HeroMark>one place</HeroMark>
            </>
          }
          description="See where each role stands, from applied to hired. Shortlists also show up on your dashboard."
          stats={[
            { label: "Active", value: count((a) => a.status !== "rejected") },
            {
              label: "Shortlisted",
              value: count((a) => a.status === "shortlisted"),
            },
            { label: "Hired", value: count((a) => a.status === "hired") },
          ]}
          loading={apps === null}
          actions={
            <MuiButton component={Link} to="/jobs" variant="proof">
              Browse open roles
            </MuiButton>
          }
          aside={
            <PeopleScene
              seeds={["ishaan", "kavya", "dev", "neha-recruiter"]}
              badge={
                <Stamp tone="proof" onDark tilt={-3}>
                  Shortlisted
                </Stamp>
              }
            />
          }
        />

        {apps !== null && apps.length === 0 ? (
          <Card>
            <EmptyState
              art="faces"
              faces={["ishaan", "kavya", "dev"]}
              icon={ClipboardList}
              title="No applications yet"
              description="Apply to a role on the jobs board and you can follow it here, step by step."
              action={
                <MuiButton component={Link} to="/jobs" variant="contained">
                  Browse jobs
                </MuiButton>
              }
            />
          </Card>
        ) : null}

        <Stack spacing={1.5}>
          {(apps ?? []).map((a) => {
            const s = STATUS[a.status];
            return (
              <Card key={a.id}>
                <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 2,
                      flexWrap: "wrap",
                      alignItems: "flex-start",
                    }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        component="h2"
                        sx={{ fontSize: 17, fontWeight: 700 }}
                      >
                        {a.job_title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Applied{" "}
                        {new Date(a.created_at).toLocaleDateString(undefined, {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </Typography>
                    </Box>
                    <Stamp tone={s.tone}>{s.label}</Stamp>
                  </Box>
                  {a.status !== "rejected" ? (
                    <Box
                      component="ol"
                      aria-label={`Progress: ${s.label}`}
                      sx={{
                        listStyle: "none",
                        m: 0,
                        mt: 2,
                        p: 0,
                        display: "grid",
                        gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                        gap: 0.75,
                      }}
                    >
                      {STEPS.map((label, i) => {
                        const reached = s.step >= i + 1;
                        return (
                          <Box component="li" key={label} sx={{ minWidth: 0 }}>
                            <Box
                              sx={{
                                height: 6,
                                borderRadius: 3,
                                bgcolor: reached
                                  ? "primary.main"
                                  : "action.selected",
                              }}
                            />
                            <Typography
                              variant="caption"
                              sx={{
                                display: "block",
                                mt: 0.5,
                                fontWeight: reached ? 700 : 500,
                                color: reached
                                  ? "text.primary"
                                  : "text.secondary",
                              }}
                              noWrap
                            >
                              {label}
                            </Typography>
                          </Box>
                        );
                      })}
                    </Box>
                  ) : null}
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      </Stack>
    </DashboardShell>
  );
}
