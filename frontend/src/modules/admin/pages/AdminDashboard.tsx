import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, LifeBuoy, Lock } from "lucide-react";

import { DashboardShell, useAppSelector } from "@bridgelyn/auth";
import {
  Box,
  EmptyState,
  Grid,
  HeroMark,
  HeroPanel,
  MuiButton,
  PeopleScene,
  PersonAvatar,
  SectionCard,
  Stack,
  Stamp,
  Typography,
  type StampTone,
} from "@bridgelyn/maya-kit";
import { NotificationBell } from "@bridgelyn/notifications";
import { supportApi, type SupportTicket } from "@bridgelyn/support";
import { verificationApi, type VerificationKind, type VerificationRequest } from "@bridgelyn/verification";

const KIND_LABEL: Record<VerificationKind, string> = {
  identity: "Identity",
  professional: "Background",
  skill: "Skill",
  project: "Project",
};

const PRIORITY: Record<SupportTicket["priority"], { label: string; tone: StampTone }> = {
  urgent: { label: "Urgent", tone: "ink" },
  high: { label: "High", tone: "proof" },
  normal: { label: "Normal", tone: "outline" },
  low: { label: "Low", tone: "outline" },
};

const CATEGORY_LABEL: Record<SupportTicket["category"], string> = {
  general: "General",
  technical: "Technical",
  account: "Account",
  wellbeing: "Well-being",
};

/** Queues come back one page (20) at a time; say "20+" rather than a capped count. */
function upTo20(n: number): string | number {
  return n >= 20 ? "20+" : n;
}

function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

// On phones a row's stamp moves into its second line, so the name keeps its width.
function PhoneOnly({ children }: { children: React.ReactNode }) {
  return (
    <Box component="span" sx={{ display: { xs: "inline", sm: "none" }, fontWeight: 700 }}>
      {children}
    </Box>
  );
}

function WideOnly({ children }: { children: React.ReactNode }) {
  return <Box sx={{ display: { xs: "none", sm: "block" }, flexShrink: 0 }}>{children}</Box>;
}

function rowSx(first: boolean) {
  return {
    display: "flex",
    gap: 1.5,
    alignItems: "center",
    px: { xs: 2.5, sm: 3 },
    py: 1.75,
    borderTop: first ? 0 : 1,
    borderColor: "divider",
    color: "inherit",
    textDecoration: "none",
    "&:hover": { bgcolor: "action.hover" },
  } as const;
}

