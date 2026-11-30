import { describe, expect, it } from "vitest";

import {
  MentorApplyPage,
  MentorDashboard,
  MentorPendingPage,
  mentorApi,
} from "@bridgelyn/mentor";

describe("@bridgelyn/mentor public API", () => {
  it("exports pages + api", () => {
    expect(typeof MentorApplyPage).toBe("function");
    expect(typeof MentorDashboard).toBe("function");
    expect(typeof MentorPendingPage).toBe("function");
    expect(mentorApi.apply).toBeTypeOf("function");
    expect(mentorApi.applicationStatus).toBeTypeOf("function");
  });
});
