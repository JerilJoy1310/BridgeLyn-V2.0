import { useEffect, useState } from "react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  Link,
  MenuItem,
  Rating,
  TextField,
  Typography,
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
    const resp = (error as { response?: { data?: { detail?: string } } }).response;
    if (resp?.data?.detail) return resp.data.detail;
  }
  return fallback;
}

const STATUS_COLOR: Record<SessionStatus, "warning" | "success" | "default" | "error"> = {
  requested: "warning",
  confirmed: "success",
  completed: "default",
  cancelled: "error",
  no_show: "error",
};

export function MentorshipPage() {
  const [mentors, setMentors] = useState<MentorCard[]>([]);
  const [sessions, setSessions] = useState<MentorSession[]>([]);
  const [selected, setSelected] = useState<MentorCard | null>(null);
  const [windows, setWindows] = useState<AvailabilityWindow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const refreshSessions = async () => setSessions(await mentorshipApi.mySessions());

  useEffect(() => {
    void (async () => {
      try {
        const [m, s] = await Promise.all([mentorshipApi.browseMentors(), mentorshipApi.mySessions()]);
        setMentors(m);
        setSessions(s);
      } catch {
        setError("Couldn't load mentors. Is the backend running?");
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
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Typography variant="overline" color="text.secondary">
            Mentors accepting sessions
          </Typography>
          {mentors.length === 0 ? (
            <Typography color="text.secondary" sx={{ mt: 1 }}>
              No mentors available yet.
            </Typography>
          ) : (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mt: 1 }}>
              {mentors.map((m) => (
                <Card key={m.id}>
                  <CardContent sx={{ display: "flex", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontWeight: 600 }}>{m.full_name || "Bridgelyn mentor"}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {m.headline || m.primary_domain}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {m.years_of_experience} yrs · ★ {m.average_rating} · {m.sessions_completed} sessions
                      </Typography>
                    </Box>
                    <Box sx={{ alignSelf: "center" }}>
                      <Button variant="secondary" fullWidth={false} onClick={() => void openMentor(m)}>
                        View times
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}

          <Typography variant="overline" color="text.secondary" sx={{ display: "block", mt: 3 }}>
            My sessions
          </Typography>
          <SessionList sessions={sessions} onChanged={refreshSessions} />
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
            <Card sx={{ borderStyle: "dashed" }}>
              <CardContent>
                <Typography color="text.secondary" align="center">
                  Pick a mentor to see their availability and book.
                </Typography>
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>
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
  const [mode, setMode] = useState<"virtual" | "phone" | "in_person">("virtual");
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
      <CardContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Typography variant="overline" color="primary">
          Book with {mentor.full_name || "mentor"}
        </Typography>

        <Box sx={{ bgcolor: "action.hover", borderRadius: 2, p: 1.5 }}>
          <Typography variant="caption" color="text.secondary">
            Available windows
          </Typography>
          {windows.length === 0 ? (
            <Typography variant="caption" color="text.disabled" sx={{ display: "block" }}>
              This mentor hasn't published times yet.
            </Typography>
          ) : (
            windows.map((w) => (
              <Typography key={w.id} variant="caption" color="text.secondary" sx={{ display: "block" }}>
                {WEEKDAY_LABELS[w.weekday]} {w.start_time.slice(0, 5)}–{w.end_time.slice(0, 5)} ({w.timezone})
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
        <TextField label="Topic" placeholder="e.g. Resume review" value={topic} onChange={(e) => setTopic(e.target.value)} />
        <Box sx={{ display: "flex", gap: 2 }}>
          <TextField select label="Mode" value={mode} onChange={(e) => setMode(e.target.value as typeof mode)} fullWidth>
            <MenuItem value="virtual">Virtual</MenuItem>
            <MenuItem value="phone">Phone</MenuItem>
            <MenuItem value="in_person">In person</MenuItem>
          </TextField>
          <TextField select label="Minutes" value={duration} onChange={(e) => setDuration(Number(e.target.value))} fullWidth>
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

function SessionList({ sessions, onChanged }: { sessions: MentorSession[]; onChanged: () => Promise<void> }) {
  if (sessions.length === 0) {
    return (
      <Card sx={{ borderStyle: "dashed", mt: 1 }}>
        <CardContent>
          <Typography color="text.secondary" align="center">
            No sessions yet — book one above.
          </Typography>
        </CardContent>
      </Card>
    );
  }
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mt: 1 }}>
      {sessions.map((s) => (
        <Card key={s.id}>
          <CardContent>
            <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontWeight: 600 }}>{s.topic}</Typography>
                <Typography variant="caption" color="text.secondary">
                  with {s.mentor_name || "mentor"} · {new Date(s.scheduled_start).toLocaleString()} · {s.mode}
                </Typography>
              </Box>
              <Chip
                size="small"
                label={s.status.replace("_", " ")}
                color={STATUS_COLOR[s.status]}
                variant={s.status === "completed" ? "outlined" : "filled"}
              />
            </Box>
            {s.meeting_url && s.status === "confirmed" ? (
              <Link href={s.meeting_url} target="_blank" rel="noreferrer" sx={{ mt: 1, display: "inline-block", fontSize: 14 }}>
                Join video room →
              </Link>
            ) : null}
            {s.status === "requested" || s.status === "confirmed" ? (
              <Box sx={{ mt: 1 }}>
                <Button
                  variant="text"
                  fullWidth={false}
                  onClick={() => void mentorshipApi.transition(s.id, "cancel").then(onChanged)}
                >
                  Cancel
                </Button>
              </Box>
            ) : null}
            {s.status === "completed" ? <ReviewControl sessionId={s.id} /> : null}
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
