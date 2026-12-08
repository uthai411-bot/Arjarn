// Verifies every List Island level before it can ship: Grade 4's List Island and every
// shelf island of Grades 5–12 (found through src/lib/game/grades/all.ts).
// Run:  npm run verify:list
//
// For each level this proves:
//   1. The data is sane (known items, unique items/values, positions in range, ascending search shelves).
//   2. The starting shelf is not already solved.
//   3. Stored optimums match an independent brute-force search:
//        edit   — fewest remove/add-to-end operations (BFS over shelves)
//        sort   — fewest neighbour swaps (BFS over orderings) = inversions
//        search — best possible worst-case peeks (minimax over all peek strategies) = peekLimit
//   4. The limits are achievable (middle-first search finds the target within the limit),
//      and a search phase can't be passed by a plain scan from at least one end.
//   5. Difficulty never goes down; the last level is a difficulty-5 boss; 3 hints, the last with "{answer}".
//   Grade 5 extras: `bubblePasses` on a sort phase equals a real bubble sort's passes (and
//   the prompt says so); an `unsorted` search phase (linear search) is really out of order
//   and allows exactly one peek per box, the best worst case without order.
import {
  LIST_ISLAND,
  SHELF_ITEMS,
  bubblePassCount,
  countInversions,
  isSortedAscending,
  middleIndex,
  minEditOps,
  worstCasePeeks,
} from "../src/lib/game/listLevels.ts";
import { GRADE_ISLANDS } from "../src/lib/game/grades/all.ts";
import { islandProblems } from "./level-checks.mjs";

const MAX_SHELF = 8; // must match ShelfLevel.tsx

/** Fewest remove-any / add-to-end operations from start to target, by BFS. */
function bfsEdit(start, target, addable) {
  const goal = target.join("|");
  let frontier = [start];
  const seen = new Set([start.join("|")]);
  for (let depth = 0; frontier.length && depth <= 12; depth++) {
    const next = [];
    for (const list of frontier) {
      if (list.join("|") === goal) return depth;
      const moves = list.map((_, i) => list.filter((__, j) => j !== i));
      if (list.length < MAX_SHELF) for (const key of addable) moves.push([...list, key]);
      for (const m of moves) {
        const k = m.join("|");
        if (!seen.has(k)) {
          seen.add(k);
          next.push(m);
        }
      }
    }
    frontier = next;
  }
  return null;
}

/** Fewest neighbour swaps that sort the values, by BFS over orderings. */
function bfsSort(values) {
  const goal = [...values].sort((a, b) => a - b).join(",");
  let frontier = [values];
  const seen = new Set([values.join(",")]);
  for (let depth = 0; frontier.length; depth++) {
    const next = [];
    for (const v of frontier) {
      if (v.join(",") === goal) return depth;
      for (let i = 0; i + 1 < v.length; i++) {
        const w = [...v];
        [w[i], w[i + 1]] = [w[i + 1], w[i]];
        const k = w.join(",");
        if (!seen.has(k)) {
          seen.add(k);
          next.push(w);
        }
      }
    }
    frontier = next;
  }
  return null;
}

/** Best possible worst-case number of peeks over every strategy (peek any box, learn smaller/bigger/found). */
function minimaxPeeks(n) {
  const f = [0];
  for (let len = 1; len <= n; len++) {
    let best = Infinity;
    for (let p = 0; p < len; p++) best = Math.min(best, 1 + Math.max(f[p], f[len - 1 - p]));
    f.push(best);
  }
  return f[n];
}

