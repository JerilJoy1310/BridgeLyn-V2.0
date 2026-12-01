import { useEffect, useState } from "react";
import { ArrowLeft, ChevronRight, LifeBuoy, Lock } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Box,
  ButtonBase,
  EmptyState,
  HeroMark,
  HeroPanel,
  MuiButton,
  PeopleScene,
  PersonAvatar,
  SectionCard,
  Skeleton,
  Stack,
  Stamp,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  type StampTone,
} from "@bridgelyn/maya-kit";

import { supportApi, type SupportTicket, type TicketPriority, type TicketStatus } from "../api/support";
import { TicketThread } from "../components/TicketThread";

const PRIORITY: Record<TicketPriority, { label: string; tone: StampTone; rank: number }> = {
  urgent: { label: "Urgent", tone: "ink", rank: 0 },
  high: { label: "High", tone: "proof", rank: 1 },
  normal: { label: "Normal", tone: "outline", rank: 2 },
  low: { label: "Low", tone: "outline", rank: 3 },
};

const STATUS_LABEL: Record<TicketStatus, string> = {
  open: "Open",
  in_progress: "In progress",
  resolved: "Resolved",
  closed: "Closed",
};

const CATEGORY_LABEL: Record<SupportTicket["category"], string> = {
  general: "General",
  technical: "Technical",
  account: "Account",
  wellbeing: "Well-being",
};

type View = "waiting" | "resolved";

function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

