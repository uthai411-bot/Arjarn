// Verifies the Grade 6 typed-robot ("textrobot") islands and the parser behind them.
// Run:  npm run verify:textrobot
//
// Parser unit checks: every error kind fires on the right line; Python precedence of
// not / and / or holds; runaway loops are "stuck"; events point at their source lines.
//
// Every textrobot level:
//   - structure: ids, 5 levels, difficulty 1..5 never going down, boss last, bilingual text,
//     3 hints, a learn card with an example, 1–3 sane boards, 2+ wrongs
//   - the reference parses, uses every mustUse, solves every board, and has exactly
//     optimalLines lines (blank lines and comments don't count)
//   - the starter does not win (unless it is empty / comment-only: type from scratch)
//   - every wrong program fails (parse error, a failed board, or a missing mustUse)
import { GRADE_ISLANDS } from "../src/lib/game/grades/all.ts";
import {
  countCodeLines,
  evalCond,
  lineOfBlockId,
  missingFeatures,
  parseText,
  runText,
} from "../src/lib/game/textRobot.ts";
import { islandProblems, lineOk } from "./level-checks.mjs";

let failed = 0;

// ─── parser unit checks ─────────────────────────────────────────────────────

const unit = [];
const expectError = (name, src, kind, line) => {
  const r = parseText(src);
  if (r.ok) unit.push(`${name}: parsed, expected a ${kind} error on line ${line}`);
  else if (r.error.kind !== kind || r.error.line !== line)
    unit.push(`${name}: got ${r.error.kind} on line ${r.error.line}, expected ${kind} on line ${line} (${r.error.msg.en})`);
  else if (!lineOk(r.error.msg)) unit.push(`${name}: message needs en and th`);
  return r;
};

const typo = expectError("unknown name", "forward()\nfoward()", "unknown_name", 2);
if (!typo.ok && !typo.error.msg.en.includes("forward()")) unit.push("unknown name: no 'did you mean forward()?'");
const caps = expectError("capital letter", "Forward()", "unknown_name", 1);
if (!caps.ok && !caps.error.msg.en.includes("forward()")) unit.push("capital letter: no suggestion");
expectError("swapped letters", "\nrigth()", "unknown_name", 2);
expectError("missing ()", "forward()\nleft", "missing_parens", 2);
expectError("missing ) ", "forward(", "missing_parens", 1);
expectError("sensor missing ()", "while not wall_ahead:\n    forward()", "missing_parens", 1);
expectError("missing : on for", "for i in range(3)\n    forward()", "missing_colon", 1);
expectError("missing : on else", "if on_red():\n    left()\nelse\n    right()", "missing_colon", 3);
expectError("unexpected indent", "forward()\n    forward()", "indent", 2);
expectError("indent at top", "  forward()", "indent", 1);
expectError("no indented body", "for i in range(3):\nforward()", "indent", 2);
expectError("2-space indent", "while not on_flag():\n  forward()", "indent", 2);
expectError("misaligned dedent", "for i in range(2):\n    for j in range(2):\n        forward()\n  left()", "indent", 4);
expectError("range too big", "\nfor i in range(21):\n    forward()", "range", 2);
expectError("range zero", "for i in range(0):\n    forward()", "range", 1);
expectError("call before def", "hop()\ndef hop():\n    forward()", "not_defined_yet", 1);
expectError("unsupported variable", "x = 3", "unsupported", 1);
expectError("unsupported print", "forward()\nprint(3)", "unsupported", 2);
expectError("unsupported range(a, b)", "for i in range(1, 3):\n    forward()", "unsupported", 1);
expectError("unsupported True", "while True:\n    forward()", "unsupported", 1);
expectError("unsupported &&", "if on_red() && on_blue():\n    left()", "unsupported", 1);
expectError("forward(3)", "forward(3)", "args", 1);
expectError("missing input", "def hop(n):\n    forward()\nhop()", "args", 3);
const onlyMsg = parseText("x = 3");
if (!onlyMsg.ok && !onlyMsg.error.msg.en.includes("only understands")) unit.push("unsupported: no 'only understands' message");

