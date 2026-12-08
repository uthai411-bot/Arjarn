// Verifies every finite-state-machine level (island kind "fsm") before it can ship.
// Run:  npm run verify:fsm
//
// For each level this proves, using the same engine as the game (src/lib/game/fsmLevels.ts):
//   1. Structure: ids, 5 levels per island, rising difficulty, boss last, bilingual text,
//      3 hints, well-formed starter and reference machines, maxStates >= minStates.
//   2. The reference accepts exactly the target language: it agrees with the level's
//      predicate on EVERY string up to length N (and with the regex, if the level has one).
//      Every example string is classified correctly by both.
//   3. minStates is the true minimum (missing transitions allowed), proven two ways:
//        a. upper bound: the reference has exactly minStates states, and minimising it
//           (Moore partition refinement, minus the dead state) gives minStates;
//        b. lower bound (Myhill–Nerode): prefixes up to length P that can still be accepted
//           fall into minStates different classes when told apart by suffixes up to length S,
//           so no machine with fewer states can be right.
//   4. The starter is wrong: brute force finds a string where it disagrees with the language.
//   5. The engine's equivalence check (used by the game's ✅ Check) is right: for every
//      one-arrow / one-accepting-state mutation of the reference, distinguishingString()
//      agrees with brute force (null ⇔ no difference up to N; otherwise it is a real
//      difference and no shorter one exists).
import { GRADE_ISLANDS } from "../src/lib/game/grades/all.ts";
import {
  allStrings,
  distinguishingString,
  fsmAccepts,
  machineProblems,
  minimalStateCount,
} from "../src/lib/game/fsmLevels.ts";
import { islandProblems, lineOk } from "./level-checks.mjs";

const N = 12; // brute-force length
const P = 7; // Myhill–Nerode prefix length
const S = 7; // Myhill–Nerode suffix length

let total = 0;
let failed = 0;
const levelIds = new Set();

function mutations(m, alphabet) {
  const out = [];
  for (const s of m.states) {
    for (const ch of alphabet) {
      for (const t of [...m.states, null]) {
        if ((m.delta[s]?.[ch] ?? null) === t) continue;
        const delta = Object.fromEntries(m.states.map((x) => [x, { ...(m.delta[x] ?? {}) }]));
        if (t === null) delete delta[s][ch];
        else delta[s][ch] = t;
        out.push({ ...m, delta });
      }
    }
    const accepting = m.accepting.includes(s) ? m.accepting.filter((a) => a !== s) : [...m.accepting, s];
    out.push({ ...m, accepting });
  }
  return out;
}

