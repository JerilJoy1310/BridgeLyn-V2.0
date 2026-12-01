/**
 * Talent search: candidates with their verified stamps, a search form that
 * sends the filters, and "See goals" recording one profile view.
 */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ search: vi.fn(), candidate: vi.fn() }));

vi.mock("@bridgelyn/auth", () => ({
  DashboardShell: ({ title, children }: { title: string; children: React.ReactNode }) => (
    <main>
      <h1>{title}</h1>
      {children}
    </main>
  ),
}));
vi.mock("../api/discovery", () => ({ discoveryApi: api }));

import { TalentSearchPage } from "../pages/TalentSearchPage";

const ADITI = {
  user_id: "s1",
  full_name: "Aditi Sharma",
  institution: "IIT Madras",
  education_level: "B.Tech",
  graduation_year: 2027,
  skills: ["Python", "Django"],
  target_roles: ["Backend Engineer"],
  target_domains: ["Fintech"],
  xp: 2450,
  reputation_score: 40,
  badges: ["skill"],
};

describe("TalentSearchPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.search.mockResolvedValue([ADITI, { ...ADITI, user_id: "s2", full_name: "Kabir Rao", badges: [], skills: ["Python"] }]);
    api.candidate.mockResolvedValue(ADITI);
  });

  it("shows each candidate with their verified stamps and the most common skill", async () => {
    render(<TalentSearchPage />);
    expect(await screen.findByText("Aditi Sharma")).toBeInTheDocument();
    expect(screen.getByText("Kabir Rao")).toBeInTheDocument();
    expect(screen.getAllByText("Skills verified")).toHaveLength(1);

    const terms = screen.getAllByRole("term").map((t) => t.textContent);
    const values = screen.getAllByRole("definition").map((d) => d.textContent);
    expect(values[terms.indexOf("Verified")]).toBe("1");
    expect(values[terms.indexOf("Top skill")]).toBe("Python");
  });

  it("sends the filters when searching", async () => {
    render(<TalentSearchPage />);
    await screen.findByText("Aditi Sharma");
    fireEvent.change(screen.getByLabelText("Skill"), { target: { value: " Django " } });
    fireEvent.click(screen.getByRole("switch", { name: "Verified only" }));
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    await waitFor(() => expect(api.search).toHaveBeenLastCalledWith({ q: "", skill: "Django", verified: true }));
  });

  it("records one profile view when goals are opened, however often they're toggled", async () => {
    render(<TalentSearchPage />);
    await screen.findByText("Aditi Sharma");
    const [toggle] = screen.getAllByRole("button", { name: "See goals" });

    fireEvent.click(toggle);
    expect(screen.getByText("Backend Engineer")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Hide goals" }));
    fireEvent.click(screen.getAllByRole("button", { name: "See goals" })[0]);

    expect(api.candidate).toHaveBeenCalledTimes(1);
    expect(api.candidate).toHaveBeenCalledWith("s1");
  });

  it("suggests broadening the search when nothing matches", async () => {
    api.search.mockResolvedValue([]);
    render(<TalentSearchPage />);
    expect(await screen.findByText("No one matches yet")).toBeInTheDocument();
  });
});
