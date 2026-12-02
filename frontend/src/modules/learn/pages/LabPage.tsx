import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Link as RouterLink, useSearchParams } from "react-router-dom";
import { ArrowRight, BookOpen, CheckCircle2, Circle, Lightbulb, Play, RotateCcw, XCircle } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  ButtonBase,
  Card,
  Chip,
  fonts,
  Link,
  MuiButton,
  SectionCard,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
  useTranslation,
} from "@bridgelyn/maya-kit";

import {
  learnApi,
  type LabData,
  type LabExercise,
  type LabExerciseKind,
  type PythonExercise,
} from "../api/learn";
import { levelLabel } from "../components/labels";
import { checkSql, parseSchema, pyRepr, pythonPassed, type SqlVerdict } from "../lab/check";
import {
  createPythonRunner,
  createSqlRunner,
  type PythonRunResult,
  type RunOutcome,
  type SqlRunResult,
} from "../lab/runner";

const SHOWN_ROWS = 50;
const DRAFT_KEY = "bridgelyn.lab.";

function loadDraft(slug: string): string | null {
  try {
    return window.localStorage.getItem(DRAFT_KEY + slug);
  } catch {
    return null;
  }
}

function saveDraft(slug: string, code: string): void {
  try {
    window.localStorage.setItem(DRAFT_KEY + slug, code);
  } catch {
    // Private mode or storage full: drafts are a convenience only.
  }
}

type Outcome =
  | { kind: "python"; run: RunOutcome<PythonRunResult> }
  | { kind: "sql"; run: RunOutcome<SqlRunResult>; verdict: SqlVerdict | null };

/** The code box: monospace, no autocorrect, Tab indents (Esc then Tab leaves). */
function CodeEditor({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  const { t } = useTranslation("learn");
  const escaped = useRef(false);
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      escaped.current = true;
      return;
    }
    const area = event.target;
    if (event.key === "Tab" && !event.shiftKey && !escaped.current && area instanceof HTMLTextAreaElement) {
      event.preventDefault();
      const { selectionStart, selectionEnd } = area;
      const next = `${value.slice(0, selectionStart)}    ${value.slice(selectionEnd)}`;
      onChange(next);
      requestAnimationFrame(() => area.setSelectionRange(selectionStart + 4, selectionStart + 4));
      return;
    }
    escaped.current = false;
  };
  return (
    <TextField
      label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={onKeyDown}
      multiline
      minRows={8}
      fullWidth
      helperText={t("Tab indents. Press Esc, then Tab, to move on.")}
      slotProps={{
        htmlInput: {
          spellCheck: false,
          autoCapitalize: "off",
          autoCorrect: "off",
          autoComplete: "off",
          sx: { fontFamily: fonts.mono, fontSize: { xs: 16, sm: 14 }, lineHeight: 1.55, whiteSpace: "pre", overflowX: "auto" },
        },
      }}
    />
  );
}

