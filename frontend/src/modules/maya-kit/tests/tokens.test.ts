/**
 * Design tokens (ADR-024): the Tailwind palette used by the marketing pages
 * must stay identical to maya-kit's tokens, and every text/surface pair the
 * themes rely on must meet WCAG AA.
 */
import { describe, expect, it } from "vitest";

import tailwindConfig from "../../../../tailwind.config.js";
import { brand, semantic } from "../theme/tokens";

function luminance(hex: string): number {
  const v = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(v.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("design tokens", () => {
  const colors = tailwindConfig.theme.extend.colors;

  it("Tailwind mirrors the brand tokens", () => {
    expect(colors.bridgenavy.DEFAULT).toBe(brand.navy);
    expect(colors.bridgenavy[900]).toBe(brand.navy900);
    expect(colors.bridgenavy[950]).toBe(brand.navy950);
    expect(colors.bridgeblue.DEFAULT).toBe(brand.blue);
    expect(colors.bridgeblue[300]).toBe(brand.blue300);
    expect(colors.bridgeblue[600]).toBe(brand.blue600);
    expect(colors.bridgeblue[100]).toBe(brand.soft);
    expect(colors.bridgeteal.DEFAULT).toBe(brand.teal);
    expect(colors.bridgeteal[700]).toBe(brand.teal700);
    expect(colors.bridgeink.DEFAULT).toBe(brand.slate);
    expect(colors.bridgecloud).toBe(brand.cloud);
  });

  it.each(["light", "dark"] as const)("%s palette meets WCAG AA for text", (mode) => {
    const s = semantic[mode];
    expect(contrast(s.text, s.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(s.text, s.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(s.textMuted, s.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(s.textMuted, s.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(s.primary, s.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(s.onPrimary, s.primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(s.success, s.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(s.error, s.surface)).toBeGreaterThanOrEqual(4.5);
    // Control outlines need 3:1 (WCAG 1.4.11).
    expect(contrast(s.border, s.surface)).toBeGreaterThanOrEqual(3);
  });

  it("navigation text reads on the navy sidebar", () => {
    expect(contrast(brand.white, brand.navy)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(brand.blue300, brand.navy)).toBeGreaterThanOrEqual(4.5);
  });
});
