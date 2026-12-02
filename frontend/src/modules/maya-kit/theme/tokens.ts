/**
 * Bridgelyn design tokens (ADR-025) — the single source for brand values.
 *
 * Tokens are named by ROLE, not hue, so a palette change is a value change in
 * this file (and its Tailwind mirror), never a rename across the app:
 *   - action  — buttons, links, the active nav item, the brand accent
 *   - proof   — XP, verified stamps, achievements (a fill; never text on light)
 *   - jo      — Jo, the AI: suggestions, plans, the route Jo builds
 *   - ink / deep / canvas / mist / line / muted — neutrals
 * Current palette: "Evergreen" — green action, gold proof, amethyst Jo on a
 * fresh white-mint canvas. The MUI theme (`theme.ts`) and Tailwind config
 * (`tailwind.config.js`, marketing) are both built from these values;
 * `tests/tokens.test.ts` fails if the Tailwind copy drifts or any text pair
 * drops below WCAG AA. Ratios in the comments.
 */

import { INDIC_FONT_STACK } from "../i18n/fonts";

/** Raw brand colours by role. Use the semantic palettes below in UI code. */
export const brand = {
  /** Body text and the darkest neutral. 16.2:1 on canvas. */
  ink: "#0A1F17",
  /** Dark surfaces: the passport card, dark bands. White is 14.8:1 on it. */
  deep: "#0F2D21",
  deep700: "#1A3D2F",
  deep600: "#2B5241",
  /** The page canvas. */
  canvas: "#F6F9F7",
  /** Subtle fills: sidebar, selected rows, chips. */
  mist: "#EEF4F0",
  /** Hairlines and card borders. */
  line: "#DFE8E3",
  white: "#FFFFFF",
  /** Action — buttons, links, active nav. 5.4:1 with white, 5.1:1 on canvas. */
  action: "#0B7A4B",
  actionHover: "#08643D",
  /** Action on deep grounds ("lyn" on dark, positive marks). 9.1:1 on deep. */
  actionOnDark: "#5EE39B",
  action50: "#E8F7EF",
  /** Proof — fill only on light grounds; ink text on it is 10.9:1. */
  proof: "#FFC531",
  /** Proof buttons on hover. */
  proofHover: "#FFD15C",
  /** Proof-family text on light grounds. 6.0:1 on white. */
  proofText: "#875A00",
  proof50: "#FFF6D9",
  /** Jo (AI). 5.6:1 with white, 5.2:1 on canvas. */
  jo: "#6A45F5",
  /** Jo text on jo50, pressed Jo. 6.3:1 on jo50. */
  jo700: "#5130E0",
  /** Jo on deep grounds. 7.0:1 on deep. */
  jo300: "#B9A6FF",
  jo50: "#EFEAFF",
  /** Muted text on light grounds. 6.0:1 on canvas. */
  muted: "#52635B",
  /** Muted text on deep grounds. 7.5:1 on deep. */
  mutedOnDark: "#A9BDB3",
} as const;

export interface SemanticPalette {
  background: string;
  surface: string;
  surfaceSubtle: string;
  text: string;
  textMuted: string;
  divider: string;
  /** Outlines of inputs and outlined buttons — 3:1 or more on every surface. */
  border: string;
  /** The action colour (contained buttons, links, active nav). */
  primary: string;
  primaryHover: string;
  onPrimary: string;
  primarySoft: string;
  /** Jo / AI colour. */
  secondary: string;
  onSecondary: string;
  secondarySoft: string;
  /** Proof fill (XP, stamps) and the text that sits on it. */
  proof: string;
  onProof: string;
  /** Proof-family text on this mode's surfaces. */
  proofText: string;
  proofSoft: string;
  /** Keyboard focus ring. */
  focus: string;
  success: string;
  warning: string;
  error: string;
  info: string;
  /** Sidebar (navigation) surface. */
  nav: string;
}

export const semantic: Record<"light" | "dark", SemanticPalette> = {
  light: {
    background: brand.canvas,
    surface: brand.white,
    surfaceSubtle: brand.mist,
    text: brand.ink,
    textMuted: brand.muted,
    divider: brand.line,
    border: "#83938B", // 3.0:1 on canvas, 3.2:1 on white
    primary: brand.action,
    primaryHover: brand.actionHover,
    onPrimary: brand.white,
    primarySoft: brand.action50,
    secondary: brand.jo,
    onSecondary: brand.white,
    secondarySoft: brand.jo50,
    proof: brand.proof,
    onProof: brand.ink,
    proofText: brand.proofText,
    proofSoft: brand.proof50,
    focus: brand.jo,
    success: brand.action,
    warning: "#A15C07", // 5.2:1 on white
    error: "#C4320A", // 5.5:1 on white
    info: brand.jo,
    nav: brand.mist,
  },
  dark: {
    background: "#08160F",
    surface: "#0F2219",
    surfaceSubtle: "#173327",
    text: "#EAF2EE",
    textMuted: brand.mutedOnDark,
    divider: "#21402F",
    border: "#7F948A",
    primary: brand.actionOnDark,
    primaryHover: "#7CEBB0",
    onPrimary: brand.ink,
    primarySoft: "rgba(94, 227, 155, 0.14)",
    secondary: brand.jo300,
    onSecondary: brand.ink,
    secondarySoft: "rgba(185, 166, 255, 0.16)",
    proof: brand.proof,
    onProof: brand.ink,
    proofText: brand.proof,
    proofSoft: "rgba(255, 197, 49, 0.12)",
    focus: brand.jo300,
    success: brand.actionOnDark,
    warning: "#FDB022",
    error: "#F97066",
    info: brand.jo300,
    nav: "#0B1C14",
  },
};

/**
 * Type stacks. Indian scripts fall through to self-hosted Noto Sans (ADR-029),
 * listed after the brand faces so Latin text keeps the brand design.
 */
export const fonts = {
  sans: `"Plus Jakarta Sans Variable", "Plus Jakarta Sans", "Inter", ${INDIC_FONT_STACK}, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`,
  display: `"Plus Jakarta Sans Variable", "Plus Jakarta Sans", "Inter", ${INDIC_FONT_STACK}, system-ui, -apple-system, sans-serif`,
  /** Passport IDs and the machine-readable strip only. Numbers use `sans` with tabular figures. */
  mono: '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  /** The Bridgelyn wordmark. Fixed: the logo keeps its original face and proportions. */
  wordmark: '"Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
} as const;

/** Corner radii in px. Pills for actions, modest radii for surfaces. */
export const radius = { control: 999, field: 10, card: 14, panel: 18, pill: 999 } as const;

/** App frame sizes in px. */
export const layout = { appbar: 64, drawer: 256, content: 1140 } as const;

export const motion = {
  easeOut: "cubic-bezier(0.22, 1, 0.36, 1)",
  durationFast: 150,
  durationBase: 250,
} as const;
