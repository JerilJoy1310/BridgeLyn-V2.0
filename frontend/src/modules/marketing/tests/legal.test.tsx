/**
 * Legal pages: the privacy policy and terms render with a contact address,
 * cross-link each other, and the site footer (on the home page, where Google's
 * sign-in review looks for it) links to both.
 */
import { render, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { MemoryRouter } from "react-router-dom";
import { beforeAll, describe, expect, it } from "vitest";

import { MarketingHomePage, PrivacyPage, TermsPage } from "@bridgelyn/marketing";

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

function renderAt(page: ReactElement) {
  return render(<MemoryRouter>{page}</MemoryRouter>);
}

describe("PrivacyPage", () => {
  it("covers Google user data and gives a contact for requests", () => {
    renderAt(<PrivacyPage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Privacy Policy");
    expect(screen.getByRole("heading", { name: /Google user data/ })).toBeInTheDocument();
    expect(screen.getByText(/Limited Use requirements/)).toBeInTheDocument();
    const main = screen.getByRole("main");
    const mail = within(main).getAllByRole("link", { name: "hello@bridgelyn.in" });
    expect(mail[0]).toHaveAttribute("href", "mailto:hello@bridgelyn.in");
    expect(within(main).getByRole("link", { name: "Terms of Service" })).toHaveAttribute(
      "href",
      "/terms",
    );
  });
});

describe("TermsPage", () => {
  it("renders the terms and links back to the privacy policy", () => {
    renderAt(<TermsPage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Terms of Service");
    expect(screen.getByRole("heading", { name: /AI features/ })).toBeInTheDocument();
    const main = screen.getByRole("main");
    expect(within(main).getAllByRole("link", { name: "Privacy Policy" })[0]).toHaveAttribute(
      "href",
      "/privacy",
    );
  });
});

describe("Footer", () => {
  it("links to the privacy policy and terms from the home page", () => {
    renderAt(<MarketingHomePage />);
    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByRole("link", { name: "Privacy" })).toHaveAttribute(
      "href",
      "/privacy",
    );
    expect(within(footer).getByRole("link", { name: "Terms" })).toHaveAttribute("href", "/terms");
  });
});
