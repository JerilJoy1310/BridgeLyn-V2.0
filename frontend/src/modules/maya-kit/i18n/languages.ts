/**
 * Languages Bridgelyn speaks (ADR-029): English plus eleven Indian languages
 * written left to right. Keep in step with backend `apps/accounts/languages.py`.
 */
export type LanguageCode = "en" | "hi" | "bn" | "mr" | "te" | "ta" | "gu" | "kn" | "ml" | "or" | "pa" | "as";

export type Script =
  | "latin"
  | "devanagari"
  | "bengali"
  | "telugu"
  | "tamil"
  | "gujarati"
  | "kannada"
  | "malayalam"
  | "oriya"
  | "gurmukhi";

export interface Language {
  code: LanguageCode;
  english: string;
  native: string;
  script: Script;
}

export const LANGUAGES: readonly Language[] = [
  { code: "en", english: "English", native: "English", script: "latin" },
  { code: "hi", english: "Hindi", native: "हिन्दी", script: "devanagari" },
  { code: "bn", english: "Bengali", native: "বাংলা", script: "bengali" },
  { code: "mr", english: "Marathi", native: "मराठी", script: "devanagari" },
  { code: "te", english: "Telugu", native: "తెలుగు", script: "telugu" },
  { code: "ta", english: "Tamil", native: "தமிழ்", script: "tamil" },
  { code: "gu", english: "Gujarati", native: "ગુજરાતી", script: "gujarati" },
  { code: "kn", english: "Kannada", native: "ಕನ್ನಡ", script: "kannada" },
  { code: "ml", english: "Malayalam", native: "മലയാളം", script: "malayalam" },
  { code: "or", english: "Odia", native: "ଓଡ଼ିଆ", script: "oriya" },
  { code: "pa", english: "Punjabi", native: "ਪੰਜਾਬੀ", script: "gurmukhi" },
  { code: "as", english: "Assamese", native: "অসমীয়া", script: "bengali" },
];

export const LANGUAGE_CODES = LANGUAGES.map((l) => l.code);

export function isLanguageCode(value: unknown): value is LanguageCode {
  return typeof value === "string" && (LANGUAGE_CODES as string[]).includes(value);
}

export function languageFor(code: string | undefined): Language {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}
