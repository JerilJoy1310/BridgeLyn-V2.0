import { useEffect, useState } from "react";
import { BadgeCheck, ChevronDown, GraduationCap, Search, Target } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Box,
  Button,
  EmptyState,
  FormControlLabel,
  Grid,
  HeroMark,
  HeroPanel,
  MuiButton,
  PeopleScene,
  PersonAvatar,
  SectionCard,
  Skeleton,
  Stack,
  Stamp,
  Switch,
  TextField,
  Typography,
} from "@bridgelyn/maya-kit";

import { discoveryApi, type Candidate } from "../api/discovery";

const BADGE_LABEL: Record<string, string> = {
  identity: "ID verified",
  professional: "Background verified",
  skill: "Skills verified",
  project: "Project verified",
};

export function TalentSearchPage() {
  const [results, setResults] = useState<Candidate[]>([]);
  const [q, setQ] = useState("");
  const [skill, setSkill] = useState("");
  const [verified, setVerified] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [searching, setSearching] = useState(false);

  const search = () =>
    discoveryApi
      .search({ q: q.trim(), skill: skill.trim(), verified })
      .then(setResults)
      .catch(() => setResults([]))
      .finally(() => {
        setLoaded(true);
        setSearching(false);
      });

  useEffect(() => {
    void search();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const verifiedCount = results.filter((c) => c.badges.length > 0).length;
  const topSkill = mostCommon(results.flatMap((c) => c.skills));
  const shown = results.length >= 20 ? "20+" : results.length;

  return (
    <DashboardShell title="Find talent" description="Search verified student profiles by skill, name, or domain.">
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow="Talent search"
          title={
            <>
              Find people by <HeroMark>proof</HeroMark>, not pedigree
            </>
          }
          description="Every profile carries verified badges, skills and XP from real work on Bridgelyn. Opening a profile lets the student know a recruiter looked."
          stats={[
            { label: "Showing", value: shown },
            { label: "Verified", value: verifiedCount },
            {
              label: "Top skill",
              value: topSkill ? (
                <Box component="span" sx={{ display: "block", fontSize: "0.62em", lineHeight: 1.25, overflowWrap: "anywhere" }}>
                  {topSkill}
                </Box>
              ) : (
                "—"
              ),
            },
          ]}
          loading={!loaded}
          aside={
            <PeopleScene
              seeds={["tara", "yusuf", "neha", "omar", "liya"]}
              label="Students on Bridgelyn"
              badge={
                <Stamp tone="proof" onDark tilt={-3}>
                  Verified
                </Stamp>
              }
            />
          }
        />

        <SectionCard title="Search" icon={Search} headingLevel="h2">
          <Box
            component="form"
            onSubmit={(e: React.FormEvent) => {
              e.preventDefault();
              setSearching(true);
              void search();
            }}
          >
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField label="Name or institution" value={q} onChange={(e) => setQ(e.target.value)} fullWidth />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField label="Skill" value={skill} onChange={(e) => setSkill(e.target.value)} fullWidth />
              </Grid>
            </Grid>
            <Box sx={{ mt: 1.5, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
              <FormControlLabel
                control={<Switch checked={verified} onChange={(e) => setVerified(e.target.checked)} />}
                label="Verified only"
                sx={{ minHeight: 44 }}
              />
              <Button type="submit" fullWidth={false} loading={searching}>
                Search
              </Button>
            </Box>
          </Box>
        </SectionCard>

        {!loaded ? (
          <Grid container spacing={2}>
            {[0, 1].map((i) => (
              <Grid key={i} size={{ xs: 12, md: 6 }}>
                <Skeleton variant="rounded" height={180} />
              </Grid>
            ))}
          </Grid>
        ) : results.length === 0 ? (
          <SectionCard>
            <EmptyState
              art="faces"
              faces={["tara", "yusuf", "neha"]}
              title="No one matches yet"
              description="Try a broader skill, a shorter name, or turn off Verified only."
            />
          </SectionCard>
        ) : (
          <Grid container spacing={2}>
            {results.map((c) => (
              <Grid key={c.user_id} size={{ xs: 12, md: 6 }}>
                <CandidateCard c={c} />
              </Grid>
            ))}
          </Grid>
        )}
      </Stack>
    </DashboardShell>
  );
}

function CandidateCard({ c }: { c: Candidate }) {
  const [open, setOpen] = useState(false);
  const [viewed, setViewed] = useState(false);

  const toggle = () => {
    // Opening a candidate records a profile view (server-side) once per visit.
    if (!viewed) {
      void discoveryApi.candidate(c.user_id).catch(() => undefined);
      setViewed(true);
    }
    setOpen((o) => !o);
  };

  return (
    <SectionCard>
      <Box sx={{ display: "flex", gap: 1.75, alignItems: "flex-start" }}>
        <PersonAvatar seed={c.full_name || c.user_id} size={52} />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            component="h3"
            sx={{ fontWeight: 800, fontSize: 18, letterSpacing: "-0.01em", display: "flex", alignItems: "center", gap: 0.75 }}
          >
            <Box component="span" sx={{ minWidth: 0, overflowWrap: "anywhere" }}>
              {c.full_name || "Candidate"}
            </Box>
            {c.badges.length > 0 ? (
              <Box component="span" sx={{ display: "flex", color: "primary.main", flexShrink: 0 }} aria-label="Verified" role="img">
                <BadgeCheck size={18} aria-hidden />
              </Box>
            ) : null}
          </Typography>
          {c.institution ? (
            <Typography variant="body2" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.25 }}>
              <GraduationCap size={15} aria-hidden style={{ flexShrink: 0 }} />
              <span>
                {c.institution}
                {c.graduation_year ? ` · ${c.graduation_year}` : ""}
              </span>
            </Typography>
          ) : null}
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.25 }}>
            {c.xp.toLocaleString()} XP · {c.reputation_score} reputation
          </Typography>
        </Box>
      </Box>

      {c.badges.length > 0 ? (
        <Box sx={{ mt: 1.5, display: "flex", flexWrap: "wrap", gap: 0.75 }}>
          {c.badges.map((b) => (
            <Stamp key={b} tone="proof">
              {BADGE_LABEL[b] ?? `${b} verified`}
            </Stamp>
          ))}
        </Box>
      ) : null}

      {c.skills.length > 0 ? (
        <Box sx={{ mt: 1.25, display: "flex", flexWrap: "wrap", gap: 0.75 }}>
          {c.skills.slice(0, 8).map((s) => (
            <Stamp key={s} tone="outline">
              {s}
            </Stamp>
          ))}
        </Box>
      ) : null}

      {open ? (
        <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: "divider", display: "grid", gap: 1.25 }}>
          <Detail label="Looking for" value={c.target_roles.join(", ")} />
          <Detail label="Domains" value={c.target_domains.join(", ")} />
          <Detail label="Education" value={c.education_level} />
        </Box>
      ) : null}

      <MuiButton
        onClick={toggle}
        aria-expanded={open}
        startIcon={<Target size={16} aria-hidden />}
        endIcon={
          <Box component="span" sx={{ display: "flex", transition: "transform .2s", transform: open ? "rotate(180deg)" : "none" }}>
            <ChevronDown size={16} aria-hidden />
          </Box>
        }
        sx={{ mt: 1.5, minHeight: 44, px: 1 }}
      >
        {open ? "Hide goals" : "See goals"}
      </MuiButton>
    </SectionCard>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ mt: 0.25 }}>
        {value || "Not shared yet"}
      </Typography>
    </Box>
  );
}

function mostCommon(items: string[]): string | null {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(item, (counts.get(item) ?? 0) + 1);
  let best: string | null = null;
  let bestCount = 0;
  for (const [item, n] of counts) {
    if (n > bestCount) {
      best = item;
      bestCount = n;
    }
  }
  return best;
}
