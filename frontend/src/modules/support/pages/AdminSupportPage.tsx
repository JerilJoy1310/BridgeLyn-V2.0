import { useEffect, useState } from "react";

import { DashboardShell } from "@bridgelyn/auth";
import { Box, Button, Card, CardContent, Chip, Stack, Typography } from "@bridgelyn/maya-kit";

import {
  PRIORITY_COLOR,
  TICKET_STATUS_COLOR,
  supportApi,
  type SupportTicket,
} from "../api/support";
import { TicketThread } from "../components/TicketThread";

export function AdminSupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selected, setSelected] = useState<string | null>(null);

  const refresh = () => supportApi.adminQueue().then(setTickets).catch(() => setTickets([]));

  useEffect(() => {
    void refresh();
  }, []);

  return (
    <DashboardShell
      title="Support queue"
      description="Triage and respond to user queries. Priority is the escalation level."
    >
      {selected ? (
        <Card>
          <CardContent>
            <Button variant="text" fullWidth={false} onClick={() => setSelected(null)}>
              ← Back to queue
            </Button>
            <Box sx={{ mt: 1 }}>
              <TicketThread
                ticketId={selected}
                isStaff
                onChanged={() => {
                  void refresh();
                }}
              />
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={1.5}>
          {tickets.map((t) => (
            <Card key={t.id} onClick={() => setSelected(t.id)} sx={{ cursor: "pointer" }}>
              <CardContent>
                <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1, flexWrap: "wrap" }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 600 }}>
                      {t.subject}
                      {t.is_confidential ? (
                        <Chip size="small" color="secondary" label="confidential" sx={{ ml: 1 }} />
                      ) : null}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {t.user_name || "User"} · {t.category} · {new Date(t.created_at).toLocaleDateString()}
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", gap: 0.5, alignItems: "flex-start" }}>
                    <Chip size="small" color={PRIORITY_COLOR[t.priority]} label={t.priority} />
                    <Chip size="small" color={TICKET_STATUS_COLOR[t.status]} label={t.status.replace("_", " ")} />
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))}
          {tickets.length === 0 ? (
            <Card sx={{ borderStyle: "dashed" }}>
              <CardContent>
                <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                  Queue is clear — no open tickets.
                </Typography>
              </CardContent>
            </Card>
          ) : null}
        </Stack>
      )}
    </DashboardShell>
  );
}
