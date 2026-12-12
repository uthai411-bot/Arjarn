// Botopia — level types and the map parser. Pure data code, no browser APIs and no path aliases:
// scripts/verify-botopia.mjs imports these files directly with Node, so imports use ".ts".
//
import type { BitsRound } from "./bits.ts";

// Map legend (each level has a heights grid and an objects grid of the same size)
//   heights:  '.' = water (0), '1'..'9' = number of blocks in that column (Nano stands on top)
//   objects:  'N' 'E' 'S' 'W'  Nano's start and facing
//             'F' flag          'G' gear Nano must collect      'L' Lost Gear (avatar collectible)
//             'P' player start  'B' build spot (water; the player places one block there)
//                 (no 'P': the avatar starts on the free land tile nearest Nano, see avatarStart)
//             'Q' ore block on top (the PLAYER mines it to build)
//             'R' rock on top of the column (NANO digs it with the Mine block)
//             'T' tree (obstacle)   'H' wall / building (obstacle, looks depend on the theme)
//             'l' path tile: on levels with lineOnly, Nano may only walk on these
//             'C' crops (decoration)  'f' flowers (decoration)  '.' nothing
//             'X' lava tile, 'c' coin (only used to show the Reward Maze lab in 3D)
//             World 2 (typed Python with variables):
//             '1'..'9' number tile (number() reads it)   '<' '>' turn sign (sign() is "left" / "right")
//             'k' crystal Nano can stand on (on_crystal() is True there)

/** Actions: move forward, turn left, turn right, jump forward (up one block), mine the rock ahead,
 *  and wait one step (Team Island: lets the other robot go first). */
export type Cmd = "F" | "L" | "R" | "J" | "M" | "Z";
/** Sensors Nano can check. */
export type Cond = "pathAhead" | "pathLeft" | "pathRight" | "rockAhead" | "atFlag";
/** What a code level lets the child use. */
export type Pal = Cmd | "rep" | "until" | "while" | "if" | "ifelse" | "fn" | "count";
/** World 2 Python ideas a level uses (snippet buttons and the Skill Map). */
export type Py2Tag =
  | "var"
  | "print"
  | "list"
  | "logic"
  | "param"
  | "string"
  | "dict"
  | "recursion"
  | "algo"
  | "graph"
  | "ml"
  // university islands (21+)
  | "tuple"
  | "comp"
  | "lambda"
  | "set"
  | "float"
  | "class"
  | "error"
  | "module";
/** World 2+ map data: numbers, texts, True/False, lists and dictionaries (plain JSON). */
export type PyData = number | string | boolean | PyData[] | { [k: string]: PyData };
/** 0 = north (-z), 1 = east (+x), 2 = south (+z), 3 = west (-x) */
export type Dir = 0 | 1 | 2 | 3;
export type Theme = "meadow" | "mine" | "forest" | "farm" | "hall" | "maze" | "harbor" | "city";
export type Tag = "Tutorial" | "Practice" | "Twist" | "Debug" | "Boss";

export interface AiCard {
  title: string;
  body: string;
  question: string;
  options: string[];
  /** Index of the right option, or -1 for an opinion question where every thoughtful answer counts. */
  answer: number;
  why: string;
  /** For opinion questions: what each choice would mean (shown after picking). */
  whyEach?: string[];
}

export interface MapSpec {
  heights: string[];
  objects: string[];
  /** World 2: the lines the program must print on this map (checked when the program ends). */
  out?: string[];
  /** World 2: data this map gives the program, ready-made variables (e.g. route = ["left", "right"]) */
  vars?: Record<string, PyData>;
  /** Counter levels (palette "count"): Nano's counter must show this number when it reaches the
   *  flag, like gears. A test map without its own value uses the level's. */
  counterGoal?: number;
  /** py2 levels: a provided expensive function (see Oracle). A test map without one uses the level's. */
  oracle?: Oracle;
}

