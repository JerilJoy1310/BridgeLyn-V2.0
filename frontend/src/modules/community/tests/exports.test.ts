import { describe, expect, it } from "vitest";

import * as community from "../index";

describe("@bridgelyn/community barrel", () => {
  it("exposes the api + page", () => {
    expect(typeof community.communityApi.links).toBe("function");
    expect(typeof community.CommunityLinksPage).toBe("function");
    expect(community.LINK_CATEGORY_LABELS.learning).toBe("Learning");
  });
});
