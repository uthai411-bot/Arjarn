// Verifies every Grade 5+ robot-island level before it can ship (Grade 4 robot levels are
// checked by verify-robot-levels.mjs). Islands are found through src/lib/game/grades/all.ts.
// Run:  npm run verify:g5robot            (every grade)
//       npm run verify:g5robot -- g5-until (only levels whose id contains the text)
//
// Every level:
//   - board data is sane (in bounds, nothing on a wall, no duplicates, flag on a free cell,
//     every map shares size / start / block limit)
//   - the reference solution (grades/g5/robotSolutions.ts, never shipped) solves every map,
//     uses only what the level offers, and has exactly optimalBlocks blocks
//   - the stored optimum is the true optimum: exhaustive search over every program the
//     level's palette allows, smallest first (with prefix pruning, see makeDeadCheck)
//   - 5 levels, ids, difficulty never goes down, the boss is last, 3 hints, bilingual text
// Plus the island's own rule — the new idea must really be needed (no program without it,
// within the block limit, solves every map):
//   nested   loops may not hold loops (one level of nesting only)
//   until    no Repeat-until block
//   input    no My Block at all, and no inputs (a Grade 4 My Block without a number)
//   logic    single conditions only (no not / and / or)
import { availableParallelism } from "node:os";
import { pathToFileURL } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { MAX_EVENTS, countBlocks, loopDepth, runProgram } from "../src/lib/game/robotEngine.ts";
import { GRADE_ISLANDS } from "../src/lib/game/grades/all.ts";
import { G5_MY_BLOCK_SOLUTIONS, G5_ROBOT_SOLUTIONS } from "../src/lib/game/grades/g5/robotSolutions.ts";
import { islandProblems, lineOk } from "./level-checks.mjs";

const PRIM_TYPES = ["forward", "left", "right"];
export const COUNTS = [2, 3, 4, 5, 6, 7, 8, 9];
export const ARGS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

/** Every condition a level's If / Repeat-until blocks can use (and/or are commutative). */
export function testsFor(conds, logic = []) {
  const nots = logic.includes("not") ? [false, true] : [false];
  const out = [];
  for (const cond of conds) for (const not of nots) out.push(not ? { cond, not } : { cond });
  for (const op of ["and", "or"]) {
    if (!logic.includes(op)) continue;
    for (let i = 0; i < conds.length; i++)
      for (let j = i + 1; j < conds.length; j++)
        for (const not of nots)
          for (const not2 of nots) out.push({ cond: conds[i], not, op, cond2: conds[j], not2 });
  }
  return out;
}

// ─── exhaustive program enumeration ─────────────────────────────────────────

/**
 * Every program of an exact block count for one level setup:
 *   palette   block kinds offered
 *   tests     conditions an If / Repeat-until may use
 *   maxDepth  how deep loops may nest (1 = no loop inside a loop)
 * Prunes only programs that have a strictly smaller equivalent (a left next to a right,
 * three identical turns in a row, a top-level program ending in a turn, a repeat whose
 * whole body is one repeat with counts that multiply to 9 or less), which is safe because
 * we search smallest-first and only ask "is there a solution of size <= n?".
 */
