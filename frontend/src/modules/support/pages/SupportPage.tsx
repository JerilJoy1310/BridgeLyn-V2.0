import { useEffect, useState } from "react";
import { ChevronRight, LifeBuoy, MessageSquarePlus } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Box,
  Button,
  ButtonBase,
  Card,
  CardContent,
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
  type StampTone,
} from "@bridgelyn/maya-kit";

import {
  supportApi,
  type SupportTicket,
  type TicketCategory,
  type TicketPriority,
  type TicketStatus,
} from "../api/support";
import { TicketThread } from "../components/TicketThread";

const STATUS: Record<TicketStatus, { label: string; tone: StampTone }> = {
  open: { label: "Open", tone: "ai" },
  in_progress: { label: "In progress", tone: "proof" },
  resolved: { label: "Resolved", tone: "ink" },
  closed: { label: "Closed", tone: "outline" },
};

const CATEGORY_LABEL: Record<string, string> = {
  general: "General",
  technical: "Technical",
  account: "Account",
  wellbeing: "Well-being",
};

export function SupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    category: "general" as TicketCategory,
    priority: "normal" as TicketPriority,
    subject: "",
    body: "",
  });

  const refresh = () =>
    supportApi
      .myTickets()
      .then(setTickets)
      .catch(() => setTickets([]));

  useEffect(() => {
    void refresh();
  }, []);

  const create = async () => {
    if (!form.subject.trim() || !form.body.trim()) return;
    setBusy(true);
    try {
      const t = await supportApi.create({
        ...form,
        subject: form.subject.trim(),
        body: form.body.trim(),
      });
      setForm({
        category: "general",
        priority: "normal",
        subject: "",
        body: "",
      });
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
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow="We're here"
          title={
            <>
              Stuck? Ask. <HeroMark>A person</HeroMark> replies.
            </>
          }
          description="Questions about your account, a bug, or anything else. Choose Well-being to talk privately: those requests are confidential."
          stats={[
            {
              label: "Open",
              value: tickets
                ? tickets.filter(
                    (t) => t.status === "open" || t.status === "in_progress",
                  ).length
                : null,
            },
            {
              label: "Resolved",
              value: tickets
                ? tickets.filter(
                    (t) => t.status === "resolved" || t.status === "closed",
                  ).length
                : null,
            },
          ]}
          loading={tickets === null}
          aside={
            <PeopleScene
              seeds={["asha-support", "ananya", "ravi-support"]}
              badge={
                <Stamp tone="proof" onDark tilt={-3}>
                  A person replies
                </Stamp>
              }
            />
          }
          actions={
            <MuiButton variant="proof" onClick={() => setShowForm((s) => !s)}>
              {showForm ? "Close the form" : "New request"}
            </MuiButton>
          }
        />

        {showForm ? (
          <SectionCard title="New request" icon={MessageSquarePlus}>
            <Stack spacing={2}>
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                <TextField
                  select
                  label="Category"
                  value={form.category}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      category: e.target.value as TicketCategory,
                    }))
                  }
                  sx={{ minWidth: 160 }}
                >
                  <MenuItem value="general">General</MenuItem>
                  <MenuItem value="technical">Technical</MenuItem>
                  <MenuItem value="account">Account</MenuItem>
                  <MenuItem value="wellbeing">
                    Well-being (confidential)
                  </MenuItem>
                </TextField>
                <TextField
                  select
                  label="Priority"
                  value={form.priority}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      priority: e.target.value as TicketPriority,
                    }))
                  }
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
                onChange={(e) =>
                  setForm((f) => ({ ...f, subject: e.target.value }))
                }
              />
              <TextField
                label="How can we help?"
                value={form.body}
                onChange={(e) =>
                  setForm((f) => ({ ...f, body: e.target.value }))
                }
                multiline
                rows={3}
              />
              <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <Button
                  fullWidth={false}
                  loading={busy}
                  onClick={() => void create()}
                >
                  Send request
                </Button>
              </Box>
            </Stack>
          </SectionCard>
        ) : null}

        {selected ? (
          <Card>
            <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
              <Button
                variant="text"
                fullWidth={false}
                onClick={() => setSelected(null)}
              >
                Back to my requests
              </Button>
              <Box sx={{ mt: 1 }}>
                <TicketThread
                  ticketId={selected}
                  isStaff={false}
                  onChanged={refresh}
                />
              </Box>
            </CardContent>
          </Card>
        ) : (
          <SectionCard title="My requests" icon={LifeBuoy} flush>
            {tickets !== null && tickets.length === 0 ? (
              <EmptyState
                dense
                icon={LifeBuoy}
                title="No requests yet"
                description="Open one with New request. You'll see every reply here."
              />
            ) : (
              <Stack component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
                {(tickets ?? []).map((t, i) => (
                  <Box
                    component="li"
                    key={t.id}
                    sx={{ borderTop: i === 0 ? 0 : 1, borderColor: "divider" }}
                  >
                    <ButtonBase
                      onClick={() => setSelected(t.id)}
                      sx={{
                        width: "100%",
                        textAlign: "left",
                        display: "flex",
                        gap: 1.5,
                        alignItems: "center",
                        px: { xs: 2.5, sm: 3 },
                        py: 2,
                        "&:hover": { bgcolor: "action.hover" },
                      }}
                    >
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography sx={{ fontWeight: 700 }}>
                          {t.subject}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {CATEGORY_LABEL[t.category] ?? t.category} ·{" "}
                          {t.message_count}{" "}
                          {t.message_count === 1 ? "message" : "messages"} ·{" "}
                          {new Date(t.created_at).toLocaleDateString(
                            undefined,
                            { day: "numeric", month: "short" },
                          )}
                        </Typography>
                      </Box>
                      <Stamp tone={STATUS[t.status]?.tone ?? "outline"}>
                        {STATUS[t.status]?.label ?? t.status}
                      </Stamp>
                      <ChevronRight size={18} aria-hidden />
                    </ButtonBase>
                  </Box>
                ))}
              </Stack>
            )}
          </SectionCard>
        )}
      </Stack>
    </DashboardShell>
  );
}
