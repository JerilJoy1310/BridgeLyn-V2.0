import { useEffect, useState } from "react";

import {
  Box,
  Button,
  Chip,
  Stack,
  TextField,
  Typography,
} from "@bridgelyn/maya-kit";

import {
  TICKET_STATUS_COLOR,
  supportApi,
  type TicketDetail,
  type TicketStatus,
} from "../api/support";

const STAFF_STATUSES: TicketStatus[] = ["open", "in_progress", "resolved", "closed"];

export function TicketThread({
  ticketId,
  isStaff,
  onChanged,
}: {
  ticketId: string;
  isStaff: boolean;
  onChanged?: () => void;
}) {
  const [ticket, setTicket] = useState<TicketDetail | null>(null);
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () => supportApi.detail(ticketId).then(setTicket).catch(() => setTicket(null));

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticketId]);

  if (!ticket) return null;

  const send = async () => {
    if (!reply.trim()) return;
    setBusy(true);
    try {
      const updated = await supportApi.reply(ticketId, reply.trim());
      setTicket(updated);
      setReply("");
      onChanged?.();
    } finally {
      setBusy(false);
    }
  };

  const changeStatus = async (status: TicketStatus) => {
    await supportApi.setStatus(ticketId, status);
    await load();
    onChanged?.();
  };

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", mb: 1 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          {ticket.subject}
        </Typography>
        <Chip size="small" color={TICKET_STATUS_COLOR[ticket.status]} label={ticket.status.replace("_", " ")} />
        <Chip size="small" variant="outlined" label={ticket.category} />
      </Box>

      <Stack spacing={1}>
        {ticket.messages.map((m) => (
          <Box
            key={m.id}
            sx={{
              alignSelf: m.from_staff ? "flex-start" : "flex-end",
              maxWidth: "85%",
              bgcolor: m.from_staff ? "action.hover" : "primary.main",
              color: m.from_staff ? "text.primary" : "primary.contrastText",
              borderRadius: 2,
              p: 1.5,
            }}
          >
            <Typography variant="caption" sx={{ opacity: 0.8 }}>
              {m.from_staff ? "Support" : m.author_name || "You"}
            </Typography>
            <Typography variant="body2">{m.body}</Typography>
          </Box>
        ))}
      </Stack>

      <Box sx={{ mt: 2 }}>
        <TextField
          label="Reply"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          multiline
          rows={2}
        />
        <Box sx={{ mt: 1, display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Button fullWidth={false} loading={busy} onClick={() => void send()}>
            Send reply
          </Button>
          {isStaff
            ? STAFF_STATUSES.filter((s) => s !== ticket.status).map((s) => (
                <Button key={s} variant="text" fullWidth={false} onClick={() => void changeStatus(s)}>
                  Mark {s.replace("_", " ")}
                </Button>
              ))
            : null}
        </Box>
      </Box>
    </Box>
  );
}
