import { Box, Typography, useTranslation } from "@bridgelyn/maya-kit";

import type { StudyStats } from "../api/learn";

/** The last seven days of study, as bars. The tallest day fills the height. */
export function WeekBars({ week }: { week: StudyStats["week"] }) {
  const { t, i18n } = useTranslation("learn");
  const most = Math.max(15, ...week.map((d) => d.minutes));
  const dayName = new Intl.DateTimeFormat(i18n.resolvedLanguage ?? "en", { weekday: "narrow" });
  const total = week.reduce((sum, d) => sum + d.minutes, 0);
  return (
    <Box>
      <Box
        role="img"
        aria-label={t("{{n}} minutes of study in the last 7 days", { n: total })}
        sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 1, alignItems: "end", height: 96 }}
      >
        {week.map((d) => (
          <Box key={d.day} sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.5, height: "100%", justifyContent: "flex-end" }}>
            <Box
              sx={{
                width: "100%",
                maxWidth: 28,
                height: `${Math.max(4, (d.minutes / most) * 72)}px`,
                borderRadius: "6px",
                bgcolor: d.minutes > 0 ? "primary.main" : "divider",
              }}
            />
            <Typography aria-hidden sx={{ fontSize: 11, color: "text.secondary" }}>
              {dayName.format(new Date(`${d.day}T12:00:00`))}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
