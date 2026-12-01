import Box from "@mui/material/Box";

import { brand } from "../theme/tokens";

export interface InitialTileProps {
  /** A company, event or community name; its first letters are drawn. */
  name: string;
  size?: number;
  /** `auto` picks a stable colour from the name. */
  tone?: "auto" | "deep" | "action" | "proof" | "jo";
}

const TONES = {
  deep: { bg: brand.deep, fg: brand.actionOnDark },
  action: { bg: brand.action50, fg: brand.actionHover },
  proof: { bg: brand.proof50, fg: brand.proofText },
  jo: { bg: brand.jo50, fg: brand.jo700 },
} as const;

function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Maya Kit InitialTile (ADR-025) — a rounded square with a name's initials,
 * standing in for a company, event or community logo. Decorative: the name
 * is always written next to it.
 */
export function InitialTile({ name, size = 44, tone = "auto" }: InitialTileProps) {
  const key = tone === "auto" ? (["deep", "action", "proof", "jo"] as const)[hash(name) % 4] : tone;
  const t = TONES[key];
  return (
    <Box
      aria-hidden
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: `${Math.round(size * 0.28)}px`,
        bgcolor: t.bg,
        color: t.fg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 800,
        fontSize: Math.round(size * 0.36),
        letterSpacing: "-0.02em",
      }}
    >
      {initials(name)}
    </Box>
  );
}
