import { describe, expect, it } from "vitest";

import { atsApi } from "@bridgelyn/ats";

describe("@bridgelyn/ats public API", () => {
  it("exports the API client", () => {
    expect(atsApi.analyse).toBeTypeOf("function");
    expect(atsApi.history).toBeTypeOf("function");
  });
});
