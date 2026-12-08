// Verifies every robot-island level before it can ship.
// Run:  npm run verify:levels
//
// Every level, every island:
//   - board data is sane (in bounds, nothing on a wall, no duplicates, maps share size/start)
//   - the reference solution (robotLevelSolutions.ts, never shipped) solves every map
//   - the stored optimum is the true optimum (exhaustive search), so stars are fair
//   - difficulty never goes down, exactly 3 hints, the last level is the boss
// Plus the island's own rule — the new idea must really be needed:
//   Order      fewest blocks (BFS) == optimalBlocks <= blockLimit
//   Loops      fewest blocks without a loop == flatBlocks > blockLimit
//   Bugs       the given program fails, and no fix with fewer edits than `bugs` works
//   If         no program without an If block, within the limit, solves every map
//   Numbers    no program without the variable, within the limit, solves the level
//   My Block   no program without My Block, within the limit, solves the level
import { MAX_EVENTS, countBlocks, countEdits, runProgram } from "../src/lib/game/robotEngine.ts";
import { ROBOT_ISLANDS } from "../src/lib/game/robotIslands.ts";
import {
  LOOP_ISLAND_SOLUTIONS as SOLUTIONS,
  MY_BLOCK_SOLUTIONS,
} from "../src/lib/game/robotLevelSolutions.ts";

const PRIM_TYPES = ["forward", "left", "right"];
const COUNTS = [2, 3, 4, 5, 6, 7, 8, 9];
const VAR_KINDS = ["set", "change", "forwardX"];

// ─── exhaustive program enumeration ─────────────────────────────────────────

/**
 * Builds a generator of every program of an exact block count, for one palette.
 * Prunes only programs that have a strictly smaller equivalent (a left next to a
 * right, three identical turns in a row, a Set immediately overwritten by a Set, a
 * program ending in a block that can't move the robot), which is safe because we
 * always search smallest-first and only ask "is there a solution of size <= n?".
 */
