import { useEffect, useState } from "react";
import { BadgeCheck, ChevronDown, GraduationCap, Search, ShieldCheck, Target } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Box,
  brand,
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
  Trans,
  Typography,
  useTranslation,
  type TFunction,
} from "@bridgelyn/maya-kit";

import { discoveryApi, type Candidate, type ProofLevel, type SkillProof } from "../api/discovery";

/** Levels that count as proof (more than a skill someone only listed or tagged). */
const PROVEN: ProofLevel[] = ["verified", "project", "certificate", "check"];

function badgeLabel(t: TFunction, kind: string): string {
  switch (kind) {
    case "identity":
      return t("ID verified");
    case "professional":
      return t("Background verified");
    case "skill":
      return t("Skills verified");
    case "project":
      return t("Project verified");
    default:
      return t("{{kind}} verified", { kind });
  }
}

function proofLabel(t: TFunction, level: ProofLevel): string {
  switch (level) {
    case "verified":
      return t("Verified by Bridgelyn");
    case "project":
      return t("Mentor-approved project");
    case "certificate":
      return t("Course certificate");
    case "check":
      return t("Passed a lesson check");
    case "showcase":
      return t("Published project");
    case "listed":
      return t("Listed on profile");
    default:
      return t("Not shown yet");
  }
}

export interface TalentSearchPageProps {
  /** Recruiters find talent to hire; verified mentors find students to guide. */
  audience?: "recruiter" | "mentor";
}

