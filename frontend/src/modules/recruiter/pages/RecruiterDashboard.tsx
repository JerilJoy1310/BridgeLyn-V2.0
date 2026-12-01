import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, Briefcase, MessagesSquare, Search, type LucideIcon } from "lucide-react";

import { DashboardShell, useAppSelector } from "@bridgelyn/auth";
import { discoveryApi, type Candidate } from "@bridgelyn/discovery";
import { jobsApi, type Job } from "@bridgelyn/jobs";
import {
  Box,
  Card,
  CardContent,
  EmptyState,
  Grid,
  HeroMark,
  HeroPanel,
  InitialTile,
  MuiButton,
  PeopleScene,
  PersonAvatar,
  SectionCard,
  Stack,
  Stamp,
  Typography,
} from "@bridgelyn/maya-kit";
import { NotificationBell } from "@bridgelyn/notifications";

const QUICK: { to: string; icon: LucideIcon; title: string; body: string }[] = [
  { to: "/recruiter/talent", icon: Search, title: "Find talent", body: "Search verified profiles by skill or name." },
  { to: "/jobs", icon: Briefcase, title: "Browse all jobs", body: "See the full board across companies." },
  { to: "/feed", icon: MessagesSquare, title: "Community feed", body: "Follow what students are building." },
];

function rowSx(first: boolean) {
  return {
    display: "flex",
    gap: 1.5,
    alignItems: "center",
    px: { xs: 2.5, sm: 3 },
    py: 1.75,
    borderTop: first ? 0 : 1,
    borderColor: "divider",
    color: "inherit",
    textDecoration: "none",
    "&:hover": { bgcolor: "action.hover" },
  } as const;
}

