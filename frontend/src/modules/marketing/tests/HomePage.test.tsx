/**
 * Home page (ADR-025): the gate, the crew, the signable passport, the proof
 * wall and the sourced numbers all render, and the passport tools work.
 */
import { fireEvent, render, screen } from "@testing-library/react";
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
  it("opens on the gate with the crew and a way in", () => {
    renderHome();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/Talent is a proof problem/i);
    const crew = screen.getByRole("list", { name: "The Bridgelyn crew" });
    expect(crew).toHaveTextContent("Builders");
    expect(crew).toHaveTextContent("Mentors");
    expect(crew).toHaveTextContent("Jo · AI");
    expect(crew).toHaveTextContent("Recruiters");
    expect(screen.getByRole("link", { name: /Enter/ })).toHaveAttribute("href", "#paradox");
    expect(screen.getAllByRole("link", { name: /Get started/ })[0]).toHaveAttribute("href", "/register/student");
  });

  it("lets visitors pick a pen for their passport signature", () => {
    renderHome();
    const tools = screen.getByRole("toolbar", { name: "Signature tools" });
    const gold = screen.getByRole("button", { name: "Gold" });
    expect(tools).toContainElement(gold);
    expect(gold).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(gold);
    expect(gold).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Ink" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByLabelText(/Signature pad/)).toBeInTheDocument();
  });

  it("shows the proof wall as examples and cites the numbers", () => {
    renderHome();
    expect(screen.getByText("Examples of the proof students build on Bridgelyn.")).toBeInTheDocument();
    expect(screen.getByText("Shipped a URL shortener with Django and Redis")).toBeInTheDocument();
    expect(screen.getByText(/Sources: India Skills Report 2026/)).toBeInTheDocument();
  });
});
