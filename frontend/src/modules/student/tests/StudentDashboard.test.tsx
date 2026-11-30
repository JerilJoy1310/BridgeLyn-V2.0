/**
 * Student dashboard (ADR-025): the Talent Passport, this week's proof, Jo's
 * route and the next steps are all built from real API responses.
 */
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const DAY = 24 * 60 * 60 * 1000;

const api = vi.hoisted(() => ({
  me: vi.fn(),
  whoViewedMe: vi.fn(),
  mySessions: vi.fn(),
  myApplications: vi.fn(),
  unreadCount: vi.fn(),
  assessment: vi.fn(),
  atsHistory: vi.fn(),
  badges: vi.fn(),
  latestRoadmap: vi.fn(),
}));

vi.mock("@bridgelyn/auth", () => ({
  DashboardShell: ({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) => (
    <main>
      <h1>{title}</h1>
      {description ? <p>{description}</p> : null}
      {children}
    </main>
  ),
  useAppSelector: (select: (s: unknown) => unknown) =>
    select({ auth: { user: { id: "3f9a2c1d-0000-4000-8000-000000000000", full_name: "Aditi Sharma", role: "student" } } }),
}));
vi.mock("@bridgelyn/gamification", () => ({ gamificationApi: { me: api.me } }));
vi.mock("@bridgelyn/discovery", () => ({ discoveryApi: { whoViewedMe: api.whoViewedMe } }));
vi.mock("@bridgelyn/mentorship", () => ({ mentorshipApi: { mySessions: api.mySessions } }));
vi.mock("@bridgelyn/jobs", () => ({ jobsApi: { myApplications: api.myApplications } }));
vi.mock("@bridgelyn/notifications", () => ({
  NotificationBell: () => null,
  notificationsApi: { unreadCount: api.unreadCount },
}));
vi.mock("@bridgelyn/assessments", () => ({ assessmentsApi: { me: api.assessment } }));
vi.mock("@bridgelyn/ats", () => ({ atsApi: { history: api.atsHistory } }));
vi.mock("@bridgelyn/verification", () => ({ verificationApi: { badges: api.badges } }));
vi.mock("@bridgelyn/jo-ai", () => ({ joApi: { latestRoadmap: api.latestRoadmap } }));

import { StudentDashboard } from "../pages/StudentDashboard";

function renderPage() {
  return render(
    <MemoryRouter>
      <StudentDashboard />
    </MemoryRouter>,
  );
}

describe("StudentDashboard", () => {
  beforeEach(() => {
    const now = Date.now();
    api.me.mockResolvedValue({
      total_xp: 2450,
      level: 7,
      rank: 128,
      xp_to_next_level: 250,
      recent_awards: [
        { points: 50, reason: "Mentor session", created_at: new Date(now - DAY).toISOString() },
        { points: 200, reason: "Project showcased", created_at: new Date(now - 10 * DAY).toISOString() },
      ],
    });
    api.whoViewedMe.mockResolvedValue({ total: 34, viewers: [] });
    api.mySessions.mockResolvedValue([
      {
        status: "confirmed",
        scheduled_start: new Date(now + 2 * DAY).toISOString(),
        duration_minutes: 45,
        topic: "System design review",
        mentor_name: "Ravi Kumar",
      },
    ]);
    api.myApplications.mockResolvedValue([{ status: "shortlisted" }, { status: "applied" }]);
    api.unreadCount.mockResolvedValue(3);
    api.assessment.mockResolvedValue({ scores: null });
    api.atsHistory.mockResolvedValue({ results: [{ ats_compatibility: 92.4, target_role: "Data Analyst" }] });
    api.badges.mockResolvedValue(["skill"]);
    api.latestRoadmap.mockResolvedValue({
      id: "r1",
      target_role: "Backend Engineer",
      payload: {
        milestones: [
          { title: "Python & Git", estimated_weeks: 1 },
          { title: "REST APIs", estimated_weeks: 2 },
        ],
      },
    });
  });

  it("builds the passport from the student's real data", async () => {
    renderPage();
    expect(screen.getByRole("heading", { level: 1, name: "Welcome back, Aditi" })).toBeInTheDocument();
    const passport = await screen.findByRole("region", { name: "Talent passport" });
    expect(await within(passport).findByText("Verified · Skill")).toBeInTheDocument();
    expect(within(passport).getByText("ATS 92")).toBeInTheDocument();
    expect(within(passport).getByText("Backend Engineer")).toBeInTheDocument();
    expect(within(passport).getByText("BL-3F9A2C")).toBeInTheDocument();
    expect(within(passport).getByText("250 XP to level 8")).toBeInTheDocument();
  });

  it("counts only this week's XP and shows the rank", async () => {
    renderPage();
    const stat = (label: string) => screen.getByText(label).nextElementSibling?.textContent;
    await screen.findByText("#128");
    expect(stat("XP earned")).toBe("+50");
    expect(stat("Leaderboard")).toBe("#128");
    expect(stat("Profile views")).toBe("34");
    expect(stat("ATS score")).toBe("92");
  });

  it("draws Jo's route and lists real next steps", async () => {
    renderPage();
    expect(await screen.findByText(/Python & Git/)).toBeInTheDocument();
    expect(screen.getByText(/REST APIs/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /1 application shortlisted/ })).toHaveAttribute("href", "/student/applications");
    expect(screen.getByRole("link", { name: /3 unread notifications/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Take your Big Five assessment/ })).toBeInTheDocument();
    expect(screen.getByText("System design review")).toBeInTheDocument();
    expect(screen.getByText(/with Ravi Kumar/)).toBeInTheDocument();
  });

  it("offers to plan a route when Jo has none, and still renders when calls fail", async () => {
    api.latestRoadmap.mockResolvedValue(null);
    api.me.mockRejectedValue(new Error("network"));
    renderPage();
    expect(await screen.findByText("Jo hasn't planned your route yet")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Plan my route with Jo" })).toHaveAttribute("href", "/student/jo");
  });
});
