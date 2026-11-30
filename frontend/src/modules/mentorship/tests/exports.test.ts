import { describe, expect, it } from "vitest";

import { WEEKDAY_LABELS, mentorshipApi } from "@bridgelyn/mentorship";

describe("@bridgelyn/mentorship public API", () => {
  it("exports the API client methods", () => {
    expect(mentorshipApi.browseMentors).toBeTypeOf("function");
    expect(mentorshipApi.book).toBeTypeOf("function");
    expect(mentorshipApi.mySessions).toBeTypeOf("function");
    expect(mentorshipApi.transition).toBeTypeOf("function");
    expect(mentorshipApi.createAvailability).toBeTypeOf("function");
  });

  it("exports weekday labels", () => {
    expect(WEEKDAY_LABELS).toHaveLength(7);
    expect(WEEKDAY_LABELS[0]).toBe("Mon");
  });
});