/** Peeks used by always peeking at the middle of the still-possible range. */
function middleFirstPeeks(values, target) {
  let lo = 0;
  let hi = values.length - 1;
  for (let peeks = 1; lo <= hi; peeks++) {
    const mid = middleIndex(lo, hi);
    if (values[mid] === target) return peeks;
    if (values[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return null;
}

const known = (k) => Object.prototype.hasOwnProperty.call(SHELF_ITEMS, k);
const unique = (xs) => new Set(xs).size === xs.length;

function phaseProblems(p) {
  const problems = [];
  const optimum = [];
  if (!p.prompt?.en || !p.prompt?.th) problems.push("phase prompt needs en + th");
  if (p.kind === "index") {
    if (!p.items.every(known)) problems.push("unknown item key");
    if (!unique(p.items)) problems.push("items must be unique");
    if (!(Number.isInteger(p.ask) && p.ask >= 1 && p.ask <= p.items.length)) problems.push(`ask ${p.ask} out of range`);
    optimum.push(`index ask ${p.ask}/${p.items.length}`);
  } else if (p.kind === "edit") {
    for (const list of [p.start, p.target, p.addable]) if (!list.every(known)) problems.push("unknown item key");
    if (!unique(p.addable)) problems.push("addable must be unique");
    if (p.start.join("|") === p.target.join("|")) problems.push("start is already solved");
    if (p.start.length > MAX_SHELF || p.target.length > MAX_SHELF) problems.push(`shelf longer than ${MAX_SHELF}`);
    const formula = minEditOps(p.start, p.target);
    const bfs = bfsEdit(p.start, p.target, p.addable);
    if (bfs === null) problems.push("target not reachable with the offered items");
    if (bfs !== formula) problems.push(`formula says ${formula} ops but BFS says ${bfs}`);
    if (p.optimalOps !== bfs) problems.push(`optimalOps=${p.optimalOps} but fewest is ${bfs}`);
    optimum.push(`edit ${p.start.length}→${p.target.length} ops ${bfs}`);
  } else if (p.kind === "sort") {
    if (!unique(p.values)) problems.push("values must be unique");
    if (isSortedAscending(p.values)) problems.push("start is already sorted");
    const inv = countInversions(p.values);
    const bfs = bfsSort(p.values);
    if (inv !== bfs) problems.push(`inversions ${inv} but BFS says ${bfs}`);
    if (p.optimalSwaps !== bfs) problems.push(`optimalSwaps=${p.optimalSwaps} but fewest is ${bfs}`);
    optimum.push(`sort ${p.values.length} swaps ${bfs}`);
    if (p.bubblePasses !== undefined) {
      const passes = bubblePassCount(p.values);
      if (passes !== p.bubblePasses) problems.push(`bubblePasses=${p.bubblePasses} but bubble sort needs ${passes}`);
      if (!p.prompt.en.includes(String(passes)) || !p.prompt.th.includes(String(passes)))
        problems.push(`the prompt should say bubble sort needs ${passes} passes`);
      optimum.push(`passes ${passes}`);
    }
  } else if (p.kind === "search" && p.unsorted) {
    // Linear search: with no order, any peeking strategy can be unlucky until the last
    // box, so the best worst case is every box.
    const n = p.values.length;
    if (!unique(p.values)) problems.push("values must be unique");
    if (isSortedAscending(p.values) || isSortedAscending([...p.values].reverse()))
      problems.push("an unsorted shelf must not be in order");
    if (!p.values.includes(p.target)) problems.push(`target ${p.target} not on the shelf`);
    if (p.peekLimit !== n) problems.push(`peekLimit=${p.peekLimit} but a linear search of ${n} boxes may need ${n}`);
    optimum.push(`linear ${n} peeks ${n} (target at #${p.values.indexOf(p.target) + 1})`);
  } else if (p.kind === "search") {
    const n = p.values.length;
    if (!isSortedAscending(p.values)) problems.push("search values must be strictly ascending");
    const idx = p.values.indexOf(p.target);
    if (idx < 0) problems.push(`target ${p.target} not on the shelf`);
    const best = minimaxPeeks(n);
    if (best !== worstCasePeeks(n)) problems.push(`worstCasePeeks(${n})=${worstCasePeeks(n)} but minimax says ${best}`);
    if (p.peekLimit !== best) problems.push(`peekLimit=${p.peekLimit} but the best worst case for ${n} boxes is ${best}`);
    const used = middleFirstPeeks(p.values, p.target);
    if (used === null || used > p.peekLimit) problems.push(`middle-first search needs ${used} peeks > limit`);
    if (idx >= 0 && idx + 1 <= p.peekLimit && n - idx <= p.peekLimit)
      problems.push("a plain scan from either end finds it within the limit — no reason to search smartly");
    optimum.push(`search ${n} peeks ${best} (middle-first ${used})`);
  } else {
    problems.push(`unknown phase kind ${p.kind}`);
  }
  return { problems, optimum };
}

const ids = new Set();

/** Checks one island's levels in order. Returns how many levels failed. */
function verifyLevels(levels) {
  let failed = 0;
  let prevDifficulty = 0;
  levels.forEach((level, li) => {
    const problems = [];
    const summary = [];
    if (ids.has(level.id)) problems.push("duplicate level id");
    ids.add(level.id);
    if (!level.phases.length) problems.push("no phases");
    for (const p of level.phases) {
      const r = phaseProblems(p);
      problems.push(...r.problems);
      summary.push(...r.optimum);
    }
    if (level.difficulty < prevDifficulty) problems.push(`difficulty drops from ${prevDifficulty} to ${level.difficulty}`);
    prevDifficulty = level.difficulty;
    if (level.hints.length !== 3) problems.push("needs exactly 3 hints");
    else if (!level.hints[2].en.includes("{answer}") || !level.hints[2].th.includes("{answer}"))
      problems.push('hint 3 must contain "{answer}" in en and th');
    for (const f of ["title", "intro", "detail", "win", "lesson"])
      if (!level[f]?.en || !level[f]?.th) problems.push(`${f} needs en + th`);
    const isLast = li === levels.length - 1;
    if (isLast && !(level.boss && level.difficulty === 5)) problems.push("last level must be a difficulty-5 boss");
    if (!isLast && level.boss) problems.push("only the last level is a boss");

    console.log(`${problems.length ? "FAIL" : "ok  "} ${level.id.padEnd(20)} diff ${level.difficulty}  ${summary.join(" | ")}`);
    for (const p of problems) console.log(`       - ${p}`);
    failed += problems.length ? 1 : 0;
  });
  return failed;
}

// Grade 4 List Island, then every shelf island of Grades 5–12 (found through grades/all.ts).
let failures = verifyLevels(LIST_ISLAND);
let total = LIST_ISLAND.length;
const islandIds = new Set();
for (const [gradeId, islands] of Object.entries(GRADE_ISLANDS)) {
  for (const island of islands) {
    if (island.kind !== "shelf") continue;
    console.log(`\n${island.emoji} ${gradeId} ${island.title.en} (${island.id})`);
    const p = islandProblems(gradeId, island, islandIds);
    for (const m of p) console.log("       - " + m);
    failures += p.length ? 1 : 0;
    failures += verifyLevels(island.levels);
    total += island.levels.length;
  }
}

console.log(failures ? `\n${failures} level(s) failed.` : `\nAll ${total} levels verified.`);
process.exit(failures ? 1 : 0);
