// Botopia — the Practice Arcade: endless, freshly made puzzles for every coding idea, so a child can
// repeat a concept many times without it getting boring. Pure and deterministic (topic + tier + seed
// always give the same puzzle), so scripts/verify-botopia.mjs can prove thousands of them; imports use ".ts".
//
// Practice puzzles are NOT island levels: they get synthetic numbers (8000+) and are never stored in
// save.levels (saves key island levels by number). Their progress lives in save.practice.
//
// Every puzzle is proven when it is made (checkPractice): the reference solution wins on every map,
// an empty program loses, typed-in answers and "just walk to the flag" programs lose, test maps differ,
// bug-hunt starters really fail, and Predict answers are what really happens. If a seed's puzzle fails
// a check, the next seed is tried.

import { type AiCard, type Cmd, type CodeLevel, type Cond, type MapSpec, type Pal, type Py2Tag, type PyData, type Theme, parseLevel } from "./levels.ts";
import { type Block, type Program, countBlocks, parsePython, pathLines, toPython, updateBlock } from "./program.ts";
import { Halt, Run, type SimResult, levelMaps, noChanges, runAll, shortestFlat, startState } from "./sim.ts";
import { parsePy2, py2Maps, runPy2, runPy2All } from "./py2.ts";
import { type TrailSpec, grid, trail } from "./islands/trail.ts";
import { littleProblems } from "./little.ts";

/** A valid stand-in card for the Little Bots checks (practice puzzles show the topic tip instead). */
const LITTLE_CARD: AiCard = { title: "Practice", body: "Practice makes it easy.", question: "Ready?", options: ["👍 Yes", "🙂 Ready"], answer: 0, why: "Practice helps." };

// ---------------------------------------------------------------- topics

export type TopicId =
  | "tinysteps"
  | "tinyloops"
  | "tinybugs"
  | "seq"
  | "loops"
  | "until"
  | "sensors"
  | "functions"
  | "debug"
  | "python"
  | "vars"
  | "lists"
  | "strings"
  | "params"
  | "search"
  | "recursion"
  | "dicts"
  | "bfs"
  | "knn";

/** Challenge types. Speed has no clock: it only counts Nano's moves. */
export type Challenge = "classic" | "fewest" | "bug" | "predict" | "speed";

export const TIERS = ["Easy", "Medium", "Hard", "Expert"] as const;
export const EXPERT = 3;

export interface Topic {
  id: TopicId;
  name: string;
  icon: string;
  /** 1-4, the world of the island that teaches it */
  world: 1 | 2 | 3 | 4;
  /** the island that teaches it: the topic opens when that island's boss is beaten */
  island: number;
  what: string;
  /** a short tip shown after a win */
  tip: string;
  /** challenge types, taken in turn as the seeds go up */
  kinds: Challenge[];
  /** Little Bots topic (Grades 1-3, ages 6-8): picture blocks, short read-aloud text, tiny maps */
  little?: boolean;
}

const BLOCK_KINDS: Challenge[] = ["classic", "fewest", "predict", "classic", "bug"];
const PY2_KINDS: Challenge[] = ["classic", "predict", "classic", "bug", "fewest"];

export const TOPICS: Topic[] = [
  { id: "tinysteps", name: "Little Steps", icon: "🐾", world: 1, island: 22, little: true, what: "Go, turn and jump to the flag", tip: "Be Nano! Point your finger and walk the path, one block at a time.", kinds: ["classic", "classic", "speed", "classic", "bug"] },
  { id: "tinyloops", name: "Little Loops", icon: "🔁", world: 1, island: 29, little: true, what: "Repeat blocks for long roads and patterns", tip: "Find the part that happens again and again. Put it in Repeat!", kinds: ["classic", "fewest", "classic", "bug"] },
  { id: "tinybugs", name: "Little Bug Hunt", icon: "🐞", world: 1, island: 26, little: true, what: "One block is wrong: find it and fix it", tip: "Watch Nano go. Where does it first go wrong? Fix just that block.", kinds: ["bug"] },
  { id: "seq", name: "Step by Step", icon: "👣", world: 1, island: 1, what: "Put moves in the right order", tip: "Every turn and every step is one instruction. Programs run in order, top to bottom.", kinds: ["classic", "speed", "predict", "classic", "speed", "bug"] },
  { id: "loops", name: "Loops", icon: "🔁", world: 1, island: 2, what: "Repeat steps instead of writing them again", tip: "Spot the pattern first. The part that repeats goes inside the loop.", kinds: BLOCK_KINDS },
  { id: "until", name: "Repeat Until", icon: "⏩", world: 1, island: 3, what: "Loops that stop when a sensor says so", tip: "A sensor loop works on roads of ANY length. That's why one program fits every map.", kinds: BLOCK_KINDS },
  { id: "sensors", name: "If / Else", icon: "🔀", world: 1, island: 3, what: "Let sensors choose what Nano does", tip: "If / else is a fork in your program: the sensor picks which way it goes.", kinds: BLOCK_KINDS },
  { id: "functions", name: "My Move", icon: "⭐", world: 1, island: 6, what: "Name a group of moves and reuse it", tip: "Teach a skill once, then just say its name. Fix it once and every call gets better.", kinds: BLOCK_KINDS },
  { id: "debug", name: "Bug Hunt", icon: "🐞", world: 1, island: 6, what: "Find and fix the broken step", tip: "Run it, watch where it first goes wrong, and change only that part.", kinds: ["bug"] },
  { id: "python", name: "Python Steps", icon: "🐍", world: 1, island: 8, what: "Type Nano's programs in Python", tip: "Indentation (the spaces in front) decides which lines are inside a loop or a def.", kinds: ["classic", "fewest", "speed", "predict", "bug"] },
  { id: "vars", name: "Variables & Print", icon: "📦", world: 2, island: 9, what: "Count, add and print with variables", tip: "Start a counter at the right value, change it inside the loop, print it after the loop.", kinds: PY2_KINDS },
  { id: "strings", name: "Text Tricks", icon: "🔤", world: 3, island: 16, what: "Loop through text letter by letter", tip: "for ch in word: visits every letter in order. Build new text with +.", kinds: PY2_KINDS },
  { id: "lists", name: "Lists & Loops", icon: "📋", world: 2, island: 11, what: "Collect values in lists and loop over them", tip: "A list keeps values in order. append() adds to the end; positions start at 0.", kinds: PY2_KINDS },
  { id: "params", name: "Functions with Inputs", icon: "🧩", world: 3, island: 13, what: "def with inputs, and return answers", tip: "Inputs go in through the brackets; return sends the answer back out.", kinds: PY2_KINDS },
  { id: "recursion", name: "Recursion", icon: "🪆", world: 3, island: 13, what: "Functions that call themselves", tip: "Every recursive function needs a base case that stops it, and a smaller problem each call.", kinds: PY2_KINDS },
  { id: "search", name: "Search & Sort", icon: "🔎", world: 3, island: 14, what: "Find, pick the best, and sort", tip: "Searching and sorting are loops plus comparisons. Count from 0, check the edges!", kinds: PY2_KINDS },
  { id: "dicts", name: "Dictionaries", icon: "🗃️", world: 4, island: 17, what: "Look up and count with keys", tip: "A dictionary finds a value by its key in one step: counts[key] += 1.", kinds: PY2_KINDS },
  { id: "bfs", name: "Grids & BFS", icon: "🧭", world: 4, island: 19, what: "Read a map as data and find shortest paths", tip: "BFS explores in rings: everything 1 step away, then 2, then 3. The first visit is the shortest.", kinds: PY2_KINDS },
  { id: "knn", name: "Nearest Neighbour", icon: "🤖", world: 4, island: 20, what: "Let data decide: nearest examples and accuracy", tip: "k-nearest neighbours asks the closest examples to vote. Always test on data the model hasn't seen.", kinds: PY2_KINDS },
];

export const topicById = (id: string): Topic | undefined => TOPICS.find((t) => t.id === id);

export const CHALLENGES: Record<Challenge, { name: string; icon: string; goal: string }> = {
  classic: { name: "Classic", icon: "🧩", goal: "Solve the puzzle your way." },
  fewest: { name: "Fewest blocks", icon: "✂️", goal: "Win using par or fewer. Make it short and smart!" },
  bug: { name: "Bug hunt", icon: "🐞", goal: "This program has a bug. Find it and fix it!" },
  predict: { name: "Predict", icon: "🔮", goal: "Read the program and guess what happens. No coding!" },
  speed: { name: "Speed run", icon: "⚡", goal: "Find the route with the fewest moves. No clock: take your time!" },
};

export interface PracticeInfo {
  topic: TopicId;
  tier: number;
  /** the seed this puzzle was made from (the next puzzle uses seed + 1) */
  seed: number;
  kind: Challenge;
  /** Predict: the program to read, the question, the choices and the right one (on the main map) */
  predict?: { program: string; question: string; options: string[]; answer: number };
  /** Speed: the fewest moves that can win on the main map */
  bestMoves?: number;
}

export type PracticeLevel = CodeLevel & { practice: PracticeInfo };

/** Practice numbers start here, far away from island levels (1..100). Never stored in save.levels. */
export const PRACTICE_N = 8000;

// ---------------------------------------------------------------- adaptive tiers (pure, used by save.ts)

export interface PracticeRecord {
  /** 0 Easy .. 3 Expert */
  tier: number;
  /** highest tier reached (the child may pick any tier up to here) */
  top: number;
  wins: number;
  /** the next seed to play */
  seed: number;
  /** clean wins / struggles in a row at this tier */
  clean: number;
  rough: number;
  /** Speed runs finished with the best possible number of moves */
  perfect: number;
}

export const blankPractice = (): PracticeRecord => ({ tier: 0, top: 0, wins: 0, seed: 1, clean: 0, rough: 0, perfect: 0 });

/** How a puzzle went: clean = few failed runs and hints, struggle = many (or skipped after trying hard). */
export type PracticeOutcome = "clean" | "ok" | "struggle";

/**
 * Adaptive difficulty: 3 clean wins in a row move up a tier, 2 struggles in a row move down one.
 * Never a penalty: rewards and wins are never taken away. Returns the tier change.
 */
export function adaptTier(rec: PracticeRecord, o: PracticeOutcome): -1 | 0 | 1 {
  if (o === "clean") {
    rec.clean++;
    rec.rough = 0;
  } else if (o === "struggle") {
    rec.rough++;
    rec.clean = 0;
  } else rec.rough = 0;
  if (rec.clean >= 3 && rec.tier < EXPERT) {
    rec.tier++;
    rec.top = Math.max(rec.top, rec.tier);
    rec.clean = rec.rough = 0;
    return 1;
  }
  if (rec.rough >= 2 && rec.tier > 0) {
    rec.tier--;
    rec.clean = rec.rough = 0;
    return -1;
  }
  return 0;
}

/** clean: at most 1 failed run and 1 hint; struggle: 4+ failed runs or every hint. */
export function outcomeOf(fails: number, hints: number): PracticeOutcome {
  if (fails >= 4 || hints >= 3) return "struggle";
  return fails <= 1 && hints <= 1 ? "clean" : "ok";
}

// ---------------------------------------------------------------- seeded randomness

interface Rng {
  int(lo: number, hi: number): number;
  pick<T>(xs: readonly T[]): T;
  chance(p: number): boolean;
  shuffle<T>(xs: readonly T[]): T[];
}

function makeRng(key: string): Rng {
  let a = 2166136261;
  for (let i = 0; i < key.length; i++) a = Math.imul(a ^ key.charCodeAt(i), 16777619);
  // mulberry32
  const f = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (lo: number, hi: number) => lo + Math.floor(f() * (hi - lo + 1));
  return {
    int,
    pick: (xs) => xs[Math.floor(f() * xs.length)],
    chance: (p) => f() < p,
    shuffle: (xs) => {
      const o = [...xs];
      for (let i = o.length - 1; i > 0; i--) {
        const j = Math.floor(f() * (i + 1));
        [o[i], o[j]] = [o[j], o[i]];
      }
      return o;
    },
  };
}

/** n different whole numbers from lo..hi */
const distinct = (r: Rng, n: number, lo: number, hi: number) => r.shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, n);

// ---------------------------------------------------------------- maps

type D = "N" | "E" | "S" | "W";
const DIRS: D[] = ["N", "E", "S", "W"];
const STEP: Record<D, [number, number]> = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
const turn = (d: D, t: string): D => DIRS[(DIRS.indexOf(d) + (t === "L" ? 3 : 1)) % 4];
const THEMES: Theme[] = ["meadow", "mine", "forest", "farm", "hall", "maze", "harbor", "city"];

/** Road moves for legs walked one after another, turning (R / L) between them. */
function legMoves(start: D, lens: number[], turns: string): string {
  let d = start;
  return lens.map((n, i) => `${(d = i ? turn(d, turns[i - 1]) : d)}${n}`).join(" ");
}

/** Every road cell from Nano (0) to the flag. */
function cellsOf(moves: string): Array<{ x: number; z: number; d: D }> {
  const out = [{ x: 0, z: 0, d: moves.trim()[0] as D }];
  for (const m of moves.trim().split(/\s+/)) {
    const d = m[0] as D;
    for (let i = 0; i < Number(m.slice(1)); i++) {
      const p = out[out.length - 1];
      out.push({ x: p.x + STEP[d][0], z: p.z + STEP[d][1], d });
    }
  }
  return out;
}

/** trail(), optionally with a height for every road cell (stairs). */
function road(t: TrailSpec, height?: (i: number) => number): MapSpec {
  const m = trail(t);
  if (!height) return m;
  const z0 = m.objects.findIndex((row) => /[NESW]/.test(row));
  const x0 = m.objects[z0].search(/[NESW]/);
  const rows = m.heights.map((row) => [...row]);
  cellsOf(t.moves).forEach((c, i) => (rows[z0 + c.z][x0 + c.x] = String(height(i))));
  return { ...m, heights: rows.map((row) => row.join("")) };
}

/** A random road (trail() refuses roads that touch themselves, so try a few). */
function roadTry(r: Rng, make: () => TrailSpec, height?: (i: number) => number): MapSpec {
  for (let a = 0; a < 15; a++)
    try {
      return road(make(), height);
    } catch {
      /* the road touched itself: draw another */
    }
  throw new Error("no road fits");
}

/** Does a road with these moves fit (not touching itself)? */
function fits(moves: string): boolean {
  try {
    trail({ moves });
    return true;
  } catch {
    return false;
  }
}

