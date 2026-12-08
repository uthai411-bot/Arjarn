// Verifies every Turing machine level (island kind "turing") before it can ship.
// Run:  npm run verify:turing
//
// For each level this proves, using the same engine as the game (src/lib/game/turingLevels.ts):
//   1. Structure: ids, 5 levels per island, rising difficulty, boss last, bilingual text,
//      3 hints, at least 4 tests, tests fit the tape alphabet, transform tests have an output
//      and decide tests have accept, at least one hidden test.
//   2. The reference is well formed (deterministic, known states/symbols), passes every test
//      within the step limit, and has exactly optimalRules rules (so 3 stars is achievable).
//   3. The starter and every `wrongs` machine fail at least one test.
//   4. Minimality: an exhaustive search looks for ANY machine with fewer rules that passes every
//      test. The search builds machines lazily (a rule is chosen only when a test first needs
//      it, states are numbered in order of first use), so it covers every possible table up to
//      renaming. If it finds one, the level fails (optimalRules is too high). If the search
//      finishes, optimalRules is proven minimal for these tests; if it exceeds the node budget,
//      the report says "not proven" (the optimum is still achievable by the reference).
import { GRADE_ISLANDS } from "../src/lib/game/grades/all.ts";
import {
  BLANK,
  DEFAULT_STEP_LIMIT,
  checkMachine,
  cloneConfig,
  formatRule,
  haltStates,
  initialConfig,
  isHalting,
  NO,
  readCell,
  ruleKey,
  statusOf,
  stepTm,
  tapeString,
  testPasses,
} from "../src/lib/game/turingLevels.ts";
import { islandProblems, lineOk } from "./level-checks.mjs";

const NODE_BUDGET = 4_000_000;
/** Wall-clock cap per level for the minimality search; past it the result is "not proven". */
const TIME_BUDGET_MS = Number(process.env.TM_SEARCH_MS) || 30_000;

let total = 0;
let failed = 0;
const levelIds = new Set();

class Budget extends Error {}

/** Sound infinite-loop detection, called before `rule` is applied to cfg. True means the
 *  machine can never halt from here, so the branch can be dropped.
 *    - Runaway: the head is on a blank beyond the written part of the tape and moves further
 *      out (whatever it writes, every cell ahead is still blank). While that continues, what
 *      happens depends only on the state, so a state seen twice in one such run repeats forever.
 *    - Repeat: the exact configuration (state, head, tape) has been seen before in this run. */
function loops(cfg, rule) {
  // lo..hi covers every cell ever written (a superset of the non-blank cells), kept
  // incrementally because this runs before every step.
  if (cfg.lo === undefined) {
    const keys = [...cfg.tape.keys()];
    cfg.lo = keys.length ? Math.min(...keys) : 0;
    cfg.hi = keys.length ? Math.max(...keys) : -1;
  }
  const { lo, hi } = cfg;
  if (rule.write !== BLANK) {
    if (cfg.head < cfg.lo) cfg.lo = cfg.head;
    if (cfg.head > cfg.hi) cfg.hi = cfg.head;
  }
  const out = rule.read === BLANK && ((rule.move === "R" && cfg.head > hi) || (rule.move === "L" && cfg.head < lo));
  if (out) {
    const tag = rule.move + cfg.state;
    if (cfg.run?.includes("|" + tag + "|")) return true;
    cfg.run = (cfg.run ?? "|") + tag + "|";
  } else cfg.run = undefined;
  if (cfg.steps >= 16 && hi - lo <= 40) {
    let t = "";
    for (let i = lo; i <= hi; i++) t += cfg.tape.get(i) ?? BLANK;
    const k = cfg.state + "@" + (cfg.head - lo) + ":" + t;
    cfg.seen ??= new Set();
    if (cfg.seen.has(k)) return true;
    cfg.seen.add(k);
  }
  return false;
}

