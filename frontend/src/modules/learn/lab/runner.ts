import type { SqlCell } from "../api/learn";

/**
 * Practice-lab runtimes (ADR-031). Learners' code runs in web workers served
 * from public/lab/: Python in Pyodide and SQL in sql.js. A run that takes too
 * long terminates its worker, and the next run starts a fresh one.
 */

export type PythonError =
  | { kind: "syntax" | "exception"; line: number | null; message: string }
  | { kind: "missing"; name: string }
  | { kind: "internal"; message: string };

export interface PythonRunResult {
  output: string;
  error: PythonError | null;
  cases: { ok: boolean; got: string; line?: number | null }[];
}

export interface SqlRunResult {
  columns: string[];
  rows: SqlCell[][];
  total: number;
  error: string | null;
}

export type RunOutcome<T> = { status: "done"; result: T } | { status: "timeout" } | { status: "crashed" };

interface WorkerMessage {
  type: "ready" | "failed" | "result";
  id?: number;
  message?: string;
  result?: unknown;
}

export class LabRunner<Request extends object, Result> {
  private worker: Worker | null = null;
  private ready: Promise<void> | null = null;
  private nextId = 1;
  private readonly pending = new Map<number, (outcome: RunOutcome<Result>) => void>();
  private readonly create: () => Worker;
  private readonly timeoutMs: number;

  constructor(create: () => Worker, timeoutMs: number) {
    this.create = create;
    this.timeoutMs = timeoutMs;
  }

  /** Start the runtime; the first call downloads it, so call it early. */
  warmUp(): Promise<void> {
    if (!this.ready) {
      const worker = this.create();
      this.worker = worker;
      this.ready = new Promise<void>((resolve, reject) => {
        worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
          const data = event.data;
          if (data.type === "ready") resolve();
          else if (data.type === "failed") reject(new Error(data.message ?? "failed"));
          else if (data.type === "result" && data.id !== undefined) {
            const settle = this.pending.get(data.id);
            this.pending.delete(data.id);
            settle?.({ status: "done", result: data.result as Result });
          }
        };
        worker.onerror = (event) => {
          reject(new Error(event.message || "worker error"));
          this.reset("crashed");
        };
      }).catch((error: unknown) => {
        this.reset("crashed");
        throw error;
      });
    }
    return this.ready;
  }

  async run(request: Request): Promise<RunOutcome<Result>> {
    await this.warmUp();
    const worker = this.worker;
    if (!worker) return { status: "crashed" };
    const id = this.nextId++;
    return new Promise<RunOutcome<Result>>((resolve) => {
      const timer = window.setTimeout(() => {
        this.pending.delete(id);
        this.reset("crashed");
        resolve({ status: "timeout" });
      }, this.timeoutMs);
      this.pending.set(id, (outcome) => {
        window.clearTimeout(timer);
        resolve(outcome);
      });
      worker.postMessage({ ...request, id });
    });
  }

  /** Stop the worker; any run still waiting ends with `status`. */
  reset(status: "crashed" | "timeout" = "crashed"): void {
    this.worker?.terminate();
    this.worker = null;
    this.ready = null;
    const waiting = [...this.pending.values()];
    this.pending.clear();
    waiting.forEach((settle) => settle({ status }));
  }
}

export interface PythonRequest {
  code: string;
  function: string;
  cases: unknown[];
}

export interface SqlRequest {
  seed: string;
  sql: string;
}

export const createPythonRunner = () =>
  new LabRunner<PythonRequest, PythonRunResult>(
    () => new Worker("/lab/python-worker.mjs", { type: "module", name: "bridgelyn-python" }),
    8000,
  );

export const createSqlRunner = () =>
  new LabRunner<SqlRequest, SqlRunResult>(
    () => new Worker("/lab/sql-worker.js", { name: "bridgelyn-sql" }),
    5000,
  );
