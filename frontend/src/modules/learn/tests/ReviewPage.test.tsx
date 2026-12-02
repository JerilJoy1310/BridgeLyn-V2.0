/** Spaced review: one question at a time, marked by the server, with the next showing. */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ reviews: vi.fn(), answerReview: vi.fn() }));

vi.mock("@bridgelyn/auth", () => ({
  DashboardShell: ({ title, children }: { title: string; children: React.ReactNode }) => (
    <main>
      <h1>{title}</h1>
      {children}
    </main>
  ),
}));
vi.mock("../api/learn", () => ({ learnApi: api }));

import { ReviewPage } from "../pages/ReviewPage";

const CARD = {
  id: "c1",
  prompt: "Which status code means Not Found?",
  options: ["200", "404"],
  level: "recall",
  concept: { slug: "http-basics", title: "How the web talks: HTTP" },
  repetitions: 1,
};

describe("ReviewPage", () => {
  beforeEach(() => vi.clearAllMocks());

  it("says when nothing is due", async () => {
    api.reviews.mockResolvedValue([]);
    render(
      <MemoryRouter>
        <ReviewPage />
      </MemoryRouter>,
    );
    expect(await screen.findByText("Nothing to review right now")).toBeInTheDocument();
  });

  it("marks an answer and says when it comes back, then finishes", async () => {
    api.reviews.mockResolvedValue([CARD]);
    api.answerReview.mockResolvedValue({ correct: true, answer: 1, explanation: "404 is Not Found.", next_due_at: "", interval_days: 6 });
    render(
      <MemoryRouter>
        <ReviewPage />
      </MemoryRouter>,
    );
    fireEvent.click(await screen.findByRole("radio", { name: "404" }));
    fireEvent.click(screen.getByRole("button", { name: "Check" }));
    await waitFor(() => expect(api.answerReview).toHaveBeenCalledWith("c1", 1));
    expect(await screen.findByText(/Next time: in 6 days/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Finish" }));
    expect(await screen.findByText("Review done: 1 of 1 right")).toBeInTheDocument();
  });
});