const winding = (r: Rng, legs: number, lo: number, hi: number, turns: "any" | "R" | "L") =>
  legMoves(
    r.pick(DIRS),
    Array.from({ length: legs }, () => r.int(lo, hi)),
    Array.from({ length: legs - 1 }, () => (turns === "any" ? r.pick(["L", "R"]) : turns)).join(""),
  );

/**
 * An open field (Step by Step and Speed runs): Nano on the left, the flag on the right, trees in
 * between. Hard adds a cliff (Jump), Expert a wall with rocks (Mine) and a gear to collect.
 */
function fieldMap(r: Rng, tier: number): MapSpec {
  const w = [5, 6, 7, 8][tier],
    d = [4, 5, 5, 6][tier];
  const h = Array.from({ length: d }, () => Array<number>(w).fill(1));
  const o = Array.from({ length: d }, () => Array<string>(w).fill("."));
  o[r.int(0, d - 1)][0] = r.pick(DIRS);
  o[r.int(0, d - 1)][w - 1] = "F";
  if (tier >= 2) for (const row of h) row[w - 1] = row[w - 2] = 2;
  if (tier === 3) {
    // a wall across the field: trees, with two rocks Nano can mine through
    const rocks = distinct(r, 2, 0, d - 1);
    o.forEach((row, z) => (row[2] = rocks.includes(z) ? "R" : "T"));
    o[r.int(0, d - 1)][r.int(3, w - 3)] = "G";
  }
  const free: Array<[number, number]> = [];
  o.forEach((row, z) => row.forEach((c, x) => x > 0 && x < w - 1 && c === "." && free.push([z, x])));
  for (const [z, x] of r.shuffle(free).slice(0, [1, 3, 4, 4][tier])) o[z][x] = "T";
  const W = Math.max(w + 2, 5);
  const wrap = (cells: string) => ("." + cells + ".").padEnd(W, ".");
  const blank = ".".repeat(W);
  return {
    heights: [blank, ...h.map((row) => wrap(row.join(""))), blank, wrap("11")],
    objects: [blank, ...o.map((row) => wrap(row.join(""))), blank, wrap("P.")],
  };
}

const ACT_PY: Record<Cmd, string> = { F: "forward", L: "left", R: "right", J: "jump", M: "mine", Z: "wait" };

/** Breadth-first search for the fewest moves that win (the Speed run's best route). */
export function bestRoute(spec: MapSpec, acts: Cmd[], limit = 30): Cmd[] | null {
  const lv = parseLevel(spec);
  type Node = { s: ReturnType<typeof startState>; dug: string; prev: number; c: Cmd };
  const nodes: Node[] = [{ s: startState(lv), dug: "", prev: -1, c: "F" }];
  const key = (n: Node) => `${n.s.x},${n.s.z},${n.s.dir},${n.s.gears},${n.dug}`;
  const seen = new Set([key(nodes[0])]);
  let frontier = [0];
  for (let depth = 1; depth <= limit && frontier.length; depth++) {
    const next: number[] = [];
    for (const ni of frontier)
      for (const c of acts) {
        const run = new Run(lv, noChanges());
        run.s = nodes[ni].s;
        run.dug = new Set(nodes[ni].dug ? nodes[ni].dug.split(";") : []);
        try {
          run.act(c, "m:0");
        } catch (e) {
          if (e instanceof Halt && e.win) {
            const out = [c];
            for (let i = ni; i > 0; i = nodes[i].prev) out.unshift(nodes[i].c);
            return out;
          }
          continue;
        }
        const node = { s: run.s, dug: [...run.dug].sort().join(";"), prev: ni, c };
        const k = key(node);
        if (!seen.has(k)) {
          seen.add(k);
          nodes.push(node);
          next.push(nodes.length - 1);
        }
      }
    frontier = next;
  }
  return null;
}

/** Nano's moves in a run (every step except printing and the win cheer). */
export const movesOf = (r: SimResult) => r.steps.filter((s) => s.event !== "win" && s.event !== "print").length;

// ---------------------------------------------------------------- generators

interface Bug {
  from: string;
  to: string;
  fix: string;
}

/** What a topic generator makes; practiceLevel() turns it into a level and adds the challenge. */
interface Draft {
  title: string;
  mission: string;
  learn: string;
  hints: [string, string, string];
  /** main map first */
  maps: MapSpec[];
  palette: Pal[];
  conds?: Cond[];
  solution: string;
  /** World 1 typed Python */
  python?: boolean;
  /** Worlds 2-4: typed Python with variables. Bugs are text swaps on the solution (Bug hunt, Predict). */
  py2?: { tags: Py2Tag[]; mustFail?: string[]; ban?: string[]; starter?: string; bugs: Bug[] };
  /** the par must need a loop or function: no flat program may fit in par */
  needLoop?: boolean;
  /** Little Bots puzzle (picture blocks) */
  little?: boolean;
}

type Gen = (r: Rng, tier: number, o: { py: boolean; speed: boolean }) => Draft;

const say = (py: boolean, blocks: string, python: string) => (py ? python : blocks);
const fwd = (n: number, ind = "") => Array.from({ length: n }, () => `${ind}forward()`).join("\n");
const turnPy = (t: string) => (t === "L" ? "left()" : "right()");
const turnName = (t: string, py: boolean) => (py ? turnPy(t) : t === "L" ? "Turn left" : "Turn right");

// ---------------- World 1: blocks (and World 1 typed Python)

const seq: Gen = (r, tier, { py }) => {
  const spec = fieldMap(r, tier);
  const acts: Cmd[] = [["F", "L", "R"], ["F", "L", "R"], ["F", "L", "R", "J"], ["F", "L", "R", "J", "M"]][tier] as Cmd[];
  const route = bestRoute(spec, acts);
  if (!route || route.length < [4, 7, 9, 12][tier]) throw new Error("route too short");
  if (tier >= 2 && !route.includes("J")) throw new Error("no jump needed");
  return {
    title: r.pick(["Meadow Dash", "Tree Dodge", "Flag Hunt", "Field Trip", "Round the Trees", "Shortcut Seeker"]),
    mission:
      tier === 3
        ? "Dig through the rock wall, grab the gear and climb up to the flag!"
        : tier === 2
          ? "Find a way round the trees, then jump up the cliff to the flag."
          : "Trees are in the way! Program Nano's moves to reach the flag.",
    learn: "A program is a list of instructions that runs in order. Direction matters!",
    hints: [
      "Imagine you are Nano. Which way are you facing after each turn?",
      tier >= 2 ? `A higher block needs ${say(py, "Jump forward", "jump()")}.${tier === 3 ? ` Rocks need ${say(py, "Mine", "mine()")} first.` : ""}` : "Plan the route around the trees first, then add the moves.",
      `The shortest route takes ${route.length} moves.`,
    ],
    maps: [spec],
    palette: acts,
    solution: route.map((c) => `${ACT_PY[c]}()`).join("\n"),
  };
};

const loops: Gen = (r, tier, { py }) => {
  const d = r.pick(DIRS);
  const pal: Pal[] = ["F", "L", "R", "rep"];
  const repeat = (n: number, what: string) => say(py, `Repeat ${n} times: ${what}.`, `for i in range(${n}): ${what}`);
  if (tier === 0) {
    if (r.chance(0.5)) {
      // two long straights with one turn: two loops
      const [a, b] = [r.int(5, 9), r.int(5, 9)];
      const t = r.pick(["L", "R"]);
      return {
        title: r.pick(["Corner Express", "Long Bend", "L-Road", "Turn and Run"]),
        mission: `A long road, a turn, and another long road. Use two loops to get Nano to the flag!`,
        learn: "A program can have more than one loop. Each loop does one long straight part.",
        hints: ["Count the squares before the corner, then after it.", say(py, `First loop: ${a} times Move forward. Then ${turnName(t, py)}.`, `First loop: for i in range(${a}): forward(). Then ${turnName(t, py)}.`), say(py, `Repeat ${a}: Move forward. ${turnName(t, py)}. Repeat ${b}: Move forward.`, `for i in range(${a}): forward() / ${turnPy(t)} / for i in range(${b}): forward()`)],
        maps: [road({ moves: legMoves(d, [a, b], t) })],
        palette: pal,
        solution: `for i in range(${a}):\n    forward()\n${turnPy(t)}\nfor i in range(${b}):\n    forward()`,
        needLoop: true,
      };
    }
    const n = r.int(7, 12);
    return {
      title: r.pick(["The Long Tunnel", "Endless Bridge", "Straight Shot", "Runway Run"]),
      mission: `The road is ${n} squares long! Use a loop so Nano walks all the way to the flag.`,
      learn: "A loop repeats the same steps, so a long program becomes short.",
      hints: ["Count the squares from Nano to the flag.", say(py, "Put ONE Move forward block inside a Repeat block.", "Put forward() inside a for loop."), repeat(n, say(py, "Move forward", "forward()"))],
      maps: [road({ moves: `${d}${n}` })],
      palette: pal,
      solution: `for i in range(${n}):\n    forward()`,
      needLoop: true,
    };
  }
  if (tier === 1) {
    const k = r.int(4, 7);
    if (r.chance(0.5)) {
      const marks = Object.fromEntries(Array.from({ length: k }, (_, i) => [i + 1, "R"]));
      const after = r.int(1, 3);
      return {
        title: r.pick(["Rock Wall", "Rubble Run", "Pebble Path", "Dig Dig Dig"]),
        mission: `${k} rocks block the road! Find the pattern and dig through with a loop.`,
        learn: "Find the pattern: the steps that repeat go inside the loop.",
        hints: [`To pass one rock Nano needs two steps: ${say(py, "Mine, then Move forward", "mine(), then forward()")}.`, `There are ${k} rocks. Then walk ${after} more ${after === 1 ? "step" : "steps"} to the flag.`, `${repeat(k, say(py, "Mine, Move forward", "mine() and forward()"))} Then ${after} more forward.`],
        maps: [road({ moves: `${d}${k + after}`, marks })],
        palette: [...pal, "M"],
        solution: `for i in range(${k}):\n    mine()\n    forward()\n${fwd(after, "")}`,
        needLoop: true,
      };
    }
    return {
      title: r.pick(["Giant Stairs", "Step Climber", "Up and Up", "Sky Steps"]),
      mission: `A staircase of ${k} steps leads to the flag. Every step is a jump up, then a walk. Climb it with a loop!`,
      learn: "When the same two moves happen again and again, put both inside one loop.",
      hints: ["Look at one step of the staircase. Which two moves climb it?", `One step is: ${say(py, "Jump forward, Move forward", "jump(), forward()")}.`, repeat(k, say(py, "Jump forward, Move forward", "jump() and forward()"))],
      maps: [road({ moves: `${d}${2 * k}` }, (i) => 1 + Math.ceil(i / 2))],
      palette: [...pal, "J"],
      solution: `for i in range(${k}):\n    jump()\n    forward()`,
      needLoop: true,
    };
  }
  const t = r.pick(["L", "R"]);
  const back = t === "L" ? "R" : "L";
  const a = tier === 2 ? r.int(1, 3) : r.int(2, 4),
    b = tier === 2 ? r.int(1, 3) : r.int(3, 4);
  const n = tier === 2 ? r.int(3, 5) : r.int(2, 3);
  const moves = Array.from({ length: n }, () => `${d}${a} ${turn(d, t)}${b}`).join(" ");
  const body =
    tier === 2
      ? `${fwd(a, "    ")}\n    ${turnPy(t)}\n${fwd(b, "    ")}\n    ${turnPy(back)}`
      : `    for j in range(${a}):\n        forward()\n    ${turnPy(t)}\n    for j in range(${b}):\n        forward()\n    ${turnPy(back)}`;
  return {
    title: r.pick(["Zigzag Canyon", "Staircase Road", "Lightning Path", "Snake Trail"]),
    mission: `The road zigzags ${n} times. Find the repeating pattern and loop it${tier === 3 ? ", with loops INSIDE your loop" : ""}.`,
    learn: tier === 3 ? "Loops can go inside loops (nested loops): the inner loop runs completely on every lap of the outer one." : "A pattern can have turns in it. Loop the whole pattern, turns and all.",
    hints: [
      "Find the part of the road that repeats. Where does it start again?",
      `One pattern is: ${a} forward, ${turnName(t, py)}, ${b} forward, ${turnName(back, py)}.`,
      tier === 3 ? say(py, `Repeat ${n}: (Repeat ${a}: forward), ${turnName(t, false)}, (Repeat ${b}: forward), ${turnName(back, false)}.`, `for i in range(${n}): with two small for loops inside`) : repeat(n, "the pattern"),
    ],
    maps: [road({ moves })],
    palette: pal,
    solution: `for i in range(${n}):\n${body}`,
    needLoop: true,
  };
};

