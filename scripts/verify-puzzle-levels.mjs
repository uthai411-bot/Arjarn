// Verifies every puzzle level in Grades 5–12 before it can ship.
// Run:  npm run verify:puzzle            (all grades)
//       npm run verify:puzzle -- g7      (one grade)
//
// For each level this proves:
//   1. Structure: ids, 5 levels per island, rising difficulty, boss last, bilingual text,
//      at least 4 rounds, every round has a bilingual prompt and explanation.
//   2. Rounds are well formed: choice — 2+ distinct options and the answer in range;
//      input — a non-empty answer; order — 3+ distinct items.
//   3. Every round with `py` is computed for real: that Python program's output equals the
//      round's answer (choice: the option text; input: the answer; order: items one per line).
//      The report shows how many rounds are machine-checked this way.
import { loadPyodide } from "pyodide";
import { GRADE_ISLANDS } from "../src/lib/game/grades/all.ts";
import { normalizeAnswer } from "../src/lib/game/puzzleLevels.ts";
import { islandProblems, lineOk } from "./level-checks.mjs";

const only = process.argv[2];
const py = await loadPyodide();

function runPy(src) {
  let out = "";
  py.setStdout({ batched: (s) => (out += s + "\n") });
  try {
    py.runPython(src);
  } finally {
    py.setStdout({});
  }
  return out.replace(/\s+$/, "");
}

let total = 0;
let failed = 0;
let rounds = 0;
let computed = 0;
const levelIds = new Set();

for (const [gradeId, islands] of Object.entries(GRADE_ISLANDS)) {
  if (only && gradeId !== only) continue;
  for (const island of islands) {
    if (island.kind !== "puzzle") continue;
    console.log(`\n${island.emoji} ${gradeId} ${island.title.en} (${island.id})`);
    const islandP = islandProblems(gradeId, island, levelIds);
    if (islandP.length) {
      failed++;
      islandP.forEach((m) => console.log("       - " + m));
    }
    for (const level of island.levels) {
      total++;
      const p = [];
      let checked = 0;
      if (!level.learn) p.push("needs a learn card");
      if (level.rounds.length < 4) p.push(`has ${level.rounds.length} rounds, needs at least 4`);
      level.rounds.forEach((r, i) => {
        const at = `round ${i + 1}`;
        rounds++;
        if (!lineOk(r.prompt)) p.push(`${at}: prompt needs en and th`);
        if (!lineOk(r.explain)) p.push(`${at}: explain needs en and th`);
        if (r.hint && !lineOk(r.hint)) p.push(`${at}: hint needs en and th`);
        let expected;
        if (r.kind === "choice") {
          if (r.options.length < 2) p.push(`${at}: needs 2+ options`);
          if (new Set(r.options).size !== r.options.length) p.push(`${at}: duplicate options`);
          if (!(r.answer >= 0 && r.answer < r.options.length)) p.push(`${at}: answer out of range`);
          expected = r.options[r.answer];
        } else if (r.kind === "input") {
          if (!normalizeAnswer(r.answer, r.exact)) p.push(`${at}: empty answer`);
          expected = r.answer;
        } else if (r.kind === "order") {
          if (r.items.length < 3) p.push(`${at}: needs 3+ items`);
          if (new Set(r.items).size !== r.items.length) p.push(`${at}: duplicate items`);
          expected = r.items.join("\n");
        } else p.push(`${at}: unknown kind ${r.kind}`);
        if (r.py) {
          try {
            const got = runPy(r.py);
            const same =
              r.kind === "input" ? normalizeAnswer(got, r.exact) === normalizeAnswer(expected, r.exact) : got === expected;
            if (!same) p.push(`${at}: py prints ${JSON.stringify(got)} but the answer is ${JSON.stringify(expected)}`);
            else checked++;
          } catch (e) {
            p.push(`${at}: py crashed: ${String(e).split("\n").slice(-2).join(" ")}`);
          }
        }
      });
      computed += checked;
      const ok = p.length === 0;
      if (!ok) failed++;
      console.log(`${ok ? "ok  " : "FAIL"} ${level.id.padEnd(30)} diff ${level.difficulty}  rounds ${level.rounds.length}  computed ${checked}`);
      p.forEach((m) => console.log("       - " + m));
    }
  }
}

console.log(
  total === 0
    ? "\nNo puzzle levels yet."
    : failed
      ? `\n${failed} problem(s).`
      : `\nAll ${total} puzzle levels verified (${computed} of ${rounds} rounds computed by Python).`,
);
process.exit(failed ? 1 : 0);
