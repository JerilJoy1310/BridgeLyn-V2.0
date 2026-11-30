import { describe, expect, it } from "vitest";

import * as showcase from "../index";

describe("@bridgelyn/showcase barrel", () => {
  it("exposes the api + page", () => {
    expect(typeof showcase.showcaseApi.myProjects).toBe("function");
    expect(typeof showcase.showcaseApi.create).toBe("function");
    expect(typeof showcase.ShowcasePage).toBe("function");
  });
});
