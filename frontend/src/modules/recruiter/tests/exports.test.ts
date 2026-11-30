import { describe, expect, it } from "vitest";

import {
  RecruiterDashboard,
  RecruiterRegisterPage,
  recruiterApi,
} from "@bridgelyn/recruiter";

describe("@bridgelyn/recruiter public API", () => {
  it("exports pages + api", () => {
    expect(typeof RecruiterRegisterPage).toBe("function");
    expect(typeof RecruiterDashboard).toBe("function");
    expect(recruiterApi.register).toBeTypeOf("function");
  });
});
