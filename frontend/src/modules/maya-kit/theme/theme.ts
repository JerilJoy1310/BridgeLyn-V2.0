import { alpha, createTheme, type Theme } from "@mui/material/styles";

import { brand, fonts, radius, semantic } from "./tokens";

/**
 * Brand theme factory for Maya Kit (ADR-020, palette per ADR-024).
 *
 * One function builds a fully themed MUI theme for a given colour mode +
 * typography theme, so dark/light and font switching are a single state change
 * in the ThemeProvider. Every value comes from `tokens.ts` — Midnight Navy,
 * Electric Blue and Intelligent Teal on Cloud White — deliberately NOT the
 * stock Material look.
 */

export type ColorMode = "light" | "dark";
export type TypographyTheme = "sans" | "serif" | "rounded";

export const TYPOGRAPHY_THEMES: Record<TypographyTheme, string> = {
  sans: fonts.sans,
  serif: '"Iowan Old Style", "Palatino Linotype", Georgia, Cambria, "Times New Roman", serif',
  rounded: 'ui-rounded, "SF Pro Rounded", "Hiragino Maru Gothic ProN", "Quicksand", system-ui, sans-serif',
};

function paletteFor(mode: ColorMode) {
  const s = semantic[mode];
  const onStatus = mode === "light" ? brand.white : brand.navy950;
  return {
    mode,
    primary: { main: s.primary, dark: s.primaryHover, contrastText: s.onPrimary },
    secondary: { main: s.secondary, contrastText: s.onSecondary },
    success: { main: s.success, contrastText: onStatus },
    warning: { main: s.warning, contrastText: onStatus },
    error: { main: s.error, contrastText: onStatus },
    info: { main: s.info, contrastText: s.onPrimary },
    background: { default: s.background, paper: s.surface },
    text: { primary: s.text, secondary: s.textMuted },
    divider: s.divider,
    action: {
      hover: alpha(s.text, 0.04),
      selected: alpha(s.primary, mode === "light" ? 0.1 : 0.16),
      focus: alpha(s.primary, 0.12),
    },
  };
}

export function buildTheme(mode: ColorMode, typography: TypographyTheme): Theme {
  const s = semantic[mode];
  const fontFamily = TYPOGRAPHY_THEMES[typography];
  // Headlines use the display face in the default theme; the alternative
  // typography themes switch headings with the body so they stay coherent.
  const headings = typography === "sans" ? fonts.display : fontFamily;
  const focusRing = { outline: `2px solid ${s.primary}`, outlineOffset: 2 };

  return createTheme({
    palette: paletteFor(mode),
    shape: { borderRadius: radius.field },
    typography: {
      fontFamily,
      h1: { fontFamily: headings, fontWeight: 700, letterSpacing: "-0.025em" },
      h2: { fontFamily: headings, fontWeight: 700, letterSpacing: "-0.02em" },
      h3: { fontFamily: headings, fontWeight: 700, letterSpacing: "-0.015em" },
      h4: { fontFamily: headings, fontWeight: 700, letterSpacing: "-0.01em" },
      h5: { fontFamily: headings, fontWeight: 600 },
      h6: { fontFamily: headings, fontWeight: 600, letterSpacing: "-0.005em" },
      button: { textTransform: "none", fontWeight: 600, letterSpacing: 0 },
      overline: { fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.08em", lineHeight: 1.6 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { WebkitFontSmoothing: "antialiased", MozOsxFontSmoothing: "grayscale" },
          "::selection": { backgroundColor: alpha(s.primary, 0.24) },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: radius.control,
            minHeight: 44,
            paddingInline: 18,
            "&.Mui-focusVisible": focusRing,
          },
          sizeSmall: { minHeight: 36, paddingInline: 12 },
          outlined: {
            borderColor: s.border,
            "&:hover": { borderColor: s.text, backgroundColor: alpha(s.text, 0.04) },
          },
        },
      },
      MuiIconButton: {
        styleOverrides: { root: { "&.Mui-focusVisible": focusRing } },
      },
      MuiLink: {
        defaultProps: { underline: "hover" },
        styleOverrides: { root: { fontWeight: 500, "&.Mui-focusVisible, &:focus-visible": { ...focusRing, borderRadius: 2 } } },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: radius.field,
            "& .MuiOutlinedInput-notchedOutline": { borderColor: s.border },
            "&:hover:not(.Mui-focused):not(.Mui-error) .MuiOutlinedInput-notchedOutline": { borderColor: s.text },
          },
        },
      },
      MuiTextField: { defaultProps: { fullWidth: true, size: "small" } },
      MuiPaper: { styleOverrides: { root: { backgroundImage: "none" }, rounded: { borderRadius: radius.card } } },
      MuiCard: {
        defaultProps: { elevation: 0, variant: "outlined" },
        styleOverrides: { root: { borderRadius: radius.card, borderColor: s.divider } },
      },
      MuiDialog: { styleOverrides: { paper: { borderRadius: radius.card } } },
      MuiAlert: { styleOverrides: { root: { borderRadius: radius.field, alignItems: "flex-start" } } },
      MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
      MuiTooltip: {
        styleOverrides: {
          tooltip: { backgroundColor: brand.slate, fontSize: 12, fontWeight: 500, borderRadius: 6 },
          arrow: { color: brand.slate },
        },
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: { height: 8, borderRadius: radius.pill },
          // Progress reads in Intelligent Teal (default colour only; explicit colours keep theirs).
          colorPrimary: {
            backgroundColor: mode === "light" ? brand.soft : alpha(brand.teal, 0.18),
            "& .MuiLinearProgress-bar": { backgroundColor: brand.teal, borderRadius: radius.pill },
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: radius.control,
            "&.Mui-focusVisible": focusRing,
            "&.Mui-selected": { backgroundColor: s.primarySoft, fontWeight: 600 },
            "&.Mui-selected:hover": { backgroundColor: s.primarySoft },
          },
        },
      },
      MuiTab: { styleOverrides: { root: { textTransform: "none", fontWeight: 600, minHeight: 44 } } },
      MuiTableCell: {
        styleOverrides: {
          head: {
            fontWeight: 600,
            fontSize: 12,
            letterSpacing: "0.05em",
            textTransform: "uppercase",
            color: s.textMuted,
          },
        },
      },
      MuiToggleButton: { styleOverrides: { root: { textTransform: "none", fontWeight: 600 } } },
      MuiAppBar: { defaultProps: { elevation: 0 } },
    },
  });
}
