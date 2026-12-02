/** Mentors' review queue: approve, or ask for changes with real feedback. */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { REVIEW } from "./fixtures";

const api = vi.hoisted(() => ({ projectReviews: vi.fn(), reviewProject: vi.fn() }));

vi.mock("@bridgelyn/auth", () => ({
  DashboardShell: ({ title, children }: { title: string; children: React.ReactNode }) => (
    <main>
      <h1>{title}</h1>
      {children}
    </main>
  ),
}));
vi.mock("../api/learn", () => ({ learnApi: api }));

import { ProjectReviewsPage } from "../pages/ProjectReviewsPage";

function renderPage() {
  return render(
    <MemoryRouter>
      <ProjectReviewsPage />
    </MemoryRouter>,
  );
}

describe("ProjectReviewsPage", () => {
  beforeEach(() => vi.clearAllMocks());

  it("approves a project and clears it from the list", async () => {
    api.projectReviews.mockResolvedValue([REVIEW]);
    api.reviewProject.mockResolvedValue({ id: REVIEW.id, status: "approved", feedback: "", reviewed_at: "2026-12-02T10:00:00Z", url: REVIEW.url });
    renderPage();
    expect(await screen.findByText("Design a jobs API")).toBeInTheDocument();
    expect(screen.getByText("Backend Engineer · Asha Nair")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open the work/ })).toHaveAttribute("href", REVIEW.url);
    expect(screen.getByText("Please check the tests.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    await waitFor(() => expect(api.reviewProject).toHaveBeenCalledWith(REVIEW.id, "approve", ""));
    expect(await screen.findByText(/Approved. Asha Nair has been told/)).toBeInTheDocument();
    expect(screen.getByText("No projects waiting")).toBeInTheDocument();
  });

  it("needs feedback before asking for changes", async () => {
    api.projectReviews.mockResolvedValue([REVIEW]);
    api.reviewProject.mockResolvedValue({ id: REVIEW.id, status: "changes", feedback: "x", reviewed_at: null, url: REVIEW.url });
    renderPage();
    fireEvent.click(await screen.findByRole("button", { name: "Request changes" }));
    expect(screen.getByText("Say what to change, in at least 10 characters.")).toBeInTheDocument();
    expect(api.reviewProject).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Feedback for the student"), { target: { value: "Add tests for the job filters." } });
    fireEvent.click(screen.getByRole("button", { name: "Request changes" }));
    await waitFor(() => expect(api.reviewProject).toHaveBeenCalledWith(REVIEW.id, "changes", "Add tests for the job filters."));
    expect(await screen.findByText(/Changes requested. Asha Nair has your feedback/)).toBeInTheDocument();
  });

  it("explains when the mentor isn't verified yet", async () => {
    api.projectReviews.mockRejectedValue(new Error("403"));
    renderPage();
    expect(await screen.findByText("Project reviews open once your mentor profile is verified.")).toBeInTheDocument();
  });
});
