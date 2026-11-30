import { describe, expect, it } from "vitest";

import { MarketingHomePage, ProductPage } from "@bridgelyn/marketing";

describe("@bridgelyn/marketing public API", () => {
  it("exports MarketingHomePage", () => {
    expect(typeof MarketingHomePage).toBe("function");
  });

  it("exports ProductPage", () => {
    expect(typeof ProductPage).toBe("function");
  });
});
