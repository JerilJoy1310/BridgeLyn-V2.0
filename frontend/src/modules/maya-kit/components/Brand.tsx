import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

interface BrandProps {
  subtitle?: string;
  /**
   * `theme` (default) follows the MUI colour mode — used inside the themed app
   * (AuthShell, AppShell). `dark`/`light` force a fixed colour and are used by
   * the marketing nav/footer, which control their own background (ADR-020).
   */
  variant?: "theme" | "dark" | "light";
}

const FORCED_TITLE: Record<"dark" | "light", string> = {
  dark: "#0E2233",
  light: "#FFFFFF",
};

const FORCED_SUBTITLE: Record<"dark" | "light", string> = {
  dark: "#64748B",
  light: "rgba(255,255,255,0.6)",
};

export function Brand({ subtitle, variant = "theme" }: BrandProps) {
  const titleColor = variant === "theme" ? "text.primary" : FORCED_TITLE[variant];
  const subtitleColor = variant === "theme" ? "text.secondary" : FORCED_SUBTITLE[variant];
  return (
    <Box sx={{ textAlign: "center" }}>
      <Typography
        variant="h5"
        component="h1"
        sx={{ color: titleColor, fontWeight: 800, letterSpacing: "-0.02em" }}
      >
        Bridge
        <Box component="span" sx={{ color: "primary.main" }}>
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