const until: Gen = (r, tier, { py }) => {
  const t = r.pick(["L", "R"]);
  const tn = turnName(t, py);
  if (tier === 0) {
    const lens = distinct(r, 3, 3, 12);
    return {
      title: r.pick(["Walk Until the Flag", "Any Length Road", "Three Roads", "Flag Finder"]),
      mission: "Three roads, three different lengths. Write ONE program that reaches the flag on all of them!",
      learn: "A 'repeat until' loop keeps going until a sensor says the job is done.",
      hints: ["A Repeat with a number fits one road, but not the others.", say(py, "Use 'Repeat until at the flag'.", "Use while not at_flag():"), say(py, "Repeat until at the flag: Move forward.", "while not at_flag(): forward()")],
      maps: lens.map((n) => road({ moves: `${r.pick(DIRS)}${n}` })),
      palette: ["F", "L", "R", "until"],
      solution: "while not at_flag():\n    forward()",
    };
  }
  if (tier === 1) {
    const maps = [0, 1, 2].map(() => road({ moves: legMoves(r.pick(DIRS), [r.int(2, 6), r.int(2, 6)], t) }));
    return {
      title: r.pick(["Round the Bend", "Corner Walk", "One Turn Road"]),
      mission: `Every road turns ${t === "L" ? "left" : "right"} once, but the parts have different lengths. Walk while the path is clear, turn, then walk to the flag.`,
      learn: "'While path ahead' stops exactly at the corner, however far away it is.",
      hints: ["There are 3 parts: walk to the corner, turn, walk to the flag.", say(py, "Use 'Repeat while path ahead: Move forward' for the first part.", "Use while path_ahead(): forward() for the first part."), say(py, `Repeat while path ahead: Move forward. ${tn}. Repeat until at the flag: Move forward.`, `while path_ahead(): forward(), then ${tn}, then while not at_flag(): forward()`)],
      maps,
      palette: ["F", "L", "R", "while", "until"],
      conds: ["pathAhead"],
      solution: `while path_ahead():\n    forward()\n${turnPy(t)}\nwhile not at_flag():\n    forward()`,
    };
  }
  if (tier === 2) {
    const maps = [0, 1, 2].map(() => roadTry(r, () => ({ moves: legMoves(r.pick(DIRS), [r.int(2, 5), r.int(2, 5), r.int(2, 5)], t + t) })));
    return {
      title: r.pick(["Double Bend", "Two Corners", "Hook Road"]),
      mission: `Every road turns ${t === "L" ? "left" : "right"} twice. Use a Repeat around a sensor loop, then walk to the flag.`,
      learn: "A sensor loop can sit inside a Repeat: walk to a corner and turn, twice.",
      hints: ["Walking to a corner and turning happens twice.", say(py, `Repeat 2: (Repeat while path ahead: Move forward), ${tn}.`, `for i in range(2): while path_ahead(): forward(), then ${tn}`), "After the loop, walk until the flag."],
      maps,
      palette: ["F", "L", "R", "rep", "while", "until"],
      conds: ["pathAhead"],
      solution: `for i in range(2):\n    while path_ahead():\n        forward()\n    ${turnPy(t)}\nwhile not at_flag():\n    forward()`,
    };
  }
  const maps = [2, 3, 4].map((legs) => roadTry(r, () => ({ moves: winding(r, legs, 2, 5, t as "L" | "R") })));
  return {
    title: r.pick(["Spiral Road", "Corner Counter", "Never the Same"]),
    mission: `The roads have 2, 3 and 4 corners, always turning ${t === "L" ? "left" : "right"}. One program must work on every road!`,
    learn: "Put a sensor loop INSIDE a 'repeat until': walk to a corner, turn, and keep going until the flag.",
    hints: ["You can't count the corners: every road has a different number.", say(py, "Outside: Repeat until at the flag. Inside: walk while the path is clear, then turn.", "while not at_flag(): with while path_ahead(): forward() inside, then turn."), say(py, `Repeat until at the flag: (Repeat while path ahead: Move forward), ${tn}.`, `while not at_flag(): / while path_ahead(): forward() / ${tn}`)],
    maps,
    palette: ["F", "L", "R", "while", "until"],
    conds: ["pathAhead"],
    solution: `while not at_flag():\n    while path_ahead():\n        forward()\n    ${turnPy(t)}`,
  };
};

const FOLLOW_BLOCKS = "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()";

const sensors: Gen = (r, tier, { py }) => {
  if (tier === 0) {
    const turns = r.shuffle(["L", "R", r.pick(["L", "R"])]);
    return {
      title: r.pick(["Which Way?", "Left or Right?", "Fork in the Road"]),
      mission: "Nano walks to the end of the road, then must choose: left or right? One program for all 3 maps.",
      learn: "If / else lets a program choose: if something is true do this, else do that.",
      hints: ["There are 3 parts: walk to the corner, choose a turn, walk to the flag.", say(py, "Use If / else with the 'path on the left' sensor to choose the turn.", "Use if path_left(): left() else: right()"), say(py, "While path ahead: forward. If path on the left: Turn left, else: Turn right. Repeat until at the flag: forward.", "while path_ahead(): forward() / if path_left(): left() / else: right() / while not at_flag(): forward()")],
      maps: turns.map((t) => road({ moves: legMoves(r.pick(DIRS), [r.int(2, 6), r.int(2, 6)], t) })),
      palette: ["F", "L", "R", "while", "until", "ifelse"],
      conds: ["pathAhead", "pathLeft", "pathRight"],
      solution: "while path_ahead():\n    forward()\nif path_left():\n    left()\nelse:\n    right()\nwhile not at_flag():\n    forward()",
    };
  }
  if (tier === 1) {
    const maps = [0, 1, 2].map(() => {
      const len = r.int(6, 10);
      const rocks = distinct(r, r.int(2, Math.min(4, len - 2)), 1, len - 1);
      return road({ moves: `${r.pick(DIRS)}${len}`, marks: Object.fromEntries(rocks.map((i) => [i, "R"])) });
    });
    return {
      title: r.pick(["Rock Sensor", "Dig or Walk?", "Rocky Roads"]),
      mission: "Rocks are scattered on every road, in different places. Nano must check: rock ahead? Mine it. Otherwise walk.",
      learn: "Inside a loop, If / else decides again on every lap.",
      hints: ["Counting won't work: the rocks move on every map.", say(py, "Inside 'Repeat until at the flag', use If rock ahead / else.", "Inside while not at_flag():, use if rock_ahead(): ... else: ..."), say(py, "Repeat until at the flag: If rock ahead: Mine, else: Move forward.", "while not at_flag(): if rock_ahead(): mine() else: forward()")],
      maps,
      palette: ["F", "L", "R", "M", "until", "ifelse"],
      conds: ["rockAhead"],
      solution: "while not at_flag():\n    if rock_ahead():\n        mine()\n    else:\n        forward()",
    };
  }
  const rocky = tier === 3;
  const maps = [0, 1, 2].map(() =>
    roadTry(r, () => {
      const moves = winding(r, r.int(3, 5), 2, 4, "any");
      if (!rocky) return { moves };
      const cells = cellsOf(moves);
      // rocks only where the road runs straight, so a rock never hides a corner from the sensors
      const ok = cells.map((c, i) => i).filter((i) => i >= 2 && i < cells.length - 1 && cells[i].d === cells[i - 1].d);
      return { moves, marks: Object.fromEntries(r.shuffle(ok).slice(0, r.int(1, 3)).map((i) => [i, "R"])) };
    }),
  );
  return {
    title: rocky ? r.pick(["Rocky Trail", "Miner's Maze", "Boulder Path"]) : r.pick(["Winding Trail", "Any Road", "Trail Follower"]),
    mission: `The trail twists left and right${rocky ? ", and rocks block the way" : ""}. Teach Nano to follow ANY trail with its sensors.`,
    learn: "An If inside an else lets a program choose between three (or more) things.",
    hints: [
      `Check in order: ${rocky ? "rock ahead? " : ""}path ahead? path on the left? Otherwise turn right.`,
      say(py, "Put an If / else inside the else part of another If / else.", "Put an if / else inside the else: of another if / else."),
      rocky ? "Repeat until at the flag: If rock ahead: Mine, else: (If path ahead: forward, else: (If path on the left: Turn left, else: Turn right))." : "Repeat until at the flag: If path ahead: forward, else: (If path on the left: Turn left, else: Turn right).",
    ],
    maps,
    palette: rocky ? ["F", "L", "R", "M", "until", "ifelse"] : ["F", "L", "R", "until", "ifelse"],
    conds: rocky ? ["rockAhead", "pathAhead", "pathLeft", "pathRight"] : ["pathAhead", "pathLeft", "pathRight"],
    solution: rocky
      ? "while not at_flag():\n    if rock_ahead():\n        mine()\n    else:\n        if path_ahead():\n            forward()\n        else:\n            if path_left():\n                left()\n            else:\n                right()"
      : FOLLOW_BLOCKS,
  };
};

const functions: Gen = (r, tier, { py }) => {
  const d = r.pick(DIRS);
  const t = r.pick(["L", "R"]);
  const back = t === "L" ? "R" : "L";
  const def = (body: string) => `def my_move():\n${body}\n\n`;
  const fn = say(py, "My Move", "my_move()");
  if (tier === 0) {
    const a = r.int(3, 5),
      e = r.int(1, a - 2);
    return {
      title: r.pick(["Name That Skill", "Square Dance", "Three Sides"]),
      mission: `The road goes round three equal sides. Teach Nano one side as ${fn}, then use it again and again.`,
      learn: "A function gives a group of steps a name, so you can use it many times.",
      hints: ["Which group of moves happens three times?", `One side is: ${a} forward, then ${turnName(t, py)}.`, `${fn} = ${a} forward + ${turnName(t, py)}. Use it 3 times, then ${e} more forward.`],
      maps: [road({ moves: legMoves(d, [a, a, a, e], t + t + t) })],
      palette: ["F", "L", "R", "fn"],
      solution: `${def(`${fwd(a, "    ")}\n    ${turnPy(t)}`)}my_move()\nmy_move()\nmy_move()\n${fwd(e)}`,
      needLoop: true,
    };
  }
  if (tier === 1 || tier === 3) {
    const a = tier === 1 ? r.int(1, 3) : r.int(2, 4),
      b = tier === 1 ? r.int(1, 3) : r.int(3, 4);
    const n = tier === 1 ? r.int(3, 4) : r.int(2, 3);
    const body =
      tier === 1
        ? `${fwd(a, "    ")}\n    ${turnPy(t)}\n${fwd(b, "    ")}\n    ${turnPy(back)}`
        : `    for j in range(${a}):\n        forward()\n    ${turnPy(t)}\n    for j in range(${b}):\n        forward()\n    ${turnPy(back)}`;
    return {
      title: r.pick(["Zigzag Skill", "Step Pattern", "Lightning Move"]),
      mission: `The road zigzags ${n} times. Put one zigzag in ${fn}${tier === 3 ? " (with loops inside!), then call it from a loop" : ", then call it"}.`,
      learn: tier === 3 ? "Functions and loops work great together: loops inside the function, and a loop that calls it." : "Name the pattern once, call it many times.",
      hints: ["Find one zigzag: where does the pattern start again?", `One zigzag: ${a} forward, ${turnName(t, py)}, ${b} forward, ${turnName(back, py)}.`, tier === 3 ? `Put the zigzag (with two small loops) in ${fn}, then repeat it ${n} times.` : `Put the zigzag in ${fn}, then call it ${n} times.`],
      maps: [road({ moves: Array.from({ length: n }, () => `${d}${a} ${turn(d, t)}${b}`).join(" ") })],
      palette: tier === 1 ? ["F", "L", "R", "fn"] : ["F", "L", "R", "rep", "fn"],
      solution: def(body) + (tier === 1 ? Array(n).fill("my_move()").join("\n") : `for i in range(${n}):\n    my_move()`),
      needLoop: true,
    };
  }
  const s = r.int(2, 3),
    n1 = r.int(2, 4),
    n2 = r.int(2, 3);
  return {
    title: r.pick(["Stairway Skills", "Climbing Club", "Twin Staircase"]),
    mission: `Two staircases lead to the flag. Make ${fn} climb one stair, then use it inside two loops.`,
    learn: "A function and a loop work great together: the loop calls the function many times.",
    hints: [`Each stair is ${s} squares long. How does Nano get up one stair and across it?`, `One stair: ${say(py, "Jump forward", "jump()")}, then ${s - 1} forward.`, `Repeat ${fn} ${n1} times, ${turnName(t, py)}, then repeat it ${n2} times.`],
    maps: [road({ moves: legMoves(d, [s * n1, s * n2], t) }, (i) => 1 + Math.ceil(i / s))],
    palette: ["F", "L", "R", "J", "rep", "fn"],
    solution: `${def(`    jump()\n${fwd(s - 1, "    ")}`)}for i in range(${n1}):\n    my_move()\n${turnPy(t)}\nfor i in range(${n2}):\n    my_move()`,
    needLoop: true,
  };
};

/** Bug Hunt: puzzles from the other World 1 topics, always with a broken program to fix. */
const debug: Gen = (r, tier, o) => [() => seq(r, 1, o), () => loops(r, 2, o), () => functions(r, 1, o), () => sensors(r, 2, o)][tier]();

/** World 1 typed Python: the block ideas, typed (Speed runs use the open field). */
const python: Gen = (r, tier, o) => {
  if (o.speed) return seq(r, tier, o);
  return [() => loops(r, 2, o), () => functions(r, tier === 1 ? 2 : 0, o), () => until(r, 3, o), () => sensors(r, 2, o)][tier]();
};

// ---------------- Worlds 2-4: typed Python with data

const WALK = "while not at_flag():\n    forward()";
const FOLLOW = "while not at_flag():\n    if path_ahead():\n        forward()\n    elif path_right():\n        right()\n    else:\n        left()";
const FRUITS = ["apple", "banana", "cherry", "grape", "lemon", "mango", "melon", "peach", "pear", "plum"];
const WORDS = ["robot", "pixel", "tiger", "mango", "lemon", "planet", "rocket", "garden", "window", "dragon", "castle", "puzzle", "kitten", "jungle", "silver", "orange", "carrot", "meadow", "forest", "harbor", "cookie", "spider", "button"];
const VWORDS = ["sky", "cat", "robot", "banana", "avocado", "igloo", "pizza", "octopus", "umbrella", "kiwi", "tomato", "elephant", "fly", "sun", "dinosaur", "aquarium", "ice", "potato"];
const ZWORDS = ["zoo", "fox", "wax", "yak", "zebra", "taxi", "lazy", "jazz", "quiz", "pixel", "boxy", "wizard", "yellow", "sky", "zip", "oxygen", "yoyo", "puzzle", "fuzzy", "vortex"];

/** Make three maps' data until every map has a different answer (a typed-in answer can never pass). */
function three<T extends { out: string[] }>(make: () => T, ok: (all: T[]) => boolean = () => true): T[] {
  for (let a = 0; a < 40; a++) {
    const all = [make(), make(), make()];
    if (new Set(all.map((x) => x.out.join("\n"))).size === 3 && ok(all)) return all;
  }
  throw new Error("no varied data");
}

/** Three straight roads of different lengths, each with its own data and answer. */
function dataRoads(r: Rng, data: Array<{ vars: Record<string, PyData>; out: string[] }>): MapSpec[] {
  const lens = distinct(r, 3, 3, 7);
  return data.map((m, i) => road({ moves: `${r.pick(DIRS)}${lens[i]}`, vars: m.vars, out: m.out }));
}

/** a solution with the data part first and the walk to the flag after it */
const withWalk = (code: string) => `${code}\n\n${WALK}`;
const starterFor = (task: string) => `# ${task}\n\n${WALK}`;
const show = (v: PyData): string => (Array.isArray(v) ? `[${v.map(show).join(", ")}]` : typeof v === "string" ? `'${v}'` : String(v));