/** Search for a machine with at most `maxRules` rules that passes every test. */
function searchSmaller(level, maxRules) {
  const tests = level.tests;
  const stepLimit = level.stepLimit ?? DEFAULT_STEP_LIMIT;
  const symbols = [...level.symbols, BLANK];
  const halts = haltStates(level.goal);
  const table = new Map();
  const forbidden = new Set(); // keys decided "no rule" (decide levels: stuck = reject)
  let nodes = 0;
  let nStates = 1;

  const finish = (ti, status) => {
    const r = { status: status === "running" ? "stuck" : status, tape: "" };
    return level.goal === "decide" ? testPasses(level, tests[ti], r) : false;
  };

  const deadline = Date.now() + TIME_BUDGET_MS;
  function explore(ti, cfg) {
    if (++nodes > NODE_BUDGET || (nodes % 256 === 0 && Date.now() > deadline)) throw new Budget();
    for (;;) {
      const st = statusOf(cfg);
      if (st !== "running") {
        const res = { status: st, tape: tapeString(cfg) };
        if (!testPasses(level, tests[ti], res)) return null;
        ti++;
        if (ti === tests.length) return [...table.values()];
        cfg = initialConfig(tests[ti].input, level.states[0]);
        continue;
      }
      if (cfg.steps >= stepLimit) return null;
      const key = ruleKey(cfg.state, readCell(cfg));
      if (table.has(key)) {
        if (loops(cfg, table.get(key))) return null;
        stepTm(cfg, table);
        continue;
      }
      // No rule yet for (state, read): either leave it missing (stuck) or choose one.
      if (forbidden.has(key)) {
        if (!finish(ti, "stuck")) return null;
        ti++;
        if (ti === tests.length) return [...table.values()];
        cfg = initialConfig(tests[ti].input, level.states[0]);
        continue;
      }
      if (level.goal === "decide" && finish(ti, "stuck") && ti + 1 <= tests.length) {
        forbidden.add(key);
        const found = ti + 1 === tests.length ? [...table.values()] : explore(ti + 1, initialConfig(tests[ti + 1].input, level.states[0]));
        forbidden.delete(key);
        if (found) return found;
      }
      if (table.size >= maxRules) return null;
      // NO is the same as a missing rule (already tried above), so it is never chosen here.
      const nexts = [...level.states.slice(0, nStates)];
      const canNew = nStates < level.states.length;
      if (canNew) nexts.push(level.states[nStates]);
      nexts.push(...halts.filter((h) => h !== NO));
      const [state, read] = [cfg.state, readCell(cfg)];
      for (const write of symbols) {
        for (const move of ["L", "R"]) {
          for (const next of nexts) {
            // After halting the head position never matters, and on decide levels nor does the tape.
            if (isHalting(next) && (move === "L" || (level.goal === "decide" && write !== symbols[0]))) continue;
            const isNew = canNew && next === level.states[nStates];
            table.set(key, { state, read, write, move, next });
            if (isNew) nStates++;
            const c = cloneConfig(cfg);
            c.run = cfg.run;
            c.lo = cfg.lo;
            c.hi = cfg.hi;
            // Repeat detection restarts after each choice. Still sound (a repeat is a repeat), and
            // any endless loop that needs no new rule repeats again after the last choice.
            if (loops(c, table.get(key))) {
              if (isNew) nStates--;
              table.delete(key);
              continue;
            }
            stepTm(c, table);
            const found = explore(ti, c);
            if (isNew) nStates--;
            table.delete(key);
            if (found) return found;
          }
        }
      }
      return null;
    }
  }

  try {
    const found = explore(0, initialConfig(tests[0].input, level.states[0]));
    return { found, complete: true, nodes };
  } catch (e) {
    if (e instanceof Budget) return { found: null, complete: false, nodes };
    throw e;
  }
}


for (const [gradeId, islands] of Object.entries(GRADE_ISLANDS)) {
  for (const island of islands) {
    if (island.kind !== "turing") continue;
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
      if (!level.learn) p.push("needs a learn card");
      if (level.tests.length < 4) p.push("needs at least 4 tests");
      if (!level.tests.some((t) => t.hidden)) p.push("needs at least one hidden test");
      if (level.symbols.includes(BLANK)) p.push("symbols must not list the blank");
      level.tests.forEach((t, i) => {
        if ([...t.input].some((c) => !level.symbols.includes(c))) p.push(`test ${i + 1}: input uses a symbol outside the tape alphabet`);
        if (level.goal === "transform" && typeof t.output !== "string") p.push(`test ${i + 1}: transform tests need an output`);
        if (level.goal === "decide" && typeof t.accept !== "boolean") p.push(`test ${i + 1}: decide tests need accept`);
      });

      const ref = checkMachine(level, level.reference);
      ref.problems.forEach((x) => p.push(`reference: ${x.en}`));
      ref.results.forEach((r, i) => {
        if (!r.pass) p.push(`reference fails test ${i + 1} (${r.result.status}, tape "${r.result.tape}")`);
      });
      if (level.reference.length !== level.optimalRules) p.push(`reference has ${level.reference.length} rules, optimalRules is ${level.optimalRules}`);
      const maxSteps = Math.max(...ref.results.map((r) => r.result.steps));

      const st = checkMachine(level, level.starter);
      if (!st.problems.length && st.results.every((r) => r.pass)) p.push("starter already passes");
      (level.wrongs ?? []).forEach((w, i) => {
        const c = checkMachine(level, w);
        if (!c.problems.length && c.results.every((r) => r.pass)) p.push(`wrong sample ${i + 1} passes every test`);
      });

      const search = searchSmaller(level, level.optimalRules - 1);
      let minimal;
      if (search.found) {
        p.push(`a machine with ${search.found.length} rules passes every test:\n         ${search.found.map(formatRule).join("\n         ")}`);
        minimal = "SMALLER FOUND";
      } else minimal = search.complete ? `minimal: proven (${search.nodes} nodes)` : `minimal: not proven (search stopped at ${search.nodes} nodes)`;

      const ok = p.length === 0;
      if (!ok) failed++;
      console.log(
        `${ok ? "ok  " : "FAIL"} ${level.id.padEnd(28)} diff ${level.difficulty}${level.boss ? " boss" : "     "}  ${level.goal.padEnd(9)} tests ${String(level.tests.length).padStart(2)}  rules ${level.reference.length}/${level.optimalRules}  ≤${maxSteps} steps  wrongs ${(level.wrongs ?? []).length}  ${minimal}  (${Date.now() - t0} ms)`,
      );
      p.forEach((m) => console.log("       - " + m));
    }
  }
}

console.log(total === 0 ? "\nNo Turing levels yet." : failed ? `\n${failed} problem(s).` : `\nAll ${total} Turing levels verified.`);
process.exit(failed ? 1 : 0);
