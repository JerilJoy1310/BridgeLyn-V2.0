import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  Inbox,
  MessagesSquare,
  Search,
  Trophy,
} from "lucide-react";

import { DashboardShell, useAppSelector } from "@bridgelyn/auth";
import { gamificationApi, type MyXP } from "@bridgelyn/gamification";
import {
  Box,
  Card,
  CardContent,
  EmptyState,
  firstName,
  Grid,
  HeroMark,
  HeroPanel,
  PeopleScene,
  Link as MuiLink,
  MuiButton,
  PersonAvatar,
  SectionCard,
  Stack,
  Stamp,
  Typography,
  useTranslation,
} from "@bridgelyn/maya-kit";
import {
  mentorshipApi,
  type AvailabilityWindow,
  type MentorSession,
} from "@bridgelyn/mentorship";
import { MentorLearnCard } from "@bridgelyn/learn";
import { NotificationBell } from "@bridgelyn/notifications";

function when(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

function SessionRow({ s, first }: { s: MentorSession; first: boolean }) {
  return (
    <Box
      component="li"
      sx={{
        display: "flex",
        gap: 1.5,
        alignItems: "center",
        px: { xs: 2.5, sm: 3 },
        py: 1.75,
        borderTop: first ? 0 : 1,
        borderColor: "divider",
      }}
    >
      <PersonAvatar seed={s.student_name || s.id} size={40} />
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography sx={{ fontWeight: 700 }} noWrap>
          {s.topic}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {s.student_name || "A student"} · {when(s.scheduled_start)} ·{" "}
          {s.duration_minutes} min
        </Typography>
      </Box>
      {s.status === "confirmed" && s.meeting_url ? (
        <MuiLink
          href={s.meeting_url}
          target="_blank"
          rel="noreferrer"
          sx={{ fontWeight: 700, fontSize: 14, whiteSpace: "nowrap" }}
        >
          Join
        </MuiLink>
      ) : null}
    </Box>
  );
}

export function MentorDashboard(): React.ReactNode {
  const { t } = useTranslation();
  const user = useAppSelector((state) => state.auth.user);
  const quick = [
    { to: "/mentor/sessions", icon: CalendarClock, title: t("My schedule"), body: t("Set weekly hours and answer requests.") },
    {
      to: "/mentor/students",
      icon: Search,
      title: t("Find students"),
      body: t("See students who've shown the skills you mentor."),
    },
    { to: "/feed", icon: MessagesSquare, title: t("Community feed"), body: t("Share advice and celebrate wins.") },
    { to: "/leaderboard", icon: Trophy, title: t("Leaderboard"), body: t("See who's earning XP this week.") },
  ];
  const [sessions, setSessions] = useState<MentorSession[] | null>(null);
  const [windows, setWindows] = useState<AvailabilityWindow[] | null>(null);
  const [xp, setXp] = useState<MyXP | null>(null);

  useEffect(() => {
    void mentorshipApi
      .mySessions()
      .then(setSessions)
      .catch(() => setSessions([]));
    void mentorshipApi
      .listAvailability()
      .then(setWindows)
      .catch(() => setWindows([]));
    void gamificationApi
      .me()
      .then(setXp)
      .catch(() => setXp(null));
  }, []);

  const list = sessions ?? [];
  const requests = list
    .filter((s) => s.status === "requested")
    .sort((a, b) => a.scheduled_start.localeCompare(b.scheduled_start));
  const upcoming = list
    .filter((s) => s.status === "confirmed")
    .sort((a, b) => a.scheduled_start.localeCompare(b.scheduled_start));
  const completed = list.filter((s) => s.status === "completed").length;
  const name = firstName(user?.full_name) || "there";

  return (
    <DashboardShell
      title="Mentor home"
      description="Publish your availability and manage session requests."
      actions={<NotificationBell />}
    >
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow="Mentor passport"
          title={
            completed > 0 ? (
              <>
                {name}, you've backed <HeroMark>{completed}</HeroMark>{" "}
                {completed === 1 ? "student" : "students"} so far
              </>
            ) : (
              <>
                Welcome, {name}. Your first student is{" "}
                <HeroMark>one request</HeroMark> away.
              </>
            )
          }
          description="Keep your weekly hours current so students can book you, and answer requests within a day."
          stats={[
            {
              label: "Requests",
              value: sessions ? requests.length : null,
              hint: requests.length ? "Waiting for you" : undefined,
            },
            { label: "Upcoming", value: sessions ? upcoming.length : null },
            { label: "Completed", value: sessions ? completed : null },
            {
              label: "Level",
              value: xp ? xp.level : "—",
              hint: xp ? `${xp.total_xp.toLocaleString()} XP` : undefined,
            },
          ]}
          loading={sessions === null}
          actions={
            <MuiButton component={Link} to="/mentor/sessions" variant="proof">
              {requests.length > 0 ? "Answer requests" : "Open my schedule"}
            </MuiButton>
          }
          aside={
            <PeopleScene
              seeds={["ananya", "rahul", user?.full_name || user?.email || "mentor", "meera", "kabir"]}
              label="You with the students you mentor"
              badge={
                <Stamp tone="proof" onDark tilt={-3}>
                  Mentor
                </Stamp>
              }
            />
          }
        />

        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, lg: 7 }}>
            <Stack spacing={2.5}>
              <SectionCard
                title="Requests waiting"
                subtitle={
                  requests.length
                    ? "Confirm or decline from your schedule."
                    : undefined
                }
                icon={Inbox}
                flush
                action={
                  requests.length ? (
                    <MuiButton
                      component={Link}
                      to="/mentor/sessions"
                      size="small"
                      endIcon={<ArrowRight size={14} aria-hidden />}
                    >
                      Review
                    </MuiButton>
                  ) : undefined
                }
              >
                {sessions !== null && requests.length === 0 ? (
                  <EmptyState
                    dense
                    art="faces"
                    title="No requests right now"
                    description="Students who book you show up here first."
                  />
                ) : (
                  <Stack component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
                    {requests.slice(0, 5).map((s, i) => (
                      <SessionRow key={s.id} s={s} first={i === 0} />
                    ))}
                  </Stack>
                )}
              </SectionCard>

              <SectionCard title="Coming up" icon={CalendarCheck} flush>
                {sessions !== null && upcoming.length === 0 ? (
                  <EmptyState
                    dense
                    icon={CalendarCheck}
                    title="Nothing booked yet"
                    description={
                      windows && windows.length === 0
                        ? "Add your weekly hours so students can book you."
                        : "Confirmed sessions appear here with their video link."
                    }
                  />
                ) : (
                  <Stack component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
                    {upcoming.slice(0, 5).map((s, i) => (
                      <SessionRow key={s.id} s={s} first={i === 0} />
                    ))}
                  </Stack>
                )}
              </SectionCard>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, lg: 5 }}>
            <Stack spacing={2.5}>
              <SectionCard title="This week" icon={CalendarClock}>
                <Grid container spacing={2}>
                  <Grid size={6}>
                    <Typography variant="caption" color="text.secondary">
                      Weekly slots
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 30,
                        fontWeight: 800,
                        letterSpacing: "-0.03em",
                      }}
                    >
                      {windows ? windows.length : "—"}
                    </Typography>
                  </Grid>
                  <Grid size={6}>
                    <Typography variant="caption" color="text.secondary">
                      Next session
                    </Typography>
                    <Typography sx={{ mt: 0.75, fontWeight: 700 }}>
                      {upcoming[0]
                        ? when(upcoming[0].scheduled_start)
                        : "None booked"}
                    </Typography>
                  </Grid>
                </Grid>
              </SectionCard>

              {quick.map((q) => (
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
                  <CardContent
                    sx={{
                      display: "flex",
                      gap: 1.75,
                      alignItems: "center",
                      p: 2.5,
                      "&:last-child": { pb: 2.5 },
                    }}
                  >
                    <Box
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
                      aria-hidden
                    >
                      <q.icon size={20} />
                    </Box>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography sx={{ fontWeight: 700 }}>
                        {q.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {q.body}
                      </Typography>
                    </Box>
                    <ArrowRight size={18} aria-hidden />
                  </CardContent>
                </Card>
              ))}
              <MentorLearnCard />
            </Stack>
          </Grid>
        </Grid>
      </Stack>
    </DashboardShell>
  );
}
