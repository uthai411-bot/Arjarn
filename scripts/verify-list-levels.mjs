// Verifies every List Island level before it can ship.
// Run:  node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/verify-list-levels.mjs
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
import {
  LIST_ISLAND,
  SHELF_ITEMS,
  countInversions,
  isSortedAscending,
  middleIndex,
  minEditOps,
  worstCasePeeks,
} from "../src/lib/game/listLevels.ts";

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

let failures = 0;
let prevDifficulty = 0;
const ids = new Set();
LIST_ISLAND.forEach((level, li) => {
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
  const isLast = li === LIST_ISLAND.length - 1;
  if (isLast && !(level.boss && level.difficulty === 5)) problems.push("last level must be a difficulty-5 boss");
  if (!isLast && level.boss) problems.push("only the last level is a boss");

  console.log(`${problems.length ? "FAIL" : "ok  "} ${level.id.padEnd(20)} diff ${level.difficulty}  ${summary.join(" | ")}`);
  for (const p of problems) console.log(`       - ${p}`);
  failures += problems.length ? 1 : 0;
});

console.log(failures ? `\n${failures} level(s) failed.` : `\nAll ${LIST_ISLAND.length} levels verified.`);
process.exit(failures ? 1 : 0);
