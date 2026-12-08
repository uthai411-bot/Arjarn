// Verifies every code level (Python / SQL / HTML) in Grades 5–12 before it can ship.
// Run:  npm run verify:code            (all grades)
//       npm run verify:code -- g7      (one grade)
//
// For each level this proves, by running real Python (Pyodide) through the same harness
// the browser uses (src/lib/game/python/harness.ts):
//   1. Structure: ids, 5 levels per island, rising difficulty, boss last, bilingual text,
//      3 hints, at least 3 tests (2 for SQL), requirement labels.
//   2. The reference answer has no syntax error, meets every mustUse / mustNotUse rule,
//      passes every test, and fits in optimalLines.
//   3. The starter code does NOT pass (syntax error, missing requirement or failing test).
//   4. Every `wrongs` sample fails at least one check — the tests really tell right from wrong.
//   5. ▶ Run with the sample input works on the reference (no crash).
import { loadPyodide } from "pyodide";
import { GRADE_ISLANDS } from "../src/lib/game/grades/all.ts";
import { PY_HARNESS } from "../src/lib/game/python/harness.ts";
import { islandProblems, lineOk } from "./level-checks.mjs";

const STEP_LIMIT = 2_000_000;
const only = process.argv[2];

const py = await loadPyodide();

function judge(level, code, runOnly) {
  const payload = {
    mode: level.mode,
    code,
    setup: level.setup,
    tests: level.tests,
    mustUse: (level.mustUse ?? []).map((r) => r.key),
    mustNotUse: (level.mustNotUse ?? []).map((r) => r.key),
    runOnly,
    stepLimit: STEP_LIMIT,
  };
  py.globals.set("PAYLOAD_JSON", JSON.stringify(payload));
  return JSON.parse(py.runPython(PY_HARNESS));
}

function failures(r) {
  const f = [];
  if (r.syntaxError) f.push(`syntax error line ${r.syntaxError.line}: ${r.syntaxError.msg}`);
  if (r.missing.length) f.push(`missing ${r.missing.join(", ")}`);
  if (r.forbidden.length) f.push(`uses forbidden ${r.forbidden.join(", ")}`);
  r.tests.forEach((t, i) => {
    if (!t.pass) f.push(`test ${i + 1} fails${t.error ? `: ${t.error}` : ""}${t.expected !== undefined ? ` (expected ${JSON.stringify(t.expected)}, got ${JSON.stringify(t.got)})` : ""}`);
  });
  return f;
}

let total = 0;
let failed = 0;
const levelIds = new Set();

for (const [gradeId, islands] of Object.entries(GRADE_ISLANDS)) {
  if (only && gradeId !== only) continue;
  for (const island of islands) {
    if (island.kind !== "code") continue;
    console.log(`\n${island.emoji} ${gradeId} ${island.title.en} (${island.id})`);
    const islandP = islandProblems(gradeId, island, levelIds);
    if (islandP.length) {
      failed++;
      islandP.forEach((m) => console.log("       - " + m));
    }
    for (const level of island.levels) {
      total++;
      const t0 = Date.now();
      const p = [];
      if (!lineOk(level.task)) p.push("task needs en and th");
      if (level.hints?.length !== 3 || !level.hints.every(lineOk)) p.push("needs 3 bilingual hints");
      const minTests = level.mode === "sql" ? 2 : 3;
      if (level.tests.length < minTests) p.push(`needs at least ${minTests} tests`);
      for (const r of [...(level.mustUse ?? []), ...(level.mustNotUse ?? [])]) if (!lineOk(r.label)) p.push(`requirement ${r.key} label needs en and th`);
      level.tests.forEach((t, i) => {
        if ((t.kind === "assert" || t.kind === "html") && !lineOk(t.label)) p.push(`test ${i + 1} label needs en and th`);
        if (level.mode === "python" && (t.kind === "rows" || t.kind === "html")) p.push(`test ${i + 1}: ${t.kind} test in a python level`);
        if (level.mode === "sql" && t.kind !== "rows") p.push(`test ${i + 1}: SQL levels use rows tests`);
        if (level.mode === "html" && t.kind !== "html") p.push(`test ${i + 1}: HTML levels use html tests`);
      });

      const ref = judge(level, level.reference);
      const refFail = failures(ref);
      if (refFail.length) p.push("reference: " + refFail.join("; "));
      if (level.optimalLines !== undefined && ref.lines > level.optimalLines)
        p.push(`reference has ${ref.lines} lines, optimalLines is ${level.optimalLines}`);

      const starter = judge(level, level.starter);
      if (!failures(starter).length) p.push("starter code already passes");

      (level.wrongs ?? []).forEach((w, i) => {
        if (!failures(judge(level, w)).length) p.push(`wrong sample ${i + 1} passes every check`);
      });

      if (level.mode !== "html") {
        const run = judge(level, level.reference, { stdin: level.sampleInput });
        if (run.error) p.push(`▶ Run on reference crashes: ${run.error.type}: ${run.error.msg}`);
      }

      const ok = p.length === 0;
      if (!ok) failed++;
      console.log(
        `${ok ? "ok  " : "FAIL"} ${level.id.padEnd(30)} diff ${level.difficulty}  tests ${String(level.tests.length).padStart(2)}  lines ${ref.lines}${level.optimalLines !== undefined ? `/${level.optimalLines}` : ""}  wrongs ${(level.wrongs ?? []).length}  (${Date.now() - t0} ms)`,
      );
      p.forEach((m) => console.log("       - " + m));
    }
  }
}

console.log(total === 0 ? "\nNo code levels yet." : failed ? `\n${failed} problem(s).` : `\nAll ${total} code levels verified.`);
process.exit(failed ? 1 : 0);
