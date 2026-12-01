import { useEffect, useState } from "react";
import { CalendarDays, CalendarPlus, MapPin, Video } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  BridgeArcs,
  Button,
  Card,
  CardContent,
  Chip,
  EmptyState,
  HeroMark,
  HeroPanel,
  PeopleScene,
  MenuItem,
  MuiButton,
  SectionCard,
  Stack,
  Stamp,
  TextField,
  Typography,
  brand,
} from "@bridgelyn/maya-kit";

import {
  EVENT_CATEGORY_LABELS,
  conferencesApi,
  type CommunityEvent,
  type EventCategory,
} from "../api/conferences";

/** Day and month of an event on a small deep tile, like a ticket stub. */
function DateTile({ iso }: { iso: string }) {
  const d = new Date(iso);
  return (
    <Box
      aria-hidden
      sx={{
        position: "relative",
        overflow: "hidden",
        width: 64,
        height: 72,
        flexShrink: 0,
        borderRadius: "14px",
        bgcolor: brand.deep,
        color: brand.white,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <BridgeArcs
        size={90}
        color={brand.actionOnDark}
        opacity={0.22}
        sx={{ right: -30, top: -8 }}
      />
      <Typography
        sx={{
          position: "relative",
          fontSize: 11,
          fontWeight: 800,
          letterSpacing: "0.12em",
          color: brand.actionOnDark,
        }}
      >
        {d.toLocaleDateString(undefined, { month: "short" }).toUpperCase()}
      </Typography>
      <Typography
        sx={{
          position: "relative",
          fontSize: 26,
          fontWeight: 800,
          lineHeight: 1.05,
          letterSpacing: "-0.03em",
        }}
      >
        {d.getDate()}
      </Typography>
    </Box>
  );
}

export function EventsPage() {
  const [events, setEvents] = useState<CommunityEvent[] | null>(null);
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
    void conferencesApi
      .list()
      .then(setEvents)
      .catch(() => setEvents([]));
    void conferencesApi
      .myRegistrations()
      .then((mine) =>
        setRegistered(Object.fromEntries(mine.map((e) => [e.id, true]))),
      )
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
          ? ((err as { response?: { data?: { detail?: string } } }).response
              ?.data?.detail ?? "Couldn't register.")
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
      setForm({
        title: "",
        category: "meetup",
        mode: "online",
        starts_at: "",
        description: "",
      });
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
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow="Events"
          title={
            <>
              Meet the people who'll <HeroMark>vouch for you</HeroMark>
            </>
          }
          description="Conferences, workshops, fireside chats and meetups, online and in person. Or host your own."
          stats={[
            { label: "Upcoming", value: events ? events.length : null },
            {
              label: "You're going",
              value: events
                ? Object.values(registered).filter(Boolean).length
                : null,
            },
          ]}
          loading={events === null}
          aside={
            <PeopleScene
              seeds={["sana", "rohan", "priya", "kabir", "meera"]}
              badge={
                <Stamp tone="proof" onDark tilt={-3}>
                  See you there
                </Stamp>
              }
            />
          }
          actions={
            <MuiButton variant="proof" onClick={() => setShowForm((s) => !s)}>
              {showForm ? "Close the form" : "Host an event"}
            </MuiButton>
          }
        />

        {showForm ? (
          <SectionCard title="Host an event" icon={CalendarPlus}>
            <Stack spacing={2}>
              <TextField
                label="Title"
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, title: e.target.value }))
                }
              />
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                <TextField
                  select
                  label="Category"
                  value={form.category}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      category: e.target.value as EventCategory,
                    }))
                  }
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
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      mode: e.target.value as "online" | "in_person",
                    }))
                  }
                  sx={{ minWidth: 140 }}
                >
                  <MenuItem value="online">Online</MenuItem>
                  <MenuItem value="in_person">In person</MenuItem>
                </TextField>
                <TextField
                  type="datetime-local"
                  label="Starts at"
                  value={form.starts_at}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, starts_at: e.target.value }))
                  }
                  slotProps={{ inputLabel: { shrink: true } }}
                  sx={{ minWidth: 220 }}
                />
              </Box>
              <TextField
                label="Description"
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                multiline
                rows={2}
              />
              <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <Button
                  fullWidth={false}
                  loading={busy}
                  onClick={() => void create()}
                >
                  Publish event
                </Button>
              </Box>
            </Stack>
          </SectionCard>
        ) : null}

        {error ? <Alert severity="error">{error}</Alert> : null}

        <Stack spacing={1.5}>
          {(events ?? []).map((ev) => (
            <Card key={ev.id}>
              <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                  <DateTile iso={ev.starts_at} />
                  <Box sx={{ minWidth: 0, flex: "1 1 260px" }}>
                    <Box
                      sx={{
                        display: "flex",
                        gap: 0.5,
                        mb: 0.75,
                        flexWrap: "wrap",
                      }}
                    >
                      <Chip
                        size="small"
                        color="primary"
                        variant="outlined"
                        label={EVENT_CATEGORY_LABELS[ev.category]}
                      />
                      <Chip
                        size="small"
                        variant="outlined"
                        icon={
                          ev.mode === "online" ? (
                            <Video size={13} />
                          ) : (
                            <MapPin size={13} />
                          )
                        }
                        label={ev.mode === "online" ? "Online" : "In person"}
                      />
                    </Box>
                    <Typography
                      component="h2"
                      sx={{
                        fontSize: 18,
                        fontWeight: 700,
                        letterSpacing: "-0.01em",
                      }}
                    >
                      {ev.title}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 0.5,
                        flexWrap: "wrap",
                      }}
                    >
                      <CalendarDays size={14} aria-hidden />
                      {new Date(ev.starts_at).toLocaleString(undefined, {
                        weekday: "short",
                        hour: "numeric",
                        minute: "2-digit",
                      })}{" "}
                      · hosted by {ev.host_name || "a member"}
                    </Typography>
                    {ev.description ? (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 0.5 }}
                      >
                        {ev.description}
                      </Typography>
                    ) : null}
                  </Box>
                  <Box
                    sx={{
                      textAlign: { xs: "left", sm: "right" },
                      flex: { xs: "1 1 100%", sm: "0 0 auto" },
                    }}
                  >
                    {registered[ev.id] ? (
                      <Stack
                        spacing={0.5}
                        sx={{
                          alignItems: { xs: "flex-start", sm: "flex-end" },
                        }}
                      >
                        <Stamp tone="proof">You're going</Stamp>
                        <Button
                          variant="text"
                          fullWidth={false}
                          onClick={() => void cancel(ev.id)}
                        >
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
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: "block", mt: 0.5 }}
                    >
                      {ev.registration_count}
                      {ev.capacity > 0 ? ` / ${ev.capacity}` : ""} going
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))}
          {events !== null && events.length === 0 ? (
            <Card>
              <EmptyState
                icon={CalendarDays}
                title="No upcoming events"
                description="Host the first one: a meetup, a workshop or a fireside chat with someone you admire."
              />
            </Card>
          ) : null}
        </Stack>
      </Stack>
    </DashboardShell>
  );
}