function makeEnumerator(palette, conds, maxSetValue) {
  const has = (k) => palette.includes(k);
  const prims = PRIM_TYPES.filter(has).map((type) => ({ id: "p", type }));
  const atoms = [...prims];
  if (has("set")) for (let v = 1; v <= maxSetValue; v++) atoms.push({ id: "s", type: "set", value: v });
  if (has("change")) atoms.push({ id: "c", type: "change", delta: 1 }, { id: "c", type: "change", delta: -1 });
  if (has("forwardX")) atoms.push({ id: "x", type: "forwardX" });
  // My Block's own body ("fn", and a repeat inside it, "fnrep") can't call My Block.
  const fnAtoms = [...atoms];
  if (has("call")) atoms.push({ id: "f", type: "call" });
  const inFn = (ctx) => ctx === "fn" || ctx === "fnrep";

  const turnOf = (b) => (b && (b.type === "left" || b.type === "right") ? b.type : null);
  const allowedAfter = (b, p1, p2) => {
    const t = turnOf(b);
    if (t && turnOf(p1) && turnOf(p1) !== t) return false;
    if (t && turnOf(p1) === t && turnOf(p2) === t) return false;
    if (b.type === "set" && p1 && p1.type === "set") return false;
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
  /** Every single block (with its body) of exactly `size`, for a context. */
  function items(size, ctx) {
    const key = `${ctx}:${size}`;
    if (itemMemo.has(key)) return itemMemo.get(key);
    const out = [];
    if (size === 1) out.push(...(inFn(ctx) ? fnAtoms : atoms));
    if (has("if") && size >= 2 && ctx !== "if") {
      for (const cond of conds) for (const body of primSeqs(size - 1)) out.push({ id: "i", type: "if", cond, body });
    }
    if (has("repeat") && size >= 2 && (ctx === "root" || ctx === "fn")) {
      for (const body of [...seqs(size - 1, ctx === "fn" ? "fnrep" : "repeat")]) {
        for (const count of COUNTS) out.push({ id: "r", type: "repeat", count, body });
      }
    }
    itemMemo.set(key, out);
    return out;
  }

  // A program's last block must be able to move the robot: a trailing turn, Set or
  // change can be deleted without changing which coins get collected.
  const canMove = (b) =>
    b.type === "forward" || b.type === "forwardX" || b.type === "repeat" || b.type === "if" || b.type === "call";

  // While x is still 0 (nothing has set or changed it yet), "Forward x" and "x − 1"
  // do nothing, so they can be deleted. This only holds at the top level: inside a
  // loop, an earlier round may already have changed x.
  const touchesX = (b) =>
    b.type === "set" || b.type === "change" || (b.type === "repeat" && b.body.some(touchesX));
  const deadWhileZero = (b) =>
    b.type === "forwardX" ||
    (b.type === "change" && b.delta === -1) ||
    (b.type === "repeat" && b.body.some((c) => c.type === "forwardX") && !b.body.some(touchesX));

  // Built front to back so `dead(...)` can cut off every program that starts with a
  // prefix already known to be useless (see makeDeadCheck).
  function* seqs(n, ctx, p1 = null, p2 = null, touched = false, prefix = [], dead = null) {
    if (n === 0) {
      yield prefix;
      return;
    }
    for (let s = 1; s <= n; s++) {
      for (const item of items(s, ctx)) {
        if (!allowedAfter(item, p1, p2)) continue;
        if (ctx === "root" && s === n && !canMove(item)) continue;
        if (ctx === "root" && !touched && deadWhileZero(item)) continue;
        const next = [...prefix, item];
        const nowTouched = touched || touchesX(item);
        if (dead && dead(next, n - s, item, p1, nowTouched)) continue;
        yield* seqs(n - s, ctx, item, p1, nowTouched, next, dead);
      }
    }
  }

  // Set/change with no "Forward x" anywhere can't affect the robot, so skip those too.
  const usesX = (p) => p.some((b) => b.type === "forwardX" || (b.type === "repeat" && usesX(b.body)));
  const setsX = (p) => p.some(touchesX);

  function* programsOfSize(n, dead = null) {
    for (const p of seqs(n, "root", null, null, false, [], dead)) if (!setsX(p) || usesX(p)) yield p;
  }
  /** Every My Block body of exactly n blocks (a trailing turn matters here). */
  programsOfSize.myBlocksOfSize = (n) => seqs(n, "fn");
  return programsOfSize;
}

const solvesAll = (boards, program, myBlock = []) => boards.every((b) => runProgram(b, program, myBlock).success);

const turnTag = (b) => (b && (b.type === "left" || b.type === "right") ? b.type[0] : b && b.type === "set" ? "s" : "-");

/**
 * Prefix pruning for one search (one fixed My Block). Top-level blocks run in order, so:
 *  - a prefix that already bumps on some board can never become a solution;
 *  - two prefixes that leave every board in the same state (cell, direction, coins
 *    collected, x) with the same number of blocks left — and the same last two blocks
 *    as far as the enumeration rules care — have exactly the same possible futures,
 *    so only the first one needs exploring.
 */
function makeDeadCheck(boards, myBlock = []) {
  const seen = new Set();
  const coinIndex = boards.map((b) => new Map(b.coins.map((c, i) => [`${c.x},${c.y}`, i])));
  return (prefix, left, p1, p2, touched) => {
    let key = `${left}${turnTag(p1)}${turnTag(p2)}${touched ? "t" : ""}`;
    for (let i = 0; i < boards.length; i++) {
      const res = runProgram(boards[i], prefix, myBlock);
      if (res.failure === "bump") return true;
      let mask = 0;
      for (const ev of res.events) if (ev.collected) mask |= 1 << coinIndex[i].get(`${ev.x},${ev.y}`);
      const last = res.events[res.events.length - 1];
      // A run cut off by the event cap isn't a clean state; never merge those.
      if (res.events.length >= MAX_EVENTS) return false;
      key += last ? `|${last.x},${last.y},${last.dir},${last.varX},${mask}` : "|start";
    }
    if (seen.has(key)) return true;
    seen.add(key);
    return false;
  };
}

const callsIn = (p) => p.reduce((n, b) => n + (b.type === "call" ? 1 : b.type === "repeat" ? callsIn(b.body) : 0), 0);
const hasRepeat = (p) => p.some((b) => b.type === "repeat");

/**
 * Smallest (main program + My Block) that solves every board, counting both, up to
 * `maxSize`. Skips pairs that have a strictly smaller equivalent without My Block (the
 * no-My-Block check covers those): a 1-block My Block, or My Block used once where its
 * body could simply be pasted in (at the top level, or inside a loop if it has no loop).
 */
function smallestWithMyBlock(boards, palette, maxSize) {
  const enumerate = makeEnumerator(palette, [], 0);
  const memo = new Map();
  const myBlocks = (k) => {
    if (!memo.has(k)) memo.set(k, [...enumerate.myBlocksOfSize(k)]);
    return memo.get(k);
  };
  for (let n = 3; n <= maxSize; n++) {
    for (let k = 2; k <= n - 1; k++) {
      for (const fn of myBlocks(k)) {
        for (const main of enumerate(n - k, makeDeadCheck(boards, fn))) {
          const calls = callsIn(main);
          if (calls === 0) continue;
          if (calls === 1 && (main.some((b) => b.type === "call") || !hasRepeat(fn))) continue;
          if (solvesAll(boards, main, fn)) return { size: n, program: main, myBlock: fn };
        }
      }
    }
  }
  return null;
}

/** Smallest program (by block count) from `palette` that solves every board, up to `maxSize`. */
function smallestSolution(boards, palette, conds, maxSize) {
  const maxSet = Math.max(...boards.map((b) => Math.max(b.cols, b.rows))) - 1;
  const programsOfSize = makeEnumerator(palette, conds, maxSet);
  const dead = makeDeadCheck(boards);
  for (let n = 1; n <= maxSize; n++) {
    for (const prog of programsOfSize(n, dead)) if (solvesAll(boards, prog)) return { size: n, program: prog };
  }
  return null;
}

/** Fewest primitive blocks (no loops) that collect every coin — BFS over (cell, dir, coins). */
function fewestFlatBlocks(level) {
  const DIRS = ["N", "E", "S", "W"];
  const DX = [0, 1, 0, -1];
  const DY = [-1, 0, 1, 0];
  const walls = new Set(level.walls.map((w) => `${w.x},${w.y}`));
  const coinIndex = new Map(level.coins.map((c, i) => [`${c.x},${c.y}`, i]));
  const full = (1 << level.coins.length) - 1;
  const visited = new Uint8Array(level.cols * level.rows * 4 * (full + 1));
  const key = (x, y, d, m) => ((y * level.cols + x) * 4 + d) * (full + 1) + m;
  let frontier = [[level.start.x, level.start.y, DIRS.indexOf(level.start.dir), 0]];
  visited[key(...frontier[0])] = 1;
  for (let depth = 1; frontier.length; depth++) {
    const next = [];
    for (const [x, y, d, m] of frontier) {
      const moves = [
        [x, y, (d + 3) % 4, m],
        [x, y, (d + 1) % 4, m],
      ];
      const nx = x + DX[d];
      const ny = y + DY[d];
      if (nx >= 0 && ny >= 0 && nx < level.cols && ny < level.rows && !walls.has(`${nx},${ny}`)) {
        const ci = coinIndex.get(`${nx},${ny}`);
        moves.push([nx, ny, d, ci === undefined ? m : m | (1 << ci)]);
      }
      for (const s of moves) {
        if (s[3] === full) return depth;
        const k = key(...s);
        if (!visited[k]) {
          visited[k] = 1;
          next.push(s);
        }
      }
    }
    frontier = next;
  }
  return null;
}

/** Every in-place edit slot of a Bug Island program: a move type or a repeat count. */
function editSlots(program, path = []) {
  const slots = [];
  program.forEach((b, i) => {
    if (b.type === "repeat") {
      slots.push({ path: [...path, i], kind: "count", options: COUNTS.filter((c) => c !== b.count) });
      slots.push(...editSlots(b.body, [...path, i, "body"]));
    } else if (PRIM_TYPES.includes(b.type)) {
      slots.push({ path: [...path, i], kind: "type", options: PRIM_TYPES.filter((t) => t !== b.type) });
    }
  });
  return slots;
}

function applyEdit(program, slot, value) {
  const copy = structuredClone(program);
  let node = copy;
  for (let i = 0; i < slot.path.length - 1; i++) node = node[slot.path[i]];
  const target = node[slot.path[slot.path.length - 1]];
  if (slot.kind === "count") target.count = value;
  else target.type = value;
  return copy;
}

/** Fewest edits that make the buggy program solve the board (searching up to `maxEdits`). */
function fewestEdits(board, buggy, maxEdits) {
  const slots = editSlots(buggy);
  for (let k = 1; k <= maxEdits; k++) {
    const rec = (start, prog, left) => {
      if (left === 0) return runProgram(board, prog).success;
      for (let s = start; s < slots.length; s++) {
        for (const v of slots[s].options) if (rec(s + 1, applyEdit(prog, slots[s], v), left - 1)) return true;
      }
      return false;
    };
    if (rec(0, buggy, k)) return k;
  }
  return null;
}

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
  return problems;
}