export function AdminDashboard(): React.ReactNode {
  const user = useAppSelector((state) => state.auth.user);
  const [checks, setChecks] = useState<VerificationRequest[] | null>(null);
  const [tickets, setTickets] = useState<SupportTicket[] | null>(null);

  useEffect(() => {
    void verificationApi
      .adminQueue()
      .then(setChecks)
      .catch(() => setChecks([]));
    void supportApi
      .adminQueue()
      .then(setTickets)
      .catch(() => setTickets([]));
  }, []);

  const pendingChecks = checks ?? [];
  const waiting = (tickets ?? []).filter((t) => t.status === "open" || t.status === "in_progress");
  const urgent = waiting.filter((t) => t.priority === "urgent" || t.priority === "high");
  const confidential = waiting.filter((t) => t.is_confidential);
  const total = pendingChecks.length + waiting.length;
  const loaded = checks !== null && tickets !== null;

  return (
    <DashboardShell
      title="Super Admin"
      description="Platform operations: verification, support and the community's safety."
      actions={<NotificationBell />}
    >
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow="Operations desk"
          title={
            !loaded ? (
              "Checking the queues"
            ) : total > 0 ? (
              <>
                <HeroMark>{upTo20(total)}</HeroMark> {total === 1 ? "item needs" : "items need"} a decision
              </>
            ) : (
              <>
                Every queue is <HeroMark>clear</HeroMark>
              </>
            )
          }
          description="Verify people so students can trust who they meet, and answer tickets by priority. Confidential well-being tickets carry a lock."
          stats={[
            { label: "To verify", value: upTo20(pendingChecks.length) },
            { label: "Open tickets", value: upTo20(waiting.length) },
            { label: "High priority", value: upTo20(urgent.length), hint: urgent.length ? "Answer today" : undefined },
            { label: "Confidential", value: upTo20(confidential.length) },
          ]}
          loading={!loaded}
          actions={
            <MuiButton
              component={Link}
              to={pendingChecks.length > 0 || waiting.length === 0 ? "/admin/verification" : "/admin/support"}
              variant="proof"
            >
              {pendingChecks.length > 0 || waiting.length === 0 ? "Review verifications" : "Open support queue"}
            </MuiButton>
          }
          aside={
            <PeopleScene
              seeds={["zara", user?.full_name || user?.email || "admin", "imran", "lekha"]}
              label="The Bridgelyn team"
              badge={
                <Stamp tone="proof" onDark tilt={-3}>
                  Admin
                </Stamp>
              }
            />
          }
        />

        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, lg: 6 }}>
            <SectionCard
              title="Verification queue"
              subtitle={pendingChecks.length ? "Newest requests first." : undefined}
              icon={BadgeCheck}
              flush
              action={
                <MuiButton component={Link} to="/admin/verification" size="small" endIcon={<ArrowRight size={14} aria-hidden />}>
                  Open
                </MuiButton>
              }
            >
              {checks !== null && pendingChecks.length === 0 ? (
                <EmptyState
                  dense
                  art="faces"
                  faces={["zara", "imran", "lekha"]}
                  title="Nothing to verify"
                  description="New identity, background, skill and project requests appear here."
                />
              ) : (
                <Stack component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
                  {pendingChecks.slice(0, 5).map((r, i) => (
                    <li key={r.id}>
                      <Box component={Link} to="/admin/verification" sx={rowSx(i === 0)}>
                        <PersonAvatar seed={r.user_name || r.user} size={40} />
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography sx={{ fontWeight: 700 }} noWrap>
                            {r.user_name || "User"}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" noWrap>
                            <PhoneOnly>{KIND_LABEL[r.kind]} · </PhoneOnly>
                            {r.subject || "No subject"} · {shortDate(r.created_at)}
                          </Typography>
                        </Box>
                        <WideOnly>
                          <Stamp tone="ai">{KIND_LABEL[r.kind]}</Stamp>
                        </WideOnly>
                      </Box>
                    </li>
                  ))}
                </Stack>
              )}
            </SectionCard>
          </Grid>

          <Grid size={{ xs: 12, lg: 6 }}>
            <SectionCard
              title="Support queue"
              subtitle={waiting.length ? "Highest priority first." : undefined}
              icon={LifeBuoy}
              flush
              action={
                <MuiButton component={Link} to="/admin/support" size="small" endIcon={<ArrowRight size={14} aria-hidden />}>
                  Open
                </MuiButton>
              }
            >
              {tickets !== null && waiting.length === 0 ? (
                <EmptyState
                  dense
                  icon={LifeBuoy}
                  title="No one is waiting"
                  description="Questions from students, mentors and recruiters land here."
                />
              ) : (
                <Stack component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
                  {[...waiting]
                    .sort((a, b) => rank(a) - rank(b) || a.created_at.localeCompare(b.created_at))
                    .slice(0, 5)
                    .map((t, i) => (
                      <li key={t.id}>
                        <Box component={Link} to="/admin/support" sx={rowSx(i === 0)}>
                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Typography sx={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 0.75 }} noWrap>
                              {t.is_confidential ? (
                                <Box component="span" sx={{ display: "flex", color: "secondary.main", flexShrink: 0 }} role="img" aria-label="Confidential">
                                  <Lock size={14} aria-hidden />
                                </Box>
                              ) : null}
                              <Box component="span" sx={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                                {t.subject}
                              </Box>
                            </Typography>
                            <Typography variant="body2" color="text.secondary" noWrap>
                              <PhoneOnly>{PRIORITY[t.priority].label} · </PhoneOnly>
                              {t.user_name || "User"} · {CATEGORY_LABEL[t.category] ?? t.category} · {shortDate(t.created_at)}
                            </Typography>
                          </Box>
                          <WideOnly>
                            <Stamp tone={PRIORITY[t.priority].tone}>{PRIORITY[t.priority].label}</Stamp>
                          </WideOnly>
                        </Box>
                      </li>
                    ))}
                </Stack>
              )}
            </SectionCard>
          </Grid>
        </Grid>
      </Stack>
    </DashboardShell>
  );
}

const PRIORITY_RANK: Record<SupportTicket["priority"], number> = { urgent: 0, high: 1, normal: 2, low: 3 };

function rank(t: SupportTicket): number {
  // Confidential well-being tickets jump the line within their priority.
  return PRIORITY_RANK[t.priority] * 2 + (t.is_confidential ? 0 : 1);
}
