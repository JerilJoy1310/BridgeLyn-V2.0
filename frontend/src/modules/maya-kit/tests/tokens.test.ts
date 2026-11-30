/**
 * Design tokens (ADR-025, "Proof"): the Tailwind palette used by the marketing
 * pages must stay identical to maya-kit's tokens, and every text/surface pair
 * the themes rely on must meet WCAG AA.
 */
import { describe, expect, it } from "vitest";

import tailwindConfig from "../../../../tailwind.config.js";
import { brand, semantic } from "../theme/tokens";

function luminance(color: string): number {
  const v = color.replace("#", "");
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
    expect(colors.bridgeink.DEFAULT).toBe(brand.ink);
    expect(colors.bridgedeep.DEFAULT).toBe(brand.deep);
    expect(colors.bridgedeep[700]).toBe(brand.deep700);
    expect(colors.bridgedeep[600]).toBe(brand.deep600);
    expect(colors.bridgecanvas.DEFAULT).toBe(brand.canvas);
    expect(colors.bridgecanvas[200]).toBe(brand.mist);
    expect(colors.bridgecanvas[300]).toBe(brand.line);
    expect(colors.bridgeaction.DEFAULT).toBe(brand.action);
    expect(colors.bridgeaction[50]).toBe(brand.action50);
    expect(colors.bridgeaction[300]).toBe(brand.actionOnDark);
    expect(colors.bridgeaction[700]).toBe(brand.actionHover);
    expect(colors.bridgeproof.DEFAULT).toBe(brand.proof);
    expect(colors.bridgeproof[50]).toBe(brand.proof50);
    expect(colors.bridgeproof[700]).toBe(brand.proofText);
    expect(colors.bridgejo.DEFAULT).toBe(brand.jo);
    expect(colors.bridgejo[50]).toBe(brand.jo50);
    expect(colors.bridgejo[300]).toBe(brand.jo300);
    expect(colors.bridgejo[700]).toBe(brand.jo700);
    expect(colors.bridgemuted.DEFAULT).toBe(brand.muted);
    expect(colors.bridgemuted[300]).toBe(brand.mutedOnDark);
    expect(colors.bridgered.DEFAULT).toBe(semantic.light.error);
    expect(colors.bridgeamber.DEFAULT).toBe(semantic.light.warning);
  });

  it.each(["light", "dark"] as const)("%s palette meets WCAG AA for text", (mode) => {
    const s = semantic[mode];
    for (const ground of [s.background, s.surface]) {
      expect(contrast(s.text, ground)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(s.textMuted, ground)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(s.primary, ground)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(s.secondary, ground)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(s.proofText, ground)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(s.success, ground)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(s.error, ground)).toBeGreaterThanOrEqual(4.5);
      // Control outlines need 3:1 (WCAG 1.4.11).
      expect(contrast(s.border, ground)).toBeGreaterThanOrEqual(3);
    }
    expect(contrast(s.onPrimary, s.primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(s.onSecondary, s.secondary)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(s.onProof, s.proof)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(s.text, s.nav)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(s.textMuted, s.nav)).toBeGreaterThanOrEqual(4.5);
  });

  it("proof is a fill on light grounds; its text tone and the tinted pairs pass", () => {
    expect(contrast(brand.proof, brand.canvas)).toBeLessThan(3);
    expect(contrast(brand.proofText, brand.white)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(brand.proofText, brand.proof50)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(brand.ink, brand.proof)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(brand.action, brand.action50)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(brand.jo700, brand.jo50)).toBeGreaterThanOrEqual(4.5);
  });

  it("deep grounds carry white, action-on-dark, proof, jo-300 and muted-on-dark text", () => {
    for (const ground of [brand.deep, brand.deep700]) {
      expect(contrast(brand.white, ground)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(brand.actionOnDark, ground)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(brand.proof, ground)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(brand.jo300, ground)).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(brand.mutedOnDark, brand.deep)).toBeGreaterThanOrEqual(4.5);
  });
});