const vars: Gen = (r, tier) => {
  const data = three(
    () => {
      const len = r.int(5, 12);
      const marks: Record<number, string> = {};
      const spots = distinct(r, tier === 1 ? r.int(1, 4) : r.int(2, 4), 1, len - 1).sort((a, b) => a - b);
      if (tier === 1) for (const i of spots) marks[i] = "k";
      const nums = tier >= 2 ? spots.map(() => r.int(1, 9)) : [];
      if (tier >= 2) spots.forEach((s, i) => (marks[s] = String(nums[i])));
      const ans = [len, spots.length, nums.reduce((a, b) => a + b, 0), Math.max(0, ...nums)][tier];
      return { len, marks, nums, out: [String(ans)] };
    },
    (all) => tier !== 3 || all.some((m) => m.nums[m.nums.length - 1] !== Math.max(...m.nums)),
  );
  const maps = data.map((m) => road({ moves: `${r.pick(DIRS)}${m.len}`, marks: m.marks, out: m.out }));
  const P = [
    { v: "steps", body: "    steps = steps + 1", learn: "A variable is a named box. steps = steps + 1 takes the old value, adds 1 and stores it back." },
    { v: "crystals", body: "    if on_crystal():\n        crystals = crystals + 1", learn: "Count only when something is true: put the +1 inside an if." },
    { v: "total", body: "    total = total + number()", learn: "number() reads the tile Nano stands on (0 on plain tiles). Add each one to a running total." },
    { v: "best", body: "    if number() > best:\n        best = number()", learn: "To find the biggest, keep the best so far and replace it when you see something bigger." },
  ][tier];
  const solution = `${P.v} = 0\nwhile not at_flag():\n    forward()\n${P.body}\nprint(${P.v})`;
  const bugs: Bug[] = [
    { from: `${P.v} = 0`, to: `${P.v} = 1`, fix: `Line 1: ${P.v} must start at 0, because Nano hasn't counted anything yet.` },
    { from: `\nprint(${P.v})`, to: `\n    print(${P.v})`, fix: `Remove the spaces in front of print(${P.v}) so it prints once, after the loop.` },
  ];
  if (tier === 0) bugs.push({ from: "    steps = steps + 1", to: "steps = steps + 1", fix: "Line 4 needs 4 spaces in front so it runs inside the loop, after every step." });
  if (tier === 1) bugs.push({ from: "if on_crystal():", to: "if not on_crystal():", fix: "Line 4 should count when Nano IS on a crystal: remove the not." });
  if (tier === 2) bugs.push({ from: "total = total + number()", to: "total = number()", fix: "Line 4 must ADD to the total:  total = total + number()" });
  if (tier === 3) bugs.push({ from: "number() > best", to: "number() < best", fix: "Line 4 should check if number() is BIGGER than best: use >." });
  return {
    title: r.pick([["Count the Steps", "Step Counter", "How Far?"], ["Crystal Count", "Shiny Tally", "Gem Counter"], ["Number Adder", "Tile Total", "Sum It Up"], ["Biggest Number", "Top Tile", "Record Breaker"]][tier]),
    mission: [
      "Every road has a different length. Count Nano's steps in a variable and print the number at the flag.",
      "Count the crystals Nano walks over, then print how many there were.",
      "Add up all the numbers painted on the road and print the total.",
      "Find the BIGGEST number on the road and print it (without max()).",
    ][tier],
    learn: P.learn,
    hints: [
      "Every map has a different answer, so the program must work it out, not type it in.",
      `Make ${P.v} = 0 BEFORE the loop, change it INSIDE the loop, print it AFTER the loop.`,
      solution.split("\n").join("  /  "),
    ],
    maps,
    palette: ["F", "while", "if"],
    solution,
    py2: {
      tags: tier === 0 ? ["var", "print"] : ["var", "print", "logic"],
      starter: tier === 0 ? "steps = 0\nwhile not at_flag():\n    forward()\n    # add 1 to steps on this line\nprint(steps)" : undefined,
      ban: tier === 3 ? ["max"] : undefined,
      mustFail:
        tier === 0
          ? undefined
          : tier === 3
            ? ["best = 0\nwhile not at_flag():\n    forward()\n    if number() > 0:\n        best = number()\nprint(best)"]
            : [`${P.v} = 0\nwhile not at_flag():\n    forward()\n    ${P.v} = ${P.v} + 1\nprint(${P.v})`],
      bugs,
    },
  };
};

const lists: Gen = (r, tier) => {
  if (tier === 1) {
    const t = r.pick(["L", "R"]);
    const data = three(() => {
      let legs: number[];
      do legs = Array.from({ length: r.int(2, 4) }, () => r.int(2, 5));
      while (!fits(legMoves("E", legs, t.repeat(legs.length))));
      return { legs, out: [String(legs.reduce((a, b) => a + b, 0))] };
    });
    const maps = data.map((m) => roadTry(r, () => ({ moves: legMoves(r.pick(DIRS), m.legs, t.repeat(m.legs.length)), vars: { legs: m.legs }, out: m.out })));
    const walk = `for n in legs:\n    for i in range(n):\n        forward()\n    ${turnPy(t)}`;
    const solution = `total = 0\n${walk}\n    total = total + n\nprint(total)`;
    return {
      title: r.pick(["A List of Legs", "Leg Log", "Route Book"]),
      mission: `Each map gives Nano a list called legs, like [3, 2]: walk 3, turn ${t === "L" ? "left" : "right"}, walk 2... Walk every leg, then print how many steps that was in total.`,
      learn: "for n in legs: runs once for every item, with n set to that item.",
      hints: ["Look at the map data: legs is different on every map.", "Inside for n in legs: walk n steps with for i in range(n):, then turn, then add n to total.", solution.split("\n").join("  /  ")],
      maps,
      palette: ["F", "L", "R", "rep"],
      solution,
      py2: {
        tags: ["list", "var", "print"],
        mustFail: [`${walk}\nprint(len(legs))`],
        bugs: [
          { from: "for i in range(n):", to: "for i in range(n - 1):", fix: "Line 3: walk the whole leg, range(n), not range(n - 1)." },
          { from: "total = total + n", to: "total = total + 1", fix: "Add the leg's length n to the total, not 1." },
          { from: `    ${turnPy(t)}\n    total`, to: `    ${turnPy(t === "L" ? "R" : "L")}\n    total`, fix: `The road turns ${t === "L" ? "left" : "right"}: use ${turnPy(t)}.` },
        ],
      },
    };
  }
  if (tier === 2) {
    const data = three(
      () => {
        const nums = Array.from({ length: r.int(5, 7) }, () => r.int(1, 20));
        const evens = nums.filter((x) => x % 2 === 0);
        return { vars: { nums }, nums, out: [show(evens)] };
      },
      (all) => all.every((m) => m.nums.some((x) => x % 2) && m.nums.some((x) => x % 2 === 0)),
    );
    const solution = withWalk("evens = []\nfor x in nums:\n    if x % 2 == 0:\n        evens.append(x)\nprint(evens)");
    return {
      title: r.pick(["Even Steven", "Number Filter", "Sieve Station"]),
      mission: "Each map gives a list called nums. Make a new list with only the EVEN numbers and print it. Then walk to the flag.",
      learn: "Filtering: loop over a list and append only the items that pass a test. x % 2 == 0 means x is even.",
      hints: ["x % 2 is the remainder after dividing by 2: 0 for even numbers.", "Start with evens = [], loop with for x in nums:, append when x % 2 == 0.", "evens = []  /  for x in nums:  /  if x % 2 == 0:  /  evens.append(x)  /  print(evens)"],
      maps: dataRoads(r, data),
      palette: ["F", "while"],
      solution,
      py2: {
        tags: ["list", "logic", "print"],
        starter: starterFor("make a list of the even numbers in nums and print it"),
        mustFail: [withWalk("print(nums)")],
        bugs: [
          { from: "x % 2 == 0", to: "x % 2 == 1", fix: "Even numbers have remainder 0: x % 2 == 0." },
          { from: "\nprint(evens)", to: "\n    print(evens)", fix: "print(evens) goes after the loop, with no spaces in front." },
        ],
      },
    };
  }
  const rev = tier === 3;
  const data = three(
    () => {
      const len = r.int(5, 9);
      const spots = distinct(r, r.int(2, 4), 1, len - 1).sort((a, b) => a - b);
      const nums = spots.map(() => r.int(1, 9));
      return { len, marks: Object.fromEntries(spots.map((s, i) => [s, String(nums[i])])), nums, out: [show(rev ? [...nums].reverse() : nums)] };
    },
    (all) => !rev || all.some((m) => show(m.nums) !== show([...m.nums].reverse())),
  );
  const add = rev ? "seen.insert(0, number())" : "seen.append(number())";
  const solution = `seen = []\nwhile not at_flag():\n    forward()\n    if number() > 0:\n        ${add}\nprint(seen)`;
  return {
    title: rev ? r.pick(["Backwards Log", "Rewind!", "Last In, First Out"]) : r.pick(["Number Log", "Tile Diary", "Collector"]),
    mission: rev ? "Log every number on the road, but print the list BACKWARDS (last number first), without .reverse()." : "Start with an empty list, add every number Nano steps on, and print the whole list at the flag.",
    learn: rev ? "insert(0, x) puts x at the FRONT of a list, so the newest item comes first." : "seen = [] makes an empty list. seen.append(x) adds x to the end.",
    hints: ["number() is 0 on a plain tile. Only add numbers bigger than 0.", `Make the list BEFORE the loop and print it AFTER the loop.`, solution.split("\n").join("  /  ")],
    maps: data.map((m) => road({ moves: `${r.pick(DIRS)}${m.len}`, marks: m.marks, out: m.out })),
    palette: ["F", "while", "if"],
    solution,
    py2: {
      tags: ["list", "print"],
      ban: rev ? [".reverse", "sorted", ".sort"] : undefined,
      mustFail: [rev ? solution.replace(add, "seen.append(number())") : solution.replace("print(seen)", "print(len(seen))")],
      bugs: [
        { from: "if number() > 0:", to: "if number() >= 0:", fix: "Only numbers bigger than 0 belong in the log: use > 0." },
        { from: "\nprint(seen)", to: "\n    print(seen)", fix: "print(seen) goes after the loop, with no spaces in front." },
        rev ? { from: "insert(0,", to: "insert(1,", fix: "Position 0 is the front of the list: insert(0, ...)." } : { from: add, to: "seen = [number()]", fix: "seen = [...] throws the old list away. Use seen.append(number())." },
      ],
    },
  };
};

const strings: Gen = (r, tier) => {
  const caesar = (w: string, k: number) => [...w].map((c) => String.fromCharCode(((c.charCodeAt(0) - 97 + k) % 26) + 97)).join("");
  const data = three(
    () => {
      const word = r.pick(tier === 3 ? ZWORDS : tier === 1 ? VWORDS : WORDS);
      const key = r.int(1, 5);
      const ans = [word.toUpperCase() + "!", String([...word].filter((c) => "aeiou".includes(c)).length), [...word].reverse().join(""), caesar(word, key)][tier];
      return { vars: (tier === 3 ? { word, key } : { word }) as Record<string, PyData>, word, key, out: [ans] };
    },
    (all) => tier !== 3 || all.some((m) => [...m.word].some((c) => c.charCodeAt(0) + m.key > 122)),
  );
  const P = [
    { code: 'print(word.upper() + "!")', fail: "print(word)", title: ["Shout It!", "Big Letters", "Megaphone"], mission: 'Each map gives Nano a word. Print it in CAPITAL letters with a "!" at the end, then walk to the flag.', learn: '.upper() makes a CAPITAL copy of text, and + joins two texts together.' },
    { code: 'count = 0\nfor ch in word:\n    if ch in "aeiou":\n        count = count + 1\nprint(count)', fail: "print(len(word))", title: ["Vowel Counter", "A E I O U", "Sound Check"], mission: "Count the vowels (a, e, i, o, u) in each map's word and print how many.", learn: 'for ch in word: visits every letter. ch in "aeiou" is True for a vowel.' },
    { code: 'rev = ""\nfor ch in word:\n    rev = ch + rev\nprint(rev)', fail: 'rev = ""\nfor ch in word:\n    rev = rev + ch\nprint(rev)', title: ["Mirror Words", "Backwards Talk", "Word Flip"], mission: "Print each map's word backwards. robot becomes tobor!", learn: "Putting each new letter in FRONT (rev = ch + rev) builds the text backwards." },
    { code: 'secret = ""\nfor ch in word:\n    secret = secret + chr((ord(ch) - 97 + key) % 26 + 97)\nprint(secret)', fail: 'secret = ""\nfor ch in word:\n    secret = secret + chr(ord(ch) + key)\nprint(secret)', title: ["Caesar's Road", "Secret Shift", "Code Wheel"], mission: "Encrypt each word with a Caesar cipher: shift every letter forward by key. After z, wrap round to a!", learn: "ord() turns a letter into a number and chr() turns it back. % 26 wraps z round to a." },
  ][tier];
  const bugs: Bug[] = [
    [{ from: ".upper()", to: ".lower()", fix: "Use .upper() for CAPITAL letters." }, { from: '+ "!"', to: '+ "?"', fix: 'The word should end with "!".' }],
    [{ from: "count = 0", to: "count = 1", fix: "Start counting at 0." }, { from: '"aeiou"', to: '"aeio"', fix: 'u is a vowel too: "aeiou".' }, { from: "\nprint(count)", to: "\n    print(count)", fix: "print(count) goes after the loop." }],
    [{ from: "rev = ch + rev", to: "rev = rev + ch", fix: "Put the new letter in FRONT: rev = ch + rev." }, { from: "\nprint(rev)", to: "\n    print(rev)", fix: "print(rev) goes after the loop." }],
    [{ from: "+ key)", to: "- key)", fix: "Shift forward: + key." }, { from: "% 26 + 97", to: "% 26 + 96", fix: "a is number 97: use + 97 at the end." }],
  ][tier];
  const solution = withWalk(P.code);
  return {
    title: r.pick(P.title),
    mission: P.mission,
    learn: P.learn,
    hints: ["Look at the map data: every map has its own word.", P.learn, P.code.split("\n").join("  /  ")],
    maps: dataRoads(r, data),
    palette: ["F", "while"],
    solution,
    py2: { tags: ["string", "var", "print"], starter: starterFor("work on the word here and print the answer"), mustFail: [withWalk(P.fail)], bugs },
  };
};

