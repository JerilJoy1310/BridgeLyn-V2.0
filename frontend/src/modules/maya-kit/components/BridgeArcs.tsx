import Box from "@mui/material/Box";

import { brand } from "../theme/tokens";

interface BridgeArcsProps {
  /** Width in px; height is half. */
  size?: number;
  color?: string;
  opacity?: number;
  sx?: React.ComponentProps<typeof Box>["sx"];
}

/**
 * The bridge-arc motif (ADR-025): four concentric arches. Decorative only —
 * hidden from assistive tech. Used on deep grounds (passport card, auth panel,
 * marketing bands), never as a replacement for the wordmark.
 */
export function BridgeArcs({ size = 260, color = brand.actionOnDark, opacity = 0.18, sx }: BridgeArcsProps) {
  return (
    <Box
      component="svg"
      aria-hidden
      focusable="false"
      viewBox="0 0 260 130"
      width={size}
      height={size / 2}
      fill="none"
      sx={{ position: "absolute", pointerEvents: "none", ...sx }}
    >
      <g stroke={color} strokeOpacity={opacity} strokeWidth={1.5}>
        <path d="M10 130a120 120 0 0 1 240 0" />
        <path d="M40 130a90 90 0 0 1 180 0" />
        <path d="M70 130a60 60 0 0 1 120 0" />
        <path d="M100 130a30 30 0 0 1 60 0" />
      </g>
    </Box>
  );
}
