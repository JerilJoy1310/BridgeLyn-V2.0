/**
 * A lesson: the idea, open-licence sources with their licences, the
 * three-level check marked by the server, and Ask Jo with sources.
 */
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setLanguage } from "@bridgelyn/maya-kit";

import { LESSON } from "./fixtures";

const api = vi.hoisted(() => ({ lesson: vi.fn(), check: vi.fn(), ask: vi.fn(), translate: vi.fn() }));

vi.mock("@bridgelyn/auth", () => ({
  DashboardShell: ({ title, description, children }: { title: string; description: string; children: React.ReactNode }) => (
    <main>
      <h1>{title}</h1>
      <p>{description}</p>
      {children}
    </main>
  ),
}));
vi.mock("../api/learn", () => ({ learnApi: api }));

import { ConceptPage } from "../pages/ConceptPage";

function renderLesson() {
  render(
    <MemoryRouter initialEntries={["/learn/lessons/http-basics"]}>
      <Routes>
        <Route path="/learn/lessons/:slug" element={<ConceptPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("ConceptPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.lesson.mockResolvedValue(LESSON);
  });
  afterEach(async () => {
    await setLanguage("en");
  });

  it("shows the lesson, where it sits, and its open-licence sources", async () => {
    renderLesson();
    expect(await screen.findByRole("heading", { level: 1, name: "How the web talks: HTTP" })).toBeInTheDocument();
    expect(screen.getByText("Backend Engineer · Module 1 · Lesson 1 of 9")).toBeInTheDocument();
    expect(screen.getByText("Status codes say what happened.")).toBeInTheDocument();
    const mdn = screen.getByRole("link", { name: /HTTP overview/ });
    expect(mdn).toHaveAttribute("target", "_blank");
    expect(mdn).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByText("CC BY-SA 2.5")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Practise with Jo/ })).toHaveAttribute("href", "/student/jo");
  });

  it("asks for every answer, then shows the server's marks and explanations", async () => {
    api.check.mockResolvedValue({
      score: 67,
      correct: 2,
      total: 3,
      passed: false,
      mastery: 67,
      completed: false,
      xp_awarded: 0,
      results: [
        { question: "q1", level: "recall", correct: true, answer: 0, explanation: "404 is Not Found." },
        { question: "q2", level: "understand", correct: false, answer: 1, explanation: "GET only reads." },
        { question: "q3", level: "apply", correct: true, answer: 1, explanation: "POST creates." },
      ],
    });
    renderLesson();
    const check = (await screen.findByRole("heading", { name: "Check your understanding" })).closest(".MuiCard-root") as HTMLElement;
    fireEvent.click(within(check).getByRole("button", { name: "Check my answers" }));
    expect(await within(check).findByText("Answer all 3 questions first.")).toBeInTheDocument();
    expect(api.check).not.toHaveBeenCalled();

    fireEvent.click(within(check).getByRole("radio", { name: "Not found" }));
    fireEvent.click(within(check).getByRole("radio", { name: "It changes data" }));
    fireEvent.click(within(check).getByRole("radio", { name: "POST" }));
    fireEvent.click(within(check).getByRole("button", { name: "Check my answers" }));

    await waitFor(() => expect(api.check).toHaveBeenCalledWith("http-basics", [0, 0, 1]));
    expect(await within(check).findByText("2 of 3 right")).toBeInTheDocument();
    expect(within(check).getByText("Not passed yet")).toBeInTheDocument();
    expect(within(check).getByText("GET only reads.")).toBeInTheDocument();
    expect(within(check).getByRole("radio", { name: "It changes data" })).toHaveAttribute("aria-checked", "true");
  });

  it("lets Jo answer from the lesson, with numbered sources", async () => {
    api.ask.mockResolvedValue({
      answer: "404 means the page wasn't found [1].",
      sources: [{ n: 1, label: "Key point 2", text: "Status codes say what happened." }],
      mocked: true,
    });
    renderLesson();
    const jo = (await screen.findByRole("heading", { name: "Ask Jo about this lesson" })).closest(".MuiCard-root") as HTMLElement;
    fireEvent.change(within(jo).getByLabelText("Your question"), { target: { value: "What is a 404?" } });
    fireEvent.click(within(jo).getByRole("button", { name: "Ask Jo" }));
    await waitFor(() => expect(api.ask).toHaveBeenCalledWith("http-basics", "What is a 404?"));
    expect(await within(jo).findByText(/404 means the page wasn't found/)).toBeInTheDocument();
    expect(within(jo).getByText("Key point 2:")).toBeInTheDocument();
    expect(within(jo).getByText(/isn't switched on yet/)).toBeInTheDocument();
  });

  it("in another language, says lessons are English until Jo's AI is on", async () => {
    await setLanguage("hi");
    renderLesson();
    await screen.findByRole("heading", { level: 1, name: "How the web talks: HTTP" });
    expect(document.documentElement.lang).toBe("hi");
    expect(api.translate).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("हिन्दी");
  });

  it("in another language with Jo's AI on, shows Jo's translation and the original on request", async () => {
    api.lesson.mockResolvedValue({ ...LESSON, jo_live: true });
    api.translate.mockResolvedValue({
      language: "ta",
      translated: true,
      title: "இணையம் பேசும் விதம்: HTTP",
      summary: "ஒவ்வொரு பக்கமும் ஒரு கோரிக்கை.",
      key_points: ["ஒன்று", "இரண்டு"],
      questions: LESSON.questions.map((q) => ({ id: q.id, prompt: `${q.prompt} (ta)`, options: q.options })),
    });
    await setLanguage("ta");
    renderLesson();
    expect(await screen.findByRole("heading", { level: 1, name: "இணையம் பேசும் விதம்: HTTP" })).toBeInTheDocument();
    expect(api.translate).toHaveBeenCalledWith("http-basics", "ta");
    expect(screen.getByText("What does 404 mean? (ta)")).toBeInTheDocument();
    fireEvent.click(within(screen.getByRole("alert")).getByRole("button"));
    expect(await screen.findByRole("heading", { level: 1, name: "How the web talks: HTTP" })).toBeInTheDocument();
  });
});