const params: Gen = (r, tier) => {
  if (tier === 1 || tier === 2) {
    const data = three(
      () => {
        let route: Array<[number, string]>;
        do route = Array.from({ length: r.int(2, 4) }, () => [r.int(2, 4), r.pick(["left", "right"])] as [number, string]);
        while (!fits(legMoves("E", route.map((x) => x[0]), tier === 1 ? "R".repeat(route.length) : route.map((x) => (x[1] === "left" ? "L" : "R")).join(""))));
        return { route, out: [String(route.reduce((a, b) => a + b[0], 0))] };
      },
      (all) => tier !== 2 || all.some((m) => m.route.slice(0, -1).some((x) => x[1] === "left")),
    );
    const maps = data.map((m) =>
      roadTry(r, () => ({
        moves: legMoves(r.pick(DIRS), m.route.map((x) => x[0]), tier === 1 ? "R".repeat(m.route.length) : m.route.map((x) => (x[1] === "left" ? "L" : "R")).join("")),
        vars: (tier === 1 ? { legs: m.route.map((x) => x[0]) } : { route: m.route }) as Record<string, PyData>,
        out: m.out,
      })),
    );
    if (tier === 1) {
      const solution = "def walk(n):\n    for i in range(n):\n        forward()\n    return n\n\ntotal = 0\nfor leg in legs:\n    total = total + walk(leg)\n    right()\nprint(total)";
      return {
        title: r.pick(["Return to Sender", "Step Reporter", "Walk and Tell"]),
        mission: "Write walk(n): it walks n steps and RETURNS n. Walk every leg (turn right after each one) and print the total steps.",
        learn: "return sends a value back to the line that called the function.",
        hints: ["legs is a list of numbers, different on every map.", "Inside walk(n): a for loop of forward(), then return n.", "total = total + walk(leg), then right(), for every leg."],
        maps,
        palette: ["F", "R", "rep", "fn"],
        solution,
        py2: {
          tags: ["param", "list"],
          starter: "def walk(n):\n    for i in range(n):\n        forward()\n\ntotal = 0\nfor leg in legs:\n    walk(leg)\n    right()\nprint(total)",
          mustFail: [solution.replace("print(total)", "print(len(legs))")],
          bugs: [
            { from: "return n", to: "return 1", fix: "walk(n) should return n, the steps it walked." },
            { from: "total = total + walk(leg)", to: "total = walk(leg)", fix: "Add to the total: total = total + walk(leg)." },
          ],
        },
      };
    }
    const solution = 'def leg(n, turn):\n    for i in range(n):\n        forward()\n    if turn == "left":\n        left()\n    else:\n        right()\n\nsteps = 0\nfor step in route:\n    leg(step[0], step[1])\n    steps = steps + step[0]\nprint(steps)';
    return {
      title: r.pick(["Two Inputs", "Turn by Turn", "Route Runner"]),
      mission: 'route is a list like [[3, "left"], [2, "right"]]. Write leg(n, turn): walk n, then turn that way. Follow the route and print the steps walked.',
      learn: "A function can take two inputs: def leg(n, turn): gets both values from the call.",
      hints: ['step[0] is the number, step[1] is "left" or "right".', 'Inside leg: walk n steps, then if turn == "left": left() else: right().', "Call leg(step[0], step[1]) for every step in route, and add step[0] to steps."],
      maps,
      palette: ["F", "L", "R", "rep", "ifelse", "fn"],
      solution,
      py2: {
        tags: ["param", "list", "logic"],
        mustFail: [solution.replace('    if turn == "left":\n        left()\n    else:\n        right()', "    right()")],
        bugs: [
          { from: 'turn == "left"', to: 'turn == "right"', fix: 'Turn left when turn == "left".' },
          { from: "steps = steps + step[0]", to: "steps = steps + 1", fix: "Add the leg's length step[0], not 1." },
        ],
      },
    };
  }
  if (tier === 0) {
    const data = three(
      () => {
        const w = r.int(2, 9),
          h = r.int(2, 9);
        return { vars: { w, h }, w, h, out: [String(w * h)] };
      },
      (all) => all.some((m) => m.w !== m.h),
    );
    const code = "def area(a, b):\n    return a * b\n\nprint(area(w, h))";
    return {
      title: r.pick(["Field Size", "Area Maker", "Farm Plots"]),
      mission: "Each map has a field w wide and h long. Write area(a, b) that RETURNS a times b, print area(w, h), then walk to the flag.",
      learn: "A function with inputs: def area(a, b): gets two values; return sends the answer back.",
      hints: ["The area of a rectangle is width times height.", "def area(a, b): with  return a * b  inside.", "print(area(w, h)) then the walking loop."],
      maps: dataRoads(r, data),
      palette: ["F", "while", "fn"],
      solution: withWalk(code),
      py2: {
        tags: ["param", "print"],
        starter: starterFor("write area(a, b) and print area(w, h)"),
        mustFail: [withWalk("print(w + h)")],
        bugs: [
          { from: "return a * b", to: "return a + b", fix: "Area is a TIMES b: return a * b." },
          { from: "area(w, h))", to: "area(w, w))", fix: "Give the function both inputs: area(w, h)." },
        ],
      },
    };
  }
  const score = (w: string) => [...w].reduce((t, c) => t + c.charCodeAt(0) - 96, 0);
  const data = three(
    () => {
      const words = r.shuffle(WORDS).slice(0, r.int(3, 5));
      const scores = words.map(score);
      const best = words[scores.indexOf(Math.max(...scores))];
      return { vars: { words }, words, scores, best, out: [best] };
    },
    (all) =>
      all.every((m) => new Set(m.scores).size === m.scores.length) &&
      all.some((m) => {
        const lens = m.words.map((w) => w.length);
        return m.words[lens.indexOf(Math.max(...lens))] !== m.best;
      }),
  );
  const code = "def score(w):\n    total = 0\n    for ch in w:\n        total = total + ord(ch) - 96\n    return total\n\nbest = words[0]\nfor w in words:\n    if score(w) > score(best):\n        best = w\nprint(best)";
  return {
    title: r.pick(["Word Points", "Letter Values", "Top Scorer"]),
    mission: "Letters are worth points: a = 1, b = 2 ... z = 26. Write score(w) that returns a word's points, then print the word in words with the MOST points.",
    learn: "Split a job into a helper function: score(w) does one thing, the main loop uses it to compare.",
    hints: ["ord(ch) - 96 turns a into 1, b into 2, and so on.", "score(w): add ord(ch) - 96 for every letter, then return the total.", "Keep best = words[0]; replace it when score(w) > score(best)."],
    maps: dataRoads(r, data),
    palette: ["F", "while", "fn"],
    solution: withWalk(code),
    py2: {
      tags: ["param", "string"],
      starter: starterFor("write score(w) and print the word with the most points"),
      mustFail: [withWalk("best = words[0]\nfor w in words:\n    if len(w) > len(best):\n        best = w\nprint(best)")],
      bugs: [
        { from: "score(w) > score(best)", to: "score(w) < score(best)", fix: "We want the MOST points: use >." },
        { from: "    return total", to: "        return total", fix: "return goes after the loop (4 spaces), not inside it." },
      ],
    },
  };
};

const recursion: Gen = (r, tier) => {
  if (tier === 2) {
    const lens = distinct(r, 3, 3, 15);
    const solution = "def go():\n    if at_flag():\n        return 0\n    forward()\n    return 1 + go()\n\nprint(go())";
    return {
      title: r.pick(["Endless Echo", "Count Me Home", "Step by Self"]),
      mission: "Write go() WITHOUT a loop: if Nano is at the flag it returns 0, otherwise it steps forward and returns 1 + go(). Print go().",
      learn: "A recursive function solves a small part (one step) and lets a copy of itself do the rest.",
      hints: ["The base case: at the flag there are 0 steps left.", "Otherwise: forward(), then return 1 + go().", "print(go()) starts it all."],
      maps: lens.map((n) => road({ moves: `${r.pick(DIRS)}${n}`, out: [String(n)] })),
      palette: ["F", "if", "fn"],
      solution,
      py2: {
        tags: ["recursion"],
        mustFail: [solution.replace("return 1 + go()", "return go()")],
        bugs: [
          { from: "return 1 + go()", to: "return 2 + go()", fix: "Each step counts 1: return 1 + go()." },
          { from: "return 0", to: "return 1", fix: "At the flag there are 0 steps left: return 0." },
        ],
      },
    };
  }
  const P = [
    { code: "def total(k):\n    if k == 0:\n        return 0\n    return k + total(k - 1)\n\nprint(total(n))", fail: "print(n)", title: ["Number Tower", "Add Them All", "Sum Down"], mission: "Write total(k) that adds k + (k-1) + ... + 1 by calling itself, and print total(n). No loops, no sum()!", learn: "Base case total(0) = 0. Every other call adds k to total(k - 1)." },
    { code: "def add(xs):\n    if len(xs) == 0:\n        return 0\n    return xs[0] + add(xs[1:])\n\nprint(add(nums))", fail: "print(nums[0] + nums[1])", title: ["List Adder", "Chop and Add", "Slice Sum"], mission: "Write add(xs): the first item plus add of the REST of the list (xs[1:]). An empty list adds to 0. Print add(nums), no sum()!", learn: "xs[1:] is the list without its first item: a smaller problem every call." },
    null,
    { code: "def digits(k):\n    if k < 10:\n        return k\n    return k % 10 + digits(k // 10)\n\nprint(digits(n))", fail: "print(n % 10)", title: ["Digit Diver", "Digit Sum", "Number Crusher"], mission: "Write digits(k) that adds up the digits of k by calling itself: the last digit (k % 10) plus digits of the rest (k // 10). Print digits(n).", learn: "k % 10 is the last digit and k // 10 chops it off. One-digit numbers are the base case." },
  ][tier]!;
  const data = three(() => {
    if (tier === 1) {
      const nums = Array.from({ length: r.int(3, 6) }, () => r.int(1, 9));
      return { vars: { nums } as Record<string, PyData>, out: [String(nums.reduce((a, b) => a + b, 0))] };
    }
    const n = tier === 0 ? r.int(3, 12) : r.int(100, 99999);
    return { vars: { n }, out: [String(tier === 0 ? (n * (n + 1)) / 2 : [...String(n)].reduce((t, c) => t + Number(c), 0))] };
  });
  return {
    title: r.pick(P.title),
    mission: P.mission,
    learn: P.learn,
    hints: ["Every recursive function needs a base case that stops it.", P.learn, P.code.split("\n").join("  /  ")],
    maps: dataRoads(r, data),
    palette: ["F", "while", "if", "fn"],
    solution: withWalk(P.code),
    py2: {
      tags: ["recursion", "param"],
      ban: ["sum"],
      starter: starterFor("write the recursive function and print its answer"),
      mustFail: [withWalk(P.fail)],
      bugs: [
        [{ from: "return 0", to: "return 1", fix: "total(0) is 0: return 0." }, { from: "k + total", to: "1 + total", fix: "Add k itself: return k + total(k - 1)." }],
        [{ from: "xs[1:]", to: "xs[2:]", fix: "xs[1:] skips only the first item." }, { from: "return 0", to: "return 1", fix: "An empty list adds up to 0." }],
        [],
        [{ from: "return k\n", to: "return 0\n", fix: "A one-digit number's digit sum is the number itself: return k." }, { from: "k % 10 +", to: "k // 10 +", fix: "The last digit is k % 10." }],
      ][tier],
    },
  };
};

const search: Gen = (r, tier) => {
  const P = [
    { code: "count = 0\nfor n in nums:\n    if n >= low:\n        count = count + 1\nprint(count)", fail: "print(len(nums))", ban: [".count"], title: ["Harvest Filter", "Big Enough?", "Gate Keeper"], mission: "Count how many numbers in nums are at least low (low itself counts!) and print it.", learn: "Filtering is a loop with an if: count only the items that pass." },
    { code: "spot = -1\nfor i in range(len(crates)):\n    if crates[i] == target:\n        spot = i\nprint(spot)", fail: "print(len(crates))", ban: [".index", ".find"], title: ["Find the Crate", "Where Is It?", "Crate Detective"], mission: "Find where target is in the list crates and print its position (the first crate is position 0). No .index()!", learn: "Linear search: check every position, one by one, until you find it." },
    { code: "best = 0\nfor i in range(len(nums)):\n    if nums[i] > nums[best]:\n        best = i\nprint(best)", fail: "print(len(nums) - 1)", ban: ["max", ".index", "sorted", ".sort"], title: ["Biggest Field", "Top Spot", "Mountain Peak"], mission: "Print the POSITION of the biggest number in nums (positions start at 0). No max()!", learn: "Argmax: remember the position of the best so far, and update it when you find a bigger one." },
    { code: "for p in range(len(nums)):\n    for i in range(len(nums) - 1):\n        if nums[i] > nums[i + 1]:\n            tmp = nums[i]\n            nums[i] = nums[i + 1]\n            nums[i + 1] = tmp\nprint(nums)", fail: "print(nums)", ban: ["sorted", ".sort"], title: ["Bubble Sort", "Sort Station", "Line Them Up"], mission: "Sort nums from smallest to biggest with bubble sort (swap neighbours that are in the wrong order) and print it. No sorted()!", learn: "Bubble sort: pass along the list swapping neighbours; after enough passes it's sorted." },
  ][tier];
  const data = three(
    () => {
      if (tier === 1) {
        const crates = r.shuffle(FRUITS).slice(0, r.int(5, 7));
        const at = r.int(0, crates.length - 1);
        return { vars: { crates, target: crates[at] } as Record<string, PyData>, out: [String(at)], last: at === crates.length - 1, edge: false };
      }
      const nums = tier === 0 ? Array.from({ length: r.int(6, 8) }, () => r.int(1, 20)) : distinct(r, r.int(5, 7), 1, 30);
      const low = nums[r.int(0, nums.length - 1)];
      const ans = tier === 0 ? nums.filter((x) => x >= low).length : tier === 2 ? nums.indexOf(Math.max(...nums)) : -1;
      return { vars: tier === 0 ? { nums, low } : { nums }, out: [tier === 3 ? show([...nums].sort((a, b) => a - b)) : String(ans)], last: ans === nums.length - 1, edge: true };
    },
    (all) => (tier === 1 ? all.some((m) => m.last) : tier === 2 ? all.some((m) => !m.last) : true),
  );
  const bugs: Bug[] = [
    [{ from: "n >= low", to: "n > low", fix: "low itself counts too: use >=." }, { from: "count = 0", to: "count = 1", fix: "Start counting at 0." }],
    [{ from: "spot = i", to: "spot = i + 1", fix: "Positions start at 0: spot = i." }, { from: "range(len(crates))", to: "range(len(crates) - 1)", fix: "Check every crate, including the last: range(len(crates))." }],
    [{ from: "nums[i] > nums[best]", to: "nums[i] < nums[best]", fix: "Look for BIGGER numbers: use >." }, { from: "best = i", to: "best = nums[i]", fix: "best is a position: best = i." }],
    [{ from: "nums[i] > nums[i + 1]", to: "nums[i] < nums[i + 1]", fix: "Swap when the left one is BIGGER, so small numbers move left." }, { from: "range(len(nums)):", to: "range(1):", fix: "One pass isn't enough: repeat the pass len(nums) times." }, { from: "nums[i + 1] = tmp", to: "nums[i + 1] = nums[i]", fix: "Finish the swap with the saved value: nums[i + 1] = tmp." }],
  ][tier];
  return {
    title: r.pick(P.title),
    mission: P.mission,
    learn: P.learn,
    hints: ["Look at the map data: every map has a different list.", P.learn, P.code.split("\n").join("  /  ")],
    maps: dataRoads(r, data),
    palette: ["F", "while"],
    solution: withWalk(P.code),
    py2: { tags: ["algo", "list"], ban: P.ban, starter: starterFor("solve it here and print the answer"), mustFail: [withWalk(P.fail)], bugs },
  };
};

