import { useEffect, useState } from "react";
import { CalendarClock, CalendarDays, Star, Users } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  EmptyState,
  Grid,
  HeroMark,
  HeroPanel,
  PeopleScene,
  Link,
  MenuItem,
  PersonAvatar,
  Rating,
  SectionCard,
  Stack,
  Stamp,
  TextField,
  Typography,
  type StampTone,
} from "@bridgelyn/maya-kit";
import {
  type AvailabilityWindow,
  type MentorCard,
  type MentorSession,
  type SessionStatus,
  WEEKDAY_LABELS,
  mentorshipApi,
} from "@bridgelyn/mentorship";

function getErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null && "response" in error) {
    const resp = (error as { response?: { data?: { detail?: string } } })
      .response;
    if (resp?.data?.detail) return resp.data.detail;
  }
  return fallback;
}

const STATUS: Record<SessionStatus, { label: string; tone: StampTone }> = {
  requested: { label: "Requested", tone: "ai" },
  confirmed: { label: "Confirmed", tone: "proof" },
  completed: { label: "Completed", tone: "ink" },
  cancelled: { label: "Cancelled", tone: "outline" },
  no_show: { label: "Missed", tone: "outline" },
};

export function MentorshipPage() {
  const [mentors, setMentors] = useState<MentorCard[] | null>(null);
  const [sessions, setSessions] = useState<MentorSession[]>([]);
  const [selected, setSelected] = useState<MentorCard | null>(null);
  const [windows, setWindows] = useState<AvailabilityWindow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const refreshSessions = async () =>
    setSessions(await mentorshipApi.mySessions());

  useEffect(() => {
    void (async () => {
      try {
        const [m, s] = await Promise.all([
          mentorshipApi.browseMentors(),
          mentorshipApi.mySessions(),
        ]);
        setMentors(m);
        setSessions(s);
      } catch {
        setMentors([]);
        setError("We couldn't load mentors right now. Refresh to try again.");
      }
    })();
  }, []);

  const openMentor = async (mentor: MentorCard) => {
    setSelected(mentor);
    setError(null);
    setWindows(await mentorshipApi.mentorAvailability(mentor.id));
  };

  return (
    <DashboardShell
      title="Find a mentor"
      description="Browse verified mentors, pick a time inside their availability, and book a session."
    >
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow="Mentors"
          title={
            <>
              Learn from people who've <HeroMark>done it</HeroMark>
            </>
          }
          description="Book time with a verified mentor for a résumé review, a mock interview, a system design walk-through or a career call."
          stats={[
            { label: "Mentors", value: mentors ? mentors.length : null },
            {
              label: "Upcoming",
              value: sessions.filter(
                (x) => x.status === "requested" || x.status === "confirmed",
              ).length,
            },
            {
              label: "Completed",
              value: sessions.filter((x) => x.status === "completed").length,
            },
          ]}
          loading={mentors === null}
          aside={
            <PeopleScene
              seeds={(mentors && mentors.length > 0 ? mentors.map((m) => m.full_name || m.id) : ["arjun", "meera", "kabir"])
                .slice(0, 3)
                .concat(["ananya", "rahul"])}
              label="Mentors and students on Bridgelyn"
              badge={
                <Stamp tone="proof" onDark tilt={-3}>
                  Verified mentors
                </Stamp>
              }
            />
          }
        />
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, lg: 7 }}>
            <Stack spacing={2.5}>
              <SectionCard title="Mentors taking sessions" icon={Users} flush>
                {mentors !== null && mentors.length === 0 ? (
                  <EmptyState
                    dense
                    art="faces"
                    faces={["arjun", "meera", "kabir"]}
                    title="No mentors taking sessions yet"
                    description="Mentors appear here as soon as they publish their availability."
                  />
                ) : (
                  <Stack component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
                    {(mentors ?? []).map((m, i) => (
                      <Box
                        component="li"
                        key={m.id}
                        sx={{
                          px: { xs: 2.5, sm: 3 },
                          py: 2,
                          borderTop: i === 0 ? 0 : 1,
                          borderColor: "divider",
                          bgcolor:
                            selected?.id === m.id
                              ? "action.selected"
                              : "transparent",
                          display: "flex",
                          gap: 2,
                          alignItems: "center",
                          flexWrap: "wrap",
                        }}
                      >
                        <PersonAvatar seed={m.full_name || m.id} size={52} />
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography sx={{ fontWeight: 700 }}>
                            {m.full_name || "Bridgelyn mentor"}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {m.headline || m.primary_domain}
                          </Typography>
                          <Box
                            sx={{
                              mt: 0.75,
                              display: "flex",
                              gap: 0.75,
                              flexWrap: "wrap",
                              alignItems: "center",
                            }}
                          >
                            <Chip
                              size="small"
                              icon={<Star size={13} aria-hidden />}
                              label={`${m.average_rating} rating`}
                              variant="outlined"
                            />
                            <Chip
                              size="small"
                              variant="outlined"
                              label={`${m.years_of_experience} yrs`}
                            />
                            <Chip
                              size="small"
                              variant="outlined"
                              label={`${m.sessions_completed} sessions`}
                            />
                          </Box>
                        </Box>
                        <Button
                          variant="secondary"
                          fullWidth={false}
                          onClick={() => void openMentor(m)}
                        >
                          View times
                        </Button>
                      </Box>
                    ))}
                  </Stack>
                )}
              </SectionCard>

              <SectionCard title="My sessions" icon={CalendarDays}>
                <SessionList sessions={sessions} onChanged={refreshSessions} />
              </SectionCard>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, lg: 5 }}>
            {selected ? (
              <BookingPanel
                mentor={selected}
                windows={windows}
                busy={busy}
                error={error}
                onBook={async (input) => {
                  setBusy(true);
                  setError(null);
                  try {
                    await mentorshipApi.book(input);
                    await refreshSessions();
                    setSelected(null);
                  } catch (err) {
                    setError(getErrorMessage(err, "Couldn't book that slot."));
                  } finally {
                    setBusy(false);
                  }
                }}
              />
            ) : (
              <Card>
                <EmptyState
                  icon={CalendarClock}
                  title="Pick a mentor"
                  description="Choose View times next to a mentor to see when they're free and request a session."
                />
              </Card>
            )}
          </Grid>
        </Grid>
      </Stack>
    </DashboardShell>
  );
}

