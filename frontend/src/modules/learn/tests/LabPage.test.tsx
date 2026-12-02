/** Practice lab (ADR-031): run code, see the checks, earn XP once. Runtimes are faked. */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { LabData } from "../api/learn";

const api = vi.hoisted(() => ({ lab: vi.fn(), completeLab: vi.fn() }));
const python = vi.hoisted(() => ({ warmUp: vi.fn(), run: vi.fn(), reset: vi.fn() }));
const sql = vi.hoisted(() => ({ warmUp: vi.fn(), run: vi.fn(), reset: vi.fn() }));

vi.mock("@bridgelyn/auth", () => ({
  DashboardShell: ({ title, children }: { title: string; children: React.ReactNode }) => (
    <main>
      <h1>{title}</h1>
      {children}
    </main>
  ),
}));
vi.mock("../api/learn", () => ({ learnApi: api }));
vi.mock("../lab/runner", () => ({ createPythonRunner: () => python, createSqlRunner: () => sql }));

import { LabPage } from "../pages/LabPage";

const LAB: LabData = {
  seed: "CREATE TABLE students (\n  id INTEGER PRIMARY KEY,\n  branch TEXT NOT NULL\n);",
  completed: [],
  exercises: [
    {
      slug: "py-eligible",
      kind: "python",
      title: "Placement eligibility",
      level: "beginner",
      prompt: "Write is_eligible(cgpa, backlogs).",
      hint: "Combine both conditions with and.",
      starter: "def is_eligible(cgpa, backlogs):\n    pass\n",
      concept: { slug: "python-values-control-flow", title: "Values and control flow" },
      function: "is_eligible",
      cases: [
        { args: [8.2, 0], expect: true },
        { args: [6.9, 0], expect: false },
      ],
    },
    {
      slug: "sql-count-by-branch",
      kind: "sql",
      title: "Students per branch",
      level: "beginner",
      prompt: "How many students are in each branch?",
      hint: "GROUP BY branch.",
      starter: "SELECT * FROM students;\n",
      concept: null,
      ordered: false,
      expected: { columns: ["branch", "COUNT(*)"], rows: [["CSE", 5], ["ECE", 4]] },
    },
  ],
};

function renderAt(url: string) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <LabPage />
    </MemoryRouter>,
  );
}

describe("LabPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    api.lab.mockResolvedValue(LAB);
    api.completeLab.mockResolvedValue({ completed: true, xp_awarded: 10 });
    python.warmUp.mockResolvedValue(undefined);
    sql.warmUp.mockResolvedValue(undefined);
  });

  it("runs Python, shows the tests passing and awards XP", async () => {
    python.run.mockResolvedValue({
      status: "done",
      result: { output: "checking\n", error: null, cases: [{ ok: true, got: "True" }, { ok: true, got: "False" }] },
    });
    renderAt("/learn/lab");
    expect(await screen.findByText("Write is_eligible(cgpa, backlogs).")).toBeInTheDocument();
    expect(screen.getByText("is_eligible(8.2, 0) → True")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Learn this first: Values and control flow/ })).toHaveAttribute(
      "href",
      "/learn/lessons/python-values-control-flow",
    );
    fireEvent.change(screen.getByLabelText("Your code"), {
      target: { value: "def is_eligible(cgpa, backlogs):\n    return cgpa >= 7 and backlogs == 0\n" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Run and check" }));
    expect(await screen.findByText("Solved! +10 XP")).toBeInTheDocument();
    expect(python.run).toHaveBeenCalledWith({
      code: "def is_eligible(cgpa, backlogs):\n    return cgpa >= 7 and backlogs == 0\n",
      function: "is_eligible",
      cases: LAB.exercises[0].kind === "python" ? LAB.exercises[0].cases : [],
    });
    expect(api.completeLab).toHaveBeenCalledWith("py-eligible");
    expect(screen.getByText("checking")).toBeInTheDocument();
  });

  it("explains a failing test and a missing function", async () => {
    python.run.mockResolvedValueOnce({
      status: "done",
      result: { output: "", error: null, cases: [{ ok: true, got: "True" }, { ok: false, got: "True" }] },
    });
    renderAt("/learn/lab?tab=python");
    fireEvent.click(await screen.findByRole("button", { name: "Run and check" }));
    expect(await screen.findByText("Not yet: 1 of 2 tests pass.")).toBeInTheDocument();
    expect(screen.getByText("got True")).toBeInTheDocument();
    expect(api.completeLab).not.toHaveBeenCalled();

    python.run.mockResolvedValueOnce({ status: "done", result: { output: "", error: { kind: "missing", name: "is_eligible" }, cases: [] } });
    fireEvent.click(screen.getByRole("button", { name: "Run and check" }));
    expect(await screen.findByText("Define a function called is_eligible.")).toBeInTheDocument();
  });

  it("stops code that runs too long", async () => {
    python.run.mockResolvedValue({ status: "timeout" });
    renderAt("/learn/lab");
    fireEvent.click(await screen.findByRole("button", { name: "Run and check" }));
    expect(await screen.findByText(/took too long and was stopped/)).toBeInTheDocument();
  });

  it("checks SQL results against the expected rows", async () => {
    sql.run.mockResolvedValueOnce({ status: "done", result: { columns: ["branch", "n"], rows: [["CSE", 5]], total: 1, error: null } });
    renderAt("/learn/lab?tab=sql");
    expect(await screen.findByText("How many students are in each branch?")).toBeInTheDocument();
    expect(screen.getByText("students(id, branch)")).toBeInTheDocument();
    expect(screen.getByLabelText("Your query")).toHaveValue("SELECT * FROM students;\n");
    fireEvent.click(screen.getByRole("button", { name: "Run and check" }));
    expect(await screen.findByText("Expected 2 rows, got 1.")).toBeInTheDocument();
    expect(sql.run).toHaveBeenCalledWith({ seed: LAB.seed, sql: "SELECT * FROM students;\n" });

    sql.run.mockResolvedValueOnce({
      status: "done",
      result: { columns: ["branch", "n"], rows: [["ECE", 4], ["CSE", 5]], total: 2, error: null },
    });
    fireEvent.click(screen.getByRole("button", { name: "Run and check" }));
    expect(await screen.findByText("Solved! +10 XP")).toBeInTheDocument();
    await waitFor(() => expect(api.completeLab).toHaveBeenCalledWith("sql-count-by-branch"));
  });

  it("keeps a draft of your code", async () => {
    renderAt("/learn/lab");
    const editor = await screen.findByLabelText("Your code");
    fireEvent.change(editor, { target: { value: "print('hi')\n" } });
    expect(window.localStorage.getItem("bridgelyn.lab.py-eligible")).toBe("print('hi')\n");
    fireEvent.click(screen.getByRole("button", { name: "Reset code" }));
    expect(screen.getByLabelText("Your code")).toHaveValue(LAB.exercises[0].starter);
  });
});
