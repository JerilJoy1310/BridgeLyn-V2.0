/**
 * Mentor schedule: open days at a glance, new requests first, and the
 * confirm / decline actions call the session transitions.
 */
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  listAvailability: vi.fn(),
  mySessions: vi.fn(),
  transition: vi.fn(),
  createAvailability: vi.fn(),
  deleteAvailability: vi.fn(),
}));

vi.mock("@bridgelyn/auth", () => ({
  DashboardShell: ({ title, children }: { title: string; children: React.ReactNode }) => (
    <main>
      <h1>{title}</h1>
      {children}
    </main>
  ),
  useAppSelector: (select: (s: unknown) => unknown) => select({ auth: { user: { full_name: "Ravi Kumar" } } }),
}));
vi.mock("@bridgelyn/mentorship", () => ({
  mentorshipApi: api,
  WEEKDAY_LABELS: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
}));

import { MentorSessionsPage } from "../pages/MentorSessionsPage";

function session(id: string, over: Record<string, unknown>) {
  return {
    id,
    topic: `Topic ${id}`,
    student_name: `Student ${id}`,
    scheduled_start: "2026-12-10T10:00:00Z",
    duration_minutes: 30,
    mode: "virtual",
    status: "confirmed",
    meeting_url: "",
    ...over,
  };
}

describe("MentorSessionsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.listAvailability.mockResolvedValue([
      { id: "w1", weekday: 0, start_time: "09:00:00", end_time: "12:00:00", timezone: "Asia/Kolkata" },
      { id: "w2", weekday: 2, start_time: "18:00:00", end_time: "20:00:00", timezone: "Asia/Kolkata" },
    ]);
    api.mySessions.mockResolvedValue([
      session("done", { status: "completed", topic: "Mock interview" }),
      session("new", { status: "requested", topic: "Resume review" }),
      session("booked", { status: "confirmed", topic: "System design" }),
    ]);
    api.transition.mockResolvedValue({});
  });

  it("shows the open days and puts new requests first", async () => {
    render(<MentorSessionsPage />);
    expect(await screen.findByText("Resume review")).toBeInTheDocument();

    expect(screen.getByRole("img", { name: "Open on Mon, Wed" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "1 student is waiting on your answer" })).toBeInTheDocument();

    const topics = screen.getAllByText(/^(Resume review|System design|Mock interview)$/).map((n) => n.textContent);
    expect(topics).toEqual(["Resume review", "System design", "Mock interview"]);
  });

  it("confirms or declines a request through the session transitions", async () => {
    render(<MentorSessionsPage />);
    const row = (await screen.findByText("Resume review")).closest("li") as HTMLElement;

    fireEvent.click(within(row).getByRole("button", { name: "Confirm" }));
    await waitFor(() => expect(api.transition).toHaveBeenCalledWith("new", "confirm"));

    fireEvent.click(within(row).getByRole("button", { name: "Decline" }));
    await waitFor(() => expect(api.transition).toHaveBeenCalledWith("new", "cancel"));
  });

  it("invites students in when there are no sessions yet", async () => {
    api.mySessions.mockResolvedValue([]);
    api.listAvailability.mockResolvedValue([]);
    render(<MentorSessionsPage />);
    expect(await screen.findByText("No session requests yet")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "No open days yet" })).toBeInTheDocument();
  });
});
