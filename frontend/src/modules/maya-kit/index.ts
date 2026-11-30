/**
 * @bridgelyn/maya-kit — public API.
 *
 * Federation target: leaf package (depended on by everything, depends on nothing).
 * Rule: NEVER import from another @bridgelyn/* module here.
 */
export { AuthShell } from "./components/AuthShell";
export { Brand } from "./components/Brand";
export { Button } from "./components/Button";
export { EmptyState } from "./components/EmptyState";
export type { EmptyStateProps } from "./components/EmptyState";
export { ErrorBoundary } from "./components/ErrorBoundary";
export { Field } from "./components/Field";
export { Marquee } from "./components/Marquee";
export { Section } from "./components/Section";
export { Spinner } from "./components/Spinner";
export { StatTile } from "./components/StatTile";
export type { StatTileProps } from "./components/StatTile";

// Curated MUI primitives (layout + display) — single import surface (ADR-020).
export * from "./components/primitives";

// Navigation (ADR-020)
export { AppShell } from "./nav/AppShell";
export { NAV_BY_ROLE, navItemsFor } from "./nav/navConfig";
export type { NavItem, PersonaRole } from "./nav/navConfig";

export { useMouseGlow } from "./hooks/useMouseGlow";

export { fade, fadeUp, stagger } from "./motion/variants";

// --- Theming (ADR-020) ---
export { ThemeProvider } from "./theme/ThemeProvider";
export { useColorMode } from "./theme/themeContext";
export { ThemeToggle } from "./components/ThemeToggle";
export { buildTheme, TYPOGRAPHY_THEMES } from "./theme/theme";
export type { ColorMode, TypographyTheme } from "./theme/theme";
// Design tokens (ADR-024) — the single source for brand values.
export { brand, semantic, fonts, radius, layout, motion } from "./theme/tokens";
export type { SemanticPalette } from "./theme/tokens";