/** A function the level gives the program, e.g. guess(x) or is_bad(commit): name(i) returns data[i]
 *  and costs `cost` ticks per call, so a linear scan honestly runs out of time where binary search wins. */
export interface Oracle {
  name: string;
  data: PyData[];
  cost: number;
}

/** Open checker for showcase / free-build levels: win by reaching the flag and using these features
 *  (printed lines are not compared). Names and child-facing words: BLOCK_FEATURES / PY2_FEATURES in
 *  rules.ts. Blocks: "rep" "until" "while" "if" "ifelse" "fn" "count". py2: "for" "while" "if" "elif"
 *  "else" "ifexpr" "def" "return" "print" "list" "dict" "set" "tuple" "slice" "fstring" "recursion"
 *  "and" "or" "not" "break" "continue" "class" "inherit" "try" "raise" "assert" "lambda"
 *  "comprehension" "import". An empty body (no blocks, or only pass) never counts, and neither does a
 *  My Move / def that is never used. */
export interface OpenCheck {
  reach: true;
  uses: string[];
}

interface LevelBase extends MapSpec {
  title: string;
  tag: Tag;
  mission: string;
  learn: string;
  theme?: Theme;
  night?: boolean;
  /** Top height of a build spot once the player places a block on it. */
  buildHeight?: number;
  hints: [string, string, string];
  ai: AiCard;
  /** Little Bots mode (Grades 1-3, ages 6-8): picture blocks, read-aloud, Step and dots (see little.ts) */
  little?: boolean;
}

/** A level where the child programs Nano (with blocks, or typed Python when `python` is set). */
export interface CodeLevelDef extends LevelBase {
  kind: "code";
  palette: Pal[];
  /** Sensors offered in If / While blocks. */
  conds?: Cond[];
  /** Fewest blocks needed (every block counts 1, including Repeat / If / Call). */
  par: number;
  /** Reference solution in Python syntax (also how block programs are written in data). */
  solution: string;
  /** Debug levels: the buggy program the child starts with (Python syntax). */
  starter?: string;
  /** Extra test maps: the same program must win on every one ("does it work everywhere?"). */
  tests?: MapSpec[];
  /** Tests share one map and their robots run at the same time (a swarm). */
  swarm?: boolean;
  /** Nano may only walk on 'l' path tiles. */
  lineOnly?: boolean;
  /** Typed Python instead of blocks. */
  python?: boolean;
  /** World 2: full typed Python (variables, print, lists, and / or / elif, parameters). The program
   *  runs to the end and must FINISH on the flag; par counts lines of code instead of blocks. */
  py2?: boolean;
  /** World 2: the new Python ideas this level practises */
  py2Tags?: Py2Tag[];
  /** World 2: simpler programs that must NOT win (the verifier checks the lesson is really needed) */
  mustFail?: string[];
  /** World 2+: built-ins / methods switched off on this level, e.g. ["sorted", ".sort"] when the child writes the sort */
  py2Ban?: string[];
  /** University islands (21+): "uni" switches on decimal numbers (2.5, 7 / 2, float( ), round(x, 2)),
   *  import (math, collections.deque, heapq), huge ** results, range( ) past 200, chr( ) past 126, and
   *  checks attribute names when the program runs. Levels without it keep World 2's rules: whole numbers
   *  only, where "/" and 3.5 are errors with a "use //" hint. */
  py2Mode?: "uni";
  /** Heavier programs may raise the interpreter's safety limits (see Py2Limits for the defaults). */
  py2Limits?: Py2Limits;
  /** The par is a rule, not just a star: the win needs blocks (or lines) <= par ("the backpack holds N blocks"). */
  parRequired?: boolean;
  /** Showcase / free-build levels: reach the flag and use the listed features instead of exact output. */
  check?: OpenCheck;
  /** Creator Mode "reach the flag" levels: gears are a bonus, Nano may reach the flag without them. */
  gearsOptional?: boolean;
  /** Project levels (py2 only, see project.ts): a codebase of several files instead of one program. */
  project?: ProjectSpec;
}

