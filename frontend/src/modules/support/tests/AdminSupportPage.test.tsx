/**
 * Admin support queue: highest priority first, a lock on confidential
 * tickets, and a Waiting / Resolved switch.
 */
import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ adminQueue: vi.fn() }));

vi.mock("@bridgelyn/auth", () => ({
  DashboardShell: ({ title, children }: { title: string; children: React.ReactNode }) => (
    <main>
      <h1>{title}</h1>
      {children}
    </main>
  ),
}));
vi.mock("../api/support", () => ({ supportApi: { adminQueue: api.adminQueue } }));
vi.mock("../components/TicketThread", () => ({
  TicketThread: ({ ticketId }: { ticketId: string }) => <p>Thread {ticketId}</p>,
}));

import { AdminSupportPage } from "../pages/AdminSupportPage";

function ticket(id: string, over: Record<string, unknown>) {
  return {
    id,
    user: `u-${id}`,
    user_name: `User ${id}`,
    category: "general",
    subject: `Subject ${id}`,
    priority: "normal",
    status: "open",
    is_confidential: false,
    message_count: 1,
    created_at: "2026-11-20T10:00:00Z",
    updated_at: "2026-11-20T10:00:00Z",
    ...over,
  };
}

describe("AdminSupportPage", () => {
  beforeEach(() => {
    api.adminQueue.mockResolvedValue([
      ticket("a", { priority: "low", subject: "Password reset" }),
      ticket("b", { priority: "urgent", subject: "Cannot sign in", is_confidential: true }),
      ticket("c", { priority: "high", status: "in_progress", subject: "Resume upload fails" }),
      ticket("d", { status: "resolved", subject: "Badge missing" }),
    ]);
  });

  it("counts who is waiting and lists them highest priority first", async () => {
    render(<AdminSupportPage />);
    expect(await screen.findByText("Cannot sign in")).toBeInTheDocument();

    expect(screen.getByRole("heading", { name: "3 people are waiting on a reply" })).toBeInTheDocument();
    const rows = within(screen.getByRole("list")).getAllByRole("button");
    expect(rows.map((r) => r.textContent)).toEqual([
      expect.stringContaining("Cannot sign in"),
      expect.stringContaining("Resume upload fails"),
      expect.stringContaining("Password reset"),
    ]);
    expect(within(rows[0]).getByRole("img", { name: "Confidential" })).toBeInTheDocument();
    expect(screen.queryByText("Badge missing")).not.toBeInTheDocument();
  });

  it("switches to resolved tickets and opens a thread", async () => {
    render(<AdminSupportPage />);
    await screen.findByText("Cannot sign in");

    fireEvent.click(screen.getByRole("button", { name: "Resolved (1)" }));
    expect(screen.getByText("Badge missing")).toBeInTheDocument();
    expect(screen.queryByText("Cannot sign in")).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("Badge missing"));
    expect(screen.getByText("Thread d")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Back to queue" }));
    expect(screen.getByRole("button", { name: "Resolved (1)" })).toBeInTheDocument();
  });

  it("says the queue is clear when nobody is waiting", async () => {
    api.adminQueue.mockResolvedValue([]);
    render(<AdminSupportPage />);
    expect(await screen.findByText("Queue is clear")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Everyone has an answer" })).toBeInTheDocument();
  });
});
