import Box from "@mui/material/Box";

import { brand } from "../theme/tokens";

interface JoMascotProps {
  size?: number;
  /** Accessible name; omit when "Jo" is written next to it. */
  title?: string;
}

/**
 * Jo, drawn (ADR-025): Bridgelyn's AI as a friendly character — an amethyst
 * face with a gold spark. Not a person, so it is never drawn as one.
 */
export function JoMascot({ size = 56, title }: JoMascotProps) {
  return (
    <Box
      component="svg"
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      sx={{ display: "block", flexShrink: 0 }}
    >
      <circle cx="60" cy="60" r="60" fill={brand.jo} />
      <circle cx="60" cy="64" r="38" fill={brand.jo700} />
      <ellipse cx="46" cy="60" rx="9" ry="11" fill={brand.white} />
      <ellipse cx="74" cy="60" rx="9" ry="11" fill={brand.white} />
      <circle cx="48" cy="62" r="4.5" fill={brand.ink} />
      <circle cx="76" cy="62" r="4.5" fill={brand.ink} />
      <path d="M47 80 Q60 91 73 80" fill="none" stroke={brand.white} strokeWidth="5" strokeLinecap="round" />
      <path d="M92 14 L96 26 L108 30 L96 34 L92 46 L88 34 L76 30 L88 26 Z" fill={brand.proof} />
    </Box>
  );
}
