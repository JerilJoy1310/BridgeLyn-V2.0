import { useEffect, useId, useState } from "react";

import Box from "@mui/material/Box";

import { brand } from "../theme/tokens";

export type AvatarTone = "action" | "proof" | "jo" | "mist" | "auto";

export interface PersonAvatarProps {
  /** Stable seed — a user id or a name. The same seed always draws the same face. */
  seed: string;
  /** Diameter in px. */
  size?: number;
  /** Background tint. `auto` picks one from the seed. */
  tone?: AvatarTone;
  /** Accessible name. Omit when the name is shown next to the avatar. */
  label?: string;
  /** A real photo; takes precedence over the illustration. */
  src?: string | null;
  /** A ring in the canvas colour, for overlapping stacks. */
  ring?: boolean;
  /** `circle` (default) or `rounded` (a passport photo). */
  shape?: "circle" | "rounded";
  /** Exact background colour (e.g. a crew colour on dark bands); overrides `tone`. */
  bg?: string;
}

const TONES: Record<Exclude<AvatarTone, "auto">, string> = {
  action: brand.action50,
  proof: brand.proof50,
  jo: brand.jo50,
  mist: brand.mist,
};

function hash(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return Math.abs(h);
}

type Draw = (seed: string, background: string) => string;
let drawer: Promise<Draw> | null = null;

/** Loads the illustration library once, on first use, off the critical path. */
function loadDrawer(): Promise<Draw> {
  drawer ??= Promise.all([import("@dicebear/core"), import("@dicebear/notionists")]).then(
    ([core, style]) =>
      (seed, background) =>
        core.createAvatar(style, { seed, backgroundColor: [background.replace("#", "")] }).toDataUri(),
  );
  return drawer;
}

/**
 * Maya Kit PersonAvatar (ADR-025) — an illustrated, caricature-style face
 * ("Notionists" by Zoish, CC0) drawn from a seed, so every student, mentor and
 * recruiter has a friendly face before they upload a photo. A real photo, when
 * given, always wins.
 */
export function PersonAvatar({
  seed,
  size = 40,
  tone = "auto",
  label,
  src,
  ring = false,
  shape = "circle",
  bg: bgOverride,
}: PersonAvatarProps) {
  const bg = bgOverride ?? (tone === "auto" ? Object.values(TONES)[hash(seed) % 4] : TONES[tone]);
  const [uri, setUri] = useState<string | null>(null);

  useEffect(() => {
    if (src) return;
    let live = true;
    void loadDrawer().then((draw) => {
      if (live) setUri(draw(seed, bg));
    });
    return () => {
      live = false;
    };
  }, [seed, bg, src]);

  const image = src ?? uri;
  return (
    <Box
      component="span"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      sx={{
        display: "inline-block",
        flexShrink: 0,
        width: size,
        height: size,
        borderRadius: shape === "circle" ? "50%" : `${Math.round(size * 0.2)}px`,
        overflow: "hidden",
        bgcolor: bg,
        boxShadow: ring ? `0 0 0 2px ${brand.white}` : undefined,
        verticalAlign: "middle",
      }}
    >
      {image ? (
        <Box component="img" src={image} alt="" draggable={false} sx={{ width: "100%", height: "100%", display: "block", objectFit: "cover" }} />
      ) : null}
    </Box>
  );
}

export interface AvatarStackProps {
  seeds: string[];
  size?: number;
  /** Accessible summary of the group, e.g. "Mentors on Bridgelyn". */
  label?: string;
}

/** Overlapping faces for a group (a cohort, a mentor panel). */
export function AvatarStack({ seeds, size = 36, label }: AvatarStackProps) {
  return (
    <Box
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      sx={{ display: "inline-flex", alignItems: "center", "& > * + *": { ml: `${-size * 0.28}px` } }}
    >
      {seeds.map((s) => (
        <PersonAvatar key={s} seed={s} size={size} ring />
      ))}
    </Box>
  );
}

export interface SvgAvatarProps {
  seed: string;
  /** Centre and radius in the parent SVG's own units, so the face scales with the drawing. */
  cx: number;
  cy: number;
  r: number;
  tone?: AvatarTone;
  /** Outline colour; defaults to ink. */
  ring?: string;
  ringWidth?: number;
}

/**
 * The same illustrated face as `PersonAvatar`, drawn inside an SVG (a bridge
 * scene, a road) so it scales with the illustration around it. Decorative.
 */
export function SvgAvatar({ seed, cx, cy, r, tone = "auto", ring = brand.ink, ringWidth = 3 }: SvgAvatarProps) {
  const bg = tone === "auto" ? Object.values(TONES)[hash(seed) % 4] : TONES[tone];
  const [uri, setUri] = useState<string | null>(null);
  const clip = `avatar-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useEffect(() => {
    let live = true;
    void loadDrawer().then((draw) => {
      if (live) setUri(draw(seed, bg));
    });
    return () => {
      live = false;
    };
  }, [seed, bg]);

  return (
    <g aria-hidden>
      <clipPath id={clip}>
        <circle cx={cx} cy={cy} r={r} />
      </clipPath>
      <circle cx={cx} cy={cy} r={r} fill={bg} />
      {uri ? <image href={uri} x={cx - r} y={cy - r} width={r * 2} height={r * 2} clipPath={`url(#${clip})`} /> : null}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={ring} strokeWidth={ringWidth} />
    </g>
  );
}