function BookingPanel({
  mentor,
  windows,
  busy,
  error,
  onBook,
}: {
  mentor: MentorCard;
  windows: AvailabilityWindow[];
  busy: boolean;
  error: string | null;
  onBook: (input: {
    mentor: string;
    scheduled_start: string;
    duration_minutes: number;
    mode: "virtual" | "phone" | "in_person";
    topic: string;
  }) => void;
}) {
  const [when, setWhen] = useState("");
  const [topic, setTopic] = useState("");
  const [mode, setMode] = useState<"virtual" | "phone" | "in_person">(
    "virtual",
  );
  const [duration, setDuration] = useState(30);

  const submit = () => {
    if (!when || !topic) return;
    onBook({
      mentor: mentor.id,
      scheduled_start: new Date(when).toISOString(),
      duration_minutes: duration,
      mode,
      topic,
    });
  };

  return (
    <Card sx={{ position: { lg: "sticky" }, top: { lg: 88 } }}>
      <CardContent
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          p: { xs: 2.5, sm: 3 },
        }}
      >
        <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
          <PersonAvatar seed={mentor.full_name || mentor.id} size={48} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="overline" color="primary" component="p">
              Book a session
            </Typography>
            <Typography component="h2" sx={{ fontWeight: 700, fontSize: 17 }}>
              {mentor.full_name || "Bridgelyn mentor"}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ bgcolor: "action.hover", borderRadius: 2, p: 1.5 }}>
          <Typography variant="caption" color="text.secondary">
            Available windows
          </Typography>
          {windows.length === 0 ? (
            <Typography
              variant="caption"
              color="text.disabled"
              sx={{ display: "block" }}
            >
              This mentor hasn't published times yet.
            </Typography>
          ) : (
            windows.map((w) => (
              <Typography
                key={w.id}
                variant="caption"
                color="text.secondary"
                sx={{ display: "block" }}
              >
                {WEEKDAY_LABELS[w.weekday]} {w.start_time.slice(0, 5)}–
                {w.end_time.slice(0, 5)} ({w.timezone})
              </Typography>
            ))
          )}
        </Box>

        <TextField
          type="datetime-local"
          label="Date & time"
          value={when}
          onChange={(e) => setWhen(e.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
        />
        <TextField
          label="Topic"
          placeholder="e.g. Resume review"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />
        <Box sx={{ display: "flex", gap: 2 }}>
          <TextField
            select
            label="Mode"
            value={mode}
            onChange={(e) => setMode(e.target.value as typeof mode)}
            fullWidth
          >
            <MenuItem value="virtual">Virtual</MenuItem>
            <MenuItem value="phone">Phone</MenuItem>
            <MenuItem value="in_person">In person</MenuItem>
          </TextField>
          <TextField
            select
            label="Minutes"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            fullWidth
          >
            <MenuItem value={30}>30</MenuItem>
            <MenuItem value={45}>45</MenuItem>
            <MenuItem value={60}>60</MenuItem>
          </TextField>
        </Box>

        <Button onClick={submit} loading={busy}>
          Request session
        </Button>
        {error ? <Alert severity="error">{error}</Alert> : null}
      </CardContent>
    </Card>
  );
}