export function makeEnumerator({ palette, tests = [], maxDepth = 1, fnMaxDepth = maxDepth }) {
  const has = (k) => palette.includes(k);
  const prims = PRIM_TYPES.filter(has).map((type) => ({ id: "p", type }));
  const callAtoms = !has("call")
    ? []
    : has("repeatN")
      ? ARGS.map((arg) => ({ id: "f", type: "call", arg }))
      : [{ id: "f", type: "call" }];

  const turnOf = (b) => (b && (b.type === "left" || b.type === "right") ? b.type : null);
  const allowedAfter = (b, p1, p2) => {
    const t = turnOf(b);
    if (t && turnOf(p1) && turnOf(p1) !== t) return false;
    if (t && turnOf(p1) === t && turnOf(p2) === t) return false;
    return true;
  };

  const primSeqMemo = new Map();
  function primSeqs(len) {
    if (primSeqMemo.has(len)) return primSeqMemo.get(len);
    const out = [];
    const rec = (acc) => {
      if (acc.length === len) return void out.push(acc);
      for (const p of prims) if (allowedAfter(p, acc[acc.length - 1], acc[acc.length - 2])) rec([...acc, p]);
    };
    rec([]);
    primSeqMemo.set(len, out);
    return out;
  }

  const itemMemo = new Map();
  /** Every single block (with its body) of exactly `size` blocks, at a loop depth. */
  function items(size, depth, inFn) {
    const key = `${size}:${depth}:${inFn}`;
    if (itemMemo.has(key)) return itemMemo.get(key);
    const out = [];
    if (size === 1) out.push(...prims, ...(inFn ? [] : callAtoms));
    if (has("if") && size >= 2) {
      for (const t of tests) for (const body of primSeqs(size - 1)) out.push({ id: "i", type: "if", ...t, body });
    }
    if (size >= 2 && depth < (inFn ? fnMaxDepth : maxDepth)) {
      const bodies = seqList(size - 1, depth + 1, inFn);
      if (has("repeat")) {
        for (const body of bodies) {
          const only = body.length === 1 && body[0].type === "repeat" ? body[0] : null;
          for (const count of COUNTS) {
            if (only && only.count * count <= 9) continue;
            out.push({ id: "r", type: "repeat", count, body });
          }
        }
      }
      if (has("until")) for (const t of tests) for (const body of bodies) out.push({ id: "u", type: "until", ...t, body });
      if (inFn && has("repeatN")) for (const body of bodies) out.push({ id: "n", type: "repeatN", body });
    }
    itemMemo.set(key, out);
    return out;
  }

  const seqMemo = new Map();
  /** Every block sequence of exactly n blocks inside a loop body (or My Block), as an array. */
  function seqList(n, depth, inFn) {
    const key = `${n}:${depth}:${inFn}`;
    if (seqMemo.has(key)) return seqMemo.get(key);
    const out = [];
    const rec = (left, prefix, p1, p2) => {
      if (left === 0) return void out.push(prefix);
      for (let s = 1; s <= left; s++)
        for (const item of items(s, depth, inFn)) {
          if (!allowedAfter(item, p1, p2)) continue;
          rec(left - s, [...prefix, item], item, p1);
        }
    };
    rec(n, [], null, null);
    seqMemo.set(key, out);
    return out;
  }

  const canMove = (b) => !turnOf(b);

  /** Top-level programs, built front to back so `dead` can cut useless prefixes. */
  function* programsOfSize(n, dead = null) {
    function* rec(left, prefix, p1, p2) {
      if (left === 0) return void (yield prefix);
      for (let s = 1; s <= left; s++) {
        for (const item of items(s, 0, false)) {
          if (!allowedAfter(item, p1, p2)) continue;
          if (s === left && !canMove(item)) continue;
          const next = [...prefix, item];
          if (dead && dead(next, left - s, item, p1)) continue;
          yield* rec(left - s, next, item, p1);
        }
      }
    }
    yield* rec(n, [], null, null);
  }
  programsOfSize.myBlocksOfSize = (n) => seqList(n, 0, true);
  return programsOfSize;
}

export const solvesAll = (boards, program, myBlock = []) =>
  boards.every((b) => runProgram(b, program, myBlock).success);

const turnTag = (b) => (b && (b.type === "left" || b.type === "right") ? b.type[0] : "-");

/**
 * Prefix pruning for one search (one fixed My Block). Top-level blocks run in order, so a
 * prefix that bumps (or gets stuck in an endless until loop) can never become a solution,
 * and two prefixes that leave every board in the same state (cell, direction, coins) with
 * the same blocks left — and the same last two turns, as far as the enumeration rules
 * care — have exactly the same futures, so only the first one is explored.
 */