/** One file of a project level. */
export interface ProjectFile {
  /** e.g. "stall.py"; a name starting with "test" makes it a test file (its def test_...() are the tests) */
  name: string;
  /** the file's code (for an editable file: what the child starts with) */
  code: string;
  /** the child may change it (otherwise it is shown locked) */
  editable?: boolean;
}

/**
 * A multi-file "project" level (a living codebase like Nano's Town). Every test_ function in the test
 * files must pass (each runs on its own, with every module loaded), then the entry file runs on every
 * map like a py2 program (it must finish on the flag and print the map's `out`). The level's
 * `solution` and `mustFail` hold the editable files joined with joinFiles() (project.ts); files left
 * out keep their starting code. `par` counts the lines of the editable non-test files.
 */
export interface ProjectSpec {
  /** in load order (as if each later file did `from earlier import *`) */
  files: ProjectFile[];
  /** the read-only file that drives Nano on the maps; it runs after the modules and is never loaded by tests */
  entry: string;
  /** tests the child writes: at least `min` new test_ functions in the editable test file `file`. With
   *  `catch` (file name -> buggy code), at least one new test must fail when those files are swapped in,
   *  so the test really catches the reported bug (a regression test). */
  own?: { file: string; min: number; catch?: Record<string, string> };
}

/** Safety limits for one World 2+ Python run. */
export interface Py2Limits {
  /** units of work before Nano calls it an endless loop (default 20000) */
  ticks?: number;
  /** most items in one list, text, set or dictionary, and the biggest range( ) outside "uni" levels (default 200) */
  size?: number;
  /** deepest chain of functions calling functions (default 60) */
  depth?: number;
  /** most lines one run may print (default 50) */
  lines?: number;
}

// ---------------------------------------------------------------- labs

export interface SortItem {
  name: string;
  emoji: string;
  /** feature values, keyed by the lab's feature ids */
  f: Record<string, number>;
  /** the basket this item really belongs in */
  truth: string;
}
export interface SortRule {
  feat: string;
  op: ">" | "<";
  val: number;
  basket: string;
}
export interface SortSolution {
  rules: SortRule[];
  otherwise: string;
}
export interface SortLevelDef extends LevelBase {
  kind: "sort";
  features: Array<{ id: string; label: string; unit: string; step: number; min: number; max: number }>;
  baskets: Array<{ id: string; label: string; emoji: string }>;
  items: SortItem[];
  /** Accuracy needed to win, 0..1 */
  target: number;
  /** Bonus star: use at most this many rules. */
  maxRules: number;
  starter?: SortSolution;
  solution: SortSolution;
}

export interface Pt {
  x: number;
  y: number;
  c: string;
}
export interface TrainLevelDef extends LevelBase {
  kind: "train";
  /** axis names; both axes run 0..10 */
  axes: { x: string; y: string };
  classes: Array<{ id: string; label: string; color: string }>;
  /** k for k-nearest neighbours */
  k: number;
  /** examples Nano already has (may be biased or mislabeled on purpose) */
  start: Pt[];
  /** visible test set (child sees results after pressing Test) */
  test: Pt[];
  /** hidden exam (boss only): the win is judged on this set as well */
  exam?: Pt[];
  target: number;
  /** Bonus star: add at most this many examples. */
  maxAdd: number;
  /** Debug levels: the child can tap Nano's examples to change their label. */
  canRelabel?: boolean;
  /** Reference fix: examples to add and start examples to relabel. */
  solution: { add: Pt[]; relabel?: Array<{ i: number; c: string }> };
}

export type RewardKey = "flag" | "step" | "lava" | "coin";
export type Rewards = Record<RewardKey, number>;
export interface RewardLevelDef extends LevelBase {
  kind: "reward";
  /** grid rows: '#' wall, '.' floor, 'S' start, 'F' flag, 'X' lava, 'c' coin (pays every visit) */
  maze: string[];
  /** which reward values the child may change */
  sliders: Array<{ id: RewardKey; label: string; min: number; max: number }>;
  start: Rewards;
  /** the test run must reach the flag in at most this many steps */
  maxSteps: number;
  /** Bonus star: succeed after at most this many training tries */
  maxEpisodes: number;
  solution: Rewards & { episodes: number };
}