// ─── run ────────────────────────────────────────────────────────────────────
// Optional filter: `npm run verify:levels -- var-05` checks only matching level ids
// (difficulty order is still checked across the whole island).

const only = process.argv[2];
let failures = 0;
let total = 0;
for (const island of ROBOT_ISLANDS) {
  if (only && !island.levels.some((e) => e.level.id.includes(only))) continue;
  console.log(`\n${island.emoji} ${island.title.en} (${island.id})`);
  let prevDifficulty = 0;
  island.levels.forEach((entry, index) => {
    if (only && !entry.level.id.includes(only)) {
      prevDifficulty = entry.difficulty;
      return;
    }
    total += 1;
    const { level } = entry;
    const boards = [level, ...(entry.variants ?? [])];
    const palette = entry.palette ?? island.palette;
    const conds = entry.conds ?? ["blocked", "red", "blue"];
    const t0 = Date.now();
    const problems = boards.flatMap(sanityProblems);
    const notes = [];

    for (const b of boards.slice(1)) {
      if (b.cols !== level.cols || b.rows !== level.rows) problems.push(`${b.id}: map size differs from the main map`);
      if (b.start.x !== level.start.x || b.start.y !== level.start.y || b.start.dir !== level.start.dir)
        problems.push(`${b.id}: start differs from the main map`);
      if (b.blockLimit !== level.blockLimit) problems.push(`${b.id}: blockLimit differs from the main map`);
    }

    const solution = SOLUTIONS[level.id];
    const myBlock = MY_BLOCK_SOLUTIONS[level.id] ?? [];
    if (!solution) problems.push("no reference solution");
    else {
      boards.forEach((b) => {
        const res = runProgram(b, solution, myBlock);
        if (!res.success) problems.push(`reference solution fails on ${b.id} (${res.failure})`);
      });
      const size = countBlocks(solution) + countBlocks(myBlock);
      if (size !== entry.optimalBlocks) problems.push(`reference uses ${size} blocks but optimalBlocks=${entry.optimalBlocks}`);
    }

    if (island.mode === "debug") {
      if (!entry.buggy || !entry.bugs) problems.push("debug level needs buggy + bugs");
      else {
        if (runProgram(level, entry.buggy).success) problems.push("the buggy program already works");
        if (countBlocks(entry.buggy) > level.blockLimit) problems.push("buggy program is over the block limit");
        if (solution) {
          const e = countEdits(entry.buggy, solution);
          if (e !== entry.bugs) problems.push(`reference fix needs ${e} edits but bugs=${entry.bugs}`);
        }
        const fewest = fewestEdits(level, entry.buggy, entry.bugs);
        if (fewest !== entry.bugs) problems.push(`fewest fixing edits is ${fewest ?? `> ${entry.bugs}`} but bugs=${entry.bugs}`);
        notes.push(`bugs ${fewest ?? "-"}`);
      }
    } else if (palette.every((k) => PRIM_TYPES.includes(k))) {
      // Order Island: plain moves only, so BFS gives the exact optimum.
      const flat = fewestFlatBlocks(level);
      if (flat !== entry.optimalBlocks) problems.push(`fewest blocks is ${flat} but optimalBlocks=${entry.optimalBlocks}`);
      if (flat !== null && flat > level.blockLimit) problems.push(`unsolvable within the limit (${flat} > ${level.blockLimit})`);
      notes.push(`best ${flat ?? "-"}`);
    } else if (island.stat === "function") {
      const best = smallestWithMyBlock(boards, palette, level.blockLimit);
      if (!best) problems.push("no program with My Block within the block limit solves it");
      else if (best.size !== entry.optimalBlocks)
        problems.push(`a ${best.size}-block solution exists but optimalBlocks=${entry.optimalBlocks}`);
      notes.push(`best ${best?.size ?? "-"}`);

      const without = palette.filter((k) => k !== "call");
      if (without.every((k) => PRIM_TYPES.includes(k))) {
        const flat = fewestFlatBlocks(level);
        if (flat !== entry.flatBlocks) problems.push(`fewest blocks without My Block is ${flat} but flatBlocks=${entry.flatBlocks}`);
        if (flat !== null && flat <= level.blockLimit) problems.push(`solvable without My Block (${flat} <= limit)`);
        notes.push(`no-MyBlock ${flat ?? "-"}`);
      } else {
        if (entry.flatBlocks !== undefined) problems.push("flatBlocks is only checked for levels without loops");
        const cheat = smallestSolution(boards, without, conds, level.blockLimit);
        if (cheat) problems.push(`solvable without My Block in ${cheat.size} blocks`);
        notes.push(`no-MyBlock none<=${level.blockLimit}`);
      }
    } else {
      const best = smallestSolution(boards, palette, conds, level.blockLimit);
      if (!best) problems.push("no program within the block limit solves it");
      else if (best.size !== entry.optimalBlocks)
        problems.push(`a ${best.size}-block solution exists but optimalBlocks=${entry.optimalBlocks}`);
      notes.push(`best ${best?.size ?? "-"}`);

      if (island.stat === "loop") {
        const flat = fewestFlatBlocks(level);
        if (flat !== entry.flatBlocks) problems.push(`fewest blocks without loops is ${flat} but flatBlocks=${entry.flatBlocks}`);
        if (flat !== null && flat <= level.blockLimit) problems.push(`solvable without a loop (${flat} <= limit)`);
        notes.push(`no-loop ${flat ?? "-"}`);
      }
      if (island.stat === "maps" || island.stat === "variable") {
        const without = palette.filter((k) => (island.stat === "maps" ? k !== "if" : !VAR_KINDS.includes(k)));
        const cheat = smallestSolution(boards, without, conds, level.blockLimit);
        const idea = island.stat === "maps" ? "If" : "variable";
        if (cheat) problems.push(`solvable without the ${idea} in ${cheat.size} blocks`);
        notes.push(`no-${idea} none<=${level.blockLimit}`);
      }
    }

    if (entry.difficulty < prevDifficulty) problems.push(`difficulty drops from ${prevDifficulty} to ${entry.difficulty}`);
    prevDifficulty = entry.difficulty;
    if (entry.hints.length !== 3) problems.push("needs exactly 3 hints");
    const isLast = index === island.levels.length - 1;
    if (Boolean(entry.boss) !== isLast) problems.push(isLast ? "last level should be the boss" : "only the last level is a boss");

    const ms = Date.now() - t0;
    console.log(
      `${problems.length ? "FAIL" : "ok  "} ${level.id.padEnd(24)} diff ${entry.difficulty}  limit ${String(level.blockLimit).padStart(2)}  maps ${boards.length}  ${notes.join("  ")}  (${ms} ms)`,
    );
    for (const p of problems) console.log(`       - ${p}`);
    failures += problems.length ? 1 : 0;
  });
}

console.log(failures ? `\n${failures} level(s) failed.` : `\nAll ${total} levels verified.`);
process.exit(failures ? 1 : 0);