export function RecruiterDashboard(): React.ReactNode {
  const user = useAppSelector((state) => state.auth.user);
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [talent, setTalent] = useState<Candidate[] | null>(null);

  useEffect(() => {
    void jobsApi
      .myJobs()
      .then(setJobs)
      .catch(() => setJobs([]));
    void discoveryApi
      .search({ verified: true })
      .then(setTalent)
      .catch(() => setTalent([]));
  }, []);

  const list = jobs ?? [];
  const open = list.filter((j) => j.is_open);
  const applicants = list.reduce((sum, j) => sum + j.application_count, 0);
  const name = user?.full_name?.split(" ")[0] || "there";

  return (
    <DashboardShell
      title="Recruiter home"
      description="Post roles, screen candidates and build your pipeline."
      actions={<NotificationBell />}
    >
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow="Recruiter desk"
          title={
            applicants > 0 ? (
              <>
                <HeroMark>{applicants}</HeroMark> {applicants === 1 ? "person has" : "people have"} applied to your
                roles
              </>
            ) : (
              <>
                Hi {name}. Hire on <HeroMark>proof</HeroMark>, not pedigree.
              </>
            )
          }
          description="Every student here carries verified skills, projects and scores. Post a role and screen applicants with AI in one click."
          stats={[
            { label: "Open roles", value: jobs ? open.length : null },
            { label: "Applicants", value: jobs ? applicants : null },
            { label: "Closed roles", value: jobs ? list.length - open.length : null },
            // Search returns one page of 20, so say "20+" rather than a capped count.
            { label: "Verified talent", value: talent ? (talent.length >= 20 ? "20+" : talent.length) : null },
          ]}
          loading={jobs === null}
          actions={
            <>
              <MuiButton component={Link} to="/recruiter/jobs" variant="proof">
                Post a role
              </MuiButton>
              <MuiButton component={Link} to="/recruiter/talent" variant="onDark">
                Find talent
              </MuiButton>
            </>
          }
          aside={
            <PeopleScene
              seeds={["meera", "rohan", user?.full_name || user?.email || "recruiter", "aisha", "vikram"]}
              label="You with the candidates in your pipeline"
              badge={
                <Stamp tone="proof" onDark tilt={-3}>
                  Hiring
                </Stamp>
              }
            />
          }
        />

        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, lg: 7 }}>
            <SectionCard
              title="Your roles"
              icon={Briefcase}
              flush
              action={
                list.length ? (
                  <MuiButton
                    component={Link}
                    to="/recruiter/jobs"
                    size="small"
                    endIcon={<ArrowRight size={14} aria-hidden />}
                  >
                    Manage
                  </MuiButton>
                ) : undefined
              }
            >
              {jobs !== null && list.length === 0 ? (
                <EmptyState
                  dense
                  icon={Briefcase}
                  title="No roles posted yet"
                  description="Post your first role and verified students can apply today."
                  action={
                    <MuiButton component={Link} to="/recruiter/jobs" variant="contained">
                      Post a role
                    </MuiButton>
                  }
                />
              ) : (
                <Stack component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
                  {list.slice(0, 6).map((j, i) => (
                    <li key={j.id}>
                      <Box component={Link} to="/recruiter/jobs" sx={rowSx(i === 0)}>
                        <InitialTile name={j.title} size={40} />
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography sx={{ fontWeight: 700 }} noWrap>
                            {j.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" noWrap>
                            {j.application_count} {j.application_count === 1 ? "applicant" : "applicants"}
                            {j.location ? ` · ${j.location}` : ""}
                          </Typography>
                        </Box>
                        <Stamp tone={j.is_open ? "proof" : "outline"}>{j.is_open ? "Open" : "Closed"}</Stamp>
                      </Box>
                    </li>
                  ))}
                </Stack>
              )}
            </SectionCard>
          </Grid>

          <Grid size={{ xs: 12, lg: 5 }}>
            <Stack spacing={2.5}>
              <SectionCard
                title="Verified talent"
                subtitle="Students with at least one verified badge."
                icon={BadgeCheck}
                flush
              >
                {talent !== null && talent.length === 0 ? (
                  <EmptyState
                    dense
                    art="faces"
                    title="No verified profiles yet"
                    description="As students verify their skills and projects, they show up here."
                  />
                ) : (
                  <Stack component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
                    {(talent ?? []).slice(0, 4).map((c, i) => (
                      <li key={c.user_id}>
                        <Box component={Link} to="/recruiter/talent" sx={rowSx(i === 0)}>
                          <PersonAvatar seed={c.full_name || c.user_id} size={40} />
                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Typography sx={{ fontWeight: 700 }} noWrap>
                              {c.full_name || "Candidate"}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" noWrap>
                              {[c.institution, c.skills.slice(0, 2).join(", ")].filter(Boolean).join(" · ") ||
                                "Profile in progress"}
                            </Typography>
                          </Box>
                          <Box component="span" sx={{ display: "flex", color: "primary.main" }} aria-hidden>
                            <BadgeCheck size={18} />
                          </Box>
                        </Box>
                      </li>
                    ))}
                  </Stack>
                )}
              </SectionCard>

              {QUICK.map((q) => (
                <Card
                  key={q.to}
                  component={Link}
                  to={q.to}
                  sx={{
                    textDecoration: "none",
                    transition: "transform .15s, box-shadow .15s",
                    "&:hover": { transform: "translateY(-2px)", boxShadow: 3 },
                  }}
                >
                  <CardContent sx={{ display: "flex", gap: 1.75, alignItems: "center", p: 2.5, "&:last-child": { pb: 2.5 } }}>
                    <Box
                      aria-hidden
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: "12px",
                        bgcolor: "action.selected",
                        color: "primary.main",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <q.icon size={20} />
                    </Box>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography sx={{ fontWeight: 700 }}>{q.title}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {q.body}
                      </Typography>
                    </Box>
                    <ArrowRight size={18} aria-hidden />
                  </CardContent>
                </Card>
              ))}
            </Stack>
          </Grid>
        </Grid>
      </Stack>
    </DashboardShell>
  );
}
