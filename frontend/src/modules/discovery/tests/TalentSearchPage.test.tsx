/**
 * Talent search: candidates with their verified stamps and skill proof, a
 * search form that sends the filters, "See details" recording one profile
 * view, and the mentor view of the same search (ADR-032).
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
  proof: [
    { skill: "Python", level: "project", title: "Build a command-line study tracker" },
    { skill: "Django", level: "showcase", title: "Attendance bot" },
  ],
  match: [] as { skill: string; level: string; title: string }[],
};

describe("TalentSearchPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.search.mockResolvedValue([ADITI, { ...ADITI, user_id: "s2", full_name: "Kabir Rao", badges: [], skills: ["Python"], proof: [] }]);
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
    fireEvent.change(screen.getByLabelText("Skills"), { target: { value: " Django, SQL " } });
    fireEvent.click(screen.getByRole("switch", { name: "Verified only" }));
    fireEvent.click(screen.getByRole("switch", { name: "Proven skills only" }));
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    await waitFor(() =>
      expect(api.search).toHaveBeenLastCalledWith({ q: "", skill: "Django, SQL", verified: true, proven: true }),
    );
  });

  it("puts how each searched skill is shown on the card, and marks proven matches", async () => {
    api.search.mockResolvedValue([
      { ...ADITI, match: [{ skill: "Python", level: "project", title: "Build a command-line study tracker" }] },
      {
        ...ADITI,
        user_id: "s2",
        full_name: "Kabir Rao",
        badges: [],
        proof: [],
        match: [{ skill: "Python", level: "listed", title: "" }],
      },
    ]);
    render(<TalentSearchPage />);
    expect(await screen.findByText("Aditi Sharma")).toBeInTheDocument();
    expect(screen.getAllByText("Matches your search")).toHaveLength(2);
    expect(screen.getAllByText(/Mentor-approved project/)).toHaveLength(1);
    expect(screen.getByText(/Listed on profile/)).toBeInTheDocument();
    expect(screen.getAllByText("Proven match")).toHaveLength(1);

    const terms = screen.getAllByRole("term").map((t) => t.textContent);
    const values = screen.getAllByRole("definition").map((d) => d.textContent);
    expect(values[terms.indexOf("With proof")]).toBe("1");
  });

  it("records one profile view when details are opened, however often they're toggled", async () => {
    render(<TalentSearchPage />);
    await screen.findByText("Aditi Sharma");
    const [toggle] = screen.getAllByRole("button", { name: "See details" });

    fireEvent.click(toggle);
    expect(screen.getByText("Backend Engineer")).toBeInTheDocument();
    expect(screen.getByText("How they showed it")).toBeInTheDocument();
    expect(screen.getByText(/Published project/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Hide details" }));
    fireEvent.click(screen.getAllByRole("button", { name: "See details" })[0]);

    expect(api.candidate).toHaveBeenCalledTimes(1);
    expect(api.candidate).toHaveBeenCalledWith("s1");
  });

  it("suggests broadening the search when nothing matches", async () => {
    api.search.mockResolvedValue([]);
    render(<TalentSearchPage />);
    expect(await screen.findByText("No one matches yet")).toBeInTheDocument();
  });

  it("gives mentors their own title, and explains when they aren't verified yet", async () => {
    api.search.mockRejectedValue({ response: { status: 403 } });
    render(<TalentSearchPage audience="mentor" />);
    expect(screen.getByRole("heading", { level: 1, name: "Find students" })).toBeInTheDocument();
    expect(await screen.findByText("Only verified mentors can search students")).toBeInTheDocument();
  });
});
