import { BriefcaseBusiness, ExternalLink, TrendingUp } from "lucide-react";

import { Box, Chip, Link, SectionCard, Stack, Typography, useTranslation } from "@bridgelyn/maya-kit";

import type { Careers } from "../api/learn";
import { salaryLevelLabel, salaryRange, trendLabel } from "./labels";

/** "2026-12" → "December 2026" in the reader's language, always with Western digits. */
function monthLabel(checked: string, language: string): string {
  const [year, month] = checked.split("-").map(Number);
  if (!year || !month) return checked;
  try {
    return new Intl.DateTimeFormat(`${language}-u-nu-latn`, { month: "long", year: "numeric" }).format(
      new Date(Date.UTC(year, month - 1, 15)),
    );
  } catch {
    return checked;
  }
}

function RoleList({ title, roles }: { title: string; roles: string[] }) {
  return (
    <Box>
      <Typography component="h3" sx={{ fontWeight: 800, fontSize: 15, mb: 0.75 }}>
        {title}
      </Typography>
      <Box component="ul" sx={{ m: 0, pl: 2.5, "& li": { mb: 0.5, fontSize: 14.5 } }}>
        {roles.map((role) => (
          <li key={role}>{role}</li>
        ))}
      </Box>
    </Box>
  );
}

/**
 * Jobs a path leads to (ADR-030): the skills employers ask for, fresher and
 * experienced roles, and India salary bands with their trend and sources.
 */
export function CareerPanel({ careers }: { careers: Careers }) {
  const { t, i18n } = useTranslation("learn");
  const salary = careers.salary;
  return (
    <SectionCard
      title={t("Jobs this path leads to")}
      subtitle={t("The skills employers ask for, the roles you can apply for and what they pay in India.")}
      icon={BriefcaseBusiness}
    >
      <Stack spacing={2.5}>
        {careers.skills_required.length ? (
          <Box>
            <Typography component="h3" sx={{ fontWeight: 800, fontSize: 15, mb: 0.75 }}>
              {t("Skills employers ask for")}
            </Typography>
            <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap" }}>
              {careers.skills_required.map((skill) => (
                <Chip key={skill} size="small" color="primary" variant="outlined" label={skill} />
              ))}
            </Box>
          </Box>
        ) : null}

        <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
          {careers.fresher_roles.length ? <RoleList title={t("Roles for freshers")} roles={careers.fresher_roles} /> : null}
          {careers.experienced_roles.length ? (
            <RoleList title={t("Roles with experience")} roles={careers.experienced_roles} />
          ) : null}
        </Box>

        {salary ? (
          <Box>
            <Box sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap", mb: 1 }}>
              <Typography component="h3" sx={{ fontWeight: 800, fontSize: 15 }}>
                {t("Salary in India: {{role}}", { role: salary.role })}
              </Typography>
              <Chip
                size="small"
                icon={<TrendingUp size={14} aria-hidden />}
                color={salary.trend === "rising" ? "success" : "default"}
                variant="outlined"
                label={t("Trend: {{trend}}", { trend: trendLabel(t, salary.trend) })}
              />
            </Box>
            <Box
              component="ul"
              sx={{
                m: 0,
                p: 0,
                listStyle: "none",
                display: "grid",
                gap: 1,
                gridTemplateColumns: { xs: "1fr", sm: "repeat(auto-fill, minmax(170px, 1fr))" },
              }}
            >
              {salary.bands.map((band, i) => (
                <Box component="li" key={`${band.level}-${i}`} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2, p: 1.5 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block" }}>
                    {salaryLevelLabel(t, band.level)}
                    {band.years ? ` · ${t("{{years}} yrs", { years: band.years })}` : ""}
                  </Typography>
                  <Typography sx={{ fontWeight: 800, fontSize: 20, lineHeight: 1.3 }}>{salaryRange(t, band)}</Typography>
                  {band.note ? (
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                      {band.note}
                    </Typography>
                  ) : null}
                </Box>
              ))}
            </Box>
            <Typography variant="body2" sx={{ mt: 1.25 }}>
              {salary.trend_note}
            </Typography>
            {salary.note ? (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {salary.note}
              </Typography>
            ) : null}
            <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1.25, mb: 0.5 }}>
              {t("Indicative ranges from published sources, checked {{date}}. Pay varies a lot by city, company and skills.", {
                date: monthLabel(salary.checked, i18n.language || "en"),
              })}
            </Typography>
            <Box component="ul" sx={{ m: 0, pl: 2.5, "& li": { fontSize: 13, mb: 0.25 } }} aria-label={t("Sources")}>
              {salary.sources.map((source) => (
                <li key={source.url}>
                  <Link href={source.url} target="_blank" rel="noopener noreferrer" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
                    {source.title}
                    <ExternalLink size={12} aria-hidden />
                  </Link>
                </li>
              ))}
            </Box>
          </Box>
        ) : null}
      </Stack>
    </SectionCard>
  );
}
