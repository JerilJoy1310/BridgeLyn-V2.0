import { registerTranslations } from "@bridgelyn/maya-kit";

/** Learn's own strings in eleven Indian languages (ADR-029). Keys are the English text. */
export const learnTranslations = registerTranslations(
  "learn",
  import.meta.glob<Record<string, string>>("./locales/*.json", { import: "default" }),
);
