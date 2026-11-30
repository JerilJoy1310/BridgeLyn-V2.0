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
  MenuItem,
  TextField,
  Typography,
} from "@bridgelyn/maya-kit";
import {
  type AvailabilityWindow,
  type MentorSession,
  type SessionAction,
  WEEKDAY_LABELS,
  mentorshipApi,
} from "@bridgelyn/mentorship";

const BROWSER_TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;

export function MentorSessionsPage() {
  const [windows, setWindows] = useState<AvailabilityWindow[]>([]);
  const [sessions, setSessions] = useState<MentorSession[]>([]);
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
        setError("Couldn't load your schedule. Is the backend running?");
      }
    })();
  }, []);

  return (
    <DashboardShell
      title="My mentoring schedule"
      description="Publish your weekly availability and manage incoming session requests."
    >
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 5 }}>
          <AvailabilityEditor windows={windows} onChanged={refresh} onError={setError} />
        </Grid>
        <Grid size={{ xs: 12, md: 7 }}>
          <Typography variant="overline" color="text.secondary">
            Session requests & bookings
          </Typography>
          {error ? <Alert severity="error" sx={{ my: 1 }}>{error}</Alert> : null}
          <SessionQueue sessions={sessions} onChanged={refresh} />
        </Grid>
      </Grid>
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
      await mentorshipApi.createAvailability({ weekday, start_time: start, end_time: end, timezone: BROWSER_TZ });
      await onChanged();
    } catch {
      onError("Couldn't add that window (check that end is after start).");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Box>
          <Typography variant="overline" color="text.secondary">
            Weekly availability
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
            Times use your timezone ({BROWSER_TZ}).
          </Typography>
        </Box>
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

        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {windows.length === 0 ? (
            <Typography variant="caption" color="text.disabled">
              No windows yet — add one above.
            </Typography>
          ) : (
            windows.map((w) => (
              <Box
                key={w.id}
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  bgcolor: "action.hover",
                  borderRadius: 2,
                  px: 1.5,
                  py: 1,
                }}
              >
                <Typography variant="body2">
                  {WEEKDAY_LABELS[w.weekday]} {w.start_time.slice(0, 5)}–{w.end_time.slice(0, 5)}
                </Typography>
                <Button variant="text" fullWidth={false} onClick={() => void mentorshipApi.deleteAvailability(w.id).then(onChanged)}>
                  Remove
                </Button>
              </Box>
            ))
          )}
        </Box>
      </CardContent>
    </Card>
  );
}

function SessionQueue({ sessions, onChanged }: { sessions: MentorSession[]; onChanged: () => Promise<void> }) {
  if (sessions.length === 0) {
    return (
      <Card sx={{ borderStyle: "dashed", mt: 1 }}>
        <CardContent>
          <Typography color="text.secondary" align="center">
            No session requests yet.
          </Typography>
        </CardContent>
      </Card>
    );
  }
  const act = (id: string, action: SessionAction) => void mentorshipApi.transition(id, action).then(onChanged);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mt: 1 }}>
      {sessions.map((s) => (
        <Card key={s.id}>
          <CardContent>
            <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontWeight: 600 }}>{s.topic}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {s.student_name || "Student"} · {new Date(s.scheduled_start).toLocaleString()} · {s.mode} · {s.duration_minutes}m
                </Typography>
              </Box>
              <Chip size="small" label={s.status.replace("_", " ")} variant="outlined" />
            </Box>
            <Box sx={{ mt: 1.5, display: "flex", gap: 1, flexWrap: "wrap", alignItems: "center" }}>
              {s.status === "requested" ? (
                <Button fullWidth={false} onClick={() => act(s.id, "confirm")}>
                  Confirm
                </Button>
              ) : null}
              {s.status === "confirmed" ? (
                <>
                  <Button fullWidth={false} onClick={() => act(s.id, "complete")}>
                    Mark complete
                  </Button>
                  <Button variant="secondary" fullWidth={false} onClick={() => act(s.id, "no_show")}>
                    No-show
                  </Button>
                </>
              ) : null}
              {s.status === "requested" || s.status === "confirmed" ? (
                <Button variant="text" fullWidth={false} onClick={() => act(s.id, "cancel")}>
                  Cancel
                </Button>
              ) : null}
            </Box>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}