function PythonResults({ exercise, outcome }: { exercise: PythonExercise; outcome: RunOutcome<PythonRunResult> }) {
  const { t } = useTranslation("learn");
  if (outcome.status === "timeout") {
    return <Alert severity="warning">{t("Your code took too long and was stopped. Is there a loop that never ends?")}</Alert>;
  }
  if (outcome.status === "crashed") {
    return <Alert severity="error">{t("Couldn't start the lab in this browser. Check your connection and try again.")}</Alert>;
  }
  const { error, cases, output } = outcome.result;
  const passed = cases.filter((c) => c.ok).length;
  return (
    <Stack spacing={1.5}>
      {error ? (
        <Alert severity="error" sx={{ "& .MuiAlert-message": { wordBreak: "break-word" } }}>
          {error.kind === "missing"
            ? t("Define a function called {{name}}.", { name: error.name })
            : error.kind !== "internal" && error.line
              ? t("Line {{line}}: {{message}}", { line: error.line, message: error.message })
              : error.message}
        </Alert>
      ) : null}
      {cases.length ? (
        <Box component="ul" sx={{ m: 0, p: 0, listStyle: "none" }} aria-label={t("Tests")}>
          {exercise.cases.map((test, i) => {
            const got = cases[i];
            const ok = got?.ok ?? false;
            return (
              <Box component="li" key={i} sx={{ display: "flex", gap: 1, alignItems: "flex-start", py: 0.5 }}>
                <Box sx={{ color: ok ? "success.main" : "error.main", mt: "2px", flexShrink: 0 }}>
                  {ok ? <CheckCircle2 size={18} aria-hidden /> : <XCircle size={18} aria-hidden />}
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontFamily: fonts.mono, fontSize: 13, wordBreak: "break-word" }}>
                    {exercise.function}({test.args.map(pyRepr).join(", ")}) → {pyRepr(test.expect)}
                  </Typography>
                  {!ok && got ? (
                    <Typography variant="caption" color="text.secondary" sx={{ fontFamily: fonts.mono, wordBreak: "break-word" }}>
                      {t("got {{value}}", { value: got.got })}
                    </Typography>
                  ) : null}
                </Box>
              </Box>
            );
          })}
        </Box>
      ) : null}
      {!error && cases.length && passed < cases.length ? (
        <Alert severity="info">{t("Not yet: {{passed}} of {{total}} tests pass.", { passed, total: cases.length })}</Alert>
      ) : null}
      {output ? (
        <Box>
          <Typography component="h3" sx={{ fontWeight: 800, fontSize: 14, mb: 0.5 }}>
            {t("Output")}
          </Typography>
          <Box
            component="pre"
            sx={{ m: 0, p: 1.5, borderRadius: 2, bgcolor: "action.hover", fontFamily: fonts.mono, fontSize: 13, overflowX: "auto", maxHeight: 240 }}
          >
            {output}
          </Box>
        </Box>
      ) : null}
    </Stack>
  );
}

