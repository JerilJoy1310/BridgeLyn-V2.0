/**
 * Talent Passport building blocks (ADR-025): PassportCard, Stamp, RouteTrack.
 */
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PassportCard, RouteTrack, Stamp } from "@bridgelyn/maya-kit";

describe("PassportCard", () => {
  it("shows the student, their level progress and earned stamps", () => {
    render(
      <PassportCard
        name="Aditi Sharma"
        passportId="BL-3F9A2C"
        track="Backend Engineer"
        level={7}
        totalXp={2450}
        levelProgress={75}
        xpToNext={250}
        stamps={[{ label: "Verified · Skill" }, { label: "ATS 92", tone: "outline" }]}
      />,
    );
    expect(screen.getByRole("region", { name: "Talent passport" })).toBeInTheDocument();
    expect(screen.getByText("Aditi Sharma")).toBeInTheDocument();
    expect(screen.getByText("BL-3F9A2C")).toBeInTheDocument();
    expect(screen.getByText("Backend Engineer")).toBeInTheDocument();
    const bar = screen.getByRole("progressbar", { name: "Progress to level 8" });
    expect(bar).toHaveAttribute("aria-valuenow", "75");
    expect(screen.getByText("250 XP to level 8")).toBeInTheDocument();
    expect(screen.getByText("Verified · Skill")).toBeInTheDocument();
    expect(screen.getByText("ATS 92")).toBeInTheDocument();
  });

  it("explains how to earn a first stamp when there are none", () => {
    render(<PassportCard name="New Student" level={1} totalXp={0} stamps={[]} />);
    expect(screen.getByText(/No stamps yet/)).toBeInTheDocument();
    expect(screen.getByText("Not set yet")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("clamps progress into 0–100", () => {
    render(<PassportCard name="Max" level={3} levelProgress={140} xpToNext={null} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByText("Max level reached")).toBeInTheDocument();
  });
});

describe("Stamp", () => {
  it("renders its label", () => {
    render(<Stamp tone="ai">Mentor endorsed</Stamp>);
    expect(screen.getByText("Mentor endorsed")).toBeInTheDocument();
  });
});

describe("RouteTrack", () => {
  const stations = [
    { label: "Python & Git", caption: "W1", state: "done" as const },
    { label: "System design", caption: "W2", state: "current" as const },
    { label: "Mock interview", caption: "W4", state: "next" as const },
  ];

  it("lists every stop in order and marks the current one", () => {
    render(<RouteTrack stations={stations} currentLabel="You are here" />);
    const items = screen.getAllByRole("listitem").filter((li) => li.textContent);
    expect(items.map((li) => li.textContent)).toEqual([
      expect.stringContaining("Python & Git (done)"),
      expect.stringContaining("System design (current stop)"),
      expect.stringContaining("Mock interview (upcoming)"),
    ]);
    expect(items[1]).toHaveAttribute("aria-current", "step");
  });

  it("renders nothing without stations", () => {
    const { container } = render(<RouteTrack stations={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
