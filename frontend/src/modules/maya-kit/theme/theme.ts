import { alpha, createTheme, type Theme } from "@mui/material/styles";

import { brand, fonts, radius, semantic } from "./tokens";

/**
 * Brand theme factory for Maya Kit (ADR-020, design language per ADR-025).
 *
 * One function builds a fully themed MUI theme for a given colour mode +
 * typography theme, so dark/light and font switching are a single state change
 * in the ThemeProvider. Every value comes from `tokens.ts` (role-named:
 * action, proof, Jo, neutrals). Deliberately NOT the stock Material look.
 */

// Two extra button variants for deep grounds (hero panels, the passport):
// `proof` is the one gold action, `onDark` the quiet outlined one.
declare module "@mui/material/Button" {
  interface ButtonPropsVariantOverrides {
    proof: true;
    onDark: true;
  }
}

export type ColorMode = "light" | "dark";
export type TypographyTheme = "sans" | "serif" | "rounded";

export const TYPOGRAPHY_THEMES: Record<TypographyTheme, string> = {
  sans: fonts.sans,
  serif: '"Iowan Old Style", "Palatino Linotype", Georgia, Cambria, "Times New Roman", serif',
  rounded: 'ui-rounded, "SF Pro Rounded", "Hiragino Maru Gothic ProN", "Quicksand", system-ui, sans-serif',
};

function paletteFor(mode: ColorMode) {
  const s = semantic[mode];
  const onStatus = mode === "light" ? brand.white : brand.ink;
  return {
    mode,
    primary: { main: s.primary, dark: s.primaryHover, contrastText: s.onPrimary },
    secondary: { main: s.secondary, dark: mode === "light" ? brand.jo700 : "#CDBEFF", contrastText: s.onSecondary },
    success: { main: s.success, contrastText: onStatus },
    warning: { main: s.warning, contrastText: onStatus },
    error: { main: s.error, contrastText: onStatus },
    info: { main: s.info, contrastText: s.onSecondary },
    background: { default: s.background, paper: s.surface },
    text: { primary: s.text, secondary: s.textMuted },
    divider: s.divider,
    action: {
      hover: alpha(s.text, 0.04),
      selected: alpha(s.text, mode === "light" ? 0.06 : 0.1),
      focus: alpha(s.focus, 0.14),
    },
  };
}

