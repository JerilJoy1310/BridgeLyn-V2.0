import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink, Hammer, Languages, Library, Target } from "lucide-react";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  Card,
  Chip,
  EmptyState,
  Grid,
  LinearProgress,
  Link,
  MuiButton,
  SectionCard,
  Skeleton,
  Stack,
  Stamp,
  Typography,
  currentLanguage,
  languageFor,
  useTranslation,
} from "@bridgelyn/maya-kit";

import { learnApi, type Lesson, type LessonTranslation, type Resource } from "../api/learn";
import { AskJo } from "../components/AskJo";
import { CheckBlock } from "../components/CheckBlock";
import { duration, resourceKind } from "../components/labels";

/**
 * A lesson: the idea in a few paragraphs, its key points, open-licence sources
 * to go deeper, the three-level check, and Jo for questions — in the learner's
 * language when Jo's AI is on.
 */
export function ConceptPage() {
  const { slug = "" } = useParams();
  // A fresh view per lesson, so nothing from the last one lingers.
  return <LessonView key={slug} slug={slug} />;
}

function LessonView({ slug }: { slug: string }) {
  const { t, i18n } = useTranslation("learn");
  const navigate = useNavigate();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [missing, setMissing] = useState(false);
  const [fetched, setFetched] = useState<{ lang: string; data: LessonTranslation | null } | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);
  const language = languageFor(i18n.resolvedLanguage ?? currentLanguage());

  useEffect(() => {
    let live = true;
    learnApi
      .lesson(slug)
      .then((data) => live && setLesson(data))
      .catch(() => live && setMissing(true));
    return () => {
      live = false;
    };
  }, [slug]);

  // In another language with Jo's AI on, show the lesson in that language.
  const joLive = Boolean(lesson?.jo_live);
  const wantsTranslation = joLive && language.code !== "en";
  useEffect(() => {
    if (!joLive || language.code === "en") return;
    let live = true;
    const lang = language.code;
    learnApi
      .translate(slug, lang)
      .then((data) => live && setFetched({ lang, data: data.translated ? data : null }))
      .catch(() => live && setFetched({ lang, data: null }));
    return () => {
      live = false;
    };
  }, [slug, joLive, language.code]);
  const translation = wantsTranslation && fetched?.lang === language.code ? fetched.data : null;
  const translating = wantsTranslation && fetched?.lang !== language.code;

  const view = translation && !showOriginal ? translation : lesson;
  const contentLang = translation && !showOriginal ? translation.language : "en";

  return (
    <DashboardShell
      title={view?.title ?? t("Learn")}
      description={
        lesson
          ? t("{{path}} · Module {{module}} · Lesson {{n}} of {{total}}", {
              path: lesson.path.title,
              module: lesson.module.order,
              n: lesson.position.index,
              total: lesson.position.total,
            })
          : ""
      }
    >
      <Stack spacing={2.5}>
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
          <Link
            component={RouterLink}
            to={lesson ? `/learn/paths/${lesson.path.slug}` : "/learn"}
            sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, fontWeight: 600, minHeight: 44 }}
          >
            <ArrowLeft size={16} aria-hidden /> {lesson ? lesson.path.title : t("All of Learn")}
          </Link>
          {lesson ? (
            <Typography variant="body2" color="text.secondary">
              {duration(t, lesson.minutes)}
            </Typography>
          ) : null}
        </Box>

        {lesson && language.code !== "en" ? (
          lesson.jo_live ? (
            <Alert
              icon={<Languages size={18} />}
              severity="info"
              action={
                translation ? (
                  <MuiButton color="inherit" size="small" onClick={() => setShowOriginal((v) => !v)} sx={{ minHeight: 44 }}>
                    {showOriginal ? t("Show in {{language}}", { language: language.native }) : t("Show the original")}
                  </MuiButton>
                ) : undefined
              }
            >
              {translating
                ? t("Jo is putting this lesson into {{language}}…", { language: language.native })
                : translation
                  ? t("Translated by Jo from the English original. Code and tool names stay in English.")
                  : t("This lesson couldn't be translated just now, so it's in English.")}
            </Alert>
          ) : (
            <Alert icon={<Languages size={18} />} severity="info">
              {t("Lessons are written in English. Jo will translate them into {{language}} once its AI is switched on.", {
                language: language.native,
              })}
            </Alert>
          )
        ) : null}

        {missing ? (
          <Card>
            <EmptyState icon={BookOpen} title={t("This lesson isn't available")} description={t("It may have been moved. Pick another from Learn.")} />
          </Card>
        ) : !lesson || !view ? (
          <Stack spacing={2}>
            <Skeleton variant="rounded" height={220} />
            <Skeleton variant="rounded" height={160} />
          </Stack>
        ) : (
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, lg: 8 }}>
              <Stack spacing={2.5}>
                <SectionCard title={t("The idea")} icon={BookOpen}>
                  <Box lang={contentLang}>
                    <Typography sx={{ fontSize: 16, lineHeight: 1.75, whiteSpace: "pre-line" }}>{view.summary}</Typography>
                    <Typography variant="overline" color="text.secondary" component="h3" sx={{ display: "block", mt: 2.5, mb: 1 }}>
                      {t("Key points")}
                    </Typography>
                    <Stack component="ul" spacing={1.25} sx={{ m: 0, p: 0, listStyle: "none" }}>
                      {view.key_points.map((point, i) => (
                        <Box component="li" key={i} sx={{ display: "flex", gap: 1.25, alignItems: "flex-start" }}>
                          <Box
                            aria-hidden
                            sx={{
                              mt: "3px",
                              width: 22,
                              height: 22,
                              flexShrink: 0,
                              borderRadius: "6px",
                              bgcolor: "action.selected",
                              color: "primary.main",
                              fontSize: 12,
                              fontWeight: 800,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {i + 1}
                          </Box>
                          <Typography sx={{ fontSize: 15, lineHeight: 1.65 }}>{point}</Typography>
                        </Box>
                      ))}
                    </Stack>
                  </Box>
                  <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", mt: 2 }}>
                    {lesson.skills.map((skill) => (
                      <Chip key={skill} size="small" variant="outlined" label={skill} />
                    ))}
                  </Box>
                </SectionCard>

                <SectionCard
                  title={t("Go deeper")}
                  subtitle={t("Free, open-licence sources. The licence is shown on each.")}
                  icon={Library}
                  flush
                >
                  <Box component="ul" sx={{ m: 0, p: 0, listStyle: "none" }}>
                    {lesson.resources.map((resource) => (
                      <ResourceRow key={resource.url} resource={resource} />
                    ))}
                  </Box>
                </SectionCard>

                <CheckBlock
                  key={`${lesson.slug}-${contentLang}`}
                  slug={lesson.slug}
                  questions={lesson.questions}
                  shown={translation && !showOriginal ? translation.questions : undefined}
                  lang={contentLang}
                  onDone={(result) =>
                    setLesson((prev) =>
                      prev
                        ? { ...prev, progress: { mastery: result.mastery, attempts: prev.progress.attempts + 1, completed: result.completed } }
                        : prev,
                    )
                  }
                  onNext={lesson.next ? () => navigate(`/learn/lessons/${lesson.next!.slug}`) : () => navigate(`/learn/paths/${lesson.path.slug}`)}
                  nextLabel={lesson.next ? t("Next lesson") : t("Back to the path")}
                />
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, lg: 4 }}>
              <Stack spacing={2.5} sx={{ position: { lg: "sticky" }, top: { lg: 88 } }}>
                <SectionCard title={t("Your progress")} icon={Target}>
                  <Stack spacing={1.25}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        {t("Mastery {{n}}%", { n: lesson.progress.mastery })}
                      </Typography>
                      {lesson.progress.completed ? (
                        <Stamp tone="proof" size="sm">
                          {t("Passed")}
                        </Stamp>
                      ) : null}
                    </Box>
                    <LinearProgress variant="determinate" value={lesson.progress.mastery} sx={{ height: 8, borderRadius: 4 }} />
                    <Typography variant="caption" color="text.secondary">
                      {lesson.progress.attempts
                        ? t("Checks taken: {{n}}", { n: lesson.progress.attempts })
                        : t("Take the check to set your mastery.")}
                    </Typography>
                  </Stack>
                </SectionCard>

                <AskJo slug={lesson.slug} title={view.title} />

                {lesson.challenge ? (
                  <SectionCard title={t("Prove it with a project")} icon={Hammer}>
                    <Typography variant="body2" sx={{ mb: 1.25 }}>
                      {lesson.challenge.title}
                    </Typography>
                    <MuiButton
                      component={RouterLink}
                      to={`/learn/paths/${lesson.path.slug}#challenge-${lesson.challenge.slug}`}
                      variant="outlined"
                      color="inherit"
                      sx={{ minHeight: 44 }}
                    >
                      {t("See the project")}
                    </MuiButton>
                  </SectionCard>
                ) : null}

                <Box sx={{ display: "grid", gap: 1 }}>
                  {lesson.previous ? (
                    <MuiButton
                      component={RouterLink}
                      to={`/learn/lessons/${lesson.previous.slug}`}
                      variant="text"
                      startIcon={<ArrowLeft size={16} />}
                      sx={{ minHeight: 44, justifyContent: "flex-start", textAlign: "left" }}
                    >
                      {lesson.previous.title}
                    </MuiButton>
                  ) : null}
                  {lesson.next ? (
                    <MuiButton
                      component={RouterLink}
                      to={`/learn/lessons/${lesson.next.slug}`}
                      variant="text"
                      endIcon={<ArrowRight size={16} />}
                      sx={{ minHeight: 44, justifyContent: "flex-end", textAlign: "right" }}
                    >
                      {lesson.next.title}
                    </MuiButton>
                  ) : null}
                </Box>
              </Stack>
            </Grid>
          </Grid>
        )}
      </Stack>
    </DashboardShell>
  );
}