const dicts: Gen = (r, tier) => {
  const COUNT = "counts = {}\nfor c in cargo:\n    if c in counts:\n        counts[c] += 1\n    else:\n        counts[c] = 1";
  const MODE = `${COUNT}\nbest = cargo[0]\nfor c in counts:\n    if counts[c] > counts[best]:\n        best = c`;
  const P = [
    { code: "total = 0\nfor thing in basket:\n    total = total + prices[thing]\nprint(total)", fail: "print(len(basket))", title: ["Market Day", "Price Check", "Shopping Bill"], mission: "prices is a dictionary like {'apple': 3}. Add up the price of everything in basket and print the total.", learn: "prices[thing] looks up a value by its key in one step." },
    { code: `${COUNT}\nprint(counts[target])`, fail: "print(len(cargo))", title: ["Cargo Count", "Tally Ho", "Crate Counter"], mission: "Count every kind of cargo in a dictionary, then print how many target crates there are. No .count()!", learn: "counts[c] += 1 adds one to that key's count; a new key starts at 1." },
    { code: `${COUNT}\nprint(counts)`, fail: "print(cargo)", title: ["Inventory", "Stock Take", "Cargo Report"], mission: "Count every kind of cargo in a dictionary and print the whole dictionary.", learn: "A dictionary remembers the order keys were added; printing it shows every key: value pair." },
    { code: `${MODE}\nprint(best, counts[best])`, fail: "print(cargo[0], 1)", title: ["Most Common Cargo", "Crowd Favourite", "Top Crate"], mission: "Count the cargo, then print the MOST common kind and how many there are. No .count() or max()!", learn: "Count with a dictionary, then loop over its keys to find the biggest count." },
  ][tier];
  const data = three(
    () => {
      if (tier === 0) {
        const kinds = r.shuffle(FRUITS).slice(0, r.int(4, 5));
        const prices = Object.fromEntries(kinds.map((k) => [k, r.int(1, 9)]));
        const basket = Array.from({ length: r.int(3, 5) }, () => r.pick(kinds));
        return { vars: { prices, basket } as Record<string, PyData>, out: [String(basket.reduce((t, k) => t + prices[k], 0))], ok: true, differs: true };
      }
      const kinds = r.shuffle(FRUITS).slice(0, r.int(3, 4));
      const cargo = Array.from({ length: r.int(6, 9) }, () => r.pick(kinds));
      const counts = new Map<string, number>();
      for (const c of cargo) counts.set(c, (counts.get(c) ?? 0) + 1);
      const top = Math.max(...counts.values());
      const best = [...counts].find(([, v]) => v === top)![0];
      const target = r.pick([...counts.keys()]);
      const out = [String(counts.get(target)), `{${[...counts].map(([k, v]) => `'${k}': ${v}`).join(", ")}}`, `${best} ${top}`][tier - 1];
      return { vars: tier === 1 ? { cargo, target } : { cargo }, out: [out], ok: [...counts.values()].filter((v) => v === top).length === 1, differs: cargo[0] !== best };
    },
    (all) => tier !== 3 || (all.every((m) => m.ok) && all.some((m) => m.differs)),
  );
  const bugs: Bug[] = [
    [{ from: "total = total + prices[thing]", to: "total = prices[thing]", fix: "Add to the total: total = total + prices[thing]." }, { from: "total = 0", to: "total = 1", fix: "Start the total at 0." }],
    [{ from: "counts[c] = 1", to: "counts[c] = 0", fix: "The first time you see a kind, its count is 1." }, { from: "counts[c] += 1", to: "counts[c] = 1", fix: "Add one to the count: counts[c] += 1." }],
    [{ from: "counts[c] = 1", to: "counts[c] = 0", fix: "The first time you see a kind, its count is 1." }, { from: "counts[c] += 1", to: "counts[c] = 1", fix: "Add one to the count: counts[c] += 1." }],
    [{ from: "counts[c] > counts[best]", to: "counts[c] < counts[best]", fix: "Look for the BIGGEST count: use >." }, { from: "counts[c] = 1", to: "counts[c] = 0", fix: "The first time you see a kind, its count is 1." }],
  ][tier];
  return {
    title: r.pick(P.title),
    mission: P.mission,
    learn: P.learn,
    hints: ["Look at the map data: every map has different cargo.", P.learn, P.code.split("\n").join("  /  ")],
    maps: dataRoads(r, data),
    palette: ["F", "while", "ifelse"],
    solution: withWalk(P.code),
    py2: { tags: ["dict", "list", "print"], ban: tier === 0 ? undefined : [".count", "max"], starter: starterFor("use a dictionary here and print the answer"), mustFail: [withWalk(P.fail)], bugs },
  };
};

/** A single winding corridor as grid rows ('#' water, '.' road, 'S' Nano, 'F' flag). */
function snakeRows(r: Rng): { rows: string[]; dir: D } {
  for (let a = 0; a < 15; a++) {
    const moves = winding(r, r.int(2, 4), 2, 4, "any");
    try {
      const m = trail({ moves });
      const rows = m.heights.slice(0, -2).map((row, z) => [...row].map((h, x) => (h === "." ? "#" : /[NESW]/.test(m.objects[z][x]) ? "S" : m.objects[z][x] === "F" ? "F" : ".")).join(""));
      return { rows, dir: moves[0] as D };
    } catch {
      /* touched itself: try another */
    }
  }
  throw new Error("no snake");
}

/** BFS distance from S to F on grid rows; rocks block when `rocks` is set. */
function bfsDist(rows: string[], rocks: boolean): number {
  const find = (ch: string) => {
    const z = rows.findIndex((row) => row.includes(ch));
    return [z, rows[z].indexOf(ch)];
  };
  const [sz, sx] = find("S");
  const [fz, fx] = find("F");
  const dist = new Map([[`${sz},${sx}`, 0]]);
  const q = [[sz, sx]];
  while (q.length) {
    const [z, x] = q.shift()!;
    for (const [dz, dx] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const c = rows[z + dz]?.[x + dx];
      const k = `${z + dz},${x + dx}`;
      if (!c || c === "#" || (rocks && c === "R") || dist.has(k)) continue;
      dist.set(k, dist.get(`${z},${x}`)! + 1);
      q.push([z + dz, x + dx]);
    }
  }
  return dist.get(`${fz},${fx}`) ?? -1;
}

/**
 * A comb of roads: a top road from S, a right side, a bottom road with the flag, and 1-2 shortcut
 * bars between them. The scenic route given to Nano goes the long way round the right side.
 * With `rock`, a rock blocks the best shortcut, so a BFS that ignores rocks gets it wrong.
 */
function ladder(r: Rng, rock: boolean) {
  const R = r.int(4, 6),
    C = r.int(5, 8);
  const g = Array.from({ length: R + 2 }, () => Array<string>(C + 2).fill("#"));
  for (let c = 1; c <= C; c++) g[1][c] = g[R][c] = ".";
  for (let z = 2; z < R; z++) g[z][C] = ".";
  const bars = distinct(r, r.int(1, 2), 1, C - 2);
  for (const c of bars) for (let z = 2; z < R; z++) g[z][c] = ".";
  const f = r.int(1, C - 2);
  g[1][1] = "S";
  g[R][f] = "F";
  if (rock) {
    const via = (c: number) => c - 1 + (R - 1) + Math.abs(f - c);
    const best = [...bars].sort((a, b) => via(a) - via(b))[0];
    g[r.int(2, R - 1)][best] = "R";
  }
  const route: Array<[string, number]> = [["E", C - 1], ["S", R - 1], ["W", C - f]];
  const rows = g.map((row) => row.join(""));
  return { rows, route, steps: C - 1 + (R - 1) + (C - f), dist: bfsDist(rows, true), blind: bfsDist(rows, false) };
}