export function TalentSearchPage({ audience = "recruiter" }: TalentSearchPageProps) {
  const { t } = useTranslation();
  const mentor = audience === "mentor";
  const [results, setResults] = useState<Candidate[]>([]);
  const [q, setQ] = useState("");
  const [skill, setSkill] = useState("");
  const [verified, setVerified] = useState(false);
  const [proven, setProven] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [searching, setSearching] = useState(false);
  const [forbidden, setForbidden] = useState(false);

  const search = () =>
    discoveryApi
      .search({ q: q.trim(), skill: skill.trim(), verified, proven })
      .then((rows) => {
        setResults(rows);
        setForbidden(false);
      })
      .catch((err: { response?: { status?: number } }) => {
        setResults([]);
        setForbidden(err?.response?.status === 403);
      })
      .finally(() => {
        setLoaded(true);
        setSearching(false);
      });

  useEffect(() => {
    void search();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const verifiedCount = results.filter((c) => c.badges.length > 0).length;
  const provenCount = results.filter((c) => (c.proof ?? []).some((p) => PROVEN.includes(p.level))).length;
  const topSkill = mostCommon(results.flatMap((c) => c.skills));
  const shown = results.length >= 20 ? "20+" : results.length;

  return (
    <DashboardShell
      title={mentor ? t("Find students") : t("Find talent")}
      description={
        mentor
          ? t("Find students who have shown the skills you mentor.")
          : t("Search verified student profiles by skill, name, or domain.")
      }
    >
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow={mentor ? t("Student search") : t("Talent search")}
          title={<Trans t={t} i18nKey="Find people by <mark>proof</mark>, not pedigree" components={{ mark: <HeroMark>{""}</HeroMark> }} />}
          description={
            mentor
              ? t(
                  "Search by skill to see how each student has shown it: verified, a mentor-approved project, a course certificate or a passed lesson check. Opening a profile lets the student know a mentor looked.",
                )
              : t(
                  "Search by skill to see how each student has shown it: verified, a mentor-approved project, a course certificate or a passed lesson check. Opening a profile lets the student know a recruiter looked.",
                )
          }
          stats={[
            { label: t("Showing"), value: shown },
            { label: t("With proof"), value: provenCount },
            { label: t("Verified"), value: verifiedCount },
            {
              label: t("Top skill"),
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
              label={t("Students on Bridgelyn")}
              badge={
                <Stamp tone="proof" onDark tilt={-3}>
                  {t("Verified")}
                </Stamp>
              }
            />
          }
        />

        <SectionCard title={t("Search")} icon={Search} headingLevel="h2">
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
                <TextField label={t("Name or institution")} value={q} onChange={(e) => setQ(e.target.value)} fullWidth />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  label={t("Skills")}
                  value={skill}
                  onChange={(e) => setSkill(e.target.value)}
                  helperText={t("Separate skills with commas, for example Python, SQL")}
                  fullWidth
                />
              </Grid>
            </Grid>
            <Box sx={{ mt: 1.5, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
              <Box sx={{ display: "flex", flexWrap: "wrap", columnGap: 2 }}>
                <FormControlLabel
                  control={<Switch checked={proven} onChange={(e) => setProven(e.target.checked)} />}
                  label={t("Proven skills only")}
                  sx={{ minHeight: 44 }}
                />
                <FormControlLabel
                  control={<Switch checked={verified} onChange={(e) => setVerified(e.target.checked)} />}
                  label={t("Verified only")}
                  sx={{ minHeight: 44 }}
                />
              </Box>
              <Button type="submit" fullWidth={false} loading={searching}>
                {t("Search")}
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
        ) : forbidden ? (
          <SectionCard>
            <EmptyState
              art="faces"
              faces={["tara", "yusuf", "neha"]}
              title={t("Only verified mentors can search students")}
              description={t("You'll get access once Bridgelyn verifies your mentor profile.")}
            />
          </SectionCard>
        ) : results.length === 0 ? (
          <SectionCard>
            <EmptyState
              art="faces"
              faces={["tara", "yusuf", "neha"]}
              title={t("No one matches yet")}
              description={t("Try a broader skill, a shorter name, or turn off the filters.")}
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
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [viewed, setViewed] = useState(false);
  const match = c.match ?? [];
  const proof = c.proof ?? [];
  const provenMatch = match.length > 0 && match.every((m) => PROVEN.includes(m.level));
  const strong = proof.filter((p) => PROVEN.includes(p.level));

  const toggle = () => {
    // Opening a candidate records a profile view (server-side) once per visit.
    if (!viewed) {
      void discoveryApi.candidate(c.user_id).catch(() => undefined);
      setViewed(true);
    }
    setOpen((o) => !o);
  };

  return (
    <SectionCard sx={provenMatch ? { borderLeft: `4px solid ${brand.proof}` } : undefined}>
      <Box sx={{ display: "flex", gap: 1.75, alignItems: "flex-start" }}>
        <PersonAvatar seed={c.full_name || c.user_id} size={52} />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            component="h3"
            sx={{ fontWeight: 800, fontSize: 18, letterSpacing: "-0.01em", display: "flex", alignItems: "center", gap: 0.75 }}
          >
            <Box component="span" sx={{ minWidth: 0, overflowWrap: "anywhere" }}>
              {c.full_name || t("Candidate")}
            </Box>
            {c.badges.length > 0 ? (
              <Box component="span" sx={{ display: "flex", color: "primary.main", flexShrink: 0 }} aria-label={t("Verified")} role="img">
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
            {t("{{xp}} XP · {{reputation}} reputation", { xp: c.xp.toLocaleString(), reputation: c.reputation_score })}
          </Typography>
          {provenMatch ? (
            <Box sx={{ mt: 0.75 }}>
              <Stamp tone="proof">{t("Proven match")}</Stamp>
            </Box>
          ) : null}
        </Box>
      </Box>

      {match.length > 0 ? (
        <Box sx={{ mt: 1.5 }}>
          <Label>{t("Matches your search")}</Label>
          <Box component="ul" sx={{ m: 0, mt: 0.5, p: 0, listStyle: "none", display: "grid", gap: 0.5 }}>
            {match.map((m) => (
              <ProofRow key={m.skill} proof={m} />
            ))}
          </Box>
        </Box>
      ) : null}

      {c.badges.length > 0 ? (
        <Box sx={{ mt: 1.5, display: "flex", flexWrap: "wrap", gap: 0.75 }}>
          {c.badges.map((b) => (
            <Stamp key={b} tone="proof">
              {badgeLabel(t, b)}
            </Stamp>
          ))}
        </Box>
      ) : null}

      {strong.length > 0 ? (
        <Box sx={{ mt: 1.25 }}>
          <Label>{t("Proven skills")}</Label>
          <Box sx={{ mt: 0.5, display: "flex", flexWrap: "wrap", gap: 0.75 }}>
            {strong.map((p) => (
              <Stamp key={p.skill} tone="ink">
                {p.skill}
              </Stamp>
            ))}
          </Box>
        </Box>
      ) : null}

      {c.skills.length > 0 ? (
        <Box sx={{ mt: 1.25 }}>
          <Label>{t("Listed skills")}</Label>
          <Box sx={{ mt: 0.5, display: "flex", flexWrap: "wrap", gap: 0.75 }}>
            {c.skills.slice(0, 8).map((s) => (
              <Stamp key={s} tone="outline">
                {s}
              </Stamp>
            ))}
          </Box>
        </Box>
      ) : null}

      {open ? (
        <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: "divider", display: "grid", gap: 1.25 }}>
          {proof.length > 0 ? (
            <Box>
              <Label>{t("How they showed it")}</Label>
              <Box component="ul" sx={{ m: 0, mt: 0.5, p: 0, listStyle: "none", display: "grid", gap: 0.5 }}>
                {proof.map((p) => (
                  <ProofRow key={p.skill} proof={p} />
                ))}
              </Box>
            </Box>
          ) : null}
          <Detail label={t("Looking for")} value={c.target_roles.join(", ")} />
          <Detail label={t("Domains")} value={c.target_domains.join(", ")} />
          <Detail label={t("Education")} value={c.education_level} />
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
        {open ? t("Hide details") : t("See details")}
      </MuiButton>
    </SectionCard>
  );
}

function ProofRow({ proof }: { proof: SkillProof }) {
  const { t } = useTranslation();
  const strong = PROVEN.includes(proof.level);
  return (
    <Box component="li" sx={{ display: "flex", alignItems: "flex-start", gap: 0.75 }}>
      <Box sx={{ display: "flex", mt: "2px", flexShrink: 0, color: strong ? "primary.main" : "text.disabled" }} aria-hidden>
        <ShieldCheck size={16} />
      </Box>
      <Typography variant="body2" sx={{ minWidth: 0, overflowWrap: "anywhere" }}>
        <Box component="span" sx={{ fontWeight: 700 }}>
          {proof.skill}
        </Box>
        {" · "}
        {proofLabel(t, proof.level)}
        {proof.title ? (
          <Box component="span" sx={{ color: "text.secondary" }}>
            {" · "}
            {proof.title}
          </Box>
        ) : null}
      </Typography>
    </Box>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" }}>
      {children}
    </Typography>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  const { t } = useTranslation();
  return (
    <Box>
      <Label>{label}</Label>
      <Typography variant="body2" sx={{ mt: 0.25 }}>
        {value || t("Not shared yet")}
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