export function AdminSupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [view, setView] = useState<View>("waiting");

  const refresh = () =>
    supportApi
      .adminQueue()
      .then(setTickets)
      .catch(() => setTickets([]))
      .finally(() => setLoaded(true));

  useEffect(() => {
    void refresh();
  }, []);

  const waiting = tickets.filter((t) => t.status === "open" || t.status === "in_progress");
  const resolved = tickets.filter((t) => t.status === "resolved");
  const shownList = (view === "waiting" ? waiting : resolved).sort(
    (a, b) => PRIORITY[a.priority].rank - PRIORITY[b.priority].rank || b.created_at.localeCompare(a.created_at),
  );
  const urgent = waiting.filter((t) => t.priority === "urgent" || t.priority === "high").length;
  const confidential = waiting.filter((t) => t.is_confidential).length;
  const capped = (n: number) => (tickets.length >= 20 && n > 0 ? `${n}+` : n);

  if (selected) {
    return (
      <DashboardShell title="Support queue" description="Triage and respond to user queries. Priority is the escalation level.">
        <SectionCard>
          <MuiButton onClick={() => setSelected(null)} startIcon={<ArrowLeft size={16} aria-hidden />} sx={{ minHeight: 44, px: 1 }}>
            Back to queue
          </MuiButton>
          <Box sx={{ mt: 1 }}>
            <TicketThread
              ticketId={selected}
              isStaff
              onChanged={() => {
                void refresh();
              }}
            />
          </Box>
        </SectionCard>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title="Support queue" description="Triage and respond to user queries. Priority is the escalation level.">
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow="Support desk"
          title={
            waiting.length > 0 ? (
              <>
                <HeroMark>{capped(waiting.length)}</HeroMark> {waiting.length === 1 ? "person is" : "people are"} waiting
                on a reply
              </>
            ) : (
              <>
                Everyone has an <HeroMark>answer</HeroMark>
              </>
            )
          }
          description="Answer urgent and high-priority tickets first. Confidential well-being tickets carry a lock."
          stats={[
            { label: "Waiting", value: capped(waiting.length) },
            { label: "High priority", value: capped(urgent), hint: urgent ? "Answer today" : undefined },
            { label: "Confidential", value: capped(confidential) },
            { label: "Resolved", value: capped(resolved.length) },
          ]}
          loading={!loaded}
          aside={
            <PeopleScene
              seeds={["lekha", "rahul", "imran", "sara"]}
              label="The support team with the people they help"
              badge={
                <Stamp tone="proof" onDark tilt={-3}>
                  Support
                </Stamp>
              }
            />
          }
        />

        <SectionCard
          title="Tickets"
          subtitle="Highest priority first, then newest."
          icon={LifeBuoy}
          flush
        >
          <Box sx={{ px: { xs: 2.5, sm: 3 }, pb: 1.5 }}>
            <ToggleButtonGroup
              exclusive
              size="small"
              value={view}
              onChange={(_, v: View | null) => v && setView(v)}
              aria-label="Which tickets to show"
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              <ToggleButton value="waiting" sx={{ flex: { xs: 1, sm: "none" }, minHeight: 44, px: 2, textTransform: "none", fontWeight: 700 }}>
                Waiting ({waiting.length})
              </ToggleButton>
              <ToggleButton value="resolved" sx={{ flex: { xs: 1, sm: "none" }, minHeight: 44, px: 2, textTransform: "none", fontWeight: 700 }}>
                Resolved ({resolved.length})
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
          {!loaded ? (
            <Stack spacing={1} sx={{ p: { xs: 2.5, sm: 3 } }}>
              <Skeleton height={64} />
              <Skeleton height={64} />
            </Stack>
          ) : shownList.length === 0 ? (
            <EmptyState
              art="faces"
              faces={["lekha", "rahul", "sara"]}
              title={view === "waiting" ? "Queue is clear" : "Nothing resolved yet"}
              description={
                view === "waiting"
                  ? "No one is waiting on a reply. New tickets appear here."
                  : "Tickets you resolve stay here until they're closed."
              }
            />
          ) : (
            <Stack component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
              {shownList.map((t, i) => (
                <li key={t.id}>
                  <ButtonBase
                    onClick={() => setSelected(t.id)}
                    sx={{
                      width: "100%",
                      textAlign: "left",
                      display: "flex",
                      gap: 1.5,
                      alignItems: "center",
                      px: { xs: 2.5, sm: 3 },
                      py: 1.75,
                      borderTop: i === 0 ? 0 : 1,
                      borderColor: "divider",
                      "&:hover": { bgcolor: "action.hover" },
                      "&.Mui-focusVisible": { bgcolor: "action.focus" },
                    }}
                  >
                    <Box sx={{ display: { xs: "none", sm: "block" } }}>
                      <PersonAvatar seed={t.user_name || t.user} size={40} />
                    </Box>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      {/* Phones: the priority stamp sits above the subject so the subject gets the full width. */}
                      <Box sx={{ display: { xs: "flex", sm: "none" }, gap: 0.75, alignItems: "center", mb: 0.75 }}>
                        <Stamp tone={PRIORITY[t.priority].tone}>{PRIORITY[t.priority].label}</Stamp>
                      </Box>
                      <Typography sx={{ fontWeight: 700, display: "flex", alignItems: "flex-start", gap: 0.75 }}>
                        {t.is_confidential ? (
                          <Box
                            component="span"
                            role="img"
                            aria-label="Confidential"
                            sx={{ display: "flex", color: "secondary.main", flexShrink: 0, mt: "3px" }}
                          >
                            <Lock size={14} aria-hidden />
                          </Box>
                        ) : null}
                        <Box
                          component="span"
                          sx={{
                            minWidth: 0,
                            overflow: "hidden",
                            display: "-webkit-box",
                            WebkitLineClamp: { xs: 2, sm: 1 },
                            WebkitBoxOrient: "vertical",
                          }}
                        >
                          {t.subject}
                        </Box>
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                        {t.user_name || "User"} · {CATEGORY_LABEL[t.category] ?? t.category} · {STATUS_LABEL[t.status]} ·{" "}
                        {shortDate(t.created_at)}
                        {t.message_count > 0 ? (
                          <Box component="span" sx={{ whiteSpace: "nowrap" }}>
                            {" · "}
                            {t.message_count} {t.message_count === 1 ? "message" : "messages"}
                          </Box>
                        ) : null}
                      </Typography>
                    </Box>
                    <Box sx={{ display: { xs: "none", sm: "block" }, flexShrink: 0 }}>
                      <Stamp tone={PRIORITY[t.priority].tone}>{PRIORITY[t.priority].label}</Stamp>
                    </Box>
                    <ChevronRight size={18} aria-hidden style={{ flexShrink: 0 }} />
                  </ButtonBase>
                </li>
              ))}
            </Stack>
          )}
        </SectionCard>
      </Stack>
    </DashboardShell>
  );
}