export function makeDeadCheck(boards, myBlock = []) {
  const seen = new Set();
  const coinIndex = boards.map((b) => new Map(b.coins.map((c, i) => [`${c.x},${c.y}`, i])));
  return (prefix, left, p1, p2) => {
    let key = `${left}${turnTag(p1)}${turnTag(p2)}`;
    for (let i = 0; i < boards.length; i++) {
      const res = runProgram(boards[i], prefix, myBlock);
      if (res.failure === "bump" || res.failure === "stuck") return true;
      if (res.events.length >= MAX_EVENTS) return false;
      let mask = 0;
      for (const ev of res.events) if (ev.collected) mask |= 1 << coinIndex[i].get(`${ev.x},${ev.y}`);
      let last = null;
      for (let j = res.events.length - 1; j >= 0 && !last; j--) last = res.events[j];
      key += last ? `|${last.x},${last.y},${last.dir},${mask}` : "|start";
    }
    if (seen.has(key)) return true;
    seen.add(key);
    return false;
  };
}

/** Smallest program without My Block that solves every board, up to maxSize (or null). */
export function smallestSolution(boards, setup, maxSize) {
  const enumerate = makeEnumerator({ ...setup, palette: setup.palette.filter((k) => k !== "call" && k !== "repeatN") });
  // One pruning table for every size: its key includes how many blocks are left.
  const dead = makeDeadCheck(boards);
  for (let n = 1; n <= maxSize; n++) {
    for (const prog of enumerate(n, dead)) if (solvesAll(boards, prog)) return { size: n, program: prog };
  }
  return null;
}

const callsIn = (p) => p.reduce((n, b) => n + (b.type === "call" ? 1 : "body" in b ? callsIn(b.body) : 0), 0);

/**
 * What a My Block body does when called with each input, from the middle of an open field:
 * the cells it walks over and where it ends. Without If / Repeat-until (nothing looks at
 * the board) two bodies with the same signature behave the same everywhere.
 */
const OPEN = { id: "open", cols: 61, rows: 61, start: { x: 30, y: 30, dir: "N" }, coins: [], walls: [], blockLimit: 999 };
function myBlockSignature(fn, args) {
  let sig = "";
  for (const arg of args) {
    const res = runProgram(OPEN, [{ id: "c", type: "call", arg }], fn);
    const cells = new Set();
    for (const ev of res.events) if (ev.kind === "move") cells.add(`${ev.x - 30},${ev.y - 30}`);
    let last = null;
    for (let j = res.events.length - 1; j >= 0 && !last; j--) last = res.events[j];
    sig += `${[...cells].sort().join(";")}>${last ? `${last.x},${last.y},${last.dir}` : "-"}|${res.failure}#`;
  }
  return sig;
}

/**
 * Smallest (main program + My Block) that solves every board and calls My Block, counting
 * both, up to maxSize. Skips a 1-block My Block and My Block used once at the top level:
 * pasting its body there (Repeat n becomes a repeat or disappears) is never bigger. When
 * nothing can look at the board, a My Block body that behaves exactly like a smaller (or
 * an earlier, same-size) body is skipped too: swapping it in gives a solution no bigger.
 */
export function smallestWithMyBlock(boards, setup, maxSize) {
  const enumerate = makeEnumerator(setup);
  const sensing = setup.palette.includes("if") || setup.palette.includes("until");
  const args = setup.palette.includes("repeatN") ? ARGS : [undefined];
  const seenSig = new Set();
  const memo = new Map();
  const myBlocks = (k) => {
    if (!memo.has(k)) {
      for (let j = 2; j < k; j++) myBlocks(j);
      let list = enumerate.myBlocksOfSize(k);
      if (!sensing) {
        list = list.filter((fn) => {
          const sig = myBlockSignature(fn, args);
          if (seenSig.has(sig)) return false;
          seenSig.add(sig);
          return true;
        });
      }
      memo.set(k, list);
    }
    return memo.get(k);
  };
  for (let n = 3; n <= maxSize; n++) {
    for (let k = 2; k <= n - 1; k++) {
      for (const fn of myBlocks(k)) {
        for (const main of enumerate(n - k, makeDeadCheck(boards, fn))) {
          const calls = callsIn(main);
          if (calls === 0) continue;
          if (calls === 1 && main.some((b) => b.type === "call")) continue;
          if (solvesAll(boards, main, fn)) return { size: n, program: main, myBlock: fn };
        }
      }
    }
  }
  return null;
}

