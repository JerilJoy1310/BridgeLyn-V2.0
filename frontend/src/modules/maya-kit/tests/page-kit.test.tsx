/**
 * Page building blocks (ADR-025): HeroPanel, HeroMark, SectionCard,
 * PeopleScene, InitialTile and the illustrated EmptyState.
 */
import { render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Inbox } from "lucide-react";

import {
  EmptyState,
  SvgAvatar,
  firstName,
  HeroMark,
  HeroPanel,
  InitialTile,
  PeopleScene,
  SectionCard,
  Stamp,
} from "@bridgelyn/maya-kit";

describe("HeroPanel", () => {
  it("shows the eyebrow, title, description, actions and each stat as a term and value", () => {
    render(
      <HeroPanel
        eyebrow="Mentor schedule"
        title={
          <>
            <HeroMark>3</HeroMark> students are waiting
          </>
        }
        description="Answer within a day."
        stats={[
          { label: "Requests", value: 3, hint: "Waiting for you" },
          { label: "Completed", value: null },
        ]}
        actions={<button type="button">Open my schedule</button>}
      />,
    );
    expect(screen.getByText("Mentor schedule")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("3 students are waiting");
    expect(screen.getByText("Answer within a day.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open my schedule" })).toBeInTheDocument();

    const terms = screen.getAllByRole("term").map((t) => t.textContent);
    expect(terms).toEqual(["Requests", "Completed"]);
    const values = screen.getAllByRole("definition").map((d) => d.textContent);
    expect(values[0]).toBe("3");
    // A missing value reads as a dash, never "null".
    expect(values[1]).toBe("—");
    expect(screen.getByText("Waiting for you")).toBeInTheDocument();
  });

  it("hides the stat values behind skeletons while loading", () => {
    render(<HeroPanel title="Loading" stats={[{ label: "Requests", value: 9 }]} loading />);
    expect(screen.getByRole("term")).toHaveTextContent("Requests");
    expect(screen.queryByText("9")).not.toBeInTheDocument();
  });

  it("renders the aside art, and the same faces as a compact row for phones", () => {
    render(
      <HeroPanel
        title="Hi"
        aside={<PeopleScene seeds={["a", "b", "c"]} label="Our people" badge={<Stamp tone="proof">Team</Stamp>} />}
      />,
    );
    // The scene shows from `sm` up and the row below it; jsdom applies no media
    // queries, so both are present here.
    expect(screen.getAllByRole("img", { name: "Our people" })).toHaveLength(2);
    expect(screen.getAllByText("Team")).toHaveLength(2);
  });
});

describe("PeopleScene", () => {
  // Faces are drawn after the illustration library loads, so wait for them.
  it("draws one face per seed, up to five, with a readable label and a badge", async () => {
    const { container } = render(
      <PeopleScene
        seeds={["one", "two", "three", "four", "five", "six"]}
        label="Mentors on Bridgelyn"
        badge={<Stamp tone="proof">Mentor</Stamp>}
      />,
    );
    const scene = screen.getByRole("img", { name: "Mentors on Bridgelyn" });
    expect(scene).toBeInTheDocument();
    expect(within(scene).getByText("Mentor")).toBeInTheDocument();
    await waitFor(() => expect(container.querySelectorAll("img")).toHaveLength(5));
  });

  it("fills in faces so a scene never has fewer than three people", async () => {
    const { container } = render(<PeopleScene seeds={["solo"]} />);
    await waitFor(() => expect(container.querySelectorAll("img")).toHaveLength(3));
  });

  it("is decorative when it has no label", () => {
    const { container } = render(<PeopleScene seeds={["a", "b", "c"]} />);
    expect(screen.queryByRole("img", { name: /./ })).not.toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });
});

describe("SectionCard", () => {
  it("titles the card at the chosen heading level, with its subtitle and action", () => {
    render(
      <SectionCard title="Requests waiting" subtitle="Newest first." icon={Inbox} headingLevel="h3" action={<a href="/x">Review</a>}>
        <p>Body</p>
      </SectionCard>,
    );
    expect(screen.getByRole("heading", { level: 3, name: "Requests waiting" })).toBeInTheDocument();
    expect(screen.getByText("Newest first.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Review" })).toBeInTheDocument();
    expect(screen.getByText("Body")).toBeInTheDocument();
  });
});

describe("InitialTile", () => {
  it("shows two initials for a two-word name and two letters for one word", () => {
    const { container, rerender } = render(<InitialTile name="Product Designer" />);
    expect(container.textContent).toBe("PD");
    rerender(<InitialTile name="figma" />);
    expect(container.textContent).toBe("FI");
  });
});

describe("EmptyState", () => {
  it("can show line-drawn faces instead of an icon", async () => {
    const { container } = render(
      <EmptyState art="faces" faces={["x", "y", "z"]} title="No requests yet" description="Bookings land here." />,
    );
    expect(screen.getByText("No requests yet")).toBeInTheDocument();
    expect(screen.getByText("Bookings land here.")).toBeInTheDocument();
    await waitFor(() => expect(container.querySelectorAll("img").length).toBeGreaterThanOrEqual(3));
  });
});

describe("firstName", () => {
  it("greets people by their first name, skipping titles", () => {
    expect(firstName("Aditi Sharma")).toBe("Aditi");
    expect(firstName("Dr. Asha Rao")).toBe("Asha");
    expect(firstName("  Er Jeril   Joy Joseph ")).toBe("Jeril");
    expect(firstName("Prof.")).toBeUndefined();
    expect(firstName("")).toBeUndefined();
    expect(firstName(null)).toBeUndefined();
  });
});

describe("SvgAvatar", () => {
  it("draws a ringed face inside an SVG, clipped to its circle", async () => {
    const { container } = render(
      <svg viewBox="0 0 100 100">
        <SvgAvatar seed="bl-20" cx={50} cy={50} r={20} tone="proof" />
      </svg>,
    );
    const clip = container.querySelector("clipPath");
    expect(clip?.id).toMatch(/^avatar-/);
    await waitFor(() => expect(container.querySelector("image")).toHaveAttribute("clip-path", `url(#${clip?.id})`));
  });
});

