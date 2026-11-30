import { useEffect, useState } from "react";

import { DashboardShell } from "@bridgelyn/auth";
import {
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
  TICKET_STATUS_COLOR,
  supportApi,
  type SupportTicket,
  type TicketCategory,
  type TicketPriority,
} from "../api/support";
import { TicketThread } from "../components/TicketThread";

export function SupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    category: "general" as TicketCategory,
    priority: "normal" as TicketPriority,
    subject: "",
    body: "",
  });

  const refresh = () => supportApi.myTickets().then(setTickets).catch(() => setTickets([]));

  useEffect(() => {
    void refresh();
  }, []);

  const create = async () => {
    if (!form.subject.trim() || !form.body.trim()) return;
    setBusy(true);
    try {
      const t = await supportApi.create({ ...form, subject: form.subject.trim(), body: form.body.trim() });
      setForm({ category: "general", priority: "normal", subject: "", body: "" });
      setShowForm(false);
      await refresh();
      setSelected(t.id);
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardShell
      title="Help & support"
      description="Raise a query and track it here. Need to talk? Choose 'Well-being' — it's confidential."
    >
      <Box sx={{ mb: 2, display: "flex", justifyContent: "flex-end" }}>
        <Button variant="secondary" fullWidth={false} onClick={() => setShowForm((s) => !s)}>
          {showForm ? "Close" : "New request"}
        </Button>
      </Box>

      {showForm ? (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Stack spacing={2}>
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                <TextField
                  select
                  label="Category"
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as TicketCategory }))}
                  sx={{ minWidth: 160 }}
                >
                  <MenuItem value="general">General</MenuItem>
                  <MenuItem value="technical">Technical</MenuItem>
                  <MenuItem value="account">Account</MenuItem>
                  <MenuItem value="wellbeing">Well-being (confidential)</MenuItem>
                </TextField>
                <TextField
                  select
                  label="Priority"
                  value={form.priority}
                  onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value as TicketPriority }))}
                  sx={{ minWidth: 140 }}
                >
                  <MenuItem value="low">Low</MenuItem>
                  <MenuItem value="normal">Normal</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                  <MenuItem value="urgent">Urgent</MenuItem>
                </TextField>
              </Box>
              <TextField
                label="Subject"
                value={form.subject}
                onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
              />
              <TextField
                label="How can we help?"
                value={form.body}
                onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
                multiline
                rows={3}
              />
              <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <Button fullWidth={false} loading={busy} onClick={() => void create()}>
                  Submit request
                </Button>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      ) : null}

      {selected ? (
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Button variant="text" fullWidth={false} onClick={() => setSelected(null)}>
              ← Back to my requests
            </Button>
            <Box sx={{ mt: 1 }}>
              <TicketThread ticketId={selected} isStaff={false} onChanged={refresh} />
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={1.5}>
          {tickets.map((t) => (
            <Card key={t.id} onClick={() => setSelected(t.id)} sx={{ cursor: "pointer" }}>
              <CardContent>
                <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1, flexWrap: "wrap" }}>
                  <Typography sx={{ fontWeight: 600 }}>{t.subject}</Typography>
                  <Chip size="small" color={TICKET_STATUS_COLOR[t.status]} label={t.status.replace("_", " ")} />
                </Box>
                <Typography variant="caption" color="text.secondary">
                  {t.category} · {t.message_count} message(s) · {new Date(t.created_at).toLocaleDateString()}
                </Typography>
              </CardContent>
            </Card>
          ))}
          {tickets.length === 0 ? (
            <Card sx={{ borderStyle: "dashed" }}>
              <CardContent>
                <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                  No requests yet — open one with "New request".
                </Typography>
              </CardContent>
            </Card>
          ) : null}
        </Stack>
      )}
    </DashboardShell>
  );
}