for (const [gradeId, islands] of Object.entries(GRADE_ISLANDS)) {
  for (const island of islands) {
    if (island.kind !== "fsm") continue;
    console.log(`\n${island.emoji} ${gradeId} ${island.title.en} (${island.id})`);
    const islandP = islandProblems(gradeId, island, levelIds);
    if (islandP.length) {
      failed++;
      islandP.forEach((m) => console.log("       - " + m));
    }
    for (const level of island.levels) {
      total++;
      const p = [];
      const { alphabet, reference, starter, accepts } = level;
      if (!lineOk(level.task)) p.push("task needs en and th");
      if (level.hints?.length !== 3 || !level.hints.every(lineOk)) p.push("needs 3 bilingual hints");
      if (!level.learn) p.push("needs a learn card");
      if (!alphabet.length || new Set(alphabet).size !== alphabet.length || alphabet.some((a) => a.length !== 1))
        p.push("alphabet must be distinct single characters");
      for (const [name, m] of [["starter", starter], ["reference", reference]]) {
        machineProblems(m, alphabet).forEach((x) => p.push(`${name}: ${x}`));
        if (m.states.length > level.maxStates) p.push(`${name} has ${m.states.length} states, more than maxStates ${level.maxStates}`);
      }
      if (level.maxStates < level.minStates) p.push("maxStates < minStates");

      // 2. reference == language on every string up to N
      const words = allStrings(alphabet, N);
      const regex = level.regex ? new RegExp(`^(?:${level.regex})$`) : null;
      let refBad = null;
      let regexBad = null;
      for (const w of words) {
        if (refBad === null && fsmAccepts(reference, w) !== accepts(w)) refBad = w;
        if (regex && regexBad === null && regex.test(w) !== accepts(w)) regexBad = w;
      }
      if (refBad !== null) p.push(`reference is wrong on "${refBad}"`);
      if (regexBad !== null) p.push(`regex disagrees with the language on "${regexBad}"`);
      for (const w of level.examples.accept) if (!accepts(w) || !fsmAccepts(reference, w)) p.push(`example "${w}" should be accepted`);
      for (const w of level.examples.reject) if (accepts(w) || fsmAccepts(reference, w)) p.push(`example "${w}" should be rejected`);
      for (const w of [...level.examples.accept, ...level.examples.reject])
        if ([...w].some((c) => !alphabet.includes(c))) p.push(`example "${w}" uses a symbol outside the alphabet`);

      // 3a. upper bound
      if (reference.states.length !== level.minStates) p.push(`reference has ${reference.states.length} states, minStates is ${level.minStates}`);
      const min = minimalStateCount(reference, alphabet);
      if (min.partial !== level.minStates) p.push(`minimised reference has ${min.partial} states, minStates is ${level.minStates}`);
      // 3b. Myhill–Nerode lower bound from the language itself
      const suffixes = allStrings(alphabet, S);
      const classes = new Set();
      for (const u of allStrings(alphabet, P)) {
        const sig = suffixes.map((v) => (accepts(u + v) ? "1" : "0")).join("");
        if (sig.includes("1")) classes.add(sig);
      }
      if (classes.size !== level.minStates) p.push(`Myhill–Nerode finds ${classes.size} classes, minStates is ${level.minStates}`);

      // 4. starter is wrong
      const starterBad = words.find((w) => fsmAccepts(starter, w) !== accepts(w));
      if (starterBad === undefined) p.push("starter already accepts the language");
      const engineStarter = distinguishingString(starter, reference, alphabet);
      if (engineStarter === null) p.push("engine says the starter is correct");

      // 5. engine equivalence agrees with brute force on every mutation
      let mutantsChecked = 0;
      for (const mut of mutations(reference, alphabet)) {
        mutantsChecked++;
        const d = distinguishingString(mut, reference, alphabet);
        const brute = words.find((w) => fsmAccepts(mut, w) !== fsmAccepts(reference, w));
        if (d === null && brute !== undefined) p.push(`engine misses a difference ("${brute}")`);
        if (d !== null) {
          if (fsmAccepts(mut, d) === fsmAccepts(reference, d)) p.push(`engine's counterexample "${d}" is not a difference`);
          if (brute !== undefined && brute.length < d.length) p.push(`engine's counterexample "${d}" is not the shortest ("${brute}")`);
        }
      }
      if (distinguishingString(reference, reference, alphabet) !== null) p.push("engine says the reference differs from itself");

      const ok = p.length === 0;
      if (!ok) failed++;
      console.log(
        `${ok ? "ok  " : "FAIL"} ${level.id.padEnd(28)} diff ${level.difficulty}${level.boss ? " boss" : "     "}  states ${reference.states.length} (min ${min.partial}, complete DFA ${min.complete}, Myhill–Nerode ${classes.size})  starter wrong on "${starterBad ?? "-"}"  ${words.length} strings ≤ ${N}  ${mutantsChecked} mutants`,
      );
      p.forEach((m) => console.log("       - " + m));
    }
  }
}

console.log(total === 0 ? "\nNo FSM levels yet." : failed ? `\n${failed} problem(s).` : `\nAll ${total} FSM levels verified.`);
process.exit(failed ? 1 : 0);
