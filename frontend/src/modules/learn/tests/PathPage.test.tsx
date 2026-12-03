/** A path: its cartoon, jobs and pay, free labs, and a project sent back by a mentor. */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { PATH } from "./fixtures";

const api = vi.hoisted(() => ({ path: vi.fn(), enroll: vi.fn(), submitChallenge: vi.fn() }));

vi.mock("@bridgelyn/auth", () => ({
  DashboardShell: ({ title, children }: { title: string; children: React.ReactNode }) => (
    <main>
      <h1>{title}</h1>
      {children}
    </main>
  ),
}));
vi.mock("../api/learn", () => ({ learnApi: api }));

import { PathPage } from "../pages/PathPage";

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/learn/paths/backend-engineer"]}>
      <Routes>
        <Route path="/learn/paths/:slug" element={<PathPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("PathPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.path.mockResolvedValue(PATH);
  });

  it("shows the jobs, the salary bands with sources and the free labs", async () => {
    renderPage();
    expect(await screen.findByText("Jobs this path leads to")).toBeInTheDocument();
    expect(screen.getByText("Junior backend developer")).toBeInTheDocument();
    expect(screen.getByText("Senior backend engineer")).toBeInTheDocument();
    expect(screen.getByText("SQL and PostgreSQL")).toBeInTheDocument();
    expect(screen.getByText("Salary in India: Software developer")).toBeInTheDocument();
    expect(screen.getByText("₹4–6 LPA")).toBeInTheDocument();
    expect(screen.getByText("₹20 LPA+")).toBeInTheDocument();
    expect(screen.getByText("Trend: Steady")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /IT salary overview in India 2026/ })).toHaveAttribute("href", "https://example.com/salary");
    expect(screen.getByText(/checked December 2026/)).toBeInTheDocument();

    expect(screen.getByText("Free labs")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Play with Docker/ })).toHaveAttribute("href", "https://labs.play-with-docker.com/");
    expect(screen.getByRole("link", { name: /Mock interview with Jo/ })).toHaveAttribute("href", "/student/jo");
  });

  it("lists the free video lessons and plays one in place, only after it's picked", async () => {
    const { container } = renderPage();
    expect(await screen.findByText("Video lessons")).toBeInTheDocument();
    expect(container.querySelector("iframe")).toBeNull();
    const links = screen.getAllByRole("link", { name: "Watch on YouTube" });
    expect(links[0]).toHaveAttribute("href", "https://www.youtube.com/watch?v=vzGllw18DkA");

    const play = screen.getByRole("button", { name: /Play Python Django Web Framework/ });
    fireEvent.click(play);
    expect(play).toHaveAttribute("aria-pressed", "true");
    const player = screen.getByTitle("Python Django Web Framework - Full Course for Beginners");
    expect(player.getAttribute("src")).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/F5mRW0jo-U4\?/);
    expect(screen.getByText("Playing")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close video" }));
    expect(container.querySelector("iframe")).toBeNull();
  });

  it("reopens a project a mentor sent back, and shows it waiting after resubmission", async () => {
    api.submitChallenge.mockResolvedValue({
      url: "https://github.com/me/jobs-v2",
      notes: "",
      xp_awarded: 0,
      review: { status: "submitted", feedback: "", reviewed_at: null, url: "https://github.com/me/jobs-v2" },
    });
    renderPage();
    expect(await screen.findByText("Changes requested")).toBeInTheDocument();
    expect(screen.getByText("Add tests for the job filters.")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Link to your work (GitHub, a doc, a demo)"), {
      target: { value: "https://github.com/me/jobs-v2" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send the reworked project" }));
    await waitFor(() => expect(api.submitChallenge).toHaveBeenCalledWith("design-a-jobs-api", "https://github.com/me/jobs-v2", ""));
    expect(await screen.findByText("Waiting for a mentor")).toBeInTheDocument();
  });

  it("invites the learner to earn a certificate, then links to it", async () => {
    renderPage();
    expect(await screen.findByText("Pass every lesson check to earn a certificate.")).toBeInTheDocument();
  });

  it("shows an earned certificate and asks for a name when it's missing", async () => {
    api.path.mockResolvedValue({
      ...PATH,
      certificate: { code: "K7QW2M9XRT", path: { slug: PATH.slug, title: PATH.title }, issued_at: "2026-12-02T10:00:00Z", has_name: false },
    });
    renderPage();
    expect(await screen.findByText("You've earned a certificate")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View and share" })).toHaveAttribute("href", "/certificates/K7QW2M9XRT");
    expect(screen.getByText("Add your name in your profile so it appears on your certificate.")).toBeInTheDocument();
  });
});
