/**
 * Home page: it opens on the problem (the big questions), then the passport
 * hero with the two ways in, the three doors, and goals that are labelled as
 * goals rather than results.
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
  it("opens on the problem, then the proof headline with a way in for students and recruiters", () => {
    renderHome();
    const problem = screen.getByRole("heading", { level: 1 });
    expect(problem).toHaveTextContent("Students have the skills. Hiring can't see them.");
    const promise = screen.getByRole("heading", {
      level: 2,
      name: /Talent is a proof problem, not a pedigree one/i,
    });
    // The problem comes first; the hero answers it.
    expect(problem.compareDocumentPosition(promise) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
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

  it("states the problem with its sources, asks the big questions and answers them", () => {
    renderHome();
    const section = screen.getByRole("heading", { level: 1 }).closest("section") as HTMLElement;
    expect(within(section).getByText("The problem")).toBeInTheDocument();
    expect(within(section).getByText(/7 in 10 engineering graduates are employable/)).toBeInTheDocument();
    expect(within(section).getByText(/Unstop Talent Report 2025/)).toBeInTheDocument();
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
