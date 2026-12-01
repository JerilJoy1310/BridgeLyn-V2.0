import { useEffect, useState } from "react";
import { CalendarClock, Inbox, Trash2, Video } from "lucide-react";

import { DashboardShell, useAppSelector } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  Button,
  EmptyState,
  Grid,
  HeroMark,
  HeroPanel,
  IconButton,
  Link as MuiLink,
  MenuItem,
  PeopleScene,
  PersonAvatar,
  SectionCard,
  Stack,
  Stamp,
  TextField,
  Tooltip,
  Typography,
  brand,
  type StampTone,
} from "@bridgelyn/maya-kit";
import {
  type AvailabilityWindow,
  type MentorSession,
  type SessionAction,
  type SessionMode,
  type SessionStatus,
  WEEKDAY_LABELS,
  mentorshipApi,
} from "@bridgelyn/mentorship";

const BROWSER_TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;

// How a session reads from the mentor's side of the table.
const STATUS: Record<SessionStatus, { label: string; tone: StampTone }> = {
  requested: { label: "New request", tone: "ai" },
  confirmed: { label: "Confirmed", tone: "proof" },
  completed: { label: "Completed", tone: "ink" },
  cancelled: { label: "Cancelled", tone: "outline" },
  no_show: { label: "No-show", tone: "outline" },
};

const MODE: Record<SessionMode, string> = { virtual: "Video call", phone: "Phone", in_person: "In person" };

// Requests first, then what's booked, then history.
const ORDER: Record<SessionStatus, number> = { requested: 0, confirmed: 1, completed: 2, no_show: 3, cancelled: 4 };

