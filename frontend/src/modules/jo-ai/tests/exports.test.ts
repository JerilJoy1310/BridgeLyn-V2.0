import { describe, expect, it } from "vitest";

import { joApi } from "@bridgelyn/jo-ai";

describe("@bridgelyn/jo-ai public API", () => {
  it("exports the API client", () => {
    expect(joApi.roadmap).toBeTypeOf("function");
    expect(joApi.skillGap).toBeTypeOf("function");
    expect(joApi.resumeAdvice).toBeTypeOf("function");
  });
});
