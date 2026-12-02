/**
 * Indian-script faces (Noto Sans, OFL), self-hosted like the brand fonts
 * (ADR-025, ADR-029). `main.tsx` registers their @font-face rules; each rule
 * carries a unicode-range, so a browser downloads a script's font only when
 * text in that script is on screen. English pages download nothing extra.
 *
 * The theme and Tailwind list these families after Plus Jakarta Sans, so the
 * Latin design is untouched and Indic text falls through to Noto glyph by glyph.
 * Keep `tailwind.config.js` in step with this list.
 */
export const INDIC_FONT_FAMILIES = [
  "Noto Sans Devanagari Variable",
  "Noto Sans Bengali Variable",
  "Noto Sans Tamil Variable",
  "Noto Sans Telugu Variable",
  "Noto Sans Kannada Variable",
  "Noto Sans Malayalam Variable",
  "Noto Sans Gujarati Variable",
  "Noto Sans Gurmukhi Variable",
  "Noto Sans Oriya Variable",
] as const;

/** The same list as a CSS font-family fragment. */
export const INDIC_FONT_STACK = INDIC_FONT_FAMILIES.map((family) => `"${family}"`).join(", ");
