/**
 * @bridgelyn/maya-kit — public API.
 *
 * Federation target: leaf package (depended on by everything, depends on nothing).
 * Rule: NEVER import from another @bridgelyn/* module here.
 */
export { AuthShell } from "./components/AuthShell";
export { Brand } from "./components/Brand";
export { BridgeArcs } from "./components/BridgeArcs";
export { Button } from "./components/Button";
export { EmptyState } from "./components/EmptyState";
export type { EmptyStateProps } from "./components/EmptyState";
export { ErrorBoundary } from "./components/ErrorBoundary";
export { Field } from "./components/Field";
export { HeroMark, HeroPanel } from "./components/HeroPanel";
export { InitialTile } from "./components/InitialTile";
export { PeopleScene } from "./components/PeopleScene";
export type { PeopleSceneProps } from "./components/PeopleScene";
export type { InitialTileProps } from "./components/InitialTile";
export type { HeroPanelProps, HeroStat } from "./components/HeroPanel";
export { SectionCard } from "./components/SectionCard";
export type { SectionCardProps } from "./components/SectionCard";
export { Marquee } from "./components/Marquee";
export { PassportCard } from "./components/PassportCard";
export { AvatarStack, PersonAvatar, SvgAvatar } from "./components/PersonAvatar";
export { JoMascot } from "./components/JoMascot";
export type { AvatarStackProps, AvatarTone, PersonAvatarProps, SvgAvatarProps } from "./components/PersonAvatar";
export type { PassportCardProps, PassportStamp } from "./components/PassportCard";
export { RouteTrack } from "./components/RouteTrack";
export type { RouteStation, RouteStationState, RouteTrackProps } from "./components/RouteTrack";
export { Section } from "./components/Section";
export { Spinner } from "./components/Spinner";
export { Stamp } from "./components/Stamp";
export type { StampProps, StampTone } from "./components/Stamp";
export { StatTile } from "./components/StatTile";
export type { StatTileProps } from "./components/StatTile";

// Curated MUI primitives (layout + display) — single import surface (ADR-020).
export * from "./components/primitives";

// Navigation (ADR-020)
export { AppShell } from "./nav/AppShell";
export { NAV_BY_ROLE, navItemsFor } from "./nav/navConfig";
export type { NavItem, PersonaRole } from "./nav/navConfig";

// Languages (ADR-029): English + eleven Indian languages. Modules translate with
// `useTranslation` / `Trans` from here and register their own locale files.
export { Trans, useTranslation } from "react-i18next";
export type { TFunction } from "i18next";
export {
  currentLanguage,
  hasStoredLanguage,
  i18n,
  i18nReady,
  LANGUAGE_STORAGE_KEY,
  registerTranslations,
  setLanguage,
} from "./i18n/i18n";
export { isLanguageCode, LANGUAGE_CODES, LANGUAGES, languageFor } from "./i18n/languages";
export type { Language, LanguageCode } from "./i18n/languages";
export { LanguageSwitcher } from "./i18n/LanguageSwitcher";
export type { LanguageSwitcherProps } from "./i18n/LanguageSwitcher";

export { useMouseGlow } from "./hooks/useMouseGlow";
export { firstName } from "./utils/names";

export { fade, fadeUp, stagger } from "./motion/variants";

// --- Theming (ADR-020) ---
export { ThemeProvider } from "./theme/ThemeProvider";
export { useColorMode } from "./theme/themeContext";
export { ThemeToggle } from "./components/ThemeToggle";
export { buildTheme, TYPOGRAPHY_THEMES } from "./theme/theme";
export type { ColorMode, TypographyTheme } from "./theme/theme";
// Design tokens (ADR-025, "Proof") — the single source for brand values.
export { brand, semantic, fonts, radius, layout, motion } from "./theme/tokens";
export type { SemanticPalette } from "./theme/tokens";
