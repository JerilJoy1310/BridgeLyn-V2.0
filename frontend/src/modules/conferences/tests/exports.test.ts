import { describe, expect, it } from "vitest";

import * as conferences from "../index";

describe("@bridgelyn/conferences barrel", () => {
  it("exposes the api + page", () => {
    expect(typeof conferences.conferencesApi.list).toBe("function");
    expect(typeof conferences.conferencesApi.register).toBe("function");
    expect(typeof conferences.EventsPage).toBe("function");
    expect(conferences.EVENT_CATEGORY_LABELS.fireside).toBe("Fireside chat");
  });
});