/** Fewest blocks for a level setup: with My Block if the palette has it, else plain. */
export function smallestAny(boards, setup, maxSize) {
  const plain = smallestSolution(boards, setup, maxSize);
  if (!setup.palette.includes("call")) return plain;
  const fn = smallestWithMyBlock(boards, setup, plain ? plain.size - 1 : maxSize);
  return fn ?? plain;
}

// ─── level checks ───────────────────────────────────────────────────────────

function sanityProblems(level) {
  const problems = [];
  const inBounds = (p) => p.x >= 0 && p.y >= 0 && p.x < level.cols && p.y < level.rows;
  const walls = new Set(level.walls.map((w) => `${w.x},${w.y}`));
  const seen = new Set();
  if (!inBounds(level.start)) problems.push(`${level.id}: start out of bounds`);
  if (walls.has(`${level.start.x},${level.start.y}`)) problems.push(`${level.id}: start on a wall`);
  if (level.coins.length === 0) problems.push(`${level.id}: no coins`);
  for (const c of level.coins) {
    const k = `${c.x},${c.y}`;
    if (!inBounds(c)) problems.push(`${level.id}: coin ${k} out of bounds`);
    if (walls.has(k)) problems.push(`${level.id}: coin ${k} on a wall`);
    if (seen.has(k)) problems.push(`${level.id}: duplicate coin ${k}`);
    if (c.x === level.start.x && c.y === level.start.y) problems.push(`${level.id}: coin ${k} on the start`);
    seen.add(k);
  }
  for (const w of level.walls) if (!inBounds(w)) problems.push(`${level.id}: wall ${w.x},${w.y} out of bounds`);
  for (const p of level.pads ?? []) {
    if (!inBounds(p)) problems.push(`${level.id}: pad ${p.x},${p.y} out of bounds`);
    if (walls.has(`${p.x},${p.y}`)) problems.push(`${level.id}: pad ${p.x},${p.y} on a wall`);
  }
  if (level.goal) {
    if (!inBounds(level.goal)) problems.push(`${level.id}: flag out of bounds`);
    if (walls.has(`${level.goal.x},${level.goal.y}`)) problems.push(`${level.id}: flag on a wall`);
  }
  return problems;
}

/** Does a program only use what the level offers? */
function offProblems(program, setup, inFn) {
  const problems = [];
  const testOk = (b) =>
    setup.tests.some(
      (t) =>
        (t.cond === b.cond && Boolean(t.not) === Boolean(b.not) && (t.op ?? null) === (b.op ?? null) &&
          (t.cond2 ?? null) === (b.cond2 ?? null) && Boolean(t.not2) === Boolean(b.not2)) ||
        (b.op && t.op === b.op && t.cond === b.cond2 && t.cond2 === b.cond && Boolean(t.not) === Boolean(b.not2) &&
          Boolean(t.not2) === Boolean(b.not)),
    );
  const walk = (blocks) => {
    for (const b of blocks) {
      if (!setup.palette.includes(b.type)) problems.push(`uses ${b.type}, not in the palette`);
      if ((b.type === "if" || b.type === "until") && !testOk(b)) problems.push(`uses a condition the level does not offer`);
      if (b.type === "repeat" && !COUNTS.includes(b.count)) problems.push(`repeat count ${b.count} out of range`);
      if (b.type === "repeatN" && !inFn) problems.push("Repeat n outside My Block");
      if (b.type === "call" && inFn) problems.push("My Block calls itself");
      if (b.type === "call" && setup.palette.includes("repeatN") && !ARGS.includes(b.arg)) problems.push("call without an input");
      if ("body" in b) walk(b.body);
    }
  };
  walk(program);
  const allowed = inFn ? setup.fnMaxDepth : setup.maxDepth;
  if (loopDepth(program) > allowed) problems.push(`loops nest ${loopDepth(program)} deep, the level allows ${allowed}`);
  return problems;
}

