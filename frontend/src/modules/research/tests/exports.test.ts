import { describe, expect, it } from "vitest";

import * as research from "../index";

describe("@bridgelyn/research barrel", () => {
  it("exposes the api, the page and its translations", () => {
    for (const fn of ["search", "readingList", "save", "update", "remove", "profile", "updateProfile", "explain", "collaborations", "startCollaboration", "joinCollaboration"] as const) {
      expect(typeof research.researchApi[fn]).toBe("function");
    }
    expect(typeof research.ResearchPage).toBe("function");
    expect(research.researchTranslations).toBeInstanceOf(Promise);
  });
});
