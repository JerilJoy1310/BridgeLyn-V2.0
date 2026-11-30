import { describe, expect, it } from "vitest";

import * as assessments from "../index";

describe("@bridgelyn/assessments barrel", () => {
  it("exposes the api + page", () => {
    expect(typeof assessments.assessmentsApi.items).toBe("function");
    expect(typeof assessments.assessmentsApi.submit).toBe("function");
    expect(typeof assessments.AssessmentPage).toBe("function");
    expect(assessments.LIKERT).toHaveLength(5);
  });
});
