import Box from "@mui/material/Box";
import { useTheme } from "@mui/material/styles";

import { brand } from "../theme/tokens";

export type StampTone = "proof" | "ai" | "ink" | "outline";

export interface StampProps {
  children: React.ReactNode;
  /** `proof` (verified, earned), `ai` (Jo, endorsements), `ink`, `outline`. */
  tone?: StampTone;
  /** Degrees. A slight tilt reads as earned rather than printed. Default 0. */
  tilt?: number;
  /** The stamp sits on a deep ground. Defaults to the dark colour mode. */
  onDark?: boolean;
  size?: "sm" | "md";
  icon?: React.ReactNode;
}

const TONES: Record<StampTone, Record<"light" | "dark", { bg: string; fg: string; border: string }>> = {
  proof: {
    light: { bg: brand.proof, fg: brand.ink, border: brand.ink },
    dark: { bg: brand.proof, fg: brand.ink, border: brand.proof },
  },
  ai: {
    light: { bg: "transparent", fg: brand.jo700, border: brand.jo },
    dark: { bg: "transparent", fg: brand.jo300, border: brand.jo300 },
  },
  ink: {
    light: { bg: brand.ink, fg: brand.white, border: brand.ink },
    dark: { bg: "#EAF2EE", fg: brand.ink, border: "#EAF2EE" },
  },
  outline: {
    light: { bg: "transparent", fg: brand.ink, border: brand.ink },
    dark: { bg: "transparent", fg: "#EAF2EE", border: brand.mutedOnDark },
  },
};

/**
 * Maya Kit Stamp (ADR-025) — a verified fact on a profile: "Verified · Skill",
 * "ATS 92", "Endorsed". Heavy uppercase, bordered like a passport stamp.
 */
export function Stamp({ children, tone = "proof", tilt = 0, onDark, size = "sm", icon }: StampProps) {
  const theme = useTheme();
  const ground = (onDark ?? theme.palette.mode === "dark") ? "dark" : "light";
  const t = TONES[tone][ground];
  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.75,
        fontSize: size === "sm" ? 11 : 13,
        fontWeight: 800,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        lineHeight: 1.25,
        px: size === "sm" ? 1.1 : 1.5,
        py: size === "sm" ? 0.55 : 0.85,
        borderRadius: "8px",
        border: `1.5px solid ${t.border}`,
        bgcolor: t.bg,
        color: t.fg,
        whiteSpace: "nowrap",
        transform: tilt ? `rotate(${tilt}deg)` : undefined,
      }}
    >
      {icon ? (
        <Box component="span" aria-hidden sx={{ display: "inline-flex" }}>
          {icon}
        </Box>
      ) : null}
      {children}
    </Box>
  );
}
