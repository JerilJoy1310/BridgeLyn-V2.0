import { describe, expect, it } from "vitest";

import * as newsroom from "../index";

describe("@bridgelyn/newsroom barrel", () => {
  it("exposes the api + page", () => {
    expect(typeof newsroom.newsroomApi.list).toBe("function");
    expect(typeof newsroom.NewsroomPage).toBe("function");
    expect(newsroom.NEWS_CATEGORY_LABELS.careers).toBe("Careers");
  });
});
