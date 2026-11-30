import { describe, expect, it } from "vitest";

import { AdminDashboard } from "@bridgelyn/admin";

describe("@bridgelyn/admin public API", () => {
  it("exports AdminDashboard", () => {
    expect(typeof AdminDashboard).toBe("function");
  });
});
