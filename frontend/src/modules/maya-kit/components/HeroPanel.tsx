import { isValidElement } from "react";

import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";

import { brand, radius } from "../theme/tokens";
import { BridgeArcs } from "./BridgeArcs";
import { PeopleScene, type PeopleSceneProps } from "./PeopleScene";
import { AvatarStack } from "./PersonAvatar";

export interface HeroStat {
  /** 1–3 words, shown as an uppercase label. */
  label: string;
  /** The number or short value, already formatted. `null` shows a dash. */
  value: React.ReactNode;
  /** What it means or how it moved. */
  hint?: string;
}

export interface HeroPanelProps {
  /** Short uppercase line above the title. */
  eyebrow?: string;
  /** One line that says what this area is for. Wrap one word in `HeroMark` to highlight it. */
  title: React.ReactNode;
  description?: React.ReactNode;
  /** 2–4 numbers for this area. */
  stats?: HeroStat[];
  /** Buttons, usually one. */
  actions?: React.ReactNode;
  /** Right-hand art: faces, Jo, stamps. Hidden below the `sm` breakpoint when `hideAsideOnPhone`. */
  aside?: React.ReactNode;
  hideAsideOnPhone?: boolean;
  /** Colour of the arcs and highlights: Bridgelyn green (default) or Jo violet. */
  accent?: "action" | "jo";
  /** Shows skeletons in place of the stat values. */
  loading?: boolean;
  children?: React.ReactNode;
}

const ACCENT = {
  action: { arcs: brand.actionOnDark, eyebrow: brand.actionOnDark },
  jo: { arcs: brand.jo300, eyebrow: brand.jo300 },
} as const;

/**
 * Maya Kit HeroPanel (ADR-025) — the deep band that opens a section page:
 * eyebrow, a one-line promise, the area's numbers and its main action, under
 * the bridge-arc lines. Always deep, in both colour modes, like the passport.
 */
export function HeroPanel({
  eyebrow,
  title,
  description,
  stats,
  actions,
  aside,
  hideAsideOnPhone = true,
  accent = "action",
  loading = false,
  children,
}: HeroPanelProps) {
  const a = ACCENT[accent];
  // Phones hide the big scene, so a PeopleScene aside becomes a small row of
  // the same faces (and its stamp) above the eyebrow: people on every screen.
  const scene = isValidElement<PeopleSceneProps>(aside) && aside.type === PeopleScene ? aside.props : null;
  const phoneFaces = hideAsideOnPhone && scene ? [...new Set(scene.seeds)].slice(0, 4) : null;
  return (
    <Box
      component="section"
      sx={{
        position: "relative",
        overflow: "hidden",
        bgcolor: brand.deep,
        color: brand.white,
        border: "1px solid rgba(94, 227, 155, 0.14)",
        borderRadius: `${radius.panel}px`,
        p: { xs: 2.5, sm: 3.5 },
      }}
    >
      <BridgeArcs size={420} color={a.arcs} opacity={0.2} sx={{ right: { xs: -150, sm: -40 }, top: -26 }} />
      <BridgeArcs size={220} color={a.arcs} opacity={0.12} sx={{ left: -70, bottom: -40, transform: "rotate(180deg)" }} />

      <Box
        sx={{
          position: "relative",
          display: "grid",
          gridTemplateColumns: { xs: "minmax(0, 1fr)", md: aside ? "minmax(0, 1fr) auto" : "minmax(0, 1fr)" },
          gap: { xs: 2.5, md: 4 },
          alignItems: "center",
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          {phoneFaces ? (
            <Box sx={{ display: { xs: "flex", sm: "none" }, flexWrap: "wrap", alignItems: "center", gap: 1.5, rowGap: 1.25, mb: 2 }}>
              <AvatarStack seeds={phoneFaces} size={36} label={scene?.label} />
              {scene?.badge ?? null}
            </Box>
          ) : null}
          {eyebrow ? (
            <Typography
              component="p"
              sx={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: a.eyebrow }}
            >
              {eyebrow}
            </Typography>
          ) : null}
          <Typography
            component="h2"
            sx={{
              mt: eyebrow ? 1 : 0,
              fontSize: { xs: 24, sm: 30 },
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.12,
              maxWidth: 640,
            }}
          >
            {title}
          </Typography>
          {description ? (
            <Typography sx={{ mt: 1.25, fontSize: { xs: 15, sm: 16 }, lineHeight: 1.55, color: brand.mutedOnDark, maxWidth: 600 }}>
              {description}
            </Typography>
          ) : null}
          {actions ? (
            <Box sx={{ mt: 2.5, display: "flex", flexWrap: "wrap", gap: 1.25, alignItems: "center" }}>{actions}</Box>
          ) : null}
        </Box>
        {aside ? (
          <Box sx={{ display: hideAsideOnPhone ? { xs: "none", sm: "flex" } : "flex", justifySelf: { md: "end" } }}>{aside}</Box>
        ) : null}
      </Box>

      {stats && stats.length > 0 ? (
        <Box
          component="dl"
          sx={{
            position: "relative",
            m: 0,
            mt: 3,
            pt: 2.5,
            borderTop: "1px solid rgba(255, 255, 255, 0.12)",
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2, minmax(0, 1fr))",
              sm: `repeat(${Math.min(stats.length, 4)}, minmax(0, 1fr))`,
            },
            gap: 2.5,
          }}
        >
          {stats.map((s) => (
            <Box key={s.label} sx={{ minWidth: 0 }}>
              <Typography
                component="dt"
                sx={{ fontSize: 11.5, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: brand.mutedOnDark }}
              >
                {s.label}
              </Typography>
              <Typography
                component="dd"
                sx={{ m: 0, mt: 0.5, fontSize: { xs: 26, sm: 30 }, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.1, fontVariantNumeric: "tabular-nums" }}
              >
                {loading ? <Skeleton width={56} sx={{ bgcolor: brand.deep700 }} /> : (s.value ?? "—")}
              </Typography>
              {s.hint ? (
                <Typography sx={{ mt: 0.25, fontSize: 12.5, color: brand.mutedOnDark }}>{s.hint}</Typography>
              ) : null}
            </Box>
          ))}
        </Box>
      ) : null}

      {children ? <Box sx={{ position: "relative", mt: 3 }}>{children}</Box> : null}
    </Box>
  );
}

/** A highlighted word in a HeroPanel title, in the proof gold. */
export function HeroMark({ children }: { children: React.ReactNode }) {
  return (
    <Box component="span" sx={{ color: brand.proof }}>
      {children}
    </Box>
  );
}
