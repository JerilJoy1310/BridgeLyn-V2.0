import { createTheme, type Theme } from "@mui/material/styles";

/**
 * Brand theme factory for Maya Kit (ADR-020).
 *
 * One function builds a fully themed MUI theme for a given colour mode +
 * typography theme, so dark/light and font switching are a single state change
 * in the ThemeProvider. Brand palette comes from the Bridgelyn tokens
 * (bridgeteal / bridgeink / violet / pink / amber) — deliberately NOT the stock
 * Material look.
 */

export type ColorMode = "light" | "dark";
export type TypographyTheme = "sans" | "serif" | "rounded";

export const TYPOGRAPHY_THEMES: Record<TypographyTheme, string> = {
  sans: '"Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  serif: '"Iowan Old Style", "Palatino Linotype", Georgia, Cambria, "Times New Roman", serif',
  rounded: 'ui-rounded, "SF Pro Rounded", "Hiragino Maru Gothic ProN", "Quicksand", system-ui, sans-serif',
};

const BRAND = {
  teal: "#0BA5B7",
  tealLight: "#2BC0D1",
  ink: "#0E2233",
  ink900: "#0B1B2A",
  ink950: "#06121E",
  violet: "#7B61FF",
  pink: "#E0246F",
  amber: "#D08A1F",
};

function paletteFor(mode: ColorMode) {
  if (mode === "dark") {
    return {
      mode,
      primary: { main: BRAND.teal, light: BRAND.tealLight, contrastText: BRAND.ink950 },
      secondary: { main: BRAND.violet, contrastText: "#FFFFFF" },
      error: { main: BRAND.pink },
      warning: { main: BRAND.amber },
      background: { default: BRAND.ink950, paper: BRAND.ink900 },
      text: { primary: "#E6F0F5", secondary: "#94A3B8" },
      divider: "#1E3346",
    };
  }
  return {
    mode,
    primary: { main: BRAND.teal, dark: "#067382", contrastText: "#FFFFFF" },
    secondary: { main: BRAND.violet, contrastText: "#FFFFFF" },
    error: { main: BRAND.pink },
    warning: { main: BRAND.amber },
    background: { default: "#F8FAFC", paper: "#FFFFFF" },
    text: { primary: BRAND.ink, secondary: "#64748B" },
    divider: "#E2E8F0",
  };
}

export function buildTheme(mode: ColorMode, typography: TypographyTheme): Theme {
  const fontFamily = TYPOGRAPHY_THEMES[typography];
  return createTheme({
    palette: paletteFor(mode),
    shape: { borderRadius: 12 },
    typography: {
      fontFamily,
      button: { textTransform: "none", fontWeight: 600 },
      h1: { fontWeight: 800, letterSpacing: "-0.02em" },
      h2: { fontWeight: 700, letterSpacing: "-0.02em" },
      h3: { fontWeight: 700 },
    },
    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { borderRadius: 10, minHeight: 44 } },
      },
      MuiTextField: { defaultProps: { fullWidth: true, size: "small" } },
      MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
      MuiCard: {
        defaultProps: { elevation: 0, variant: "outlined" },
        styleOverrides: { root: { borderRadius: 16 } },
      },
    },
  });
}
