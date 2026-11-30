import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";

import { brand, fonts, radius } from "../theme/tokens";
import { BridgeArcs } from "./BridgeArcs";
import { PersonAvatar } from "./PersonAvatar";
import { Stamp, type StampTone } from "./Stamp";

export interface PassportStamp {
  label: string;
  tone?: StampTone;
}

export interface PassportCardProps {
  name: string;
  /** Seed for the illustrated face (use the user id). Defaults to the name. */
  avatarSeed?: string;
  /** A real photo; replaces the illustration. */
  avatarSrc?: string | null;
  /** Display ID, e.g. "BL-3F9A2C". */
  passportId?: string;
  /** The role the student is working towards. */
  track?: string | null;
  level?: number | null;
  totalXp?: number | null;
  /** 0–100 progress to the next level. Omit when unknown. */
  levelProgress?: number | null;
  /** XP left to the next level; null at max level. */
  xpToNext?: number | null;
  /** Verified facts, in display order. */
  stamps?: PassportStamp[];
  /** Text shown when there are no stamps yet. */
  emptyStampsText?: string;
  /** Buttons or links, bottom right (e.g. "Get verified"). */
  actions?: React.ReactNode;
  loading?: boolean;
}

const label = {
  fontSize: 10.5,
  fontWeight: 700,
  letterSpacing: "0.1em",
  textTransform: "uppercase" as const,
  color: "#8FA39A",
};

/**
 * Maya Kit PassportCard (ADR-025) — the student's Talent Passport: who they
 * are, what they're working towards, their level, and the stamps they've
 * earned. Always a deep card (in both colour modes) so the proof and Jo
 * stamps read the same everywhere. Presentational: pass real data only.
 */
export function PassportCard({
  name,
  avatarSeed,
  avatarSrc,
  passportId,
  track,
  level,
  totalXp,
  levelProgress,
  xpToNext,
  stamps = [],
  emptyStampsText = "No stamps yet. Get verified or finish an assessment to earn your first.",
  actions,
  loading = false,
}: PassportCardProps) {
  const pct = levelProgress == null ? null : Math.max(0, Math.min(100, Math.round(levelProgress)));
  return (
    <Box
      component="section"
      aria-label="Talent passport"
      sx={{
        position: "relative",
        overflow: "hidden",
        height: "100%",
        boxSizing: "border-box",
        bgcolor: brand.deep,
        color: brand.white,
        border: "1px solid rgba(94, 227, 155, 0.14)",
        borderRadius: `${radius.panel}px`,
        p: { xs: 2.5, sm: 3 },
        display: "flex",
        flexDirection: "column",
        gap: 2.25,
      }}
    >
      <BridgeArcs sx={{ right: -36, top: -14 }} />
      <Box sx={{ position: "relative", display: "flex", alignItems: "center", gap: 1 }}>
        <Typography component="span" sx={{ ...label, color: brand.mutedOnDark, letterSpacing: "0.14em" }}>
          Talent passport
        </Typography>
        {passportId ? (
          <Typography component="span" sx={{ ml: "auto", fontFamily: fonts.mono, fontSize: 12, color: brand.mutedOnDark }}>
            {passportId}
          </Typography>
        ) : null}
      </Box>

      <Box sx={{ position: "relative", display: "flex", gap: 2, alignItems: "flex-start" }}>
        <PersonAvatar seed={avatarSeed ?? name} src={avatarSrc} size={72} tone="proof" shape="rounded" />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography component="p" sx={{ fontSize: { xs: 20, sm: 22 }, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
            {name}
          </Typography>
          <Box
            component="dl"
            sx={{
              m: 0,
              mt: 1.25,
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
              gap: 1.25,
              "& dd": { m: 0, mt: 0.25, fontSize: 15, fontWeight: 600 },
            }}
          >
            <Box>
              <Typography component="dt" sx={label}>
                Track
              </Typography>
              <Typography component="dd">{loading ? <Skeleton width={120} sx={{ bgcolor: brand.deep700 }} /> : track || "Not set yet"}</Typography>
            </Box>
            <Box>
              <Typography component="dt" sx={label}>
                Level
              </Typography>
              <Typography component="dd">
                {loading ? (
                  <Skeleton width={90} sx={{ bgcolor: brand.deep700 }} />
                ) : level == null ? (
                  "—"
                ) : (
                  <>
                    {level}
                    {totalXp != null ? (
                      <Box
                        component="span"
                        sx={{ display: "block", fontSize: 13, fontWeight: 700, fontVariantNumeric: "tabular-nums", color: brand.proof }}
                      >
                        {totalXp.toLocaleString()} XP total
                      </Box>
                    ) : null}
                  </>
                )}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      {pct != null && level != null ? (
        <Box sx={{ position: "relative" }}>
          <Box
            role="progressbar"
            aria-label={`Progress to level ${level + 1}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            sx={{ height: 6, borderRadius: 999, bgcolor: brand.deep700, overflow: "hidden" }}
          >
            <Box sx={{ width: `${pct}%`, height: "100%", borderRadius: 999, bgcolor: brand.proof }} />
          </Box>
          <Typography sx={{ mt: 0.75, fontSize: 12.5, fontWeight: 600, color: brand.mutedOnDark }}>
            {xpToNext == null ? "Max level reached" : `${xpToNext.toLocaleString()} XP to level ${level + 1}`}
          </Typography>
        </Box>
      ) : null}

      <Box sx={{ position: "relative", mt: "auto", display: "flex", alignItems: "flex-end", gap: 2, flexWrap: "wrap" }}>
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", flex: "1 1 220px", minWidth: 0 }}>
          {loading ? (
            <Skeleton variant="rounded" width={160} height={26} sx={{ bgcolor: brand.deep700 }} />
          ) : stamps.length ? (
            stamps.map((s, i) => (
              <Stamp key={s.label} tone={s.tone ?? "proof"} onDark tilt={i % 2 === 0 ? -2 : 1.5}>
                {s.label}
              </Stamp>
            ))
          ) : (
            <Typography sx={{ fontSize: 13.5, color: brand.mutedOnDark }}>{emptyStampsText}</Typography>
          )}
        </Box>
        {actions ? <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>{actions}</Box> : null}
      </Box>
    </Box>
  );
}
