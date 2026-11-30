/**
 * Bridgelyn design tokens (ADR-024) — the single source for brand values.
 *
 * Official identity: Midnight Navy + Electric Blue + Intelligent Teal on Cloud
 * White, with Slate Black for text. The MUI theme (`theme.ts`) and the Tailwind
 * config (`tailwind.config.js`, marketing) are both built from these values;
 * `tests/tokens.test.ts` fails if the Tailwind copy drifts. Every text/surface
 * pair below is checked for WCAG AA contrast (ratios in the comments).
 */

/** Raw brand colours. Use the semantic palettes below in UI code. */
export const brand = {
  /** Midnight Navy — brand authority: sidebar, hero, premium bands, footer. */
  navy: "#142B4F",
  navy900: "#0F2140",
  navy950: "#0A1A33",
  /** Electric Blue — the interaction colour: buttons, links, focus, active nav. 4.85:1 with white. */
  blue: "#4169E1",
  /** Hover/pressed Electric Blue. 6.26:1 with white. */
  blue600: "#3457C9",
  /** Electric Blue for navy/dark grounds. 6.0:1 on navy, 7.4:1 on navy950. */
  blue300: "#8EA6F5",
  /** Intelligent Teal — progress, success highlights, AI and achievements. Fills only on light grounds (2.1:1 on white). */
  teal: "#20C6B7",
  /** Teal for text on light grounds. 5.2:1 on white. */
  teal700: "#0B7A70",
  /** Cloud White — the app background. */
  cloud: "#F5F7FC",
  /** Slate Black — headings and body text. 15.2:1 on Cloud White. */
  slate: "#172033",
  /** Soft Blue — subtle cards, selected states, secondary sections. */
  soft: "#E8EEFF",
  white: "#FFFFFF",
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
  primary: string;
  primaryHover: string;
  onPrimary: string;
  primarySoft: string;
  secondary: string;
  onSecondary: string;
  success: string;
  warning: string;
  error: string;
  info: string;
  /** Sidebar (navigation) surface — Midnight Navy in both modes. */
  nav: string;
}

export const semantic: Record<"light" | "dark", SemanticPalette> = {
  light: {
    background: brand.cloud,
    surface: brand.white,
    surfaceSubtle: brand.soft,
    text: brand.slate,
    textMuted: "#5B6478", // 5.5:1 on cloud, 5.9:1 on white
    divider: "#E3E8F2",
    border: "#7C879D", // 3.4:1 on cloud
    primary: brand.blue,
    primaryHover: brand.blue600,
    onPrimary: brand.white,
    primarySoft: brand.soft,
    secondary: brand.navy,
    onSecondary: brand.white,
    success: brand.teal700,
    warning: "#B54708", // 5.4:1 on white
    error: "#D92D20", // 4.8:1 on white
    info: brand.blue,
    nav: brand.navy,
  },
  dark: {
    background: brand.navy950,
    surface: "#12274A",
    surfaceSubtle: brand.navy900,
    text: "#E8EEFF", // 15.0:1 on navy950
    textMuted: "#A6B3CC", // 7.0:1 on surface
    divider: "#21385E",
    border: "#7D8AA5", // 4.3:1 on surface
    primary: brand.blue300, // 7.4:1 on navy950
    primaryHover: "#A9BBF8",
    onPrimary: brand.navy950,
    primarySoft: "rgba(142, 166, 245, 0.16)",
    secondary: "#E8EEFF",
    onSecondary: brand.navy950,
    success: brand.teal, // 6.9:1 on surface
    warning: "#FDB022",
    error: "#F97066", // 5.3:1 on surface
    info: brand.blue300,
    nav: brand.navy900,
  },
};

export const fonts = {
  sans: '"Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  display: '"Space Grotesk", "Inter", system-ui, sans-serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
} as const;

/** Corner radii in px. Restrained on purpose: no oversized rounded cards. */
export const radius = { control: 8, field: 8, card: 12, panel: 16, pill: 999 } as const;

/** App frame sizes in px. */
export const layout = { appbar: 64, drawer: 256, content: 1120 } as const;

export const motion = {
  easeOut: "cubic-bezier(0.22, 1, 0.36, 1)",
  durationFast: 150,
  durationBase: 250,
} as const;
