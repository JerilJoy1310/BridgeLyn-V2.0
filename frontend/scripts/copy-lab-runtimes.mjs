// Copies the practice lab's in-browser runtimes (ADR-031) from node_modules
// into public/lab/, so Python (Pyodide) and SQLite (sql.js) are served from
// Bridgelyn's own origin. Runs before `vite` and `vite build`; the copies are
// git-ignored and rebuilt from the locked npm versions every time.
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const RUNTIMES = [
  {
    from: join(root, "node_modules", "pyodide"),
    to: join(root, "public", "lab", "pyodide"),
    files: ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"],
  },
  {
    from: join(root, "node_modules", "sql.js", "dist"),
    to: join(root, "public", "lab", "sqljs"),
    files: ["sql-wasm.js", "sql-wasm.wasm"],
  },
];

for (const runtime of RUNTIMES) {
  mkdirSync(runtime.to, { recursive: true });
  for (const file of runtime.files) {
    copyFileSync(join(runtime.from, file), join(runtime.to, file));
  }
}
console.log("Lab runtimes copied to public/lab/");
