import { describe, expect, it } from "vitest";

import * as learn from "../index";

describe("@bridgelyn/learn barrel", () => {
  it("exposes the api, the pages and its translations", () => {
    for (const fn of ["home", "paths", "path", "enroll", "lesson", "translate", "check", "ask", "submitChallenge", "reviews", "answerReview", "readiness", "projectReviews", "reviewProject", "lab", "completeLab", "certificates", "certificate"] as const) {
      expect(typeof learn.learnApi[fn]).toBe("function");
    }
    expect(typeof learn.LearnPage).toBe("function");
    expect(typeof learn.PathPage).toBe("function");
    expect(typeof learn.ConceptPage).toBe("function");
    expect(typeof learn.ReviewPage).toBe("function");
    expect(typeof learn.ProjectReviewsPage).toBe("function");
    expect(typeof learn.LabPage).toBe("function");
    expect(typeof learn.CertificatePage).toBe("function");
    expect(typeof learn.StudentLearnCard).toBe("function");
    expect(typeof learn.MentorLearnCard).toBe("function");
    expect(typeof learn.PathArt).toBe("function");
    expect(learn.learnTranslations).toBeInstanceOf(Promise);
  });
});
