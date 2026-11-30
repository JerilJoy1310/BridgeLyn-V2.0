import { describe, expect, it } from "vitest";

import * as feed from "../index";

describe("@bridgelyn/feed barrel", () => {
  it("exposes the api + page", () => {
    expect(typeof feed.feedApi.list).toBe("function");
    expect(typeof feed.feedApi.create).toBe("function");
    expect(typeof feed.feedApi.toggleLike).toBe("function");
    expect(typeof feed.FeedPageView).toBe("function");
  });
});