function SqlResults({ outcome, verdict }: { outcome: RunOutcome<SqlRunResult>; verdict: SqlVerdict | null }) {
  const { t } = useTranslation("learn");
  if (outcome.status === "timeout") {
    return <Alert severity="warning">{t("Your code took too long and was stopped. Is there a loop that never ends?")}</Alert>;
  }
  if (outcome.status === "crashed") {
    return <Alert severity="error">{t("Couldn't start the lab in this browser. Check your connection and try again.")}</Alert>;
  }
  const result = outcome.result;
  let message: string | null = null;
  if (verdict && !verdict.ok) {
    if (verdict.reason === "columns") message = t("Expected {{expected}} columns, got {{got}}.", verdict);
    else if (verdict.reason === "rows") message = t("Expected {{expected}} rows, got {{got}}.", verdict);
    else if (verdict.reason === "order") message = t("The right rows, in the wrong order. Check your ORDER BY.");
    else if (verdict.reason === "values") message = t("Some values don't match. Re-read the question and try again.");
  }
  return (
    <Stack spacing={1.5}>
      {result.error ? (
        <Alert severity="error" sx={{ "& .MuiAlert-message": { wordBreak: "break-word" } }}>
          {result.error}
        </Alert>
      ) : null}
      {message ? <Alert severity="info">{message}</Alert> : null}
      {!result.error ? (
        result.columns.length ? (
          <Box>
            <Box sx={{ overflowX: "auto", border: "1px solid", borderColor: "divider", borderRadius: 2 }}>
              <Box component="table" sx={{ borderCollapse: "collapse", width: "100%", fontSize: 13, "& th, & td": { px: 1.25, py: 0.75, textAlign: "left", borderBottom: "1px solid", borderColor: "divider", whiteSpace: "nowrap" } }}>
                <thead>
                  <tr>
                    {result.columns.map((column, i) => (
                      <Box component="th" key={i} sx={{ fontWeight: 800 }}>
                        {column}
                      </Box>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.rows.slice(0, SHOWN_ROWS).map((row, r) => (
                    <tr key={r}>
                      {row.map((value, c) => (
                        <td key={c}>{value === null ? "NULL" : String(value)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </Box>
            </Box>
            {result.total > SHOWN_ROWS ? (
              <Typography variant="caption" color="text.secondary">
                {t("Showing {{shown}} of {{total}} rows", { shown: SHOWN_ROWS, total: result.total })}
              </Typography>
            ) : null}
          </Box>
        ) : (
          <Typography variant="body2" color="text.secondary">
            {t("No rows returned.")}
          </Typography>
        )
      ) : null}
    </Stack>
  );
}

function ExerciseList({
  items,
  current,
  completed,
  onPick,
}: {
  items: LabExercise[];
  current: string;
  completed: Set<string>;
  onPick: (slug: string) => void;
}) {
  const { t } = useTranslation("learn");
  return (
    <Box component="nav" aria-label={t("Exercises")}>
      <Typography component="h2" sx={{ fontWeight: 800, fontSize: 15, mb: 1 }}>
        {t("Exercises")}
      </Typography>
      <Box component="ol" sx={{ m: 0, p: 0, listStyle: "none", display: "grid", gap: 0.5, maxHeight: { xs: 232, md: "none" }, overflowY: "auto" }}>
        {items.map((exercise) => {
          const active = exercise.slug === current;
          const done = completed.has(exercise.slug);
          return (
            <li key={exercise.slug}>
              <ButtonBase
                onClick={() => onPick(exercise.slug)}
                aria-current={active ? "true" : undefined}
                sx={{
                  width: "100%",
                  minHeight: 44,
                  px: 1.25,
                  py: 0.75,
                  borderRadius: 2,
                  justifyContent: "flex-start",
                  gap: 1,
                  textAlign: "left",
                  bgcolor: active ? "action.selected" : "transparent",
                  "&:hover": { bgcolor: "action.hover" },
                }}
              >
                <Box sx={{ color: done ? "success.main" : "text.disabled", display: "flex", flexShrink: 0 }}>
                  {done ? <CheckCircle2 size={18} aria-hidden /> : <Circle size={18} aria-hidden />}
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontSize: 14, fontWeight: active ? 800 : 600 }}>{exercise.title}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {levelLabel(t, exercise.level)}
                    {done ? ` · ${t("Solved")}` : ""}
                  </Typography>
                </Box>
              </ButtonBase>
            </li>
          );
        })}
      </Box>
    </Box>
  );
}

type Runners = { python?: ReturnType<typeof createPythonRunner>; sql?: ReturnType<typeof createSqlRunner> };

/** One exercise: prompt, editor, run and check. Keyed by slug, so its state resets per exercise. */
function ExercisePanel({
  exercise,
  seed,
  runners,
  solvedBefore,
  next,
  onSolved,
  onNext,
}: {
  exercise: LabExercise;
  seed: string;
  runners: { current: Runners };
  solvedBefore: boolean;
  next: LabExercise | null;
  onSolved: (slug: string) => void;
  onNext: () => void;
}) {
  const { t } = useTranslation("learn");
  const [code, setCode] = useState(() => loadDraft(exercise.slug) ?? exercise.starter);
  const [hint, setHint] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loadingRuntime, setLoadingRuntime] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [solved, setSolved] = useState<{ xp: number } | null>(null);
  const schema = useMemo(() => (exercise.kind === "sql" ? parseSchema(seed) : []), [exercise.kind, seed]);

  const edit = (value: string) => {
    setCode(value);
    saveDraft(exercise.slug, value);
  };

  const markSolved = async () => {
    try {
      const receipt = await learnApi.completeLab(exercise.slug);
      setSolved({ xp: receipt.xp_awarded });
    } catch {
      setSolved({ xp: 0 });
    }
    onSolved(exercise.slug);
  };

  const runCode = async () => {
    setBusy(true);
    setOutcome(null);
    setSolved(null);
    try {
      if (exercise.kind === "python") {
        const runner = (runners.current.python ??= createPythonRunner());
        setLoadingRuntime(true);
        await runner.warmUp().catch(() => undefined);
        setLoadingRuntime(false);
        const run = await runner
          .run({ code, function: exercise.function, cases: exercise.cases })
          .catch((): RunOutcome<PythonRunResult> => ({ status: "crashed" }));
        setOutcome({ kind: "python", run });
        if (run.status === "done" && pythonPassed(run.result, exercise)) await markSolved();
      } else {
        const runner = (runners.current.sql ??= createSqlRunner());
        setLoadingRuntime(true);
        await runner.warmUp().catch(() => undefined);
        setLoadingRuntime(false);
        const run = await runner
          .run({ seed, sql: code })
          .catch((): RunOutcome<SqlRunResult> => ({ status: "crashed" }));
        const verdict = run.status === "done" ? checkSql(run.result, exercise) : null;
        setOutcome({ kind: "sql", run, verdict });
        if (verdict?.ok) await markSolved();
      }
    } finally {
      setLoadingRuntime(false);
      setBusy(false);
    }
  };

  const showTests = !(outcome?.kind === "python" && outcome.run.status === "done" && outcome.run.result.cases.length);

  return (
    <SectionCard title={exercise.title} subtitle={levelLabel(t, exercise.level)}>
      <Stack spacing={2}>
        {solvedBefore ? (
          <Chip color="success" variant="outlined" icon={<CheckCircle2 size={16} />} label={t("Solved")} sx={{ alignSelf: "flex-start" }} />
        ) : null}
        <Typography>{exercise.prompt}</Typography>
        {exercise.concept ? (
          <Link
            component={RouterLink}
            to={`/learn/lessons/${exercise.concept.slug}`}
            sx={{ display: "inline-flex", alignItems: "center", gap: 0.75, fontWeight: 700, minHeight: 44, alignSelf: "flex-start" }}
          >
            <BookOpen size={16} aria-hidden />
            {t("Learn this first: {{title}}", { title: exercise.concept.title })}
          </Link>
        ) : null}

        {exercise.kind === "python" && showTests ? (
          <Box>
            <Typography component="h3" sx={{ fontWeight: 800, fontSize: 14, mb: 0.5 }}>
              {t("Tests")}
            </Typography>
            <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
              {exercise.cases.map((test, i) => (
                <Typography component="li" key={i} sx={{ fontFamily: fonts.mono, fontSize: 13, wordBreak: "break-word" }}>
                  {exercise.function}({test.args.map(pyRepr).join(", ")}) → {pyRepr(test.expect)}
                </Typography>
              ))}
            </Box>
          </Box>
        ) : null}
        {exercise.kind === "sql" ? (
          <Box component="details" sx={{ "& summary": { cursor: "pointer", fontWeight: 800, fontSize: 14, minHeight: 44, display: "flex", alignItems: "center" } }}>
            <summary>{t("Tables")}</summary>
            <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
              {schema.map((table) => (
                <Typography component="li" key={table.table} sx={{ fontFamily: fonts.mono, fontSize: 13, wordBreak: "break-word" }}>
                  {table.table}({table.columns.join(", ")})
                </Typography>
              ))}
            </Box>
          </Box>
        ) : null}

        <CodeEditor value={code} onChange={edit} label={exercise.kind === "python" ? t("Your code") : t("Your query")} />

        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <MuiButton variant="contained" onClick={() => void runCode()} disabled={busy} startIcon={<Play size={16} />} sx={{ minHeight: 44 }}>
            {busy ? t("Running…") : t("Run and check")}
          </MuiButton>
          <MuiButton variant="text" onClick={() => edit(exercise.starter)} startIcon={<RotateCcw size={16} />} sx={{ minHeight: 44 }}>
            {t("Reset code")}
          </MuiButton>
          <MuiButton variant="text" onClick={() => setHint((v) => !v)} startIcon={<Lightbulb size={16} />} sx={{ minHeight: 44 }}>
            {hint ? t("Hide hint") : t("Show hint")}
          </MuiButton>
        </Box>
        {hint ? (
          <Alert severity="info" icon={<Lightbulb size={18} />}>
            {exercise.hint}
          </Alert>
        ) : null}
        {loadingRuntime ? (
          <Typography variant="body2" color="text.secondary" role="status">
            {exercise.kind === "python" ? t("Loading Python… the first time takes a few seconds.") : t("Loading SQL…")}
          </Typography>
        ) : null}

        {solved ? (
          <Alert
            severity="success"
            action={
              next ? (
                <MuiButton color="inherit" endIcon={<ArrowRight size={16} />} onClick={onNext} sx={{ minHeight: 44 }}>
                  {t("Next exercise")}
                </MuiButton>
              ) : undefined
            }
          >
            {solved.xp ? t("Solved! +{{xp}} XP", { xp: solved.xp }) : t("Solved!")}
          </Alert>
        ) : null}

        {outcome?.kind === "python" && exercise.kind === "python" ? <PythonResults exercise={exercise} outcome={outcome.run} /> : null}
        {outcome?.kind === "sql" ? <SqlResults outcome={outcome.run} verdict={outcome.verdict} /> : null}
      </Stack>
    </SectionCard>
  );
}

/**
 * The practice lab (ADR-031): Python and SQL exercises that run in the
 * learner's browser, checked instantly. Solving one earns a little XP once.
 */
export function LabPage() {
  const { t } = useTranslation("learn");
  const [params, setParams] = useSearchParams();
  const tab: LabExerciseKind = params.get("tab") === "sql" ? "sql" : "python";
  const [data, setData] = useState<LabData | null>(null);
  const [failed, setFailed] = useState(false);
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const runners = useRef<Runners>({});

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    learnApi
      .lab()
      .then((lab) => {
        if (!live) return;
        setData(lab);
        setCompleted(new Set(lab.completed));
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [attempt]);

  useEffect(() => {
    const current = runners.current;
    return () => {
      current.python?.reset();
      current.sql?.reset();
    };
  }, []);

  const retry = () => {
    setFailed(false);
    setAttempt((n) => n + 1);
  };

  const items = useMemo(() => data?.exercises.filter((e) => e.kind === tab) ?? [], [data, tab]);
  const requested = params.get("exercise");
  const exercise = items.find((e) => e.slug === requested) ?? items[0] ?? null;
  const next = exercise ? (items[items.indexOf(exercise) + 1] ?? null) : null;

  const pick = (slug: string | null, kind: LabExerciseKind = tab) => {
    const nextParams = new URLSearchParams(params);
    nextParams.set("tab", kind);
    if (slug) nextParams.set("exercise", slug);
    else nextParams.delete("exercise");
    setParams(nextParams, { replace: true });
  };

  return (
    <DashboardShell
      title={t("Practice lab")}
      description={t("Write and run Python and SQL in your browser. Solve exercises to earn XP.")}
    >
      <Stack spacing={2}>
        <Link component={RouterLink} to="/learn" sx={{ fontWeight: 700, alignSelf: "flex-start", minHeight: 44, display: "inline-flex", alignItems: "center" }}>
          {t("Back to Learn")}
        </Link>
        <Tabs
          value={tab}
          onChange={(_, value: LabExerciseKind) => pick(null, value)}
          aria-label={t("Practice lab")}
          sx={{ minHeight: 44, "& .MuiTab-root": { minHeight: 44, fontWeight: 700 } }}
        >
          <Tab value="python" label={t("Python")} />
          <Tab value="sql" label={t("SQL")} />
        </Tabs>

        {failed ? (
          <Alert
            severity="error"
            action={
              <MuiButton color="inherit" onClick={retry} sx={{ minHeight: 44 }}>
                {t("Try again")}
              </MuiButton>
            }
          >
            {t("Couldn't load the lab.")}
          </Alert>
        ) : !data || !exercise ? (
          <Skeleton variant="rounded" height={360} />
        ) : (
          <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "260px minmax(0, 1fr)" }, alignItems: "start" }}>
            <Card sx={{ p: 1.5 }}>
              <ExerciseList items={items} current={exercise.slug} completed={completed} onPick={(slug) => pick(slug)} />
            </Card>
            <ExercisePanel
              key={exercise.slug}
              exercise={exercise}
              seed={data.seed}
              runners={runners}
              solvedBefore={completed.has(exercise.slug)}
              next={next}
              onSolved={(slug) => setCompleted((current) => new Set(current).add(slug))}
              onNext={() => next && pick(next.slug)}
            />
          </Box>
        )}
      </Stack>
    </DashboardShell>
  );
}