function ResourceRow({ resource }: { resource: Resource }) {
  const { t } = useTranslation("learn");
  const internal = resource.kind === "bridgelyn" || resource.url.startsWith("/");
  const meta = [resourceKind(t, resource.kind), resource.provider, duration(t, resource.minutes)].filter(Boolean).join(" · ");
  return (
    <Box component="li" sx={{ borderTop: "1px solid", borderColor: "divider", px: { xs: 2.5, sm: 3 }, py: 1.5 }}>
      {internal ? (
        <Link component={RouterLink} to={resource.url} sx={{ fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 0.5, minHeight: 32 }}>
          {resource.title} <ArrowRight size={14} aria-hidden />
        </Link>
      ) : (
        <Link
          href={resource.url}
          target="_blank"
          rel="noopener noreferrer"
          sx={{ fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 0.5, minHeight: 32 }}
        >
          {resource.title} <ExternalLink size={14} aria-hidden />
          <Box component="span" sx={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
            {t("(opens in a new tab)")}
          </Box>
        </Link>
      )}
      <Box sx={{ display: "flex", gap: 0.75, alignItems: "center", flexWrap: "wrap", mt: 0.25 }}>
        <Typography variant="caption" color="text.secondary">
          {meta}
        </Typography>
        {resource.licence ? <Chip size="small" variant="outlined" label={resource.licence} sx={{ height: 22, fontSize: 11 }} /> : null}
      </Box>
    </Box>
  );
}
