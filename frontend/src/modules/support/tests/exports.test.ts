import { describe, expect, it } from "vitest";

import * as support from "../index";

describe("@bridgelyn/support barrel", () => {
  it("exposes the api + pages", () => {
    expect(typeof support.supportApi.create).toBe("function");
    expect(typeof support.supportApi.adminQueue).toBe("function");
    expect(typeof support.SupportPage).toBe("function");
    expect(typeof support.AdminSupportPage).toBe("function");
  });
});