function setupOf(island, entry) {
  const palette = entry.palette ?? island.palette;
  return {
    palette,
    tests: testsFor(entry.conds ?? ["blocked", "red", "blue"], entry.logic ?? []),
    maxDepth: entry.nest ?? 1,
    fnMaxDepth: entry.nestInMyBlock ?? entry.nest ?? 1,
  };
}

/** The island's "you need the new idea" check: setups that must NOT solve within the limit. */
function withoutIdea(island, entry, setup) {
  switch (island.stat) {
    case "nested":
      return [{ name: "no-nesting", setup: { ...setup, maxDepth: 1 } }];
    case "until":
      return [{ name: "no-until", setup: { ...setup, palette: setup.palette.filter((k) => k !== "until") } }];
    case "input":
      return [
        { name: "no-MyBlock", setup: { ...setup, palette: setup.palette.filter((k) => k !== "call" && k !== "repeatN") } },
        { name: "no-input", setup: { ...setup, palette: setup.palette.filter((k) => k !== "repeatN") } },
      ];
    case "logic":
      return [{ name: "single-cond", setup: { ...setup, tests: testsFor(entry.conds ?? [], []) } }];
    default:
      return [];
  }
}

/** Every check for one level. Returns the report line and its problems. */
function checkLevel(gradeId, islandIndex, levelIndex) {
  const island = GRADE_ISLANDS[gradeId][islandIndex];
  const entry = island.levels[levelIndex];
  const { level } = entry;
  const boards = [level, ...(entry.variants ?? [])];
  const setup = setupOf(island, entry);
  const t0 = Date.now();
  const problems = boards.flatMap(sanityProblems);
  const notes = [];
  for (const b of boards.slice(1)) {
    if (b.cols !== level.cols || b.rows !== level.rows) problems.push(`${b.id}: map size differs from the main map`);
    if (b.start.x !== level.start.x || b.start.y !== level.start.y || b.start.dir !== level.start.dir)
      problems.push(`${b.id}: start differs from the main map`);
    if (b.blockLimit !== level.blockLimit) problems.push(`${b.id}: blockLimit differs from the main map`);
  }
  if (entry.hints.length !== 3 || !entry.hints.every(lineOk)) problems.push("needs exactly 3 bilingual hints");
  if (entry.optimalBlocks > level.blockLimit) problems.push("optimalBlocks is over the block limit");

  const solution = G5_ROBOT_SOLUTIONS[level.id];
  const myBlock = G5_MY_BLOCK_SOLUTIONS[level.id] ?? [];
  if (!solution) problems.push("no reference solution");
  else {
    for (const b of boards) {
      const res = runProgram(b, solution, myBlock);
      if (!res.success) problems.push(`reference solution fails on ${b.id} (${res.failure})`);
    }
    problems.push(...offProblems(solution, setup, false), ...offProblems(myBlock, setup, true));
    const size = countBlocks(solution) + countBlocks(myBlock);
    if (size !== entry.optimalBlocks) problems.push(`reference uses ${size} blocks but optimalBlocks=${entry.optimalBlocks}`);
  }

  const best = smallestAny(boards, setup, level.blockLimit);
  if (!best) problems.push("no program within the block limit solves it");
  else if (best.size !== entry.optimalBlocks)
    problems.push(`a ${best.size}-block solution exists but optimalBlocks=${entry.optimalBlocks}`);
  notes.push(`best ${best?.size ?? "-"}`);

  const ideas = withoutIdea(island, entry, setup);
  if (ideas.length === 0) problems.push(`no "new idea" check for island stat ${island.stat}`);
  for (const w of ideas) {
    const cheat = smallestAny(boards, w.setup, level.blockLimit);
    if (cheat) problems.push(`solvable ${w.name} in ${cheat.size} blocks`);
    notes.push(`${w.name} none<=${level.blockLimit}`);
  }

  const ms = Date.now() - t0;
  const line = `${problems.length ? "FAIL" : "ok  "} ${level.id.padEnd(26)} diff ${entry.difficulty}  limit ${String(level.blockLimit).padStart(2)}  maps ${boards.length}  ${notes.join("  ")}  (${ms} ms)`;
  return { line, problems };
}

