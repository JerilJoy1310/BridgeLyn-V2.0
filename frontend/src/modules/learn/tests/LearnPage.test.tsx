/**
 * Learn home: what to do next, paths picked for the learner's goal (with the
 * reason), readiness by evidence, and starting a path.
 */
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { BACKEND, HOME } from "./fixtures";

const api = vi.hoisted(() => ({ home: vi.fn(), paths: vi.fn(), enroll: vi.fn() }));

vi.mock("@bridgelyn/auth", () => ({
  DashboardShell: ({ title, children }: { title: string; children: React.ReactNode }) => (
    <main>
      <h1>{title}</h1>
      {children}
    </main>
  ),
}));
vi.mock("../api/learn", () => ({ learnApi: api }));

import { LearnPage } from "../pages/LearnPage";

beforeAll(() => {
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

function renderLearn() {
  render(
    <MemoryRouter initialEntries={["/learn"]}>
      <Routes>
        <Route path="/learn" element={<LearnPage />} />
        <Route path="/learn/paths/:slug" element={<p>Path page</p>} />
        <Route path="/learn/lessons/:slug" element={<p>Lesson page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("LearnPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.home.mockResolvedValue(HOME);
    api.paths.mockResolvedValue([BACKEND, { ...BACKEND, slug: "data-analyst", title: "Data Analyst" }]);
    api.enroll.mockResolvedValue({ ...BACKEND, enrolled: true, modules: [] });
  });

  it("opens on the learner's numbers and what to do next", async () => {
    renderLearn();
    expect(await screen.findByText("How the web talks: HTTP")).toBeInTheDocument();
    expect(screen.getByText("Day streak")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Review 4 now" }).length).toBeGreaterThan(0);
    expect(screen.getByText(/1 of 9 lessons done/)).toBeInTheDocument();
  });

  it("says why a path was picked and shows readiness by evidence", async () => {
    renderLearn();
    expect(await screen.findByText("Matches your goal: Backend Engineer")).toBeInTheDocument();
    expect(screen.getByText("61%")).toBeInTheDocument();
    expect(screen.getByText("For Backend Engineer")).toBeInTheDocument();
    expect(screen.getByText("Verified")).toBeInTheDocument();
    expect(screen.getByText("Self-declared")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Joins without fear" })).toHaveAttribute("href", "/learn/lessons/sql-joins");
  });

  it("starts a path and opens it", async () => {
    renderLearn();
    const picked = (await screen.findByRole("heading", { name: "Picked for you" })).closest("section") as HTMLElement;
    fireEvent.click(within(picked).getByRole("button", { name: "Start this path" }));
    await waitFor(() => expect(api.enroll).toHaveBeenCalledWith("backend-engineer"));
    expect(await screen.findByText("Path page")).toBeInTheDocument();
  });

  it("continues with the next lesson", async () => {
    renderLearn();
    fireEvent.click(await screen.findByRole("button", { name: "Continue learning" }));
    expect(await screen.findByText("Lesson page")).toBeInTheDocument();
  });
});