function when(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function MentorSessionsPage() {
  const user = useAppSelector((state) => state.auth.user);
  const [windows, setWindows] = useState<AvailabilityWindow[]>([]);
  const [sessions, setSessions] = useState<MentorSession[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    const [w, s] = await Promise.all([mentorshipApi.listAvailability(), mentorshipApi.mySessions()]);
    setWindows(w);
    setSessions(s);
  };

  useEffect(() => {
    void (async () => {
      try {
        await refresh();
      } catch {
        setError("Couldn't load your schedule. Try again in a moment.");
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  const count = (status: SessionStatus) => sessions.filter((s) => s.status === status).length;
  const requests = count("requested");
  const days = new Set(windows.map((w) => w.weekday)).size;

  return (
    <DashboardShell
      title="My mentoring schedule"
      description="Publish your weekly availability and manage incoming session requests."
    >
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow="Mentor schedule"
          title={
            requests > 0 ? (
              <>
                <HeroMark>{requests}</HeroMark> {requests === 1 ? "student is" : "students are"} waiting on your
                answer
              </>
            ) : windows.length > 0 ? (
              <>
                You're open <HeroMark>{days}</HeroMark> {days === 1 ? "day" : "days"} a week
              </>
            ) : (
              <>
                Add your hours and students can <HeroMark>book you</HeroMark>
              </>
            )
          }
          description="Students only see times inside your weekly windows. Answer new requests within a day so they can plan."
          stats={[
            { label: "Weekly slots", value: loaded ? windows.length : null },
            { label: "Requests", value: loaded ? requests : null, hint: requests ? "Waiting for you" : undefined },
            { label: "Confirmed", value: loaded ? count("confirmed") : null },
            { label: "Completed", value: loaded ? count("completed") : null },
          ]}
          loading={!loaded}
          aside={
            <PeopleScene
              seeds={["kabir", user?.full_name || user?.email || "mentor", "ananya", "dev"]}
              label="You with the students who book you"
              badge={
                <Stamp tone="proof" onDark tilt={-3}>
                  Open hours
                </Stamp>
              }
            />
          }
        />

        {error ? <Alert severity="error">{error}</Alert> : null}

        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, md: 5 }}>
            <AvailabilityEditor windows={windows} onChanged={refresh} onError={setError} />
          </Grid>
          <Grid size={{ xs: 12, md: 7 }}>
            <SectionCard
              title="Requests & bookings"
              subtitle={sessions.length ? "Newest requests first, then what's booked." : undefined}
              icon={Inbox}
              flush
            >
              <SessionQueue sessions={sessions} loaded={loaded} onChanged={refresh} />
            </SectionCard>
          </Grid>
        </Grid>
      </Stack>
    </DashboardShell>
  );
}

function AvailabilityEditor({
  windows,
  onChanged,
  onError,
}: {
  windows: AvailabilityWindow[];
  onChanged: () => Promise<void>;
  onError: (msg: string) => void;
}) {
  const [weekday, setWeekday] = useState(0);
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("17:00");
  const [busy, setBusy] = useState(false);

  const add = async () => {
    setBusy(true);
    try {
      await mentorshipApi.createAvailability({
        weekday,
        start_time: start,
        end_time: end,
        timezone: BROWSER_TZ,
      });
      await onChanged();
    } catch {
      onError("Couldn't add that window (check that end is after start).");
    } finally {
      setBusy(false);
    }
  };

  const remove = (id: string) =>
    void mentorshipApi
      .deleteAvailability(id)
      .then(onChanged)
      .catch(() => onError("Couldn't remove that window. Try again."));

  const sorted = [...windows].sort((a, b) => a.weekday - b.weekday || a.start_time.localeCompare(b.start_time));

  return (
    <SectionCard title="Weekly availability" subtitle={`Times use your timezone (${BROWSER_TZ}).`} icon={CalendarClock}>
      <Stack spacing={2}>
        <WeekStrip windows={windows} />

        <TextField select label="Day" value={weekday} onChange={(e) => setWeekday(Number(e.target.value))}>
          {WEEKDAY_LABELS.map((label, idx) => (
            <MenuItem key={label} value={idx}>
              {label}
            </MenuItem>
          ))}
        </TextField>
        <Box sx={{ display: "flex", gap: 2 }}>
          <TextField
            type="time"
            label="From"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            fullWidth
          />
          <TextField
            type="time"
            label="To"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            fullWidth
          />
        </Box>
        <Button onClick={add} loading={busy}>
          Add window
        </Button>

        {sorted.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No windows yet. Add one above and students can start booking.
          </Typography>
        ) : (
          <Stack component="ul" spacing={1} sx={{ listStyle: "none", m: 0, p: 0 }}>
            {sorted.map((w) => (
              <Box
                component="li"
                key={w.id}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  border: 1,
                  borderColor: "divider",
                  borderRadius: "12px",
                  pl: 1,
                  pr: 0.5,
                  py: 0.5,
                }}
              >
                <DayTile day={WEEKDAY_LABELS[w.weekday]} />
                <Typography sx={{ fontWeight: 700, flex: 1, fontVariantNumeric: "tabular-nums" }}>
                  {w.start_time.slice(0, 5)} – {w.end_time.slice(0, 5)}
                </Typography>
                <Tooltip title="Remove window">
                  <IconButton
                    aria-label={`Remove ${WEEKDAY_LABELS[w.weekday]} ${w.start_time.slice(0, 5)} window`}
                    onClick={() => remove(w.id)}
                    sx={{ width: 44, height: 44 }}
                  >
                    <Trash2 size={18} />
                  </IconButton>
                </Tooltip>
              </Box>
            ))}
          </Stack>
        )}
      </Stack>
    </SectionCard>
  );
}

/** Seven little day pills: filled where the mentor has hours, dashed where not. */
function WeekStrip({ windows }: { windows: AvailabilityWindow[] }) {
  const open = new Set(windows.map((w) => w.weekday));
  return (
    <Box
      role="img"
      aria-label={
        open.size
          ? `Open on ${WEEKDAY_LABELS.filter((_, i) => open.has(i)).join(", ")}`
          : "No open days yet"
      }
      sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 0.75 }}
    >
      {WEEKDAY_LABELS.map((label, i) => {
        const on = open.has(i);
        return (
          <Box
            key={label}
            sx={(theme) => ({
              py: 1,
              borderRadius: "10px",
              textAlign: "center",
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: "0.02em",
              bgcolor: on ? brand.deep : "transparent",
              color: on ? brand.actionOnDark : "text.secondary",
              border: on ? "1px solid transparent" : `1px dashed ${theme.palette.divider}`,
            })}
          >
            {label.slice(0, 2)}
          </Box>
        );
      })}
    </Box>
  );
}

