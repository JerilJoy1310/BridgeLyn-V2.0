/**
 * Recruiter home: applicant totals from the recruiter's own roles, the roles
 * list, and verified talent from search.
 */
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ myJobs: vi.fn(), search: vi.fn() }));

vi.mock("@bridgelyn/auth", () => ({
  DashboardShell: ({ title, children }: { title: string; children: React.ReactNode }) => (
    <main>
      <h1>{title}</h1>
      {children}
    </main>
  ),
  useAppSelector: (select: (s: unknown) => unknown) => select({ auth: { user: { full_name: "Meera Iyer" } } }),
}));
vi.mock("@bridgelyn/jobs", () => ({ jobsApi: { myJobs: api.myJobs } }));
vi.mock("@bridgelyn/discovery", () => ({ discoveryApi: { search: api.search } }));
vi.mock("@bridgelyn/notifications", () => ({ NotificationBell: () => null }));

import { RecruiterDashboard } from "../pages/RecruiterDashboard";

function job(id: string, over: Record<string, unknown>) {
  return {
    id,
    title: `Role ${id}`,
    location: "Bengaluru",
    employment_type: "full_time",
    is_open: true,
    application_count: 0,
    skills: [],
    ...over,
  };
}

function renderPage() {
  return render(
    <MemoryRouter>
      <RecruiterDashboard />
    </MemoryRouter>,
  );
}

describe("RecruiterDashboard", () => {
  beforeEach(() => {
    api.myJobs.mockResolvedValue([
      job("1", { title: "Backend Intern", application_count: 5 }),
      job("2", { title: "Data Analyst", application_count: 2, is_open: false }),
    ]);
    api.search.mockResolvedValue([
      {
        user_id: "s1",
        full_name: "Aditi Sharma",
        institution: "IIT Madras",
        skills: ["Python", "Django", "SQL"],
        badges: ["skill"],
      },
    ]);
  });

  it("totals applicants across roles and lists each role with its status", async () => {
    renderPage();
    expect(await screen.findByRole("heading", { name: "7 people have applied to your roles" })).toBeInTheDocument();
    expect(api.search).toHaveBeenCalledWith({ verified: true });

    const roles = screen.getByText("Backend Intern").closest("ul") as HTMLElement;
    expect(within(roles).getByText("5 applicants · Bengaluru")).toBeInTheDocument();
    expect(within(roles).getByText("Open")).toBeInTheDocument();
    expect(within(roles).getByText("Closed")).toBeInTheDocument();

    expect(await screen.findByText("Aditi Sharma")).toBeInTheDocument();
    expect(screen.getByText("IIT Madras · Python, Django")).toBeInTheDocument();
  });

  it("invites a first role when nothing is posted", async () => {
    api.myJobs.mockResolvedValue([]);
    api.search.mockResolvedValue([]);
    renderPage();
    expect(await screen.findByText("No roles posted yet")).toBeInTheDocument();
    expect(screen.getByText("No verified profiles yet")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Hi Meera. Hire on proof, not pedigree." })).toBeInTheDocument();
  });
});
