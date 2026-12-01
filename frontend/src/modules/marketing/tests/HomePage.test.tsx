/**
 * Home page (light passport hero): the headline, the two ways in, the three
 * doors, and goals that are labelled as goals rather than results.
 */
import { render, screen } from "@testing-library/react";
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
});
