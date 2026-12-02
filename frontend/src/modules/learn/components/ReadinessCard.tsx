import { Gauge } from "lucide-react";
import { Link as RouterLink } from "react-router-dom";

import {
  Box,
  CircularProgress,
  Link,
  SectionCard,
  Stack,
  Stamp,
  Typography,
  useTranslation,
  type StampTone,
} from "@bridgelyn/maya-kit";

import type { EvidenceTier, Readiness } from "../api/learn";
import { evidenceLabel } from "./labels";

const TONE: Record<EvidenceTier, StampTone> = {
  verified: "proof",
  assessed: "ink",
  document: "ai",
  self: "outline",
  missing: "outline",
};

/**
 * Readiness for the learner's target role: every skill the role's paths need,
 * weighted by its strongest evidence (verified 100, assessed 85, backed by
 * work 70, self-declared 40), and the lessons that close the biggest gaps.
 */
export function ReadinessCard({ readiness }: { readiness: Readiness }) {
  const { t } = useTranslation("learn");
  const hasRole = Boolean(readiness.role);
  return (
    <SectionCard
      title={t("Readiness")}
      subtitle={hasRole ? t("For {{role}}", { role: readiness.role }) : t("Set a target role to see it")}
      icon={Gauge}
    >
      {hasRole && readiness.skills.length ? (
        <Stack spacing={2}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Box sx={{ position: "relative", display: "inline-flex" }}>
              <CircularProgress variant="determinate" value={100} size={84} thickness={5} sx={{ color: "divider" }} />
              <CircularProgress
                variant="determinate"
                value={readiness.readiness}
                size={84}
                thickness={5}
                sx={{ position: "absolute", left: 0, color: "primary.main" }}
                aria-label={t("Readiness")}
              />
              <Box sx={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Typography sx={{ fontWeight: 800, fontSize: 22, fontVariantNumeric: "tabular-nums" }}>
                  {readiness.readiness}%
                </Typography>
              </Box>
            </Box>
            <Typography variant="body2" color="text.secondary">
              {t("Each skill counts by its strongest proof: verified 100, assessed 85, backed by your work 70, self-declared 40.")}
            </Typography>
          </Box>
          <Stack component="ul" spacing={1} sx={{ m: 0, p: 0, listStyle: "none" }}>
            {readiness.skills.map((skill) => (
              <Box
                component="li"
                key={skill.skill}
                sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1, flexWrap: "wrap" }}
              >
                <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{skill.skill}</Typography>
                <Stamp size="sm" tone={TONE[skill.tier]}>
                  {evidenceLabel(t, skill.tier)}
                </Stamp>
              </Box>
            ))}
          </Stack>
          {readiness.next_concepts.length ? (
            <Box>
              <Typography variant="overline" color="text.secondary">
                {t("Close the gaps next")}
              </Typography>
              <Stack spacing={0.5}>
                {readiness.next_concepts.map((concept) => (
                  <Link
                    key={concept.slug}
                    component={RouterLink}
                    to={`/learn/lessons/${concept.slug}`}
                    sx={{ fontWeight: 600, minHeight: 44, display: "flex", alignItems: "center" }}
                  >
                    {concept.title}
                  </Link>
                ))}
              </Stack>
            </Box>
          ) : null}
        </Stack>
      ) : (
        <Typography variant="body2" color="text.secondary">
          {t("Tell Jo the role you want and readiness shows how close you are, skill by skill.")}{" "}
          <Link component={RouterLink} to="/student/jo" sx={{ fontWeight: 600 }}>
            {t("Set my goal with Jo")}
          </Link>
        </Typography>
      )}
    </SectionCard>
  );
}
