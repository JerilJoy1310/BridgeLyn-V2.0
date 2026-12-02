// Bridgelyn practice lab: runs a learner's Python with Pyodide, off the main
// thread (ADR-031). The page stops a program that runs too long by terminating
// this worker. Nothing here talks to Bridgelyn's servers.
import { loadPyodide } from "/lab/pyodide/pyodide.mjs";

const HARNESS = String.raw`
import io, json, math, sys, traceback

class _Capped(io.StringIO):
    LIMIT = 20000
    def write(self, text):
        room = self.LIMIT - self.tell()
        if room > 0:
            super().write(text[:room])
        return len(text)

def _same(got, want):
    if isinstance(want, bool) or isinstance(got, bool):
        return isinstance(got, bool) and isinstance(want, bool) and got == want
    if isinstance(want, (int, float)) and isinstance(got, (int, float)):
        return math.isclose(got, want, rel_tol=1e-9, abs_tol=1e-6)
    if isinstance(want, list):
        return isinstance(got, (list, tuple)) and len(got) == len(want) and all(_same(g, w) for g, w in zip(got, want))
    if isinstance(want, dict):
        return isinstance(got, dict) and set(got) == set(want) and all(_same(got[k], want[k]) for k in want)
    return got == want

def _line(exc):
    frames = [f.lineno for f in traceback.extract_tb(exc.__traceback__) if f.filename == "<your code>"]
    return frames[-1] if frames else getattr(exc, "lineno", None)

def _describe(exc):
    return f"{type(exc).__name__}: {exc}" if str(exc) else type(exc).__name__

def _lab_run(source, name, cases_json):
    out = _Capped()
    result = {"output": "", "error": None, "cases": []}
    namespace = {"__name__": "__main__"}
    saved = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = out
    try:
        try:
            exec(compile(source, "<your code>", "exec"), namespace)
        except SyntaxError as exc:
            result["error"] = {"kind": "syntax", "line": exc.lineno, "message": f"SyntaxError: {exc.msg}"}
        except BaseException as exc:
            result["error"] = {"kind": "exception", "line": _line(exc), "message": _describe(exc)}
        else:
            if name:
                function = namespace.get(name)
                if not callable(function):
                    result["error"] = {"kind": "missing", "name": name}
                else:
                    for case in json.loads(cases_json):
                        try:
                            got = function(*case["args"])
                        except BaseException as exc:
                            result["cases"].append({"ok": False, "got": _describe(exc), "line": _line(exc)})
                        else:
                            result["cases"].append({"ok": _same(got, case["expect"]), "got": repr(got)[:300]})
    finally:
        sys.stdout, sys.stderr = saved
    result["output"] = out.getvalue()
    return json.dumps(result)
`;

const ready = loadPyodide({ indexURL: "/lab/pyodide/" }).then((pyodide) => {
  pyodide.runPython(HARNESS);
  return pyodide;
});

ready.then(
  () => self.postMessage({ type: "ready" }),
  (error) => self.postMessage({ type: "failed", message: String(error) }),
);

self.onmessage = async ({ data }) => {
  const pyodide = await ready;
  const run = pyodide.globals.get("_lab_run");
  try {
    const json = run(String(data.code ?? ""), String(data.function ?? ""), JSON.stringify(data.cases ?? []));
    self.postMessage({ type: "result", id: data.id, result: JSON.parse(json) });
  } catch (error) {
    self.postMessage({
      type: "result",
      id: data.id,
      result: { output: "", error: { kind: "internal", message: String(error) }, cases: [] },
    });
  } finally {
    run.destroy();
  }
};
