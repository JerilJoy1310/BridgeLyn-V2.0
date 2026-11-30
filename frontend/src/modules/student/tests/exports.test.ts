import { describe, expect, it } from "vitest";

import {
  ATSPage,
  JoPage,
  StudentDashboard,
  StudentRegisterPage,
} from "@bridgelyn/student";

describe("@bridgelyn/student public API", () => {
  it("exports all pages", () => {
    expect(typeof StudentRegisterPage).toBe("function");
    expect(typeof StudentDashboard).toBe("function");
    expect(typeof JoPage).toBe("function");
    expect(typeof ATSPage).toBe("function");
  });
});