export interface ChatMsg {
  text: string;
  intent: string;
}
export interface ChatLevelDef extends LevelBase {
  kind: "chat";
  /** the last intent is the fallback when no keyword matches */
  intents: Array<{ id: string; label: string; reply: string }>;
  /** messages the child can read while building rules */
  train: ChatMsg[];
  /** messages Nano is tested on */
  test: ChatMsg[];
  start: Record<string, string[]>;
  target: number;
  /** Bonus star: use at most this many keywords in total */
  maxWords: number;
  solution: Record<string, string[]>;
}

// ---------------------------------------------------------------- predict (PRIMM: Predict before Run)

/** How the program is shown: blocks, typed blocks (Python subset), World 2 Python, or another language. */
export type PredictView = "blocks" | "typed" | "py2" | "text";
/** Languages a "text" view can show (read only; a py2 reference computes the answer). */
export type PredictLang = "pseudocode" | "sql" | "asm" | "c" | "js" | "lambda" | "shell" | "java";
export type PredictAsk = "end_tile" | "facing" | "count" | "output" | "choose" | "table" | "tap_lines";
export type PredictMetric = "moves" | "blocks" | "fails" | "gears";

/**
 * The child reads a program and predicts what it does BEFORE Run unlocks. The true answer is always
 * worked out by running the simulators (see predict.ts), never typed into the level by hand.
 */
export interface PredictLevelDef extends LevelBase {
  kind: "predict";
  view: PredictView;
  /** blocks / typed: block program as typed-blocks Python; py2: World 2 Python; text: the code to read */
  program: string;
  /** text view: the language shown (for colours and the label) */
  lang?: PredictLang;
  /** py2 code that does the same thing: required for text views; for a py2 table it prints the trace rows */
  reference?: string;
  ask: PredictAsk;
  /** the question shown (a kind default is used when missing) */
  question?: string;
  /** choose: the answers to pick from (outcome keys for block / typed views, printed text for py2 / text);
   *  end_tile: up to 4 candidate tiles as "x,z" (left out = picked from Nano's path) */
  choices?: string[];
  /** count: what to count (default "moves") */
  metric?: PredictMetric;
  /** table: column names (one per printed value) and the rows (from 0) the child fills in */
  table?: { cols: string[]; fill: number[] };
  /** tap_lines: the wrong lines (from 1) and, in the same order, the fixed line for each */
  bugLines?: number[];
  fixes?: string[];
  /** count "fails": more maps the same program runs on */
  tests?: MapSpec[];
  lineOnly?: boolean;
  /** Little Bots (ages 6-8): picture-first and read aloud, very large targets */
  little?: boolean;
}


// ---------------------------------------------------------------- bits (data representation)

/** Lamps, pixels, run-length, letters, parity and colour rounds (see bits.ts for every round's fields). */
export interface BitsLevelDef extends LevelBase {
  kind: "bits";
  /** card values and run counts as dots (little kids) or as numbers */
  labels: "dots" | "numbers";
  /** 1-6 rounds, played in order */
  rounds: BitsRound[];
  /** Bonus star: finish in at most this many taps. Without par the star is for no wrong checks. */
  par?: number;
}

// ---------------------------------------------------------------- testlab (writing tests)

