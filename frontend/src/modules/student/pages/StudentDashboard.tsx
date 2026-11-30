import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  CalendarClock,
  Eye,
  Trophy,
  type LucideIcon,
} from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Box,
  Card,
  CardContent,
  Grid,
  LinearProgress,
  Link as MuiLink,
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

function MetricCard({
  label,
  value,
  sub,
  icon: Icon,
  color,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: LucideIcon;
  color: string;
}) {
  return (
    <Card sx={{ height: "100%" }}>
      <CardContent>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, color }}>
          <Icon size={18} />
          <Typography variant="overline" color="text.secondary">
            {label}
          </Typography>
        </Box>
        <Typography variant="h4" sx={{ mt: 0.5, fontWeight: 700 }}>
          {value}
        </Typography>
        {sub ? (
          <Typography variant="caption" color="text.secondary">
            {sub}
          </Typography>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function StudentDashboard() {
  const [m, setM] = useState<Metrics | null>(null);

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
    >
      <Box sx={{ mb: 2, display: "flex", justifyContent: "flex-end" }}>
        <NotificationBell />
      </Box>

      {/* Performance metrics */}
      <Grid container spacing={2}>
        <Grid size={{ xs: 6, md: 3 }}>
          <MetricCard
            label="Level"
            value={xp ? xp.level : "—"}
            sub={xp ? `${xp.total_xp} XP` : undefined}
            icon={Trophy}
            color="warning.main"
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <MetricCard
            label="Rank"
            value={xp ? `#${xp.rank}` : "—"}
            sub="on the leaderboard"
            icon={Trophy}
            color="primary.main"
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <MetricCard
            label="Profile views"
            value={m ? m.profileViews : "—"}
            sub="who viewed you"
            icon={Eye}
            color="secondary.main"
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <MetricCard
            label="Applications"
            value={m ? m.activeApplications : "—"}
            sub="active"
            icon={Briefcase}
            color="error.main"
          />
        </Grid>
      </Grid>

      {/* XP progress */}
      {xp ? (
        <Card sx={{ mt: 2 }}>
          <CardContent>
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Typography variant="overline" color="text.secondary">
                Progress to level {xp.level + 1}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {xp.xp_to_next_level !== null ? `${xp.xp_to_next_level} XP to go` : "Max level"}
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={xpPct}
              sx={{ mt: 1, height: 8, borderRadius: 4 }}
            />
          </CardContent>
        </Card>
      ) : null}

      {/* Pending tasks */}
      <Card sx={{ mt: 2 }}>
        <CardContent>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
            <CalendarClock size={18} />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Needs your attention
            </Typography>
          </Box>
          {tasks.length === 0 ? (
            <Typography color="text.secondary">
              {m ? "You're all caught up." : "Loading…"}
            </Typography>
          ) : (
            <Stack divider={<Box sx={{ borderBottom: 1, borderColor: "divider" }} />}>
              {tasks.map((t) => (
                <Box
                  key={t.to + t.label}
                  component={Link}
                  to={t.to}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    py: 1.25,
                    textDecoration: "none",
                    color: "text.primary",
                    "&:hover": { color: "primary.main" },
                  }}
                >
                  <Typography variant="body2">{t.label}</Typography>
                  <ArrowRight size={16} />
                </Box>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>

      <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: "block" }}>
        Explore everything from the left navigation —{" "}
        <MuiLink component={Link} to="/jobs" underline="hover">
          jobs
        </MuiLink>
        ,{" "}
        <MuiLink component={Link} to="/feed" underline="hover">
          community
        </MuiLink>
        ,{" "}
        <MuiLink component={Link} to="/events" underline="hover">
          events
        </MuiLink>{" "}
        and more.
      </Typography>
    </DashboardShell>
  );
}
