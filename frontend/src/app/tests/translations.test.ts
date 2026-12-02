/**
 * Every language is complete (ADR-029). Keys are the English text, found where
 * the app says them: `t("…")`, `i18nKey="…"`, the nav registry, and page titles
 * and descriptions passed to DashboardShell. A key missing from a language would
 * show English in the middle of that language, so this fails until it's added.
 * After adding UI text, add its translation to each `locales/<code>.json` of
 * the module (maya-kit's `i18n/locales` for shared strings).
 */
import { describe, expect, it } from "vitest";

const sources = import.meta.glob<string>(
  ["../../modules/**/*.{ts,tsx}", "!../../modules/**/tests/**", "!../../modules/**/*.test.{ts,tsx}"],
  { query: "?raw", import: "default", eager: true },
);
const locales = import.meta.glob<Record<string, string>>("../../modules/**/locales/*.json", {
  import: "default",
  eager: true,
});

const LANGUAGES = ["hi", "bn", "mr", "te", "ta", "gu", "kn", "ml", "or", "pa", "as"];
const OWN_NAMESPACE = ["learn", "research", "marketing"];
const NAMESPACES = ["common", ...OWN_NAMESPACE];

const unescape = (s: string): string => JSON.parse(`"${s}"`) as string;
const moduleOf = (path: string) => path.split("/modules/")[1].split("/")[0];
const namespaceOf = (module: string) => (OWN_NAMESPACE.includes(module) ? module : "common");

function usedKeys(): Record<string, Set<string>> {
  const keys = Object.fromEntries(NAMESPACES.map((ns) => [ns, new Set<string>()]));
  for (const [path, src] of Object.entries(sources)) {
    const module = moduleOf(path);
    const ns = namespaceOf(module);
    for (const m of src.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) keys[ns].add(unescape(m[1]));
    for (const m of src.matchAll(/i18nKey="((?:[^"\\]|\\.)*)"/g)) keys[ns].add(unescape(m[1]));
    if (path.endsWith("maya-kit/nav/navConfig.ts")) {
      for (const m of src.matchAll(/\b(?:label|section): "((?:[^"\\]|\\.)*)"/g)) keys.common.add(unescape(m[1]));
    }
    if (!["learn", "research"].includes(module)) {
      for (const shell of src.matchAll(/<DashboardShell\b([^>]*?)>/gs)) {
        for (const a of shell[1].matchAll(/\b(?:title|description)="((?:[^"\\]|\\.)*)"/g)) {
          keys.common.add(unescape(a[1]));
        }
      }
    }
  }
  return keys;
}

function bundle(ns: string, lang: string): Record<string, string> | undefined {
  const dir = ns === "common" ? "/modules/maya-kit/i18n/locales/" : `/modules/${ns}/locales/`;
  const entry = Object.entries(locales).find(([path]) => path.includes(dir) && path.endsWith(`/${lang}.json`));
  return entry?.[1];
}

const marks = (s: string) => ({
  vars: (s.match(/\{\{\w+\}\}/g) ?? []).sort(),
  tags: (s.match(/<\/?\w+\/?>/g) ?? []).sort(),
});

describe("translations", () => {
  const used = usedKeys();

  it("finds the strings the app says", () => {
    expect(used.common.has("Dashboard")).toBe(true);
    expect(used.common.has("Sign out")).toBe(true);
    expect(used.learn.has("Check your understanding")).toBe(true);
    expect(used.research.has("Find papers")).toBe(true);
    expect(used.marketing.has("Talent is a <mark>proof</mark> problem, not a pedigree one.")).toBe(true);
  });

  for (const lang of LANGUAGES) {
    for (const ns of NAMESPACES) {
      it(`${lang}/${ns} has every string, and nothing stale`, () => {
        const strings = bundle(ns, lang);
        expect(strings, `missing locales file for ${ns} in ${lang}`).toBeDefined();
        const missing = [...used[ns]].filter((key) => !strings![key]);
        const stale = Object.keys(strings!).filter((key) => !used[ns].has(key));
        expect(missing, `untranslated in ${lang}/${ns}`).toEqual([]);
        expect(stale, `no longer used in ${lang}/${ns}`).toEqual([]);
      });

      it(`${lang}/${ns} keeps every placeholder and tag`, () => {
        const strings = bundle(ns, lang) ?? {};
        const broken = Object.entries(strings)
          .filter(([key, value]) => JSON.stringify(marks(key)) !== JSON.stringify(marks(value)))
          .map(([key]) => key);
        expect(broken).toEqual([]);
      });
    }
  }
});
