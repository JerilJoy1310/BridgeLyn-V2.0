import { useEffect, useState } from "react";
import { CalendarDays, MapPin, Video } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@bridgelyn/maya-kit";

import {
  EVENT_CATEGORY_LABELS,
  conferencesApi,
  type CommunityEvent,
  type EventCategory,
} from "../api/conferences";

export function EventsPage() {
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [registered, setRegistered] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    title: "",
    category: "meetup" as EventCategory,
    mode: "online" as "online" | "in_person",
    starts_at: "",
    description: "",
  });

  const refresh = () => {
    void conferencesApi.list().then(setEvents).catch(() => setEvents([]));
    void conferencesApi
      .myRegistrations()
      .then((mine) => setRegistered(Object.fromEntries(mine.map((e) => [e.id, true]))))
      .catch(() => undefined);
  };

  useEffect(() => {
    void refresh();
  }, []);

  const register = async (id: string) => {
    setError(null);
    try {
      await conferencesApi.register(id);
      setRegistered((r) => ({ ...r, [id]: true }));
      await refresh();
    } catch (err) {
      const detail =
        err && typeof err === "object" && "response" in err
          ? ((err as { response?: { data?: { detail?: string } } }).response?.data?.detail ??
            "Couldn't register.")
          : "Couldn't register.";
      setError(detail);
    }
  };

  const cancel = async (id: string) => {
    await conferencesApi.cancel(id);
    setRegistered((r) => ({ ...r, [id]: false }));
    await refresh();
  };

  const create = async () => {
    if (!form.title.trim() || !form.starts_at) return;
    setBusy(true);
    try {
      await conferencesApi.create({
        title: form.title.trim(),
        category: form.category,
        mode: form.mode,
        starts_at: new Date(form.starts_at).toISOString(),
        description: form.description.trim(),
      });
      setForm({ title: "", category: "meetup", mode: "online", starts_at: "", description: "" });
      setShowForm(false);
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardShell
      title="Events & conferences"
      description="Discover conferences, workshops, fireside chats, and meetups — or host your own."
    >
      <Box sx={{ mb: 2, display: "flex", justifyContent: "flex-end" }}>
        <Button variant="secondary" fullWidth={false} onClick={() => setShowForm((s) => !s)}>
          {showForm ? "Close" : "Host an event"}
        </Button>
      </Box>

      {showForm ? (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Stack spacing={2}>
              <TextField
                label="Title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              />
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                <TextField
                  select
                  label="Category"
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as EventCategory }))}
                  sx={{ minWidth: 160 }}
                >
                  <MenuItem value="meetup">Meetup</MenuItem>
                  <MenuItem value="workshop">Workshop</MenuItem>
                  <MenuItem value="conference">Conference</MenuItem>
                  <MenuItem value="fireside">Fireside chat</MenuItem>
                </TextField>
                <TextField
                  select
                  label="Mode"
                  value={form.mode}
                  onChange={(e) => setForm((f) => ({ ...f, mode: e.target.value as "online" | "in_person" }))}
                  sx={{ minWidth: 140 }}
                >
                  <MenuItem value="online">Online</MenuItem>
                  <MenuItem value="in_person">In person</MenuItem>
                </TextField>
                <TextField
                  type="datetime-local"
                  label="Starts at"
                  value={form.starts_at}
                  onChange={(e) => setForm((f) => ({ ...f, starts_at: e.target.value }))}
                  slotProps={{ inputLabel: { shrink: true } }}
                  sx={{ minWidth: 220 }}
                />
              </Box>
              <TextField
                label="Description"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                multiline
                rows={2}
              />
              <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <Button fullWidth={false} loading={busy} onClick={() => void create()}>
                  Publish event
                </Button>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      ) : null}

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      <Stack spacing={1.5}>
        {events.map((ev) => (
          <Card key={ev.id}>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
                <Box sx={{ minWidth: 0 }}>
                  <Box sx={{ display: "flex", gap: 0.5, mb: 0.5 }}>
                    <Chip size="small" color="primary" variant="outlined" label={EVENT_CATEGORY_LABELS[ev.category]} />
                    <Chip
                      size="small"
                      variant="outlined"
                      icon={ev.mode === "online" ? <Video size={13} /> : <MapPin size={13} />}
                      label={ev.mode === "online" ? "Online" : "In person"}
                    />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {ev.title}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "inline-flex", alignItems: "center", gap: 0.4 }}>
                    <CalendarDays size={14} /> {new Date(ev.starts_at).toLocaleString()} · hosted by{" "}
                    {ev.host_name || "a member"}
                  </Typography>
                  {ev.description ? (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      {ev.description}
                    </Typography>
                  ) : null}
                </Box>
                <Box sx={{ textAlign: "right" }}>
                  {registered[ev.id] ? (
                    <Stack spacing={0.5} sx={{ alignItems: "flex-end" }}>
                      <Chip size="small" color="success" label="Registered" />
                      <Button variant="text" fullWidth={false} onClick={() => void cancel(ev.id)}>
                        Cancel
                      </Button>
                    </Stack>
                  ) : (
                    <Button
                      fullWidth={false}
                      disabled={ev.is_full}
                      onClick={() => void register(ev.id)}
                    >
                      {ev.is_full ? "Full" : "Register"}
                    </Button>
                  )}
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                    {ev.registration_count}
                    {ev.capacity > 0 ? ` / ${ev.capacity}` : ""} going
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        ))}
        {events.length === 0 ? (
          <Card sx={{ borderStyle: "dashed" }}>
            <CardContent>
              <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                No upcoming events — host the first one.
              </Typography>
            </CardContent>
          </Card>
        ) : null}
      </Stack>
    </DashboardShell>
  );
}