const bfs: Gen = (r, tier) => {
  if (tier <= 1) {
    const data = three(
      () => {
        const { rows, dir } = snakeRows(r);
        const fz = rows.findIndex((row) => row.includes("F"));
        const fx = rows[fz].indexOf("F");
        const road = rows.join("").replace(/#/g, "").length;
        return { rows, dir, fz, fx, out: [tier === 0 ? `${fz} ${fx}` : String(road)] };
      },
      (all) => tier !== 0 || all.some((m) => m.fz !== m.fx),
    );
    const code =
      tier === 0
        ? 'for r in range(len(grid)):\n    for c in range(len(grid[r])):\n        if grid[r][c] == "F":\n            print(r, c)'
        : 'count = 0\nfor row in grid:\n    for ch in row:\n        if ch != "#":\n            count = count + 1\nprint(count)';
    return {
      title: tier === 0 ? r.pick(["The Map Is Data", "Flag Finder", "Grid Scanner"]) : r.pick(["Road Counter", "Tile Census", "Land Survey"]),
      mission:
        tier === 0
          ? "grid is the map as a list of rows: '#' water, '.' road, 'S' Nano, 'F' flag. Find the flag and print its row and column, like print(r, c). The driving code is ready."
          : "grid is the map as a list of rows. Count every cell that is NOT water ('#'), including S and F, and print it. The driving code is ready.",
      learn: "A grid is a list of strings, so grid[r][c] is the character at row r, column c. Two nested loops visit every cell.",
      hints: ["Rows and columns both start at 0. The first index picks the row.", tier === 0 ? "for r in range(len(grid)): with for c in range(len(grid[r])): inside." : "for row in grid: with for ch in row: inside.", code.split("\n").join("  /  ")],
      maps: data.map((m) => grid(m.rows, m.dir, { gridVar: true, out: m.out })),
      palette: ["F", "L", "R", "while", "ifelse"],
      conds: ["pathAhead", "pathRight", "atFlag"],
      solution: `${code}\n\n${FOLLOW}`,
      py2: {
        tags: ["graph", "list"],
        starter: `# ${tier === 0 ? "find the flag in grid and print its row and column" : "count the cells that are not water"}\n\n${FOLLOW}`,
        mustFail: [tier === 0 ? `${code.replace("print(r, c)", "print(c, r)")}\n\n${FOLLOW}` : `${code.replace('ch != "#"', 'ch == "."')}\n\n${FOLLOW}`],
        bugs:
          tier === 0
            ? [{ from: '== "F"', to: '== "S"', fix: 'Look for the flag: grid[r][c] == "F".' }]
            : [{ from: "count = 0", to: "count = 1", fix: "Start counting at 0." }, { from: 'ch != "#"', to: 'ch == "#"', fix: 'Count the cells that are NOT water: ch != "#".' }],
      },
    };
  }
  const rock = tier === 3;
  const data = three(
    () => {
      const l = ladder(r, rock);
      return { ...l, out: [String(l.dist)] };
    },
    (all) => all.every((m) => m.dist > 0 && m.steps > m.dist) && (!rock || all.some((m) => m.blind !== m.dist)),
  );
  const FACE = "def face(d):\n    while facing() != d:\n        right()";
  const DRIVE = "for leg in route:\n    face(leg[0])\n    for i in range(leg[1]):\n        forward()";
  const CELL = 'def cell(r, c):\n    return str(r) + "," + str(c)';
  const open = rock ? 'grid[nr][nc] != "#" and grid[nr][nc] != "R"' : 'grid[nr][nc] != "#"';
  const BFS = `dist = {}\nq = []\nfor r in range(len(grid)):\n    for c in range(len(grid[r])):\n        if grid[r][c] == "S":\n            q.append([r, c])\n            dist[cell(r, c)] = 0\n        if grid[r][c] == "F":\n            goal = cell(r, c)\nwhile len(q) > 0:\n    cur = q.pop(0)\n    for d in [[0, 1], [1, 0], [0, -1], [-1, 0]]:\n        nr = cur[0] + d[0]\n        nc = cur[1] + d[1]\n        if ${open} and cell(nr, nc) not in dist:\n            dist[cell(nr, nc)] = dist[cell(cur[0], cur[1])] + 1\n            q.append([nr, nc])\nprint(dist[goal])`;
  return {
    title: rock ? r.pick(["Rocky Shortcut", "Blocked Bridge", "Careful Planner"]) : r.pick(["Shortest Hop", "Ring Road", "Quick Route"]),
    mission: `Nano drives the long scenic route it was given (that code is ready). Use breadth-first search on grid to print the SHORTEST distance from S to F${rock ? ". Rocks ('R') block the way!" : "."}`,
    learn: "BFS uses a queue (first in, first out) and a dictionary of distances. The first time it reaches a cell is by a shortest route.",
    hints: [
      "Counting the route's steps gives the scenic distance, not the shortest one.",
      `Start the queue with S at distance 0. Pop from the FRONT (pop(0)), and add every new neighbour that isn't water${rock ? " or a rock" : ""}.`,
      "cell(r, c) makes a key like \"2,3\" for the dist dictionary. Print dist[goal] at the end.",
    ],
    maps: data.map((m) => grid(m.rows, "E", { gridVar: true, vars: { route: m.route }, out: m.out })),
    palette: ["F", "R", "rep", "while", "if", "fn"],
    solution: `${FACE}\n\n${CELL}\n\n${BFS}\n\n${DRIVE}`,
    py2: {
      tags: ["graph", "dict", "algo"],
      starter: `${FACE}\n\n# find the shortest distance from S to F with BFS and print it\n\n${DRIVE}`,
      mustFail: [
        `${FACE}\n\nsteps = 0\nfor leg in route:\n    face(leg[0])\n    for i in range(leg[1]):\n        forward()\n        steps = steps + 1\nprint(steps)`,
        ...(rock ? [`${FACE}\n\n${CELL}\n\n${BFS.replace(open, 'grid[nr][nc] != "#"')}\n\n${DRIVE}`] : []),
      ],
      bugs: [
        { from: "q.pop(0)", to: "q.pop()", fix: "BFS takes from the FRONT of the queue: q.pop(0)." },
        { from: "dist[cell(cur[0], cur[1])] + 1", to: "dist[cell(cur[0], cur[1])] + 2", fix: "A neighbour is one step further: + 1." },
        ...(rock ? [{ from: ' and grid[nr][nc] != "R"', to: "", fix: 'Rocks block the way too: add  and grid[nr][nc] != "R".' }] : []),
      ],
    },
  };
};

const knn: Gen = (r, tier) => {
  const CLASSES = r.pick([["cat", "dog", "fox"], ["red", "green", "blue"], ["apple", "lime", "plum"], ["sun", "rain", "snow"]]);
  const P = [
    { code: "best = 0\nfor i in range(len(xs)):\n    if abs(xs[i] - x) < abs(xs[best] - x):\n        best = i\nprint(labels[best])", fail: "print(labels[0])", title: ["Nearest Neighbour", "Closest Match", "Who's Nearby?"], mission: "xs are positions of examples and labels say what they are. Print the label of the example CLOSEST to x.", learn: "abs(a - b) is the distance between two numbers. The nearest example's label is the guess." },
    { code: "def dist(a, b):\n    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2\n\nbest = 0\nfor i in range(len(pts)):\n    if dist(pts[i], q) < dist(pts[best], q):\n        best = i\nprint(labels[best])", fail: "best = 0\nfor i in range(len(pts)):\n    if abs(pts[i][0] - q[0]) < abs(pts[best][0] - q[0]):\n        best = i\nprint(labels[best])", title: ["2D Neighbours", "Point Picker", "Map Match"], mission: "Every example is a point [x, y]. Print the label of the point closest to q. Use both x AND y!", learn: "In 2D, squared distance is dx*dx + dy*dy: no square root needed to compare." },
    { code: "hits = 0\nfor i in range(len(truth)):\n    if pred[i] == truth[i]:\n        hits = hits + 1\nprint(hits * 100 // len(truth))", fail: "hits = 0\nfor i in range(len(truth)):\n    if pred[i] == truth[i]:\n        hits = hits + 1\nprint(hits)", title: ["Test the Model", "Accuracy Check", "Report Card"], mission: "pred is what an AI model guessed and truth is the real answer. Print the model's accuracy in percent (whole number).", learn: "Accuracy = right answers * 100 // number of tests. Always test on data the model hasn't seen!" },
    {
      code: 'used = []\nvotes = {}\nfor k in range(3):\n    best = -1\n    for i in range(len(xs)):\n        if i not in used:\n            if best == -1 or abs(xs[i] - x) < abs(xs[best] - x):\n                best = i\n    used.append(best)\n    lab = labels[best]\n    if lab in votes:\n        votes[lab] += 1\n    else:\n        votes[lab] = 1\nwin = labels[used[0]]\nfor lab in votes:\n    if votes[lab] > votes[win]:\n        win = lab\nprint(win, votes[win])',
      fail: "",
      title: ["Three Neighbours Vote", "k = 3", "Majority Rules"],
      mission: "Find the 3 examples closest to x. They vote with their labels: print the winning label and how many votes it got.",
      learn: "k-nearest neighbours: the k closest examples vote. With k = 3, one odd example can't fool the model.",
    },
  ][tier];
  const near = (xs: number[], x: number) => xs.reduce((b, v, i) => (Math.abs(v - x) < Math.abs(xs[b] - x) ? i : b), 0);
  const data = three(
    () => {
      if (tier === 2) {
        const n = r.pick([5, 6, 8, 12]);
        const truth = Array.from({ length: n }, () => r.pick(CLASSES));
        const pred = truth.map((t) => (r.chance(0.3) ? r.pick(CLASSES.filter((c) => c !== t)) : t));
        const hits = pred.filter((p, i) => p === truth[i]).length;
        return { vars: { pred, truth } as Record<string, PyData>, out: [String(Math.floor((hits * 100) / n))], ok: hits > 0, differs: true };
      }
      if (tier === 1) {
        const pts = r.shuffle(Array.from({ length: 64 }, (_, i) => [i % 8, Math.floor(i / 8)])).slice(0, 5);
        const q = [r.int(0, 9), r.int(0, 9)];
        const ds = pts.map((p) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2);
        const labels = pts.map(() => r.pick(CLASSES));
        const best = ds.indexOf(Math.min(...ds));
        const xonly = near(pts.map((p) => p[0]), q[0]);
        return { vars: { pts, labels, q }, out: [labels[best]], ok: ds.filter((d) => d === ds[best]).length === 1, differs: labels[xonly] !== labels[best] };
      }
      const xs = distinct(r, tier === 3 ? 7 : 5, 0, 20);
      const x = r.int(0, 20);
      const ds = xs.map((v) => Math.abs(v - x));
      const labels = xs.map(() => r.pick(tier === 3 ? CLASSES.slice(0, 2) : CLASSES));
      const order = ds.map((d, i) => i).sort((a, b) => ds[a] - ds[b]);
      const unique = new Set(ds).size === ds.length;
      if (tier === 0) return { vars: { xs, labels, x }, out: [labels[order[0]]], ok: unique, differs: labels[0] !== labels[order[0]] };
      const top = order.slice(0, 3).map((i) => labels[i]);
      const win = top.filter((l) => l === top[0]).length >= 2 ? top[0] : top.find((l) => l !== top[0])!;
      return { vars: { xs, labels, x }, out: [`${win} ${top.filter((l) => l === win).length}`], ok: unique, differs: true };
    },
    (all) => all.every((m) => m.ok) && all.some((m) => m.differs),
  );
  const fail = tier === 3 ? P.code.replace("range(3)", "range(1)") : P.fail;
  return {
    title: r.pick(P.title),
    mission: P.mission,
    learn: P.learn,
    hints: ["Look at the map data: every map has different examples.", P.learn, tier === 3 ? "Pick the nearest unused example 3 times, count each label in a dictionary, print the label with the most votes." : P.code.split("\n").join("  /  ")],
    maps: dataRoads(r, data),
    palette: ["F", "while", "ifelse", "fn"],
    solution: withWalk(P.code),
    py2: {
      tags: ["ml", "list", "algo"],
      starter: starterFor("let the data decide and print the answer"),
      mustFail: [withWalk(fail)],
      bugs: [
        [{ from: ") < abs(", to: ") > abs(", fix: "Look for the NEAREST example: use <." }, { from: "labels[best]", to: "labels[best - 1]", fix: "Print the label at the same position: labels[best]." }],
        [{ from: "dist(pts[i], q) < dist", to: "dist(pts[i], q) > dist", fix: "Look for the NEAREST point: use <." }, { from: "(a[1] - b[1]) ** 2", to: "(a[1] - b[0]) ** 2", fix: "Compare y with y: (a[1] - b[1]) ** 2." }],
        [{ from: "pred[i] == truth[i]", to: "pred[i] != truth[i]", fix: "Count the RIGHT answers: pred[i] == truth[i]." }, { from: "hits * 100 // len(truth)", to: "hits * 100 // 10", fix: "Divide by how many tests there are: len(truth)." }],
        [{ from: "votes[lab] > votes[win]", to: "votes[lab] < votes[win]", fix: "The label with the MOST votes wins: use >." }, { from: "used.append(best)", to: "used.append(0)", fix: "Remember the example you just used: used.append(best)." }],
      ][tier],
    },
  };
};

// ---------------- Little Bots (Grades 1-3): tiny maps, picture blocks, short words

const LITTLE_ROAD = ["Flower Path", "Puddle Walk", "Bunny Trail", "Sunny Lane", "Picnic Path", "Leafy Way"];

/** Little Steps: a short road (or a tiny garden for Speed runs). Easy is Go only; Hard and Expert need Jump. */
const tinySteps: Gen = (r, tier, { speed }) => {
  const acts: Cmd[] = tier === 0 && !speed ? ["F"] : tier >= 2 ? ["F", "L", "R", "J"] : ["F", "L", "R"];
  let spec: MapSpec;
  if (speed) spec = fieldMap(r, tier >= 2 ? 2 : Math.min(tier, 1));
  else if (tier === 0) spec = road({ moves: `${r.pick(DIRS)}${r.int(2, 5)}` });
  else if (tier === 1) spec = roadTry(r, () => ({ moves: winding(r, 2, 1, 3, "any") }));
  else {
    const legs = tier === 2 ? 2 : 3;
    const moves = winding(r, legs, 1, 2, "any");
    const n = cellsOf(moves).length;
    const up = r.int(Math.min(2, n - 1), n - 1);
    spec = roadTry(r, () => ({ moves }), (i) => (i >= up ? 2 : 1));
  }
  const route = bestRoute(spec, acts, 12);
  if (!route || route.length < 2) throw new Error("no little route");
  if (tier >= 2 && !route.includes("J")) throw new Error("no jump needed");
  return {
    title: r.pick(LITTLE_ROAD),
    mission: speed ? "Find the shortest way to the flag!" : tier >= 2 ? "Walk the path, turn, and jump up the step to the flag!" : tier === 1 ? "Walk the path and turn at the corner!" : "Help Nano walk to the flag!",
    learn: "Blocks run one by one, in order.",
    hints: ["Point at Nano. Which way is Nano looking?", tier >= 2 ? "A higher block needs Jump." : "Count the squares to the corner.", `It takes ${route.length} blocks.`],
    maps: [spec],
    palette: acts,
    solution: route.map((c) => `${ACT_PY[c]}()`).join("\n"),
    little: true,
  };
};

/** Little Loops: long roads, two straights, zigzag patterns and staircases, each with Repeat. */
const tinyLoops: Gen = (r, tier) => {
  const d = r.pick(DIRS);
  const base = { learn: "Repeat does the same blocks again and again.", little: true, needLoop: true } as const;
  if (tier === 0) {
    const n = r.int(5, 9);
    return {
      ...base,
      title: r.pick(["Long Bridge", "Big Road", "Straight Run"]),
      mission: "A long road! Use Repeat so Nano walks all the way.",
      hints: ["Count the squares to the flag.", "Put ONE Go block inside Repeat.", `Repeat ${n} times: Go.`],
      maps: [road({ moves: `${d}${n}` })],
      palette: ["F", "L", "R", "rep"],
      solution: `for i in range(${n}):\n    forward()`,
    };
  }
  if (tier === 1) {
    const [a, b] = [r.int(4, 8), r.int(4, 8)];
    const t = r.pick(["L", "R"]);
    return {
      ...base,
      title: r.pick(["Corner Road", "Turn and Run", "Long Bend"]),
      mission: "Two long roads and one turn. Use two Repeats!",
      hints: ["Count the squares before the corner.", "Repeat, then turn, then Repeat again.", `Repeat ${a}: Go. Turn. Repeat ${b}: Go.`],
      maps: [road({ moves: legMoves(d, [a, b], t) })],
      palette: ["F", "L", "R", "rep"],
      solution: `for i in range(${a}):\n    forward()\n${turnPy(t)}\nfor i in range(${b}):\n    forward()`,
    };
  }
  if (tier === 2) {
    const k = r.int(3, 5);
    const t = r.pick(["L", "R"]);
    const back = t === "L" ? "R" : "L";
    const moves = legMoves(d, Array<number>(2 * k).fill(1), Array.from({ length: 2 * k - 1 }, (_, i) => (i % 2 ? back : t)).join(""));
    return {
      ...base,
      title: r.pick(["Zigzag Path", "Wiggle Walk", "Snake Steps"]),
      mission: "A zigzag path! Find the pattern and put it in one Repeat.",
      hints: ["Look at one zig and one zag. Which blocks?", "Go, turn, Go, turn back. Then again!", `Repeat ${k}: Go, ${t === "L" ? "Left" : "Right"}, Go, ${back === "L" ? "Left" : "Right"}.`],
      maps: [road({ moves })],
      palette: ["F", "L", "R", "rep"],
      solution: `for i in range(${k}):\n    forward()\n    ${turnPy(t)}\n    forward()\n    ${turnPy(back)}`,
    };
  }
  const k = r.int(3, 5);
  return {
    ...base,
    title: r.pick(["Giant Stairs", "Sky Steps", "Up and Up"]),
    mission: "Big stairs! Each step is Jump, then Go. Repeat it!",
    hints: ["Look at one step. Which two blocks climb it?", "Jump, then Go. Put both in Repeat.", `Repeat ${k}: Jump, Go.`],
    maps: [road({ moves: `${d}${2 * k}` }, (i) => 1 + Math.ceil(i / 2))],
    palette: ["F", "J", "rep"],
    solution: `for i in range(${k}):\n    jump()\n    forward()`,
  };
};

/** Little Bug Hunt: a Little Steps puzzle with one wrong block. */
const tinyBugs: Gen = (r, tier) => tinySteps(r, [1, 2, 2, 3][tier], { py: false, speed: false });

const GENS: Record<TopicId, Gen> = { tinysteps: tinySteps, tinyloops: tinyLoops, tinybugs: tinyBugs, seq, loops, until, sensors, functions, debug, python, vars, lists, strings, params, search, recursion, dicts, bfs, knn };

// ---------------------------------------------------------------- challenges

/** Where a block program ends, in words (Predict). */
const OUTCOME: Record<string, string> = {
  win: "Nano reaches the flag 🚩",
  fall: "Nano falls into the water 💦",
  noflag: "Nano stops before the flag",
  tree: "Nano bumps into a tree 🌳",
  rock: "Nano bumps into a rock 🪨",
  high: "Nano is stuck below a high step",
  nodig: "Nano tries to mine, but no rock is there ⛏️",
  gears: "Nano reaches the flag without the gear",
  loop: "Nano never stops",
};
const outcomeKey = (r: SimResult) => (r.win ? "win" : r.reason === "wall" ? "tree" : (r.reason ?? "noflag"));

/** Every block in reading order: functions first (like the "Define My Move" box), then main. */
function blockList(p: Program) {
  const out: Array<{ path: string; b: Block; fn: boolean; k: number }> = [];
  const walk = (list: Block[], id: string, fn: boolean, n: { k: number }) =>
    list.forEach((b, i) => {
      const path = `${id}:${i}`;
      out.push({ path, b, fn, k: ++n.k });
      if (b.k === "rep" || b.k === "while") walk(b.body, `${path}/b`, fn, n);
      if (b.k === "if") {
        walk(b.then, `${path}/t`, fn, n);
        if (b.else) walk(b.else, `${path}/e`, fn, n);
      }
    });
  for (const [f, body] of Object.entries(p.fns)) walk(body, `f:${f}`, true, { k: 0 });
  walk(p.main, "m", false, { k: 0 });
  return out;
}

/** Small realistic bugs in a block program (one changed block each), with how to fix them. */
function blockBugs(p: Program, py: boolean): Array<{ prog: Program; fix: string }> {
  const out: Array<{ prog: Program; fix: string }> = [];
  for (const { path, b, fn, k } of blockList(p)) {
    const where = (prog: Program) => (py ? `line ${pathLines(parsePython(toPython(prog))).get(path)}` : `block ${k} ${fn ? "in My Move" : "of the main program"}`);
    const add = (change: (x: Block) => void, fix: (w: string) => string) => {
      const prog = updateBlock(p, path, change);
      out.push({ prog, fix: fix(where(prog)) });
    };
    if (b.k === "act" && (b.c === "L" || b.c === "R")) add((x) => x.k === "act" && (x.c = b.c === "L" ? "R" : "L"), (w) => `The bug is ${w}: it should turn ${b.c === "L" ? "left" : "right"}.`);
    if (b.k === "act" && b.c === "J") add((x) => x.k === "act" && (x.c = "F"), (w) => `The bug is ${w}: Nano must JUMP there.`);
    if (b.k === "act" && b.c === "M") add((x) => x.k === "act" && (x.c = "F"), (w) => `The bug is ${w}: Nano must MINE there.`);
    if (b.k === "rep" && typeof b.n === "number") { const n = b.n; add((x) => x.k === "rep" && (x.n = n > 2 && k % 2 ? n - 1 : n + 1), (w) => `The bug is ${w}: it should repeat ${n} times.`); }
    if (b.k === "if" && b.else) add((x) => x.k === "if" && ([x.then, x.else] = [b.else!, b.then]), (w) => `The bug is ${w}: the two parts of the If / else are swapped.`);
    if (b.k === "if" && (b.cond === "pathLeft" || b.cond === "pathRight"))
      add((x) => x.k === "if" && (x.cond = b.cond === "pathLeft" ? "pathRight" : "pathLeft"), (w) => `The bug is ${w}: it should check the path on the ${b.cond === "pathLeft" ? "left" : "right"}.`);
  }
  return out;
}

const textOut = (out: string[]) => (out.length ? out.join(" / ") : "(nothing)");

/** Options for a "what does it print?" question: the real answer plus believable wrong ones. */
function printOptions(r: Rng, answer: string, others: string[]): { options: string[]; answer: number } | null {
  const set = [...new Set(others.filter((o) => o !== answer && o !== "(nothing)"))];
  if (/^-?\d+$/.test(answer)) for (const d of [1, -1, 2]) set.push(String(Number(answer) + d));
  const pickd = r.shuffle([...new Set(set)].filter((o) => o !== answer)).slice(0, 3);
  if (pickd.length < 2) return null;
  const options = [...pickd, answer].sort((a, b) => (/^-?\d+$/.test(a) && /^-?\d+$/.test(b) ? Number(a) - Number(b) : a.localeCompare(b)));
  return { options, answer: options.indexOf(answer) };
}

const ORDER = ["win", "fall", "noflag", "tree", "rock", "high", "nodig", "gears", "loop"];

/** Turn a draft into a level and add the challenge. Returns null if the challenge can't be made. */
function build(topic: Topic, tier: number, seed: number, kind: Challenge, r: Rng, d: Draft): PracticeLevel | null {
  const idx = TOPICS.indexOf(topic);
  const [main, ...tests] = d.maps;
  const py2 = !!d.py2;
  const lv: PracticeLevel = {
    kind: "code",
    title: d.title,
    tag: kind === "bug" ? "Debug" : "Practice",
    mission: d.mission,
    learn: d.learn,
    theme: r.pick(THEMES),
    heights: main.heights,
    objects: main.objects,
    out: main.out,
    vars: main.vars,
    tests: tests.length ? tests : undefined,
    hints: d.hints,
    ai: { title: topic.name, body: topic.tip, question: "", options: [], answer: -1, why: "" } satisfies AiCard,
    palette: d.palette,
    conds: d.conds,
    par: py2 ? parsePy2(d.solution).lines : countBlocks(parsePython(d.solution)),
    solution: d.solution,
    starter: d.py2?.starter,
    python: py2 || d.python || topic.id === "python" ? true : undefined,
    py2: py2 || undefined,
    py2Tags: d.py2?.tags,
    mustFail: d.py2?.mustFail,
    py2Ban: d.py2?.ban,
    little: d.little || undefined,
    n: PRACTICE_N + idx * 4 + tier,
    island: topic.island,
    idx: 0,
    practice: { topic: topic.id, tier, seed, kind },
  };
  const py = !!lv.python;
  if (kind === "bug") {
    if (py2) {
      for (const b of r.shuffle(d.py2!.bugs)) {
        const src = d.solution.replace(b.from, b.to);
        if (src === d.solution) continue;
        if (runPy2All(lv, parsePy2(src)).some((x) => !x.win)) {
          lv.starter = src;
          lv.hints = ["Press Run and read what it prints. Where does it first go wrong?", d.hints[1], b.fix];
          break;
        }
      }
    } else
      for (const b of r.shuffle(blockBugs(parsePython(d.solution), py))) {
        if (runAll(lv, b.prog).some((x) => !x.win)) {
          lv.starter = toPython(b.prog);
          lv.hints = ["Press Run and watch closely: where does Nano first go wrong?", d.hints[1], b.fix];
          break;
        }
      }
    if (lv.starter === undefined || lv.starter === d.py2?.starter) return null;
    lv.mission = d.little ? "Bug hunt! ONE block is wrong. Find it and fix it!" : `Bug hunt! ${d.mission} Someone wrote this program, but it has ONE bug. Find it and fix it.`;
  }
  if (kind === "predict") {
    if (py2) {
      const map0 = py2Maps(lv)[0];
      const run = (src: string) => runPy2(map0, parsePy2(src), { ban: lv.py2Ban });
      const variants = d.py2!.bugs.map((b) => d.solution.replace(b.from, b.to)).filter((s) => s !== d.solution);
      const ok = (src: string) => !run(src).error;
      const prog = r.chance(0.5) ? r.pick(variants.filter(ok).concat(d.solution)) : d.solution;
      const answer = textOut(run(prog).output);
      // believable wrong answers: what the buggy versions print, and the answers of the other maps
      const others = [...variants, ...(d.py2!.mustFail ?? [])].filter(ok).map((s) => textOut(run(s).output));
      const opts = printOptions(r, answer, [...others, ...(lv.tests ?? []).map((t) => textOut(t.out ?? []))]);
      if (!opts || answer === "(nothing)") return null;
      lv.practice.predict = { program: prog, question: "What will this program print on this map?", ...opts };
      lv.hints = ["Read the map data under the program first.", "Work through it line by line, like Python does. Write the variables down on paper!", "A guess is fine: Nano shows you the real answer afterwards."];
    } else {
      const wrong = r.shuffle(blockBugs(parsePython(d.solution), py)).find((b) => !runAll(lv, b.prog)[0].win);
      const prog = r.chance(0.5) && wrong ? wrong.prog : parsePython(d.solution);
      const ans = outcomeKey(runAll(lv, prog)[0]);
      const pool = ["win", "fall", "noflag", ...(main.objects.join("").includes("T") ? ["tree"] : []), ...(main.objects.join("").includes("R") ? ["rock"] : []), ...(/[2-9]/.test(main.heights.join("")) ? ["high"] : [])];
      const keys = [ans, ...r.shuffle(pool.filter((k) => k !== ans)).slice(0, 2)].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
      lv.practice.predict = { program: toPython(prog), question: "What happens when Nano runs this program?", options: keys.map((k) => OUTCOME[k]), answer: keys.indexOf(ans) };
      lv.hints = ["Point at Nano on the map and follow the program one block at a time.", "Which way is Nano facing after each turn? Count the squares with your finger.", "A guess is fine: Nano shows you what really happens afterwards."];
    }
    lv.mission = `Predict! Read the program and work out what ${py2 ? "it prints" : "Nano does"} on this map. No coding this time: just think!`;
  }
  if (kind === "speed") {
    const best = bestRoute(main, d.palette.filter((p): p is Cmd => "FLRJM".includes(p)));
    if (!best) return null;
    lv.practice.bestMoves = best.length;
    lv.hints = d.little
      ? ["Look for the way with the fewest turns.", "Every turn is a move too!", `The best way takes ${best.length} moves.`]
      : ["There is more than one way to the flag. Which one is shortest?", "Every turn counts as a move too. Fewer turns, fewer moves!", `The best route takes ${best.length} moves.`];
    lv.mission = d.little ? "Speed run! Reach the flag in as few moves as you can." : "Speed run! Get Nano to the flag in as few moves as you can. There's no clock: think first, then run.";
  }
  return lv;
}

// ---------------------------------------------------------------- checks

const CHEAT_WALKS = [WALK, FOLLOW];

/** Everything a practice puzzle must pass. Returns the problems (empty = good). */
export function checkPractice(lv: PracticeLevel): string[] {
  const bad: string[] = [];
  const specs: MapSpec[] = [lv, ...(lv.tests ?? [])];
  for (const [i, m] of specs.entries()) {
    const objs = m.objects.join("");
    if (m.heights.length !== m.objects.length || m.heights.some((row, z) => row.length !== m.objects[z].length || row.length !== m.heights[0].length)) bad.push(`map ${i + 1}: rows have different sizes`);
    if (objs.replace(/[^NESW]/g, "").length !== 1 || objs.replace(/[^F]/g, "").length !== 1) bad.push(`map ${i + 1}: needs one Nano and one flag`);
    m.objects.forEach((row, z) => [...row].forEach((c, x) => c !== "." && m.heights[z][x] === "." && bad.push(`map ${i + 1}: '${c}' on water`)));
  }
  if (specs.length > 1 && new Set(specs.map((m) => m.heights.join("|") + m.objects.join("|") + JSON.stringify(m.vars ?? {}))).size !== specs.length) bad.push("two maps are the same");
  if (lv.hints.length !== 3) bad.push("needs 3 hints");
  if (/[\u0E00-\u0E7F]/.test(JSON.stringify(lv))) bad.push("text must be English only");
  const p = lv.practice;
  if (lv.py2) {
    const prog = parsePy2(lv.solution);
    if (prog.lines !== lv.par) bad.push("par is not the solution's line count");
    runPy2All(lv, prog).forEach((x, i) => !x.win && bad.push(`solution fails on map ${i + 1}: ${x.message}`));
    if (runPy2All(lv, parsePy2("")).some((x) => x.win)) bad.push("empty program wins");
    const outs = specs.map((m) => (m.out ?? []).join("\n"));
    if (!outs[0] || new Set(outs).size !== outs.length) bad.push("every map must print a different answer");
    for (const walk of CHEAT_WALKS) {
      const cheat = parsePy2(`${walk}\n${(specs[0].out ?? []).map((o) => `print(${JSON.stringify(o)})`).join("\n")}`);
      if (runPy2All(lv, cheat).every((x) => x.win)) bad.push("walking to the flag and printing map 1's answer wins");
    }
    if (lv.starter && runPy2All(lv, parsePy2(lv.starter)).every((x) => x.win)) bad.push("the starter program already wins");
    for (const src of lv.mustFail ?? []) if (runPy2All(lv, parsePy2(src)).every((x) => x.win)) bad.push(`a mustFail program wins: ${src.split("\n")[0]}`);
    if (p.predict) {
      const got = textOut(runPy2(py2Maps(lv)[0], parsePy2(p.predict.program), { ban: lv.py2Ban }).output);
      if (p.predict.options[p.predict.answer] !== got) bad.push("Predict answer is not what the program prints");
    }
  } else {
    const prog = parsePython(lv.solution);
    if (countBlocks(prog) !== lv.par) bad.push("par is not the solution's block count");
    const res = runAll(lv, prog);
    res.forEach((x, i) => !x.win && bad.push(`solution fails on map ${i + 1}: ${x.message}`));
    if (runAll(lv, { main: [], fns: {} }).some((x) => x.win)) bad.push("empty program wins");
    if (lv.tests?.length) {
      const sig = (x: SimResult) => x.steps.map((s) => s.event + s.state.dir).join(",");
      if (res.every((x) => sig(x) === sig(res[0]))) bad.push("every map takes the same moves, so sensors aren't needed");
    }
    const acts = lv.palette.filter((x): x is Cmd => "FLRJM".includes(x));
    if (p.kind !== "predict" && (lv.palette.includes("rep") || lv.palette.includes("fn")) && !lv.tests) {
      const flat = shortestFlat(levelMaps(lv)[0], acts, noChanges(), lv.par + 1);
      if (flat !== null && flat <= lv.par) bad.push(`a flat program of ${flat} blocks fits par ${lv.par}`);
    }
    if (lv.starter && runAll(lv, parsePython(lv.starter)).every((x) => x.win)) bad.push("the starter program already wins");
    if (p.predict) {
      const got = OUTCOME[outcomeKey(runAll(lv, parsePython(p.predict.program))[0])];
      if (p.predict.options[p.predict.answer] !== got) bad.push("Predict answer is not what really happens");
    }
    if (p.kind === "speed") {
      if (p.bestMoves !== shortestFlat(levelMaps(lv)[0], acts)) bad.push("Speed best moves is not the shortest route");
      if (movesOf(res[0]) !== p.bestMoves) bad.push("the reference route is not the fastest");
    }
  }
  if (p.predict && (new Set(p.predict.options).size !== p.predict.options.length || p.predict.options.length < 3 || !(p.predict.answer >= 0))) bad.push("Predict needs 3+ different options");
  if (p.kind === "bug" && !lv.starter) bad.push("bug hunt without a buggy program");
  // Little Bots puzzles follow the island rules for ages 6-8 (the AI card is not shown in practice)
  if (lv.little) {
    if (p.predict) bad.push("Little Bots practice has no Predict (it needs reading)");
    bad.push(...littleProblems({ ...lv, ai: LITTLE_CARD }));
  }
  return bad;
}

// ---------------------------------------------------------------- making a puzzle

/**
 * The practice puzzle for a topic, tier (0-3) and seed. Deterministic. If a seed's puzzle can't be
 * made or fails a check, the next seed is tried; practice.seed says which seed was used.
 */
export function practiceLevel(id: TopicId, tier: number, seed: number): PracticeLevel {
  const topic = topicById(id)!;
  for (let s = seed; s < seed + 60; s++) {
    const kind = topic.kinds[s % topic.kinds.length];
    const r = makeRng(`${id}/${tier}/${s}`);
    try {
      const lv = build(topic, tier, s, kind, r, GENS[id](r, tier, { py: id === "python", speed: kind === "speed" }));
      if (lv && checkPractice(lv).length === 0) return lv;
    } catch {
      /* this seed's map didn't work out: try the next one */
    }
  }
  throw new Error(`no practice puzzle for ${id} tier ${tier} near seed ${seed}`);
}
