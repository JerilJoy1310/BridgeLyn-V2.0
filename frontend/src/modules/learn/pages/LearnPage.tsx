import { useEffect, useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  CalendarCheck,
  Compass,
  Layers,
  PlayCircle,
  Repeat2,
  Route as RouteIcon,
  SquareTerminal,
} from "lucide-react";
import { Link as RouterLink, useNavigate } from "react-router-dom";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  ButtonBase,
  Card,
  EmptyState,
  Grid,
  HeroMark,
  HeroPanel,
  Link,
  MuiButton,
  PeopleScene,
  SectionCard,
  Skeleton,
  Stack,
  Stamp,
  Trans,
  Typography,
  useTranslation,
} from "@bridgelyn/maya-kit";

import { learnApi, type LearnHome, type PathSummary } from "../api/learn";
import { duration } from "../components/labels";
import { PathCard } from "../components/PathCard";
import { ReadinessCard } from "../components/ReadinessCard";
import { WeekBars } from "../components/WeekBars";

/**
 * Learn home (ADR-029): what to do next, paths picked for the learner's goal,
 * their paths, readiness for the target role, the week's study and reviews due.
 */
export function LearnPage() {
  const { t } = useTranslation("learn");
  const navigate = useNavigate();
  const [home, setHome] = useState<LearnHome | null>(null);
  const [catalogue, setCatalogue] = useState<PathSummary[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [starting, setStarting] = useState<string | null>(null);

  useEffect(() => {
    learnApi.home().then(setHome).catch(() => setFailed(true));
    learnApi.paths().then(setCatalogue).catch(() => setCatalogue([]));
  }, []);

  const start = async (slug: string) => {
    setStarting(slug);
    try {
      await learnApi.enroll(slug);
      navigate(`/learn/paths/${slug}`);
    } finally {
      setStarting(null);
    }
  };

  const stats = home?.stats;
  const next = home?.next_up[0];
  const reviewsDue = stats?.reviews_due ?? 0;

  return (
    <DashboardShell
      title={t("Learn")}
      description={t("Short lessons from open-licence sources, a three-level check after each, and reviews timed so you don't forget.")}
    >
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow={t("Your learning")}
          title={
            <Trans t={t} i18nKey="Learn it. <mark>Prove it.</mark>" components={{ mark: <HeroMark>{""}</HeroMark> }} />
          }
          description={t("Every lesson ends in a check. Pass it and the skill counts towards your readiness, with the evidence to back it.")}
          loading={!home && !failed}
          stats={[
            { label: t("Day streak"), value: stats ? stats.streak_days : null },
            { label: t("Minutes this week"), value: stats ? stats.minutes_this_week : null },
            { label: t("Lessons passed"), value: stats ? stats.concepts_mastered : null },
            { label: t("Reviews due"), value: stats ? stats.reviews_due : null },
          ]}
          actions={
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              {next ? (
                <MuiButton
                  variant="contained"
                  onClick={() => navigate(`/learn/lessons/${next.concept.slug}`)}
                  endIcon={<ArrowRight size={16} />}
                  sx={{ minHeight: 44 }}
                >
                  {t("Continue learning")}
                </MuiButton>
              ) : null}
              {reviewsDue > 0 ? (
                <MuiButton
                  variant={next ? "outlined" : "contained"}
                  color={next ? "inherit" : "primary"}
                  onClick={() => navigate("/learn/review")}
                  startIcon={<Repeat2 size={16} />}
                  sx={{ minHeight: 44 }}
                >
                  {t("Review {{n}} now", { n: reviewsDue })}
                </MuiButton>
              ) : null}
            </Box>
          }
          aside={
            <PeopleScene
              seeds={["meera", "arjun", "fatima", "kabir"]}
              badge={
                <Stamp tone="proof" onDark tilt={-3}>
                  {t("Open-licence lessons")}
                </Stamp>
              }
            />
          }
        />

        {failed ? <Alert severity="error">{t("Learn couldn't load. Check your connection and try again.")}</Alert> : null}

        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Stack spacing={2.5}>
              <SectionCard title={t("Next up")} subtitle={t("Picked from your paths, in order")} icon={PlayCircle} flush>
                {!home && !failed ? (
                  <Box sx={{ px: { xs: 2.5, sm: 3 }, pb: 2 }}>
                    <Skeleton height={56} />
                    <Skeleton height={56} />
                  </Box>
                ) : home && home.next_up.length ? (
                  <Box component="ul" sx={{ m: 0, p: 0, listStyle: "none" }}>
                    {home.next_up.map((item) => (
                      <Box component="li" key={item.concept.slug} sx={{ borderTop: "1px solid", borderColor: "divider" }}>
                        <ButtonBase
                          onClick={() => navigate(`/learn/lessons/${item.concept.slug}`)}
                          sx={{
                            width: "100%",
                            justifyContent: "flex-start",
                            textAlign: "left",
                            gap: 1.5,
                            px: { xs: 2.5, sm: 3 },
                            py: 1.5,
                            minHeight: 64,
                            "&:hover": { bgcolor: "action.hover" },
                            "&.Mui-focusVisible": { bgcolor: "action.focus" },
                          }}
                        >
                          <Box sx={{ color: "primary.main", display: "flex" }} aria-hidden>
                            <BookOpenCheck size={22} />
                          </Box>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography sx={{ fontWeight: 700, fontSize: 15 }}>{item.concept.title}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              {item.concept.path_title} · {duration(t, item.concept.minutes)} ·{" "}
                              {t("{{done}} of {{total}} lessons done", { done: item.completed, total: item.total })}
                            </Typography>
                          </Box>
                          <ArrowRight size={18} aria-hidden />
                        </ButtonBase>
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <EmptyState
                    dense
                    icon={Compass}
                    title={t("Nothing in progress yet")}
                    description={t("Start a path below. Your next lessons will wait for you here.")}
                  />
                )}
              </SectionCard>

              {home && home.recommended.length ? (
                <Box component="section" aria-labelledby="learn-picked">
                  <Typography id="learn-picked" component="h2" sx={{ fontSize: 20, fontWeight: 800, mb: 0.5 }}>
                    {t("Picked for you")}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                    {t("Jo matches paths to your goal and to the skills you haven't shown yet.")}
                  </Typography>
                  <Grid container spacing={2}>
                    {home.recommended.map((path) => (
                      <Grid key={path.slug} size={{ xs: 12, md: 6, xl: 4 }}>
                        <PathCard path={path} reasons={path.reasons} onStart={start} busy={starting === path.slug} />
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              ) : null}

              {home && home.enrolled.length ? (
                <Box component="section" aria-labelledby="learn-mine">
                  <Typography id="learn-mine" component="h2" sx={{ fontSize: 20, fontWeight: 800, mb: 1.5 }}>
                    {t("Your paths")}
                  </Typography>
                  <Grid container spacing={2}>
                    {home.enrolled.map((path) => (
                      <Grid key={path.slug} size={{ xs: 12, md: 6 }}>
                        <PathCard path={path} />
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              ) : null}

              <Box component="section" aria-labelledby="learn-all">
                <Typography id="learn-all" component="h2" sx={{ fontSize: 20, fontWeight: 800, mb: 0.5 }}>
                  {t("All paths")}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                  {t("Each path: three modules, short lessons, a check after every lesson and a project to prove it.")}
                </Typography>
                {catalogue === null ? (
                  <Grid container spacing={2}>
                    {[0, 1].map((i) => (
                      <Grid key={i} size={{ xs: 12, md: 6 }}>
                        <Skeleton variant="rounded" height={220} />
                      </Grid>
                    ))}
                  </Grid>
                ) : catalogue.length ? (
                  <Grid container spacing={2}>
                    {catalogue.map((path) => (
                      <Grid key={path.slug} size={{ xs: 12, md: 6 }}>
                        <PathCard path={path} onStart={start} busy={starting === path.slug} />
                      </Grid>
                    ))}
                  </Grid>
                ) : (
                  <Card>
                    <EmptyState icon={Layers} title={t("No paths yet")} description={t("Paths appear here as soon as they're published.")} />
                  </Card>
                )}
              </Box>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, lg: 4 }}>
            <Stack spacing={2.5}>
              {home ? <ReadinessCard readiness={home.readiness} /> : <Skeleton variant="rounded" height={240} />}

              <SectionCard title={t("Practice lab")} icon={SquareTerminal}>
                <Stack spacing={1.5}>
                  <Typography variant="body2" color="text.secondary">
                    {t("Python and SQL exercises that run right here, with instant checks.")}
                  </Typography>
                  <MuiButton
                    variant="outlined"
                    color="inherit"
                    component={RouterLink}
                    to="/learn/lab"
                    endIcon={<ArrowRight size={16} />}
                    sx={{ minHeight: 44, alignSelf: "flex-start" }}
                  >
                    {t("Open the lab")}
                  </MuiButton>
                </Stack>
              </SectionCard>

              {home && home.certificates.length ? (
                <SectionCard title={t("Your certificates")} icon={Award}>
                  <Box component="ul" sx={{ m: 0, p: 0, listStyle: "none", display: "grid", gap: 0.5 }}>
                    {home.certificates.map((certificate) => (
                      <li key={certificate.code}>
                        <Link
                          component={RouterLink}
                          to={`/certificates/${certificate.code}`}
                          sx={{ display: "inline-flex", alignItems: "center", gap: 0.75, minHeight: 44, fontWeight: 700 }}
                        >
                          <Award size={16} aria-hidden /> {certificate.path.title}
                        </Link>
                      </li>
                    ))}
                  </Box>
                </SectionCard>
              ) : null}

              <SectionCard
                title={t("This week")}
                subtitle={
                  stats
                    ? t("{{days}} study days · {{lessons}} lessons passed", {
                        days: stats.days_this_week,
                        lessons: stats.concepts_this_week,
                      })
                    : undefined
                }
                icon={CalendarCheck}
              >
                {stats ? (
                  <Stack spacing={1.5}>
                    <WeekBars week={stats.week} />
                    <Typography variant="body2" color="text.secondary">
                      {stats.accuracy_30d === null
                        ? t("Take a check to see your accuracy.")
                        : t("Accuracy in checks over 30 days: {{n}}%", { n: stats.accuracy_30d })}
                    </Typography>
                  </Stack>
                ) : (
                  <Skeleton height={96} />
                )}
              </SectionCard>

              <SectionCard title={t("Spaced review")} icon={RouteIcon}>
                <Stack spacing={1.5}>
                  <Typography variant="body2" color="text.secondary">
                    {t("Questions you've answered come back just before you'd forget them. A right answer pushes the next one further out.")}
                  </Typography>
                  <MuiButton
                    variant={reviewsDue > 0 ? "contained" : "outlined"}
                    color={reviewsDue > 0 ? "primary" : "inherit"}
                    onClick={() => navigate("/learn/review")}
                    startIcon={<Repeat2 size={16} />}
                    sx={{ minHeight: 44, alignSelf: "flex-start" }}
                  >
                    {reviewsDue > 0 ? t("Review {{n}} now", { n: reviewsDue }) : t("Nothing due")}
                  </MuiButton>
                </Stack>
              </SectionCard>
            </Stack>
          </Grid>
        </Grid>
      </Stack>
    </DashboardShell>
  );
}