// Precedence: not > and > or, checked on every combination of the three questions.
const S = ["blocked", "red", "goal"];
const combos = [0, 1, 2, 3, 4, 5, 6, 7].map((m) => Object.fromEntries(S.map((s, i) => [s, Boolean(m & (1 << i))])));
const prec = [
  ["if not wall_ahead() and on_red():", (v) => !v.blocked && v.red],
  ["if wall_ahead() or on_red() and on_flag():", (v) => v.blocked || (v.red && v.goal)],
  ["if not (wall_ahead() and on_red()):", (v) => !(v.blocked && v.red)],
  ["if not wall_ahead() or not on_red() and on_flag():", (v) => !v.blocked || (!v.red && v.goal)],
  ["if (wall_ahead() or on_red()) and not on_flag():", (v) => (v.blocked || v.red) && !v.goal],
];
for (const [head, expect] of prec) {
  const r = parseText(`${head}\n    pass`);
  if (!r.ok) {
    unit.push(`precedence "${head}": ${r.error.msg.en}`);
    continue;
  }
  const cond = r.program.body[0].branches[0].cond;
  for (const v of combos)
    if (evalCond(cond, (s) => v[s]) !== expect(v)) unit.push(`precedence "${head}" wrong for ${JSON.stringify(v)}`);
}

// Running: lines, functions with inputs, runaway loops.
const line6 = { id: "u", cols: 7, rows: 3, start: { x: 0, y: 1, dir: "E" }, coins: [1, 2, 3, 4, 5, 6].map((x) => ({ x, y: 1 })), walls: [], goal: { x: 6, y: 1 }, blockLimit: 99 };
const runSrc = (src) => {
  const r = parseText(src);
  if (!r.ok) throw new Error(`${JSON.stringify(src)}: ${r.error.msg.en}`);
  return runText(line6, r.program);
};
const hop = runSrc("# walk\ndef hop(n):\n    for i in range(n):\n        forward()\n\nhop(4)\nhop(2)");
if (!hop.success) unit.push(`def hop(n): expected success, got ${hop.failure}`);
const lines = new Set(hop.events.map((e) => lineOfBlockId(e.blockId)));
if (![4, 6, 7].every((l) => lines.has(l)) || lines.has(1)) unit.push(`event lines wrong: ${[...lines].join(",")}`);
if (runSrc("while not wall_ahead():\n    pass").failure !== "stuck") unit.push("an endless while loop should be stuck");
if (runSrc("for a in range(20):\n    for b in range(20):\n        for c in range(20):\n            for d in range(20):\n                pass").failure !== "stuck")
  unit.push("a huge loop of pass should be stuck");
if (runSrc("for i in range(7):\n    forward()").failure !== "bump") unit.push("walking off the edge should bump");
if (runSrc("for i in range(5):\n    forward()").failure !== "incomplete") unit.push("stopping short should be incomplete");
if (countCodeLines("# c\n\nforward()  # go\n    \nleft()") !== 2) unit.push("countCodeLines should skip blanks and comments");

console.log(`Parser checks: ${unit.length ? "FAIL" : "ok"}`);
unit.forEach((m) => console.log("       - " + m));
if (unit.length) failed++;

// ─── levels ─────────────────────────────────────────────────────────────────

function boardProblems(b) {
  const p = [];
  const key = (c) => `${c.x},${c.y}`;
  const inside = (c) => c.x >= 0 && c.y >= 0 && c.x < b.cols && c.y < b.rows;
  const walls = new Set(b.walls.map(key));
  const all = [["start", [b.start]], ["coin", b.coins], ["wall", b.walls], ["pad", b.pads ?? []], ["flag", b.goal ? [b.goal] : []]];
  for (const [what, list] of all) for (const c of list) if (!inside(c)) p.push(`${b.id}: ${what} ${key(c)} is off the board`);
  for (const [what, list] of [["start", [b.start]], ["coin", b.coins], ["pad", b.pads ?? []], ["flag", b.goal ? [b.goal] : []]])
    for (const c of list) if (walls.has(key(c))) p.push(`${b.id}: ${what} ${key(c)} is on a rock`);
  if (new Set(b.coins.map(key)).size !== b.coins.length) p.push(`${b.id}: duplicate coins`);
  if (!b.coins.length && !b.goal) p.push(`${b.id}: nothing to collect and no flag`);
  return p;
}

