import { describe, expect, it } from "vitest";

import * as discovery from "../index";

describe("@bridgelyn/discovery barrel", () => {
  it("exposes the api + page + card", () => {
    expect(typeof discovery.discoveryApi.search).toBe("function");
    expect(typeof discovery.discoveryApi.whoViewedMe).toBe("function");
    expect(typeof discovery.TalentSearchPage).toBe("function");
    expect(typeof discovery.ProfileViewsCard).toBe("function");
  });
});
