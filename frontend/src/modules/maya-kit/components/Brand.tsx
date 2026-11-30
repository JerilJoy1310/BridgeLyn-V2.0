import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

import { brand, fonts } from "../theme/tokens";

interface BrandProps {
  subtitle?: string;
  /**
   * `theme` (default) follows the MUI colour mode — used inside the themed app
   * (AuthShell). `dark`/`light` force a fixed colour and are used where the
   * ground is fixed: `light` on Midnight Navy (sidebar, marketing hero/footer),
   * `dark` on white (ADR-020).
   */
  variant?: "theme" | "dark" | "light";
  align?: "center" | "left";
  /** Element for the wordmark. `h1` on auth pages (the default); `div` inside app chrome. */
  component?: "h1" | "div" | "span";
}

const FORCED_TITLE: Record<"dark" | "light", string> = {
  dark: brand.navy,
  light: brand.white,
};

/** "lyn" in Electric Blue — the blue that reads on each ground. */
const FORCED_ACCENT: Record<"dark" | "light", string> = {
  dark: brand.blue,
  light: brand.blue300,
};

const FORCED_SUBTITLE: Record<"dark" | "light", string> = {
  dark: "#5B6478",
  light: "rgba(255,255,255,0.7)",
};

/**
 * The Bridgelyn wordmark: "Bridge" + "lyn" in the interaction colour. The
 * letterforms (Inter 800, -0.02em) are the logo and stay fixed whatever the
 * heading font or typography theme.
 */
export function Brand({ subtitle, variant = "theme", align = "center", component = "h1" }: BrandProps) {
  const titleColor = variant === "theme" ? "text.primary" : FORCED_TITLE[variant];
  const accentColor = variant === "theme" ? "primary.main" : FORCED_ACCENT[variant];
  const subtitleColor = variant === "theme" ? "text.secondary" : FORCED_SUBTITLE[variant];
  return (
    <Box sx={{ textAlign: align }}>
      <Typography
        variant="h5"
        component={component}
        sx={{ color: titleColor, fontFamily: fonts.sans, fontWeight: 800, letterSpacing: "-0.02em" }}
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
