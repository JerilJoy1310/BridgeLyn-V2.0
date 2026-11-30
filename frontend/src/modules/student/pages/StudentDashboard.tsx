import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, BadgeCheck, CalendarClock, CircleCheck, Sparkles } from "lucide-react";

import { DashboardShell, useAppSelector } from "@bridgelyn/auth";
import {
  Box,
  Card,
  CardContent,
  EmptyState,
  Grid,
  MuiButton,
  PassportCard,
  PersonAvatar,
  RouteTrack,
  Skeleton,
  Stack,
  Typography,
  brand,
  type PassportStamp,
  type RouteStation,
} from "@bridgelyn/maya-kit";
import { NotificationBell, notificationsApi } from "@bridgelyn/notifications";
import { gamificationApi, type MyXP } from "@bridgelyn/gamification";
import { discoveryApi } from "@bridgelyn/discovery";
import { mentorshipApi, type MentorSession } from "@bridgelyn/mentorship";
import { jobsApi } from "@bridgelyn/jobs";
import { assessmentsApi } from "@bridgelyn/assessments";
import { atsApi, type ResumeAnalysis } from "@bridgelyn/ats";
import { verificationApi, type VerificationKind } from "@bridgelyn/verification";
import { joApi, type CareerRoadmap } from "@bridgelyn/jo-ai";

interface DashboardData {
  xp: MyXP | null;
  /** XP from awards in the last 7 days. */
  xpThisWeek: number | null;
  profileViews: number | null;
  nextSession: MentorSession | null;
  upcomingSessions: number;
  activeApplications: number;
  shortlisted: number;
  unread: number;
  assessmentTaken: boolean;
  latestAts: ResumeAnalysis | null;
  badges: VerificationKind[];
  roadmap: CareerRoadmap | null;
}

