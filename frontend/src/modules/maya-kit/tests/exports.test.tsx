/**
 * Smoke test for @bridgelyn/maya-kit public API.
 * Verifies the barrel exports exist and primitives render.
 */
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  AuthShell,
  Brand,
  Button,
  Field,
  Marquee,
  Section,
} from "@bridgelyn/maya-kit";

describe("@bridgelyn/maya-kit public API", () => {
  it("exports all expected symbols", () => {
    expect(typeof Brand).toBe("function");
    expect(typeof Button).toBe("function");
    expect(typeof Field).toBe("object"); // forwardRef
    expect(typeof AuthShell).toBe("function");
    expect(typeof Marquee).toBe("function");
    expect(typeof Section).toBe("function");
  });

  it("Brand renders", () => {
    const { container } = render(<Brand />);
    expect(container.textContent).toContain("Bridge");
  });

  it("Button renders with label", () => {
    const { getByRole } = render(<Button>Tap me</Button>);
    expect(getByRole("button")).toHaveTextContent("Tap me");
  });
});
