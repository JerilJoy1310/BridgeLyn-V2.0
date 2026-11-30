import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";

import { brand, fonts } from "../theme/tokens";

interface BrandProps {
  subtitle?: string;
  /**
   * `theme` (default) follows the MUI colour mode. `dark`/`light` force a fixed
   * colour where the ground is fixed: `light` on deep grounds (dark bands, the
   * passport card), `dark` on canvas or white (ADR-020).
   */
  variant?: "theme" | "dark" | "light";
  align?: "center" | "left";
  /** Element for the wordmark. `h1` on auth pages (the default); `div` inside app chrome. */
  component?: "h1" | "div" | "span";
}

const FORCED_TITLE: Record<"dark" | "light", string> = {
  dark: brand.ink,
  light: brand.white,
};

/** "lyn" takes the action colour that reads on each ground. */
const FORCED_ACCENT: Record<"dark" | "light", string> = {
  dark: brand.action,
  light: brand.actionOnDark,
};

const FORCED_SUBTITLE: Record<"dark" | "light", string> = {
  dark: brand.muted,
  light: brand.mutedOnDark,
};

/**
 * The Bridgelyn wordmark: "Bridge" + "lyn" in the accent colour. The
 * letterforms (Inter 800, -0.02em) are the logo and stay fixed whatever the
 * heading font or typography theme.
 */
export function Brand({ subtitle, variant = "theme", align = "center", component = "h1" }: BrandProps) {
  const theme = useTheme();
  const onDark = variant === "light" || (variant === "theme" && theme.palette.mode === "dark");
  const titleColor = variant === "theme" ? "text.primary" : FORCED_TITLE[variant];
  const accentColor = onDark ? FORCED_ACCENT.light : FORCED_ACCENT.dark;
  const subtitleColor = variant === "theme" ? "text.secondary" : FORCED_SUBTITLE[variant];
  return (
    <Box sx={{ textAlign: align }}>
      <Typography
        variant="h5"
        component={component}
        sx={{ color: titleColor, fontFamily: fonts.wordmark, fontWeight: 800, letterSpacing: "-0.02em" }}
      >
        Bridge
        <Box component="span" sx={{ color: accentColor }}>
          lyn
        </Box>
      </Typography>
      {subtitle ? (
        <Typography variant="body2" sx={{ mt: 0.5, color: subtitleColor }}>
          {subtitle}
        </Typography>
      ) : null}
    </Box>
  );
}