/** One input of a Test Lab function and the values it may take (its domain). */
export interface TestArg {
  /** int = whole number, str = text, bool = True / False, list = list of whole numbers, strlist = list of texts */
  type: "int" | "str" | "bool" | "list" | "strlist";
  /** int (and every number in a list): the smallest and biggest value allowed */
  min?: number;
  max?: number;
  /** str / list / strlist: the shortest and longest length allowed (default 0 and 8) */
  minLen?: number;
  maxLen?: number;
  /** str / strlist: the letters allowed (default a-z) */
  chars?: string;
  /** int: special values worth a test (the edges of the rule), used for the "boundary" hint */
  edges?: number[];
}
/** One test: Python literals as text, exactly what the child types (want = the expected answer, kill mode). */
export interface TestCase {
  args: string[];
  want?: string;
}
export interface TestLabLevelDef extends LevelBase {
  kind: "testlab";
  /** kill: write tests (inputs + expected answers) that catch every broken version (mutant).
   *  break: find one input that makes the function break its claim (a counterexample). */
  mode: "kill" | "break";
  /** what the function should do, in plain English */
  spec: string;
  /** e.g. "is_leap(year) -> bool" */
  signature: string;
  domain: { text: string; args: TestArg[] };
  /** py2 code that defines the function (the real one in kill mode, the claimed one in break mode) */
  reference: string;
  maxCases: number;
  /** Bonus star: use at most this many tests (the authored solution uses exactly this many). */
  parCases: number;
  /** kill mode: 3-8 broken versions of the reference, each with a hint for when it survives */
  mutants?: Array<{ code: string; hint: string }>;
  /** break mode: what the function claims, in plain English */
  claim?: string;
  /** break mode: py2 code defining violates(<inputs>, out) -> True when out breaks the claim
   *  (a crash of the function always breaks it) */
  violates?: string;
  /** the author's tests (kill: they catch every mutant; break: one of them breaks the claim) */
  solution: TestCase[];
  starter?: TestCase[];
}


export type LevelDef = CodeLevelDef | SortLevelDef | TrainLevelDef | RewardLevelDef | ChatLevelDef | PredictLevelDef | BitsLevelDef | TestLabLevelDef;
type Placed = { n: number; island: number; idx: number };
/** A level placed in the world: n is the global level number (1..60), idx is 1..5 on its island. */
export type BotLevel = LevelDef & Placed;
export type CodeLevel = CodeLevelDef & Placed;
/** The few fields of a level that pages use without playing it (islands/summary.ts, generated). The full
 *  level (BotLevel) loads per island: loadLevel / loadIsland in world.ts. */
export interface LevelInfoDef {
  kind: LevelDef["kind"];
  title: string;
  tag: Tag;
  theme?: Theme;
  /** code levels: the blocks it offers */
  palette?: Pal[];
  par?: number;
  python?: boolean;
  py2?: boolean;
  py2Tags?: Py2Tag[];
  /** test lab levels: par number of test cases */
  parCases?: number;
  /** hides a golden Lost Gear */
  lost?: boolean;
}
export type LevelInfo = LevelInfoDef & Placed;

export const CMD_LABEL: Record<Cmd, string> = {
  F: "Move forward",
  L: "Turn left",
  R: "Turn right",
  J: "Jump forward",
  M: "Mine",
  Z: "Wait",
};

export const COND_LABEL: Record<Cond, string> = {
  pathAhead: "path ahead",
  pathLeft: "path on the left",
  pathRight: "path on the right",
  rockAhead: "rock ahead",
  atFlag: "at the flag",
};

// ---------------------------------------------------------------- parser

export interface Cell {
  x: number;
  z: number;
}

export interface ParsedLevel {
  w: number;
  d: number;
  h: number[][]; // h[z][x]
  nano: Cell & { dir: Dir };
  flag: Cell;
  gears: Cell[];
  lost: Cell | null;
  player: Cell;
  build: Cell[];
  ore: Cell[];
  rocks: Cell[];
  trees: Cell[];
  walls: Cell[];
  line: Cell[];
  crops: Cell[];
  flowers: Cell[];
  lava: Cell[];
  coins: Cell[];
  signs: Array<Cell & { v: "left" | "right" }>;
  nums: Array<Cell & { v: number }>;
  crystals: Cell[];
  buildHeight: number;
  lineOnly: boolean;
  /** what Nano's counter must show at the flag (null = no counter on this level) */
  counterGoal: number | null;
  /** gears are a bonus: reaching the flag wins without them (Creator Mode "reach the flag" goal) */
  gearsOptional?: boolean;
}

