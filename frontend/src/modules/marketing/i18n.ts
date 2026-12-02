import { registerTranslations } from "@bridgelyn/maya-kit";

/** The home page in eleven Indian languages (ADR-029). Keys are the English text. */
export const marketingTranslations = registerTranslations(
  "marketing",
  import.meta.glob<Record<string, string>>("./locales/*.json", { import: "default" }),
);
