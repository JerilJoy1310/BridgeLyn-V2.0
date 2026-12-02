import { registerTranslations } from "@bridgelyn/maya-kit";

/** Research's own strings in eleven Indian languages (ADR-029). Keys are the English text. */
export const researchTranslations = registerTranslations(
  "research",
  import.meta.glob<Record<string, string>>("./locales/*.json", { import: "default" }),
);