function DayTile({ day }: { day: string }) {
  return (
    <Box
      aria-hidden
      sx={{
        width: 44,
        height: 36,
        borderRadius: "10px",
        bgcolor: brand.deep,
        color: brand.actionOnDark,
        fontSize: 12,
        fontWeight: 800,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {day}
    </Box>
  );
}

function SessionQueue({
  sessions,
  loaded,
  onChanged,
}: {
  sessions: MentorSession[];
  loaded: boolean;
  onChanged: () => Promise<void>;
}) {
  const [busy, setBusy] = useState<string | null>(null);

  if (loaded && sessions.length === 0) {
    return (
      <EmptyState
        dense
        art="faces"
        faces={["meera", "arjun", "zoya"]}
        title="No session requests yet"
        description="When a student books one of your windows, the request lands here first."
      />
    );
  }

  const act = async (id: string, action: SessionAction) => {
    setBusy(`${id}:${action}`);
    try {
      await mentorshipApi.transition(id, action);
      await onChanged();
    } finally {
      setBusy(null);
    }
  };

  const sorted = [...sessions].sort(
    (a, b) => ORDER[a.status] - ORDER[b.status] || a.scheduled_start.localeCompare(b.scheduled_start),
  );

  return (
    <Stack component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
      {sorted.map((s, i) => {
        const st = STATUS[s.status];
        const open = s.status === "requested" || s.status === "confirmed";
        return (
          <Box
            component="li"
            key={s.id}
            sx={{ px: { xs: 2.5, sm: 3 }, py: 2, borderTop: i === 0 ? 0 : 1, borderColor: "divider" }}
          >
            <Box sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
              <PersonAvatar seed={s.student_name || s.id} size={44} />
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
                  <Typography sx={{ fontWeight: 700, minWidth: 0 }}>{s.topic}</Typography>
                  <Stamp tone={st.tone}>{st.label}</Stamp>
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                  {s.student_name || "A student"} · {when(s.scheduled_start)} · {s.duration_minutes} min ·{" "}
                  {MODE[s.mode] ?? s.mode}
                </Typography>
                {s.status === "confirmed" && s.meeting_url ? (
                  <MuiLink
                    href={s.meeting_url}
                    target="_blank"
                    rel="noreferrer"
                    sx={{ mt: 0.75, display: "inline-flex", alignItems: "center", gap: 0.5, fontWeight: 700, fontSize: 14 }}
                  >
                    <Video size={16} aria-hidden /> Join the call
                  </MuiLink>
                ) : null}
              </Box>
            </Box>

            {open ? (
              <Box sx={{ mt: 1.5, pl: { sm: 7 }, display: "flex", gap: 1, flexWrap: "wrap" }}>
                {s.status === "requested" ? (
                  <Button
                    fullWidth={false}
                    loading={busy === `${s.id}:confirm`}
                    onClick={() => void act(s.id, "confirm")}
                  >
                    Confirm
                  </Button>
                ) : (
                  <>
                    <Button
                      fullWidth={false}
                      loading={busy === `${s.id}:complete`}
                      onClick={() => void act(s.id, "complete")}
                    >
                      Mark complete
                    </Button>
                    <Button
                      variant="secondary"
                      fullWidth={false}
                      loading={busy === `${s.id}:no_show`}
                      onClick={() => void act(s.id, "no_show")}
                    >
                      No-show
                    </Button>
                  </>
                )}
                <Button
                  variant="text"
                  fullWidth={false}
                  loading={busy === `${s.id}:cancel`}
                  onClick={() => void act(s.id, "cancel")}
                >
                  {s.status === "requested" ? "Decline" : "Cancel"}
                </Button>
              </Box>
            ) : null}
          </Box>
        );
      })}
    </Stack>
  );
}
