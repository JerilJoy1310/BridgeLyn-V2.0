/**
 * Smoke test for @bridgelyn/maya-kit public API.
 * Verifies the barrel exports exist and primitives render.
 */
import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Trophy } from "lucide-react";

import {
  AuthShell,
  Brand,
  Button,
  EmptyState,
  ErrorBoundary,
  Field,
  Marquee,
  Section,
  StatTile,
  brand,
} from "@bridgelyn/maya-kit";

describe("@bridgelyn/maya-kit public API", () => {
  it("exports all expected symbols", () => {
    expect(typeof Brand).toBe("function");
    expect(typeof Button).toBe("function");
    expect(typeof Field).toBe("object"); // forwardRef
    expect(typeof AuthShell).toBe("function");
    expect(typeof Marquee).toBe("function");
    expect(typeof Section).toBe("function");
    expect(typeof StatTile).toBe("function");
    expect(typeof EmptyState).toBe("function");
    expect(typeof ErrorBoundary).toBe("function");
    expect(brand.navy).toBe("#142B4F");
  });

  it("Brand renders", () => {
    const { container } = render(<Brand />);
    expect(container.textContent).toContain("Bridge");
  });

  it("Button renders with label", () => {
    const { getByRole } = render(<Button>Tap me</Button>);
    expect(getByRole("button")).toHaveTextContent("Tap me");
  });

  it("StatTile shows its label, value and hint", () => {
    const { getByText } = render(<StatTile label="Level" value={7} hint="1,250 XP earned" icon={Trophy} tone="brand" />);
    expect(getByText("Level")).toBeInTheDocument();
    expect(getByText("7")).toBeInTheDocument();
    expect(getByText("1,250 XP earned")).toBeInTheDocument();
  });

  it("StatTile becomes a button when clickable", () => {
    let clicked = 0;
    const { getByRole } = render(<StatTile label="Rank" value="#4" onClick={() => (clicked += 1)} />);
    getByRole("button").click();
    expect(clicked).toBe(1);
  });

  it("EmptyState renders title, description and action", () => {
    const { getByText, getByRole } = render(
      <EmptyState title="No applications yet" description="Apply to a job to track it here." action={<Button>Browse jobs</Button>} />,
    );
    expect(getByText("No applications yet")).toBeInTheDocument();
    expect(getByText("Apply to a job to track it here.")).toBeInTheDocument();
    expect(getByRole("button")).toHaveTextContent("Browse jobs");
  });

  it("ErrorBoundary shows a recovery screen when a child crashes", () => {
    const Boom = () => {
      throw new Error("boom");
    };
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { getByRole } = render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    );
    expect(getByRole("alert")).toHaveTextContent("Something went wrong");
    spy.mockRestore();
  });
});
