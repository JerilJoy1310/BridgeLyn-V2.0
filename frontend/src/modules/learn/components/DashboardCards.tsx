import { useEffect, useState } from "react";
import { ArrowRight, ClipboardCheck, GraduationCap } from "lucide-react";
import { Link as RouterLink } from "react-router-dom";

import { Box, ButtonBase, Divider, MuiButton, SectionCard, Skeleton, Stack, Typography, useTranslation } from "@bridgelyn/maya-kit";

import { learnApi, type LearnHome, type ProjectReview } from "../api/learn";
import { PathArt } from "./PathArt";

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <Box sx={{ minWidth: 96 }}>
      <Typography sx={{ fontWeight: 800, fontSize: 24, lineHeight: 1.2 }}>{value}</Typography>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
    </Box>
  );
}

/** Student dashboard: the next lesson, streak, reviews due and readiness, one tap from Learn. */
export function StudentLearnCard() {
  const { t } = useTranslation("learn");
  const [home, setHome] = useState<LearnHome | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    learnApi
      .home()
      .then((data) => live && setHome(data))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, []);

  if (failed) return null;
  const next = home?.next_up[0];
  const pick = home?.recommended[0];
  return (
    <SectionCard
      title={t("Learning")}
      icon={GraduationCap}
      action={
        <MuiButton component={RouterLink} to="/learn" size="small" endIcon={<ArrowRight size={16} />} sx={{ minHeight: 44 }}>
          {t("Open Learn")}
        </MuiButton>
      }
    >
      {!home ? (
        <Skeleton variant="rounded" height={120} />
      ) : (
        <Stack spacing={2}>
          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
            <Stat value={home.stats.streak_days} label={t("Day streak")} />
            <Stat value={home.stats.reviews_due} label={t("Reviews due")} />
            <Stat value={home.stats.concepts_mastered} label={t("Lessons passed")} />
            <Stat value={`${home.readiness.readiness}%`} label={t("Ready for {{role}}", { role: home.readiness.role })} />
          </Box>
          {next ? (
            <ButtonBase
              component={RouterLink}
              to={`/learn/lessons/${next.concept.slug}`}
              sx={{ justifyContent: "flex-start", textAlign: "left", gap: 1.5, p: 1.5, borderRadius: 2, border: "1px solid", borderColor: "divider", minHeight: 44 }}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary">
                  {t("Up next in {{path}}", { path: next.concept.path_title })}
                </Typography>
                <Typography sx={{ fontWeight: 700 }}>{next.concept.title}</Typography>
              </Box>
              <ArrowRight size={18} aria-hidden />
            </ButtonBase>
          ) : pick ? (
            <ButtonBase
              component={RouterLink}
              to={`/learn/paths/${pick.slug}`}
              sx={{ justifyContent: "flex-start", textAlign: "left", gap: 1.5, p: 1, borderRadius: 2, border: "1px solid", borderColor: "divider", minHeight: 44 }}
            >
              <Box sx={{ width: 120, flexShrink: 0 }}>
                <PathArt art={pick.art} seed={pick.slug} height={68} />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary">
                  {t("Picked for you")}
                </Typography>
                <Typography sx={{ fontWeight: 700 }}>{pick.title}</Typography>
              </Box>
              <ArrowRight size={18} aria-hidden />
            </ButtonBase>
          ) : null}
        </Stack>
      )}
    </SectionCard>
  );
}

/** Mentor dashboard: projects waiting for a review, and the mentoring course. */
export function MentorLearnCard() {
  const { t } = useTranslation("learn");
  const [queue, setQueue] = useState<ProjectReview[] | null>(null);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    let live = true;
    learnApi
      .projectReviews()
      .then((items) => live && setQueue(items))
      .catch(() => live && setLocked(true));
    return () => {
      live = false;
    };
  }, []);

  return (
    <SectionCard title={t("Project reviews")} icon={ClipboardCheck}>
      <Stack spacing={2}>
        {locked ? (
          <Typography variant="body2" color="text.secondary">
            {t("Project reviews open once your mentor profile is verified.")}
          </Typography>
        ) : queue === null ? (
          <Skeleton variant="rounded" height={56} />
        ) : (
          <Box sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
            <Stat value={queue.length} label={t("Waiting for a review")} />
            <MuiButton
              component={RouterLink}
              to="/mentor/reviews"
              variant={queue.length ? "contained" : "outlined"}
              endIcon={<ArrowRight size={16} />}
              sx={{ minHeight: 44, ml: "auto" }}
            >
              {t("Review projects")}
            </MuiButton>
          </Box>
        )}
        <Divider />
        <ButtonBase
          component={RouterLink}
          to="/learn/paths/mentoring-skills"
          sx={{ justifyContent: "flex-start", textAlign: "left", gap: 1.5, p: 1, borderRadius: 2, border: "1px solid", borderColor: "divider", minHeight: 44 }}
        >
          <Box sx={{ width: 120, flexShrink: 0 }}>
            <PathArt art="mentor" seed="mentoring-skills" height={68} />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="caption" color="text.secondary">
              {t("Your course")}
            </Typography>
            <Typography sx={{ fontWeight: 700 }}>{t("Mentoring that works")}</Typography>
          </Box>
          <ArrowRight size={18} aria-hidden />
        </ButtonBase>
      </Stack>
    </SectionCard>
  );
}
