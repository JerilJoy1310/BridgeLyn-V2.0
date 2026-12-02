import i18next from "i18next";
import { initReactI18next } from "react-i18next";

import { isLanguageCode, LANGUAGE_CODES, type LanguageCode } from "./languages";

/**
 * Bridgelyn's language layer (ADR-029).
 *
 * - Keys are the English text itself, so English needs no bundle and any
 *   string without a translation simply stays in English.
 * - Each module owns its translations in `locales/<code>.json` and registers
 *   them once (`registerTranslations("learn", import.meta.glob(...))`). Only the
 *   chosen language's file for that module is downloaded.
 * - A visitor's choice is kept in this browser; signed-in people also save it to
 *   their profile so Jo answers in it and it follows them to other devices.
 */
export const LANGUAGE_STORAGE_KEY = "bridgelyn.lang";

type Bundle = Record<string, string>;
type BundleLoader = () => Promise<unknown>;

const loaders = new Map<string, Partial<Record<LanguageCode, BundleLoader>>>();

function storedLanguage(): LanguageCode | null {
  try {
    const value = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isLanguageCode(value) ? value : null;
  } catch {
    return null;
  }
}

function browserLanguage(): LanguageCode | null {
  if (typeof navigator === "undefined") return null;
  const tags = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of tags) {
    const base = tag?.split("-")[0]?.toLowerCase();
    if (isLanguageCode(base)) return base;
  }
  return null;
}

/** The language to start in: this browser's last choice, else the browser's own, else English. */
export function initialLanguage(): LanguageCode {
  return storedLanguage() ?? browserLanguage() ?? "en";
}

/** True once the person (or their profile) has picked a language on this device. */
export function hasStoredLanguage(): boolean {
  return storedLanguage() !== null;
}

export function currentLanguage(): LanguageCode {
  const lng = i18next.resolvedLanguage ?? i18next.language;
  return isLanguageCode(lng) ? lng : "en";
}

void i18next.use(initReactI18next).init({
  lng: "en",
  fallbackLng: "en",
  supportedLngs: [...LANGUAGE_CODES],
  ns: ["common"],
  defaultNS: "common",
  fallbackNS: "common",
  keySeparator: false,
  nsSeparator: false,
  returnEmptyString: false,
  returnNull: false,
  interpolation: { escapeValue: false },
  resources: {},
  partialBundledLanguages: true,
  initAsync: false,
  react: { useSuspense: false, bindI18nStore: "added", bindI18n: "languageChanged" },
});

i18next.on("languageChanged", (lng) => {
  if (typeof document !== "undefined") {
    document.documentElement.lang = lng;
  }
});

async function loadBundle(ns: string, code: LanguageCode): Promise<void> {
  if (code === "en" || i18next.hasResourceBundle(code, ns)) return;
  const load = loaders.get(ns)?.[code];
  if (!load) return;
  try {
    const loaded = (await load()) as Bundle | { default: Bundle };
    const bundle = "default" in loaded && typeof loaded.default === "object" ? loaded.default : (loaded as Bundle);
    i18next.addResourceBundle(code, ns, bundle, true, true);
  } catch {
    // Offline or a stale deploy: the page stays in English rather than breaking.
  }
}

/**
 * Register a module's translations. Pass Vite's lazy glob of its locale files:
 * `registerTranslations("learn", import.meta.glob("./locales/*.json", { import: "default" }))`.
 * Resolves once the current language's file for that module has loaded.
 */
export function registerTranslations(ns: string, files: Record<string, BundleLoader>): Promise<void> {
  const byCode: Partial<Record<LanguageCode, BundleLoader>> = {};
  for (const [file, load] of Object.entries(files)) {
    const code = /([a-z]{2})\.json$/.exec(file)?.[1];
    if (isLanguageCode(code) && code !== "en") byCode[code] = load;
  }
  loaders.set(ns, byCode);
  return loadBundle(ns, currentLanguage());
}

/** Switch the whole app: loads every registered module's file, then re-renders. */
export async function setLanguage(code: LanguageCode): Promise<void> {
  await Promise.all([...loaders.keys()].map((ns) => loadBundle(ns, code)));
  await i18next.changeLanguage(code);
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, code);
  } catch {
    // Private mode: the choice lasts for this visit.
  }
}

export { i18next as i18n };

// maya-kit's own strings: the app shell, navigation and page titles.
registerTranslations(
  "common",
  import.meta.glob<Bundle>("./locales/*.json", { import: "default" }),
);

/** Resolves when the starting language is ready. `main.tsx` waits for it before the first paint. */
export const i18nReady: Promise<void> = (async () => {
  const start = initialLanguage();
  if (start === "en") return;
  await loadBundle("common", start);
  await i18next.changeLanguage(start);
})();
