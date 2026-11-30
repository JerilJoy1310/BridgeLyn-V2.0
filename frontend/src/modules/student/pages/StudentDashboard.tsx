import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Briefcase, CalendarClock, CircleCheck, Eye, TrendingUp, Trophy } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Box,
  Card,
  CardContent,
  EmptyState,
  Grid,
  LinearProgress,
  Link as MuiLink,
  Skeleton,
  StatTile,
  Stack,
  Typography,
} from "@bridgelyn/maya-kit";
import { NotificationBell } from "@bridgelyn/notifications";
import { gamificationApi, type MyXP } from "@bridgelyn/gamification";
import { discoveryApi } from "@bridgelyn/discovery";
import { mentorshipApi } from "@bridgelyn/mentorship";
import { jobsApi } from "@bridgelyn/jobs";
import { notificationsApi } from "@bridgelyn/notifications";
import { assessmentsApi } from "@bridgelyn/assessments";

interface Metrics {
  xp: MyXP | null;
  profileViews: number;
  upcomingSessions: number;
  activeApplications: number;
  shortlisted: number;
  unread: number;
  assessmentTaken: boolean;
}

interface Task {
  label: string;
  to: string;
}

export function StudentDashboard() {
  const [m, setM] = useState<Metrics | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const now = Date.now();
    void Promise.allSettled([
      gamificationApi.me(),
      discoveryApi.whoViewedMe(),
      mentorshipApi.mySessions(),
      jobsApi.myApplications(),
      notificationsApi.unreadCount(),
      assessmentsApi.me(),
    ]).then(([xp, views, sessions, apps, unread, assessment]) => {
      const sessionList = sessions.status === "fulfilled" ? sessions.value : [];
      const appList = apps.status === "fulfilled" ? apps.value : [];
      setM({
        xp: xp.status === "fulfilled" ? xp.value : null,
        profileViews: views.status === "fulfilled" ? views.value.total : 0,
        upcomingSessions: sessionList.filter(
          (s) =>
            (s.status === "requested" || s.status === "confirmed") &&
            new Date(s.scheduled_start).getTime() > now,
        ).length,
        activeApplications: appList.filter((a) => a.status !== "rejected").length,
        shortlisted: appList.filter((a) => a.status === "shortlisted" || a.status === "hired").length,
        unread: unread.status === "fulfilled" ? unread.value : 0,
        assessmentTaken: assessment.status === "fulfilled" && assessment.value.scores !== null,
      });
    });
  }, []);

  const tasks: Task[] = [];
  if (m) {
    if (m.upcomingSessions > 0)
      tasks.push({
        label: `${m.upcomingSessions} upcoming mentor session${m.upcomingSessions > 1 ? "s" : ""}`,
        to: "/student/mentors",
      });
    if (m.shortlisted > 0)
      tasks.push({
        label: `${m.shortlisted} application${m.shortlisted > 1 ? "s" : ""} shortlisted — follow up`,
        to: "/student/applications",
      });
    if (m.unread > 0)
      tasks.push({
        label: `${m.unread} unread notification${m.unread > 1 ? "s" : ""}`,
        to: "/notifications",
      });
    if (!m.assessmentTaken)
      tasks.push({ label: "Take your Big Five assessment", to: "/assessments" });
  }

  const xp = m?.xp;
  const xpPct =
    xp && xp.xp_to_next_level !== null
      ? Math.min(100, Math.round((xp.total_xp / (xp.total_xp + xp.xp_to_next_level)) * 100))
      : 100;

  return (
    <DashboardShell
      title="Welcome back"
      description="Your progress at a glance, and what needs your attention."
      actions={<NotificationBell />}
    >
      {/* Performance metrics — the level tile anchors the row */}
      <Grid container spacing={2}>
        <Grid size={{ xs: 6, md: 3 }}>
          <StatTile
            tone="brand"
            label="Level"
            value={xp ? xp.level : "—"}
            hint={xp ? `${xp.total_xp.toLocaleString()} XP earned` : "Earn XP to level up"}
            icon={Trophy}
            onClick={() => navigate("/leaderboard")}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <StatTile
            label="Rank"
            value={xp ? `#${xp.rank}` : "—"}
            hint="on the leaderboard"
            icon={TrendingUp}
            onClick={() => navigate("/leaderboard")}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <StatTile label="Profile views" value={m ? m.profileViews : "—"} hint="recruiters and mentors" icon={Eye} />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <StatTile
            label="Applications"
            value={m ? m.activeApplications : "—"}
            hint={m && m.shortlisted > 0 ? `${m.shortlisted} shortlisted` : "active"}
            icon={Briefcase}
            onClick={() => navigate("/student/applications")}
          />
        </Grid>
      </Grid>

      {/* XP progress */}
      {xp ? (
        <Card sx={{ mt: 2 }}>
          <CardContent>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 2 }}>
              <Typography variant="overline" color="text.secondary">
                Progress to level {xp.level + 1}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontVariantNumeric: "tabular-nums" }}>
                {xp.xp_to_next_level !== null ? `${xp.xp_to_next_level.toLocaleString()} XP to go` : "Max level"}
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={xpPct}
              aria-label={`Progress to level ${xp.level + 1}: ${xpPct}%`}
              sx={{ mt: 1.25 }}
            />
          </CardContent>
        </Card>
      ) : null}

      {/* Pending tasks */}
      <Card sx={{ mt: 2 }}>
        <CardContent sx={{ pb: tasks.length ? 1 : undefined }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
            <Box sx={{ display: "flex", color: "primary.main" }} aria-hidden>
              <CalendarClock size={18} />
            </Box>
            <Typography variant="h6" component="h2">
              Needs your attention
            </Typography>
          </Box>
          {!m ? (
            <Stack spacing={1.5} sx={{ py: 1 }} aria-busy="true" aria-label="Loading your tasks">
              <Skeleton variant="rounded" height={20} />
              <Skeleton variant="rounded" height={20} width="80%" />
              <Skeleton variant="rounded" height={20} width="60%" />
            </Stack>
          ) : tasks.length === 0 ? (
            <EmptyState
              dense
              icon={CircleCheck}
              title="You're all caught up"
              description="New sessions, shortlists and messages will show up here."
            />
          ) : (
            <Stack
              component="ul"
              sx={{ listStyle: "none", m: 0, p: 0, "& > li + li": { borderTop: 1, borderColor: "divider" } }}
            >
              {tasks.map((t) => (
                <Box component="li" key={t.to + t.label}>
                  <Box
                    component={Link}
                    to={t.to}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 2,
                      minHeight: 48,
                      px: 1,
                      mx: -1,
                      borderRadius: 1,
                      textDecoration: "none",
                      color: "text.primary",
                      "&:hover": { color: "primary.main", bgcolor: "action.hover" },
                      "&:focus-visible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 2 },
                    }}
                  >
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {t.label}
                    </Typography>
                    <ArrowRight size={16} aria-hidden />
                  </Box>
                </Box>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>

      <Typography variant="body2" color="text.secondary" sx={{ mt: 2.5 }}>
        Explore everything from the left navigation —{" "}
        <MuiLink component={Link} to="/jobs">
          jobs
        </MuiLink>
        ,{" "}
        <MuiLink component={Link} to="/feed">
          community
        </MuiLink>
        ,{" "}
        <MuiLink component={Link} to="/events">
          events
        </MuiLink>{" "}
        and more.
      </Typography>
    </DashboardShell>
  );
}