interface Task {
  label: string;
  hint: string;
  to: string;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const BADGE_LABEL: Record<VerificationKind, string> = {
  identity: "Verified · Identity",
  professional: "Verified · Professional",
  skill: "Verified · Skill",
  project: "Verified · Project",
};

function value<T>(r: PromiseSettledResult<T>): T | null {
  return r.status === "fulfilled" ? r.value : null;
}

/** "BL-3F9A2C" — a short, stable display ID derived from the real user id. */
function passportIdFor(userId: string | undefined): string | undefined {
  if (!userId) return undefined;
  return `BL-${userId.replace(/-/g, "").slice(0, 6).toUpperCase()}`;
}

function routeFrom(roadmap: CareerRoadmap): RouteStation[] {
  let week = 1;
  return roadmap.payload.milestones.map((m, i) => {
    const station: RouteStation = { label: m.title, caption: `W${week}`, state: i === 0 ? "current" : "next" };
    week += Math.max(1, Math.round(m.estimated_weeks));
    return station;
  });
}

export function StudentDashboard() {
  const [d, setD] = useState<DashboardData | null>(null);
  const navigate = useNavigate();
  const user = useAppSelector((s) => s.auth.user);

  useEffect(() => {
    const now = Date.now();
    void Promise.allSettled([
      gamificationApi.me(),
      discoveryApi.whoViewedMe(),
      mentorshipApi.mySessions(),
      jobsApi.myApplications(),
      notificationsApi.unreadCount(),
      assessmentsApi.me(),
      atsApi.history(),
      verificationApi.badges(),
      joApi.latestRoadmap(),
    ]).then(([xp, views, sessions, apps, unread, assessment, ats, badges, roadmap]) => {
      const upcoming = (value(sessions) ?? [])
        .filter(
          (s) =>
            (s.status === "requested" || s.status === "confirmed") && new Date(s.scheduled_start).getTime() > now,
        )
        .sort((a, b) => new Date(a.scheduled_start).getTime() - new Date(b.scheduled_start).getTime());
      const appList = value(apps) ?? [];
      const assessmentValue = value(assessment);
      const myXp = value(xp);
      setD({
        xp: myXp,
        xpThisWeek: myXp
          ? myXp.recent_awards
              .filter((a) => now - new Date(a.created_at).getTime() < WEEK_MS)
              .reduce((sum, a) => sum + a.points, 0)
          : null,
        profileViews: value(views)?.total ?? null,
        nextSession: upcoming[0] ?? null,
        upcomingSessions: upcoming.length,
        activeApplications: appList.filter((a) => a.status !== "rejected").length,
        shortlisted: appList.filter((a) => a.status === "shortlisted" || a.status === "hired").length,
        unread: value(unread) ?? 0,
        assessmentTaken: assessmentValue !== null && assessmentValue.scores !== null,
        latestAts: value(ats)?.results[0] ?? null,
        badges: value(badges) ?? [],
        roadmap: value(roadmap),
      });
    });
  }, []);

  const loading = d === null;
  const xp = d?.xp ?? null;
  const levelProgress =
    xp && xp.xp_to_next_level !== null ? (xp.total_xp / (xp.total_xp + xp.xp_to_next_level)) * 100 : xp ? 100 : null;
  const xpThisWeek = d?.xpThisWeek ?? null;

  const stamps: PassportStamp[] = [];
  if (d) {
    d.badges.forEach((kind) => stamps.push({ label: BADGE_LABEL[kind], tone: "proof" }));
    if (d.latestAts) stamps.push({ label: `ATS ${Math.round(d.latestAts.ats_compatibility)}`, tone: "outline" });
    if (d.assessmentTaken) stamps.push({ label: "Assessed · Big Five", tone: "ai" });
  }

  const tasks: Task[] = [];
  if (d) {
    if (d.shortlisted > 0)
      tasks.push({
        label: `${d.shortlisted} application${d.shortlisted > 1 ? "s" : ""} shortlisted`,
        hint: "Follow up with the recruiter",
        to: "/student/applications",
      });
    if (d.unread > 0)
      tasks.push({
        label: `${d.unread} unread notification${d.unread > 1 ? "s" : ""}`,
        hint: "Mentions, endorsements and updates",
        to: "/notifications",
      });
    if (!d.assessmentTaken)
      tasks.push({ label: "Take your Big Five assessment", hint: "Helps Jo match you to roles and mentors", to: "/assessments" });
    if (d.badges.length === 0)
      tasks.push({ label: "Get verified", hint: "Add a credential recruiters can trust", to: "/verification" });
    if (!d.latestAts)
      tasks.push({ label: "Check your résumé with ATS", hint: "See how it scores for your target role", to: "/student/ats" });
  }

  const firstName = user?.full_name.trim().split(/\s+/)[0];
  const track = d?.roadmap?.target_role ?? d?.latestAts?.target_role ?? null;

  return (
    <DashboardShell
      title={firstName ? `Welcome back, ${firstName}` : "Welcome back"}
      description={
        track ? `Working towards ${track}. Here's your proof so far and what's next.` : "Your proof so far, and what's next."
      }
      actions={<NotificationBell />}
    >
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 7 }}>
          <PassportCard
            name={user?.full_name || "Your passport"}
            avatarSeed={user?.id}
            passportId={passportIdFor(user?.id)}
            track={track}
            level={xp?.level ?? null}
            totalXp={xp?.total_xp ?? null}
            levelProgress={levelProgress}
            xpToNext={xp?.xp_to_next_level ?? null}
            stamps={stamps}
            loading={loading}
            actions={
              d && d.badges.length === 0 ? (
                <MuiButton
                  component={Link}
                  to="/verification"
                  size="small"
                  startIcon={<BadgeCheck size={16} aria-hidden />}
                  sx={{ bgcolor: brand.proof, color: brand.ink, "&:hover": { bgcolor: "#FFD15C" } }}
                >
                  Get verified
                </MuiButton>
              ) : undefined
            }
          />
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
              <Typography variant="overline" color="text.secondary" component="h2">
                This week
              </Typography>
              <Box
                component="dl"
                sx={{
                  m: 0,
                  mt: 1.5,
                  display: "grid",
                  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  gap: 2.5,
                  "& dd": { m: 0, mt: 0.5, fontSize: { xs: 26, sm: 30 }, fontWeight: 800, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" },
                  "& dt": { fontSize: 13, color: "text.secondary" },
                }}
              >
                <Box>
                  <dt>XP earned</dt>
                  <Box component="dd" sx={{ color: "success.main" }}>
                    {loading ? <Skeleton width={60} /> : xpThisWeek === null ? "—" : `+${xpThisWeek.toLocaleString()}`}
                  </Box>
                </Box>
                <Box>
                  <dt>ATS score</dt>
                  <dd>{loading ? <Skeleton width={50} /> : d.latestAts ? Math.round(d.latestAts.ats_compatibility) : "—"}</dd>
                </Box>
                <Box>
                  <dt>Profile views</dt>
                  <dd>{loading ? <Skeleton width={50} /> : (d.profileViews ?? "—")}</dd>
                </Box>
                <Box>
                  <dt>Leaderboard</dt>
                  <dd>{loading ? <Skeleton width={60} /> : xp ? `#${xp.rank}` : "—"}</dd>
                </Box>
              </Box>
              {xp && xp.recent_awards.length > 0 ? (
                <Stack component="ul" spacing={0.75} sx={{ listStyle: "none", m: 0, mt: 2.5, p: 0, pt: 2, borderTop: 1, borderColor: "divider" }}>
                  {xp.recent_awards.slice(0, 3).map((a) => (
                    <Box component="li" key={`${a.created_at}-${a.reason}`} sx={{ display: "flex", gap: 1.25, alignItems: "baseline", minWidth: 0 }}>
                      <Typography component="span" sx={{ fontSize: 13, fontWeight: 800, fontVariantNumeric: "tabular-nums", color: "success.main", flexShrink: 0 }}>
                        +{a.points}
                      </Typography>
                      <Typography component="span" variant="body2" noWrap sx={{ minWidth: 0 }}>
                        {a.reason}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              ) : null}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={12}>
          <Card>
            <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
              <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.5, flexWrap: "wrap", mb: 2.5 }}>
                <Typography variant="h6" component="h2">
                  Your route
                </Typography>
                {d?.roadmap ? (
                  <Typography variant="body2" color="text.secondary">
                    {d.roadmap.target_role} · built by Jo
                  </Typography>
                ) : null}
                {d?.roadmap ? (
                  <MuiButton component={Link} to="/student/jo" size="small" color="secondary" sx={{ ml: "auto" }}>
                    Open Jo
                  </MuiButton>
                ) : null}
              </Box>
              {loading ? (
                <Skeleton variant="rounded" height={88} />
              ) : d.roadmap && d.roadmap.payload.milestones.length > 0 ? (
                <RouteTrack stations={routeFrom(d.roadmap)} currentLabel="Start here" />
              ) : (
                <EmptyState
                  dense
                  icon={Sparkles}
                  title="Jo hasn't planned your route yet"
                  description="Tell Jo the role you want and it builds a week-by-week roadmap from your skills."
                  action={
                    <MuiButton component={Link} to="/student/jo" variant="contained" color="secondary">
                      Plan my route with Jo
                    </MuiButton>
                  }
                />
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent sx={{ p: { xs: 2.5, sm: 3 }, pb: tasks.length ? 1.5 : undefined }}>
              <Typography variant="h6" component="h2" sx={{ mb: 1 }}>
                Up next
              </Typography>
              {loading ? (
                <Stack spacing={1.5} sx={{ py: 1 }} aria-busy="true" aria-label="Loading your next steps">
                  <Skeleton variant="rounded" height={20} />
                  <Skeleton variant="rounded" height={20} width="80%" />
                  <Skeleton variant="rounded" height={20} width="60%" />
                </Stack>
              ) : tasks.length === 0 ? (
                <EmptyState
                  dense
                  icon={CircleCheck}
                  title="You're all caught up"
                  description="New shortlists, messages and suggestions will show up here."
                />
              ) : (
                <Stack component="ul" sx={{ listStyle: "none", m: 0, p: 0, "& > li + li": { borderTop: 1, borderColor: "divider" } }}>
                  {tasks.map((t) => (
                    <Box component="li" key={t.to + t.label}>
                      <Box
                        component={Link}
                        to={t.to}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 2,
                          minHeight: 56,
                          px: 1,
                          mx: -1,
                          borderRadius: 1.25,
                          textDecoration: "none",
                          color: "text.primary",
                          "&:hover": { bgcolor: "action.hover" },
                          "&:focus-visible": { outline: "2px solid", outlineColor: "secondary.main", outlineOffset: 2 },
                        }}
                      >
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {t.label}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {t.hint}
                          </Typography>
                        </Box>
                        <ArrowRight size={16} aria-hidden />
                      </Box>
                    </Box>
                  ))}
                </Stack>
              )}
              <MuiButton
                component={Link}
                to="/student/jo"
                color="secondary"
                startIcon={<Sparkles size={16} aria-hidden />}
                sx={{ mt: 1.5, ml: -1 }}
              >
                Ask Jo what to do next
              </MuiButton>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent sx={{ p: { xs: 2.5, sm: 3 }, height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column" }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box sx={{ display: "flex", color: "secondary.main" }} aria-hidden>
                  <CalendarClock size={18} />
                </Box>
                <Typography variant="h6" component="h2">
                  Mentor session
                </Typography>
              </Box>
              {loading ? (
                <Skeleton variant="rounded" height={72} sx={{ mt: 2 }} />
              ) : d.nextSession ? (
                <>
                  <Typography sx={{ mt: 1.5, fontSize: 12.5, fontWeight: 700, color: "text.secondary", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    {new Date(d.nextSession.scheduled_start).toLocaleString(undefined, {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                      hour: "numeric",
                      minute: "2-digit",
                    })}{" "}
                    · {d.nextSession.duration_minutes} min
                  </Typography>
                  <Typography sx={{ mt: 0.75, fontWeight: 600, fontSize: 17 }}>{d.nextSession.topic || "Mentor session"}</Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, mt: 1 }}>
                    <PersonAvatar seed={d.nextSession.mentor_name} size={36} tone="jo" />
                    <Typography variant="body2" color="text.secondary">
                      with {d.nextSession.mentor_name}
                      {d.upcomingSessions > 1 ? ` · ${d.upcomingSessions - 1} more booked` : ""}
                    </Typography>
                  </Box>
                  <MuiButton component={Link} to="/student/mentors" variant="contained" sx={{ mt: "auto", alignSelf: "flex-start" }}>
                    View session
                  </MuiButton>
                </>
              ) : (
                <>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                    Nothing booked. A session with a verified mentor earns XP and can lead to an endorsement.
                  </Typography>
                  <MuiButton component={Link} to="/student/mentors" variant="contained" sx={{ mt: 2, alignSelf: "flex-start" }}>
                    Find a mentor
                  </MuiButton>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
        {d && d.activeApplications > 0 ? (
          <>
            {d.activeApplications} active application{d.activeApplications > 1 ? "s" : ""} ·{" "}
            <Box
              component="button"
              type="button"
              onClick={() => navigate("/student/applications")}
              sx={{ p: 0, border: 0, bgcolor: "transparent", font: "inherit", color: "secondary.main", fontWeight: 600, cursor: "pointer", minHeight: 44 }}
            >
              view applications
            </Box>
          </>
        ) : (
          "Everything else lives in the left navigation: jobs, community, events and more."
        )}
      </Typography>
    </DashboardShell>
  );
}