/** Why a program does not win the level, or null if it wins. */
function whyFails(level, src) {
  const parsed = parseText(src);
  if (!parsed.ok) return `parse ${parsed.error.kind} (line ${parsed.error.line})`;
  for (let i = 0; i < level.boards.length; i++) {
    const r = runText(level.boards[i], parsed.program);
    if (!r.success) return `map ${i + 1}: ${r.failure}`;
  }
  const missing = missingFeatures(parsed.program, level.mustUse);
  if (missing.length) return `missing ${missing.join(", ")}`;
  return null;
}

let total = 0;
const levelIds = new Set();
for (const [gradeId, islands] of Object.entries(GRADE_ISLANDS)) {
  for (const island of islands) {
    if (island.kind !== "textrobot") continue;
    console.log(`\n${island.emoji} ${gradeId} ${island.title.en} (${island.id})`);
    const islandP = islandProblems(gradeId, island, levelIds);
    island.levels.forEach((lvl, i) => {
      if (lvl.difficulty !== i + 1) islandP.push(`${lvl.id}: difficulty ${lvl.difficulty}, expected ${i + 1}`);
    });
    if (islandP.length) {
      failed++;
      islandP.forEach((m) => console.log("       - " + m));
    }
    for (const level of island.levels) {
      total++;
      const p = [];
      if (!lineOk(level.task)) p.push("task needs en and th");
      if (!level.learn?.example) p.push("learn card needs an example");
      if (level.learn?.example && level.learn.example.trim() === level.reference.trim()) p.push("learn example must not be the answer");
      if (level.hints?.length !== 3 || !level.hints.every(lineOk)) p.push("needs 3 bilingual hints");
      if (!(level.boards.length >= 1 && level.boards.length <= 3)) p.push(`has ${level.boards.length} boards, needs 1–3`);
      if (new Set(level.boards.map((b) => b.id)).size !== level.boards.length) p.push("board ids must differ");
      level.boards.forEach((b) => p.push(...boardProblems(b)));
      if (!Array.isArray(level.mustUse)) p.push("mustUse must be a list");

      const ref = parseText(level.reference);
      if (!ref.ok) p.push(`reference does not parse: line ${ref.error.line}: ${ref.error.msg.en}`);
      else {
        const why = whyFails(level, level.reference);
        if (why) p.push(`reference fails: ${why}`);
      }
      const refLines = countCodeLines(level.reference);
      if (refLines !== level.optimalLines) p.push(`reference has ${refLines} lines, optimalLines is ${level.optimalLines}`);

      const fromScratch = countCodeLines(level.starter) === 0;
      const starterWhy = whyFails(level, level.starter);
      if (!starterWhy && !fromScratch) p.push("starter already wins");

      if ((level.wrongs ?? []).length < 2) p.push("needs 2+ wrongs");
      const wrongWhy = (level.wrongs ?? []).map((w, i) => {
        const why = whyFails(level, w);
        if (!why) p.push(`wrong #${i + 1} wins`);
        return why ?? "WINS";
      });

      const ok = p.length === 0;
      if (!ok) failed++;
      console.log(
        `${ok ? "ok  " : "FAIL"} ${level.id.padEnd(36)} diff ${level.difficulty}  maps ${level.boards.length}  lines ${refLines}  starter: ${fromScratch ? "from scratch" : starterWhy}`,
      );
      console.log(`       wrongs: ${wrongWhy.join(" | ")}`);
      p.forEach((m) => console.log("       - " + m));
    }
  }
}

console.log(
  failed ? `\n${failed} problem(s).` : total === 0 ? "\nNo textrobot levels yet." : `\nAll ${total} textrobot levels verified.`,
);
process.exit(failed ? 1 : 0);
