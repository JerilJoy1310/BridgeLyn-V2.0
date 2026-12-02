import type { LabValue, PythonExercise, SqlCell, SqlExercise } from "../api/learn";
import type { PythonRunResult, SqlRunResult } from "./runner";

/** Why a SQL answer isn't right yet. */
export type SqlVerdict =
  | { ok: true }
  | { ok: false; reason: "error" }
  | { ok: false; reason: "columns" | "rows"; expected: number; got: number }
  | { ok: false; reason: "order" | "values" };

function cell(value: SqlCell): SqlCell {
  return typeof value === "number" ? Math.round(value * 100) / 100 : value;
}

/** A row as comparable text; column order doesn't matter, values to 2 decimals. */
function rowKey(row: SqlCell[]): string {
  return JSON.stringify(row.map(cell).map((v) => JSON.stringify(v)).sort());
}

/** Compare a query's result with the expected one (ADR-031). */
export function checkSql(result: SqlRunResult, exercise: SqlExercise): SqlVerdict {
  if (result.error) return { ok: false, reason: "error" };
  const expected = exercise.expected;
  if (result.columns.length !== expected.columns.length) {
    return { ok: false, reason: "columns", expected: expected.columns.length, got: result.columns.length };
  }
  if (result.total !== expected.rows.length) {
    return { ok: false, reason: "rows", expected: expected.rows.length, got: result.total };
  }
  const got = result.rows.map(rowKey);
  const want = expected.rows.map(rowKey);
  const sameRows = [...got].sort().join("\n") === [...want].sort().join("\n");
  if (!sameRows) return { ok: false, reason: "values" };
  if (exercise.ordered && got.some((key, i) => key !== want[i])) return { ok: false, reason: "order" };
  return { ok: true };
}

/** All tests ran and passed, with no error. */
export function pythonPassed(result: PythonRunResult, exercise: PythonExercise): boolean {
  return !result.error && result.cases.length === exercise.cases.length && result.cases.every((c) => c.ok);
}

/** A JSON value written the way Python prints it: 'text', True, None, [1, 2]. */
export function pyRepr(value: LabValue): string {
  if (value === null) return "None";
  if (typeof value === "boolean") return value ? "True" : "False";
  if (typeof value === "number") return String(value);
  if (typeof value === "string") return `'${value.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
  if (Array.isArray(value)) return `[${value.map(pyRepr).join(", ")}]`;
  return `{${Object.entries(value)
    .map(([k, v]) => `${pyRepr(k)}: ${pyRepr(v)}`)
    .join(", ")}}`;
}

/** Tables and their columns, read from the seed's CREATE TABLE statements. */
export function parseSchema(seed: string): { table: string; columns: string[] }[] {
  const tables: { table: string; columns: string[] }[] = [];
  for (const match of seed.matchAll(/CREATE TABLE (\w+) \(([\s\S]*?)\);/g)) {
    const columns = match[2]
      .split("\n")
      .map((line) => line.trim().split(/\s+/)[0])
      .filter((name) => name && /^\w+$/.test(name) && name.toUpperCase() !== "PRIMARY");
    tables.push({ table: match[1], columns });
  }
  return tables;
}
