// Verifies every Little Man Computer level (island kind "lmc") before it can ship.
// Run:  npm run verify:lmc
//
// For each level this proves, using the same assembler and simulator as the game
// (src/lib/game/lmcLevels.ts):
//   1. Structure: ids, 5 levels per island, rising difficulty, boss last, bilingual text,
//      3 hints, at least 4 tests (at least one hidden), inputs/outputs are whole numbers
//      from -999 to 999.
//   2. The reference assembles, halts normally within the cycle limit on every test with
//      exactly the expected outputs, and has exactly optimalLines instructions.
//   3. The starter and every `wrongs` program fail (do not assemble, or fail a test).
//   4. Assembler self-checks: every mnemonic assembles to its documented machine code, and
//      bad programs (unknown label, duplicate label, missing operand, bad DAT) are rejected.
import { GRADE_ISLANDS } from "../src/lib/game/grades/all.ts";
import { DEFAULT_CYCLE_LIMIT, assemble, checkProgram, lmcTestPasses, runLmc } from "../src/lib/game/lmcLevels.ts";
import { islandProblems, lineOk } from "./level-checks.mjs";

let total = 0;
let failed = 0;
const levelIds = new Set();

// ---- 4. assembler self-checks ----
const selfP = [];
const codes = assemble("INP\nOUT\nLDA 7\nSTA 8\nADD 9\nSUB 10\nBRA 11\nBRZ 12\nBRP 13\nHLT\nX DAT 42\nY DAT -5");
if (!codes.ok) selfP.push("self-check program does not assemble");
else {
  const want = [901, 902, 507, 308, 109, 210, 611, 712, 813, 0, 42, -5];
  want.forEach((v, i) => {
    if (codes.program.memory[i] !== v) selfP.push(`mailbox ${i} is ${codes.program.memory[i]}, expected ${v}`);
  });
}
for (const [src, why] of [
  ["BRA NOWHERE\nHLT", "unknown label"],
  ["A INP\nA OUT\nHLT", "duplicate label"],
  ["LDA\nHLT", "missing operand"],
  ["INP 5\nHLT", "extra operand"],
  ["X DAT 1000\nHLT", "DAT out of range"],
  ["FOO BAR\nHLT", "unknown instruction"],
]) {
  if (assemble(src).ok) selfP.push(`assembler accepts a program with ${why}`);
}
const loop = assemble("L BRA L");
if (!loop.ok || runLmc(loop.program, [], 100).status !== "timeout") selfP.push("an endless loop does not time out");
const brp = assemble("INP\nBRP P\nLDA ZERO\nOUT\nHLT\nP OUT\nHLT\nZERO DAT 0");
if (!brp.ok || runLmc(brp.program, [0]).outputs[0] !== 0) selfP.push("BRP does not branch on zero");
console.log(selfP.length ? `FAIL assembler self-checks\n${selfP.map((m) => "       - " + m).join("\n")}` : "ok   assembler self-checks (opcodes, 6 bad programs rejected, timeout, BRP on zero)");
if (selfP.length) failed++;

const inRange = (v) => Number.isInteger(v) && Math.abs(v) <= 999;

for (const [gradeId, islands] of Object.entries(GRADE_ISLANDS)) {
  for (const island of islands) {
    if (island.kind !== "lmc") continue;
    console.log(`\n${island.emoji} ${gradeId} ${island.title.en} (${island.id})`);
    const islandP = islandProblems(gradeId, island, levelIds);
    if (islandP.length) {
      failed++;
      islandP.forEach((m) => console.log("       - " + m));
    }
    for (const level of island.levels) {
      total++;
      const p = [];
      if (!lineOk(level.task)) p.push("task needs en and th");
      if (level.hints?.length !== 3 || !level.hints.every(lineOk)) p.push("needs 3 bilingual hints");
      if (!level.learn) p.push("needs a learn card");
      if (level.tests.length < 4) p.push("needs at least 4 tests");
      if (!level.tests.some((t) => t.hidden)) p.push("needs at least one hidden test");
      level.tests.forEach((t, i) => {
        if (![...t.inputs, ...t.outputs].every(inRange)) p.push(`test ${i + 1}: values must be whole numbers from -999 to 999`);
      });

      const ref = checkProgram(level, level.reference);
      let maxCycles = 0;
      if (!ref.assembled.ok) p.push(`reference does not assemble: ${ref.assembled.error.en}`);
      else {
        if (ref.assembled.program.count !== level.optimalLines)
          p.push(`reference has ${ref.assembled.program.count} instructions, optimalLines is ${level.optimalLines}`);
        ref.runs.forEach((r, i) => {
          maxCycles = Math.max(maxCycles, r.cycles);
          if (!lmcTestPasses(level.tests[i], r))
            p.push(`reference fails test ${i + 1}: ${r.status}${r.error ? ` (${r.error.en})` : ""}, outputs [${r.outputs}] expected [${level.tests[i].outputs}]`);
        });
      }

      const passesAll = (src) => {
        const c = checkProgram(level, src);
        return c.assembled.ok && c.passed === level.tests.length;
      };
      if (passesAll(level.starter)) p.push("starter already passes");
      (level.wrongs ?? []).forEach((w, i) => {
        if (passesAll(w)) p.push(`wrong sample ${i + 1} passes every test`);
        else if (w === level.reference) p.push(`wrong sample ${i + 1} is the reference`);
      });

      const ok = p.length === 0;
      if (!ok) failed++;
      console.log(
        `${ok ? "ok  " : "FAIL"} ${level.id.padEnd(26)} diff ${level.difficulty}${level.boss ? " boss" : "     "}  tests ${String(level.tests.length).padStart(2)}  instructions ${ref.assembled.ok ? ref.assembled.program.count : "?"}/${level.optimalLines}  ≤${maxCycles} cycles (cap ${level.cycleLimit ?? DEFAULT_CYCLE_LIMIT})  wrongs ${(level.wrongs ?? []).length}`,
      );
      p.forEach((m) => console.log("       - " + m));
    }
  }
}

console.log(total === 0 ? "\nNo LMC levels yet." : failed ? `\n${failed} problem(s).` : `\nAll ${total} LMC levels verified.`);
process.exit(failed ? 1 : 0);