/**
 * Levels are independent, so they are checked in parallel worker threads (the exhaustive
 * searches are CPU-bound). Output is still printed island by island, in level order.
 */
async function main() {
  const only = process.argv[2];
  const t00 = Date.now();
  const levelIds = new Set();
  const sections = []; // { header, islandProblems, jobs: [{gradeId, islandIndex, levelIndex}] }
  for (const [gradeId, islands] of Object.entries(GRADE_ISLANDS)) {
    islands.forEach((island, islandIndex) => {
      if (island.kind !== "robot") return;
      if (only && !island.levels.some((e) => e.level.id.includes(only))) return;
      const p = islandProblems(gradeId, island, levelIds);
      const jobs = [];
      island.levels.forEach((entry, levelIndex) => {
        if (!only || entry.level.id.includes(only)) jobs.push({ gradeId, islandIndex, levelIndex });
      });
      sections.push({ header: `\n${island.emoji} ${gradeId} ${island.title.en} (${island.id})`, islandProblems: p, jobs });
    });
  }
  const jobs = sections.flatMap((s) => s.jobs);
  const results = new Map();
  const keyOf = (j) => `${j.gradeId}/${j.islandIndex}/${j.levelIndex}`;
  const threads = Math.max(1, Math.min(jobs.length, availableParallelism() - 1, 6));
  await new Promise((resolve, reject) => {
    if (jobs.length === 0) return resolve();
    let next = 0;
    let done = 0;
    for (let t = 0; t < threads; t++) {
      const worker = new Worker(new URL(import.meta.url));
      const feed = () => {
        if (next < jobs.length) worker.postMessage(jobs[next++]);
        else worker.terminate();
      };
      worker.on("message", (msg) => {
        results.set(msg.key, msg.result);
        done++;
        if (done === jobs.length) resolve();
        feed();
      });
      worker.on("error", reject);
      feed();
    }
  });

  let failures = 0;
  for (const s of sections) {
    console.log(s.header);
    if (s.islandProblems.length) {
      failures++;
      s.islandProblems.forEach((m) => console.log("       - " + m));
    }
    for (const j of s.jobs) {
      const r = results.get(keyOf(j));
      console.log(r.line);
      for (const p of r.problems) console.log(`       - ${p}`);
      failures += r.problems.length ? 1 : 0;
    }
  }
  const secs = ((Date.now() - t00) / 1000).toFixed(1);
  console.log(
    jobs.length === 0
      ? "\nNo Grade 5+ robot levels."
      : failures
        ? `\n${failures} problem(s). (${secs} s, ${threads} threads)`
        : `\nAll ${jobs.length} robot levels verified in ${secs} s (${threads} threads).`,
  );
  process.exit(failures ? 1 : 0);
}

if (!isMainThread) {
  parentPort.on("message", (job) => {
    const result = checkLevel(job.gradeId, job.islandIndex, job.levelIndex);
    parentPort.postMessage({ key: `${job.gradeId}/${job.islandIndex}/${job.levelIndex}`, result });
  });
} else if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