const DIRS: Record<string, Dir> = { N: 0, E: 1, S: 2, W: 3 };

export function parseLevel(level: MapSpec & { buildHeight?: number; lineOnly?: boolean; gearsOptional?: boolean }): ParsedLevel {
  const d = level.heights.length;
  const w = level.heights[0].length;
  const h = level.heights.map((row) => [...row].map((c) => (c === "." ? 0 : Number(c))));
  const out: ParsedLevel = {
    w,
    d,
    h,
    nano: { x: 0, z: 0, dir: 1 },
    flag: { x: 0, z: 0 },
    gears: [],
    lost: null,
    player: { x: 0, z: 0 },
    build: [],
    ore: [],
    rocks: [],
    trees: [],
    walls: [],
    line: [],
    crops: [],
    flowers: [],
    lava: [],
    coins: [],
    signs: [],
    nums: [],
    crystals: [],
    buildHeight: level.buildHeight ?? 1,
    lineOnly: !!level.lineOnly,
    counterGoal: level.counterGoal ?? null,
    ...(level.gearsOptional ? { gearsOptional: true } : {}),
  };
  level.objects.forEach((row, z) =>
    [...row].forEach((c, x) => {
      if (c in DIRS) out.nano = { x, z, dir: DIRS[c] };
      else if (c === "F") out.flag = { x, z };
      else if (c === "G") out.gears.push({ x, z });
      else if (c === "L") out.lost = { x, z };
      else if (c === "P") out.player = { x, z };
      else if (c === "B") out.build.push({ x, z });
      else if (c === "Q") out.ore.push({ x, z });
      else if (c === "R") out.rocks.push({ x, z });
      else if (c === "T") out.trees.push({ x, z });
      else if (c === "H") out.walls.push({ x, z });
      else if (c === "l") out.line.push({ x, z });
      else if (c === "C") out.crops.push({ x, z });
      else if (c === "f") out.flowers.push({ x, z });
      else if (c === "X") out.lava.push({ x, z });
      else if (c === "c") out.coins.push({ x, z });
      else if (c === "<" || c === ">") out.signs.push({ x, z, v: c === "<" ? "left" : "right" });
      else if (c >= "1" && c <= "9") out.nums.push({ x, z, v: Number(c) });
      else if (c === "k") out.crystals.push({ x, z });
    }),
  );
  // On a path level, Nano's start, the flag and the gears always count as path.
  if (out.lineOnly) for (const c of [out.nano, out.flag, ...out.gears]) out.line.push({ x: c.x, z: c.z });
  return out;
}

export const cellKey = (x: number, z: number) => `${x},${z}`;

/**
 * Where the player's avatar starts. The 'P' tile when the map has one on free land; otherwise (no 'P',
 * so the parser's default corner, which is often water) the free land tile nearest Nano. Starting on
 * water dropped the avatar straight into the sea and said "Splash!" the moment a level opened.
 */
export function avatarStart(lv: ParsedLevel): Cell {
  const blocked = [...lv.trees, ...lv.walls, ...lv.rocks, ...lv.ore, ...lv.build];
  const free = (x: number, z: number) => (lv.h[z]?.[x] ?? 0) > 0 && !blocked.some((c) => c.x === x && c.z === z);
  if (free(lv.player.x, lv.player.z)) return lv.player;
  let best: Cell | null = null;
  let bestD = Infinity;
  for (let z = 0; z < lv.d; z++)
    for (let x = 0; x < lv.w; x++) {
      if (!free(x, z) || (x === lv.nano.x && z === lv.nano.z) || (x === lv.flag.x && z === lv.flag.z)) continue;
      const d = Math.abs(x - lv.nano.x) + Math.abs(z - lv.nano.z);
      if (d < bestD) [best, bestD] = [{ x, z }, d];
    }
  return best ?? { x: lv.nano.x, z: lv.nano.z };
}
