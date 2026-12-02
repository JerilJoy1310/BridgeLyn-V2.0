/** Practice-lab checks (ADR-031): fair SQL comparison and Python-style test text. */
import { describe, expect, it } from "vitest";

import type { PythonExercise, SqlExercise } from "../api/learn";
import { checkSql, parseSchema, pyRepr, pythonPassed } from "../lab/check";

const SQL: SqlExercise = {
  slug: "sql-count-by-branch",
  kind: "sql",
  title: "Students per branch",
  level: "beginner",
  prompt: "",
  hint: "",
  starter: "",
  concept: null,
  ordered: false,
  expected: { columns: ["branch", "COUNT(*)"], rows: [["CSE", 5], ["ECE", 4]] },
};

const run = (columns: string[], rows: (string | number | null)[][]) => ({ columns, rows, total: rows.length, error: null });

describe("checkSql", () => {
  it("accepts any row order, column order and alias when order doesn't matter", () => {
    expect(checkSql(run(["n", "b"], [[4, "ECE"], [5, "CSE"]]), SQL)).toEqual({ ok: true });
  });

  it("says what's wrong", () => {
    expect(checkSql(run(["branch"], [["CSE"], ["ECE"]]), SQL)).toEqual({ ok: false, reason: "columns", expected: 2, got: 1 });
    expect(checkSql(run(["b", "n"], [["CSE", 5]]), SQL)).toEqual({ ok: false, reason: "rows", expected: 2, got: 1 });
    expect(checkSql(run(["b", "n"], [["CSE", 5], ["ECE", 3]]), SQL)).toEqual({ ok: false, reason: "values" });
    expect(checkSql({ ...run([], []), error: "no such table: student" }, SQL)).toEqual({ ok: false, reason: "error" });
  });

  it("checks the order when the question asks for one, to two decimals", () => {
    const ordered: SqlExercise = { ...SQL, ordered: true, expected: { columns: ["s", "avg"], rows: [["Fintech", 12], ["Product", 11.5]] } };
    expect(checkSql(run(["s", "a"], [["Fintech", 12.0001], ["Product", 11.4999]]), ordered)).toEqual({ ok: true });
    expect(checkSql(run(["s", "a"], [["Product", 11.5], ["Fintech", 12]]), ordered)).toEqual({ ok: false, reason: "order" });
  });
});

describe("Python helpers", () => {
  it("writes values the way Python prints them", () => {
    expect(pyRepr(["cse", 2, true, null])).toBe("['cse', 2, True, None]");
    expect(pyRepr({ data: 2 })).toBe("{'data': 2}");
    expect(pyRepr("it's")).toBe("'it\\'s'");
  });

  it("passes only when every test passes without an error", () => {
    const exercise = { cases: [{ args: [1], expect: 1 }, { args: [2], expect: 2 }] } as PythonExercise;
    expect(pythonPassed({ output: "", error: null, cases: [{ ok: true, got: "1" }, { ok: true, got: "2" }] }, exercise)).toBe(true);
    expect(pythonPassed({ output: "", error: null, cases: [{ ok: true, got: "1" }, { ok: false, got: "3" }] }, exercise)).toBe(false);
    expect(pythonPassed({ output: "", error: { kind: "missing", name: "f" }, cases: [] }, exercise)).toBe(false);
  });
});

describe("parseSchema", () => {
  it("lists each table's columns", () => {
    const seed = "CREATE TABLE students (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL\n);\nCREATE TABLE companies (\n  id INTEGER PRIMARY KEY,\n  sector TEXT\n);";
    expect(parseSchema(seed)).toEqual([
      { table: "students", columns: ["id", "name"] },
      { table: "companies", columns: ["id", "sector"] },
    ]);
  });
});
