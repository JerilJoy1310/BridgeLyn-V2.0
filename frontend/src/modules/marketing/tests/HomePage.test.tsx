/**
 * Home page (light passport hero): the headline, the two ways in, the three
 * doors, and goals that are labelled as goals rather than results.
 */
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeAll, describe, expect, it } from "vitest";

import { MarketingHomePage } from "@bridgelyn/marketing";

beforeAll(() => {
  // jsdom has no IntersectionObserver; framer-motion's whileInView needs one.
  class IO {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  Object.defineProperty(window, "IntersectionObserver", { writable: true, value: IO });
});

function renderHome() {
  return render(
    <MemoryRouter>
      <MarketingHomePage />
    </MemoryRouter>,
  );
}

describe("MarketingHomePage", () => {
  it("opens on the proof headline with a way in for students and recruiters", () => {
    renderHome();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /Talent is a proof problem, not a pedigree one/i,
    );
    expect(screen.getByRole("link", { name: /Get started — it's free/ })).toHaveAttribute(
      "href",
      "/register/student",
    );
    expect(screen.getByRole("link", { name: "Hire on Bridgelyn" })).toHaveAttribute("href", "/register/recruiter");
  });

  it("offers a door for each persona", () => {
    renderHome();
    expect(screen.getByRole("heading", { name: /Pick the path that/i })).toBeInTheDocument();
    for (const who of ["Students", "Mentors", "Recruiters"]) {
      expect(screen.getAllByText(who).length).toBeGreaterThan(0);
    }
  });

  it("labels the big numbers as goals, not results", () => {
    renderHome();
    expect(screen.getByText(/Impact goals · projected at scale/)).toBeInTheDocument();
  });

  it("maps the student's road from campus to career in six numbered stops", () => {
    renderHome();
    const heading = screen.getByRole("heading", { name: "Your road from campus to career" });
    const section = heading.closest("section") as HTMLElement;
    const stops = within(within(section).getByRole("list")).getAllByRole("heading", { level: 3 });
    expect(stops.map((h) => h.textContent)).toEqual([
      "Tell Jo your goal",
      "Know your strengths",
      "Build your proof",
      "Get verified",
      "Meet a mentor",
      "Get hired",
    ]);
    expect(within(section).getByText("Stop 6")).toBeInTheDocument();
    expect(within(section).getByRole("link", { name: /Start your route/ })).toHaveAttribute("href", "/register/student");
  });

  it("draws students crossing the Bridgelyn bridge in the hero, described for screen readers", () => {
    renderHome();
    expect(screen.getByText(/students cross a bridge from campus to career/i)).toHaveClass("sr-only");
  });

  it("opens with the big questions, answered by Bridgelyn", () => {
    renderHome();
    const section = screen.getByRole("heading", { name: "Big questions" }).closest("section") as HTMLElement;
    const asked = within(section).getAllByRole("listitem").map((li) => li.textContent);
    expect(asked).toEqual([
      expect.stringContaining("Why does a degree still speak louder than what you've built?"),
      expect.stringContaining("Why do only 17% actually get hired?"),
      expect.stringContaining("What if your proof did the talking?"),
    ]);
    expect(within(section).getByText("Let's build it.")).toBeInTheDocument();
    expect(within(section).getByRole("link", { name: /Start building your proof/ })).toHaveAttribute(
      "href",
      "/register/student",
    );
  });
});