function SessionList({
  sessions,
  onChanged,
}: {
  sessions: MentorSession[];
  onChanged: () => Promise<void>;
}) {
  if (sessions.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        No sessions yet. Pick a mentor above and request a time.
      </Typography>
    );
  }
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
      {sessions.map((s) => (
        <Card key={s.id} sx={{ boxShadow: "none" }}>
          <CardContent>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                gap: 2,
                flexWrap: "wrap",
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontWeight: 600 }}>{s.topic}</Typography>
                <Typography variant="caption" color="text.secondary">
                  with {s.mentor_name || "mentor"} ·{" "}
                  {new Date(s.scheduled_start).toLocaleString()} · {s.mode}
                </Typography>
              </Box>
              <Stamp tone={STATUS[s.status].tone}>
                {STATUS[s.status].label}
              </Stamp>
            </Box>
            {s.meeting_url && s.status === "confirmed" ? (
              <Link
                href={s.meeting_url}
                target="_blank"
                rel="noreferrer"
                sx={{ mt: 1, display: "inline-block", fontSize: 14 }}
              >
                Join video room →
              </Link>
            ) : null}
            {s.status === "requested" || s.status === "confirmed" ? (
              <Box sx={{ mt: 1 }}>
                <Button
                  variant="text"
                  fullWidth={false}
                  onClick={() =>
                    void mentorshipApi
                      .transition(s.id, "cancel")
                      .then(onChanged)
                  }
                >
                  Cancel
                </Button>
              </Box>
            ) : null}
            {s.status === "completed" ? (
              <ReviewControl sessionId={s.id} />
            ) : null}
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}

function ReviewControl({ sessionId }: { sessionId: string }) {
  const [rating, setRating] = useState<number | null>(5);
  const [comment, setComment] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (done) {
    return (
      <Alert severity="success" sx={{ mt: 1.5 }}>
        Thanks for your review.
      </Alert>
    );
  }

  const submit = async () => {
    if (!rating) return;
    setBusy(true);
    setError(null);
    try {
      await mentorshipApi.submitReview(sessionId, rating, comment);
      setDone(true);
    } catch (err) {
      setError(getErrorMessage(err, "Couldn't submit your review."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box sx={{ mt: 1.5, bgcolor: "action.hover", borderRadius: 2, p: 1.5 }}>
      <Typography variant="caption" color="text.secondary">
        Rate this session
      </Typography>
      <Box sx={{ mt: 0.5 }}>
        <Rating value={rating} onChange={(_, v) => setRating(v)} />
      </Box>
      <TextField
        label="Comment (optional)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        multiline
        rows={2}
        sx={{ mt: 1 }}
      />
      <Box sx={{ mt: 1 }}>
        <Button fullWidth={false} loading={busy} onClick={() => void submit()}>
          Submit review
        </Button>
      </Box>
      {error ? (
        <Alert severity="error" sx={{ mt: 1 }}>
          {error}
        </Alert>
      ) : null}
    </Box>
  );
}
