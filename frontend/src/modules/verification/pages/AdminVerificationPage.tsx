import { useEffect, useState } from "react";
import { BadgeCheck, ExternalLink, FileText } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  Button,
  EmptyState,
  HeroMark,
  HeroPanel,
  Link,
  PeopleScene,
  PersonAvatar,
  SectionCard,
  Skeleton,
  Stack,
  Stamp,
  Typography,
} from "@bridgelyn/maya-kit";

import { verificationApi, type VerificationKind, type VerificationRequest } from "../api/verification";

const KIND_LABEL: Record<VerificationKind, string> = {
  identity: "Identity",
  professional: "Background",
  skill: "Skill",
  project: "Project",
};

function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export function AdminVerificationPage() {
  const [queue, setQueue] = useState<VerificationRequest[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [deciding, setDeciding] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = () =>
    verificationApi
      .adminQueue()
      .then(setQueue)
      .catch(() => setQueue([]))
      .finally(() => setLoaded(true));

  useEffect(() => {
    void refresh();
  }, []);

  const decide = async (id: string, approve: boolean) => {
    setDeciding(`${id}:${approve ? "yes" : "no"}`);
    setError(null);
    try {
      await verificationApi.decide(id, approve);
      setQueue((prev) => prev.filter((r) => r.id !== id));
    } catch {
      setError("That decision didn't save. Try again.");
    } finally {
      setDeciding(null);
    }
  };

  const byKind = (kind: VerificationKind) => queue.filter((r) => r.kind === kind).length;
  const full = queue.length >= 20;
  const faces = queue.slice(0, 4).map((r) => r.user_name || r.user);

  return (
    <DashboardShell title="Verification queue" description="Review and decide pending verification requests.">
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow="Trust & verification"
          title={
            queue.length > 0 ? (
              <>
                <HeroMark>{full ? "20+" : queue.length}</HeroMark> {queue.length === 1 ? "person is" : "people are"}{" "}
                waiting to be verified
              </>
            ) : (
              <>
                The queue is <HeroMark>clear</HeroMark>
              </>
            )
          }
          description="Each approval puts a stamp on someone's profile that recruiters and students rely on. Check the evidence before you approve."
          stats={[
            { label: "Identity", value: byKind("identity") },
            { label: "Background", value: byKind("professional") },
            { label: "Skill", value: byKind("skill") },
            { label: "Project", value: byKind("project") },
          ]}
          loading={!loaded}
          aside={
            <PeopleScene
              seeds={faces.length >= 3 ? faces : ["zara", "imran", "lekha", "dev"]}
              label="People waiting for verification"
              badge={
                <Stamp tone="proof" onDark tilt={-3} icon={<BadgeCheck size={12} aria-hidden />}>
                  Verified
                </Stamp>
              }
            />
          }
        />

        {error ? <Alert severity="error">{error}</Alert> : null}

        <SectionCard
          title="Pending requests"
          subtitle={queue.length ? "Newest first. Approving adds the badge to their profile." : undefined}
          icon={BadgeCheck}
          flush
        >
          {!loaded ? (
            <Stack spacing={1} sx={{ p: { xs: 2.5, sm: 3 } }}>
              <Skeleton height={72} />
              <Skeleton height={72} />
            </Stack>
          ) : queue.length === 0 ? (
            <EmptyState
              art="faces"
              faces={["zara", "imran", "lekha"]}
              title="Nothing pending"
              description="New identity, background, skill and project requests appear here."
            />
          ) : (
            <Stack component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
              {queue.map((r, i) => (
                <Box
                  component="li"
                  key={r.id}
                  sx={{ px: { xs: 2.5, sm: 3 }, py: 2.25, borderTop: i === 0 ? 0 : 1, borderColor: "divider" }}
                >
                  <Box sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
                    <PersonAvatar seed={r.user_name || r.user} size={44} />
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
                        <Typography sx={{ fontWeight: 700 }}>{r.user_name || "User"}</Typography>
                        <Stamp tone="ai">{KIND_LABEL[r.kind]}</Stamp>
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        Requested {shortDate(r.created_at)}
                      </Typography>
                      {r.subject ? (
                        <Typography variant="body2" sx={{ mt: 0.75, fontWeight: 600, overflowWrap: "anywhere" }}>
                          {r.subject}
                        </Typography>
                      ) : null}
                      {r.note ? (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25, overflowWrap: "anywhere" }}>
                          {r.note}
                        </Typography>
                      ) : null}
                      {r.evidence_url || r.document_url ? (
                        <Box sx={{ mt: 1, display: "flex", gap: 2, flexWrap: "wrap" }}>
                          {r.evidence_url ? (
                            <EvidenceLink href={r.evidence_url} icon={<ExternalLink size={14} aria-hidden />}>
                              Evidence
                            </EvidenceLink>
                          ) : null}
                          {r.document_url ? (
                            <EvidenceLink href={r.document_url} icon={<FileText size={14} aria-hidden />}>
                              Document
                            </EvidenceLink>
                          ) : null}
                        </Box>
                      ) : null}
                    </Box>
                  </Box>
                  <Box sx={{ mt: 1.5, pl: { sm: 7 }, display: "flex", gap: 1, flexWrap: "wrap" }}>
                    <Button
                      fullWidth={false}
                      loading={deciding === `${r.id}:yes`}
                      disabled={deciding !== null}
                      onClick={() => void decide(r.id, true)}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="secondary"
                      fullWidth={false}
                      loading={deciding === `${r.id}:no`}
                      disabled={deciding !== null}
                      onClick={() => void decide(r.id, false)}
                    >
                      Reject
                    </Button>
                  </Box>
                </Box>
              ))}
            </Stack>
          )}
        </SectionCard>
      </Stack>
    </DashboardShell>
  );
}

function EvidenceLink({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      target="_blank"
      rel="noreferrer"
      sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, minHeight: 44, fontWeight: 700, fontSize: 14 }}
    >
      {icon}
      {children}
      <Box component="span" sx={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
        (opens in a new tab)
      </Box>
    </Link>
  );
}
