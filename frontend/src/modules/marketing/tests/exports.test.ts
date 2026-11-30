import { describe, expect, it } from "vitest";

import { MarketingHomePage, PrivacyPage, ProductPage, TermsPage } from "@bridgelyn/marketing";

describe("@bridgelyn/marketing public API", () => {
  it("exports MarketingHomePage", () => {
    expect(typeof MarketingHomePage).toBe("function");
  });

  it("exports ProductPage", () => {
    expect(typeof ProductPage).toBe("function");
  });

  it("exports the legal pages", () => {
    expect(typeof PrivacyPage).toBe("function");
    expect(typeof TermsPage).toBe("function");
  });
});