export function buildTheme(mode: ColorMode, typography: TypographyTheme): Theme {
  const s = semantic[mode];
  const fontFamily = TYPOGRAPHY_THEMES[typography];
  // Headlines use the display face in the default theme; the alternative
  // typography themes switch headings with the body so they stay coherent.
  const headings = typography === "sans" ? fonts.display : fontFamily;
  const focusRing = { outline: `2px solid ${s.focus}`, outlineOffset: 2 };

  return createTheme({
    palette: paletteFor(mode),
    shape: { borderRadius: radius.field },
    typography: {
      fontFamily,
      h1: { fontFamily: headings, fontWeight: 800, letterSpacing: "-0.035em" },
      h2: { fontFamily: headings, fontWeight: 800, letterSpacing: "-0.03em" },
      h3: { fontFamily: headings, fontWeight: 700, letterSpacing: "-0.025em" },
      h4: { fontFamily: headings, fontWeight: 700, letterSpacing: "-0.02em" },
      h5: { fontFamily: headings, fontWeight: 700, letterSpacing: "-0.015em" },
      h6: { fontFamily: headings, fontWeight: 700, letterSpacing: "-0.01em" },
      button: { textTransform: "none", fontWeight: 700, letterSpacing: 0 },
      overline: {
        fontSize: "0.75rem",
        fontWeight: 700,
        letterSpacing: "0.08em",
        lineHeight: 1.6,
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { WebkitFontSmoothing: "antialiased", MozOsxFontSmoothing: "grayscale" },
          "code, kbd, samp": { fontFamily: fonts.mono },
          "::selection": { backgroundColor: mode === "light" ? brand.proof : alpha(brand.proof, 0.4), color: brand.ink },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: radius.control,
            minHeight: 44,
            paddingInline: 20,
            "&.Mui-focusVisible": focusRing,
            variants: [
              {
                props: { variant: "proof" },
                style: {
                  backgroundColor: brand.proof,
                  color: brand.ink,
                  fontWeight: 700,
                  "&:hover": { backgroundColor: brand.proofHover },
                  "&.Mui-focusVisible": { outline: `2px solid ${brand.proof}`, outlineOffset: 2 },
                },
              },
              {
                props: { variant: "onDark" },
                style: {
                  color: brand.white,
                  border: "1.5px solid rgba(255, 255, 255, 0.42)",
                  "&:hover": { borderColor: brand.white, backgroundColor: "rgba(255, 255, 255, 0.08)" },
                  "&.Mui-focusVisible": { outline: `2px solid ${brand.white}`, outlineOffset: 2 },
                },
              },
            ],
          },
          sizeSmall: { minHeight: 36, paddingInline: 14 },
          sizeLarge: { minHeight: 52, paddingInline: 26, fontSize: "1rem" },
          outlined: {
            borderColor: s.border,
            borderWidth: 1.5,
            "&:hover": { borderColor: s.text, borderWidth: 1.5, backgroundColor: alpha(s.text, 0.04) },
          },
        },
      },
      MuiIconButton: {
        styleOverrides: { root: { "&.Mui-focusVisible": focusRing } },
      },
      MuiLink: {
        defaultProps: { underline: "hover", color: "primary" },
        styleOverrides: {
          root: { fontWeight: 600, "&.Mui-focusVisible, &:focus-visible": { ...focusRing, borderRadius: 2 } },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: radius.field,
            backgroundColor: s.surface,
            "& .MuiOutlinedInput-notchedOutline": { borderColor: s.border },
            "&:hover:not(.Mui-focused):not(.Mui-error) .MuiOutlinedInput-notchedOutline": { borderColor: s.text },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: s.focus, borderWidth: 2 },
          },
        },
      },
      MuiInputLabel: {
        styleOverrides: { root: { "&.Mui-focused": { color: s.focus } } },
      },
      MuiTextField: { defaultProps: { fullWidth: true, size: "small" } },
      MuiPaper: { styleOverrides: { root: { backgroundImage: "none" }, rounded: { borderRadius: radius.card } } },
      MuiCard: {
        defaultProps: { elevation: 0, variant: "outlined" },
        styleOverrides: { root: { borderRadius: radius.card, borderColor: s.divider } },
      },
      MuiDialog: { styleOverrides: { paper: { borderRadius: radius.panel } } },
      MuiAlert: { styleOverrides: { root: { borderRadius: radius.field, alignItems: "flex-start" } } },
      MuiChip: { styleOverrides: { root: { fontWeight: 700 } } },
      MuiTooltip: {
        styleOverrides: {
          tooltip: { backgroundColor: brand.ink, color: brand.white, fontSize: 12, fontWeight: 500, borderRadius: 8 },
          arrow: { color: brand.ink },
        },
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: { height: 8, borderRadius: radius.pill },
          colorPrimary: {
            backgroundColor: s.primarySoft,
            "& .MuiLinearProgress-bar": { borderRadius: radius.pill },
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: radius.field,
            "&.Mui-focusVisible": focusRing,
            "&.Mui-selected": { backgroundColor: s.primarySoft, fontWeight: 600 },
            "&.Mui-selected:hover": { backgroundColor: s.primarySoft },
          },
        },
      },
      MuiTab: { styleOverrides: { root: { textTransform: "none", fontWeight: 600, minHeight: 44 } } },
      MuiTabs: { styleOverrides: { indicator: { backgroundColor: s.primary, height: 2 } } },
      MuiTableCell: {
        styleOverrides: {
          head: {
            fontWeight: 700,
            fontSize: 12,
            letterSpacing: "0.06em",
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
