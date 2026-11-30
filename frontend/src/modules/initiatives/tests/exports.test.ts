import { describe, expect, it } from "vitest";

import * as initiatives from "../index";

describe("@bridgelyn/initiatives barrel", () => {
  it("exposes the api + page", () => {
    expect(typeof initiatives.initiativesApi.browse).toBe("function");
    expect(typeof initiatives.initiativesApi.create).toBe("function");
    expect(typeof initiatives.initiativesApi.expressInterest).toBe("function");
    expect(typeof initiatives.InitiativesPage).toBe("function");
  });
});
