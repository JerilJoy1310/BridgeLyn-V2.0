import { describe, expect, it } from "vitest";

import * as verification from "../index";

describe("@bridgelyn/verification barrel", () => {
  it("exposes the api + pages", () => {
    expect(typeof verification.verificationApi.request).toBe("function");
    expect(typeof verification.verificationApi.decide).toBe("function");
    expect(typeof verification.VerificationPage).toBe("function");
    expect(typeof verification.AdminVerificationPage).toBe("function");
  });
});
