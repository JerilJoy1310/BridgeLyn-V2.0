// Bridgelyn practice lab: runs a learner's SQL with sql.js (SQLite compiled to
// WebAssembly), off the main thread (ADR-031). Every run starts from a fresh
// copy of the sample database, so nothing a learner does can break it.
/* global importScripts, initSqlJs */
importScripts("/lab/sqljs/sql-wasm.js");

const MAX_ROWS = 500;
const ready = initSqlJs({ locateFile: (file) => `/lab/sqljs/${file}` });

ready.then(
  () => self.postMessage({ type: "ready" }),
  (error) => self.postMessage({ type: "failed", message: String(error) }),
);

self.onmessage = async ({ data }) => {
  const SQL = await ready;
  const db = new SQL.Database();
  try {
    db.run(String(data.seed ?? ""));
    const results = db.exec(String(data.sql ?? ""));
    const last = results.length ? results[results.length - 1] : { columns: [], values: [] };
    self.postMessage({
      type: "result",
      id: data.id,
      result: {
        columns: last.columns,
        rows: last.values.slice(0, MAX_ROWS),
        total: last.values.length,
        error: null,
      },
    });
  } catch (error) {
    self.postMessage({
      type: "result",
      id: data.id,
      result: { columns: [], rows: [], total: 0, error: String((error && error.message) || error) },
    });
  } finally {
    db.close();
  }
};
