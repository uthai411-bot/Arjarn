// Mini-games: short 1-2 minute games that reuse what Grades 1-4 children just learned.
// Everything in this file is pure (no React, no browser) so scripts/verify-minigames.mjs can test it
// in plain node. Only `import type` lines are allowed here, they vanish when the file is run directly.
import type { BotopiaSave } from "./save";

export type MiniId = "bug" | "order" | "pattern" | "binary" | "route";
export type Level = 0 | 1 | 2;

export interface MiniGame {
  id: MiniId;
  title: { th: string; en: string };
  blurb: { th: string; en: string };
  emoji: string;
  /** the grade where the idea is first taught (the game is never locked, this only labels it) */
  fromGrade: number;
  skill: { th: string; en: string };
}

export const MINI_GAMES: MiniGame[] = [
  { id: "bug", title: { th: "จับแมลง", en: "Bug Catch" }, blurb: { th: "แตะแมลงก่อนมันกระโดดหนี", en: "Tap the bugs before they hop away" }, emoji: "🐞", fromGrade: 1, skill: { th: "ตอบสนองไว", en: "Quick reactions" } },
  { id: "order", title: { th: "เรียงลำดับ", en: "Order Up" }, blurb: { th: "เรียงภาพให้เป็นเรื่องที่ถูกต้อง", en: "Put the pictures in the right order" }, emoji: "🥪", fromGrade: 1, skill: { th: "ลำดับขั้นตอน", en: "Sequences" } },
  { id: "pattern", title: { th: "ขบวนลายรูป", en: "Pattern Parade" }, blurb: { th: "เลือกรูปที่มาต่อในลาย", en: "Pick what comes next in the pattern" }, emoji: "🎈", fromGrade: 2, skill: { th: "ลายและการวนซ้ำ", en: "Patterns and loops" } },
  { id: "binary", title: { th: "ไฟเลขฐานสอง", en: "Binary Lamps" }, blurb: { th: "เปิด-ปิดโคมไฟให้เป็นเลขที่โจทย์ให้", en: "Switch lamps on and off to show the number" }, emoji: "💡", fromGrade: 3, skill: { th: "เลขฐานสอง", en: "Binary numbers" } },
  { id: "route", title: { th: "หุ่นยนต์ไปธง", en: "Robot Route" }, blurb: { th: "วางลูกศรให้หุ่นยนต์เดินไปถึงธง", en: "Plan arrows to walk the robot to the flag" }, emoji: "🤖", fromGrade: 1, skill: { th: "วางแผนคำสั่ง", en: "Planning" } },
];

export const miniById = (id: string): MiniGame | undefined => MINI_GAMES.find((g) => g.id === id);

/** the difficulty step a child starts on, from the start grade ("G1".."G12"): 1-2 easy, 3-4 middle, 5+ hard */
export function levelFromGrade(startGrade: string | undefined): Level {
  const n = Number(/^G(\d{1,2})$/.exec(startGrade ?? "")?.[1] ?? 1);
  return n >= 5 ? 2 : n >= 3 ? 1 : 0;
}

// ---------- random numbers (seeded, so tests repeat)

export type Rng = () => number;

export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const randInt = (rng: Rng, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));

export function shuffle<T>(rng: Rng, xs: readonly T[]): T[] {
  const a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- scoring and rewards

/** points for one round by tries: first try full, then less, never zero (a finished round always counts) */
export const roundPoints = (tries: number): number => (tries <= 1 ? 1 : tries === 2 ? 0.6 : 0.3);

/** 0..100 from round points (each 0..1) */
export function percentOf(points: number[], rounds = points.length): number {
  if (rounds <= 0) return 0;
  const sum = points.reduce((a, b) => a + b, 0);
  return Math.max(0, Math.min(100, Math.round((sum / rounds) * 100)));
}

/** stars 1..3: finishing always gives at least one star */
export const starsOf = (percent: number): 1 | 2 | 3 => (percent >= 85 ? 3 : percent >= 55 ? 2 : 1);

/** Bits for one play before the daily cap: small for everyone, bigger when the parent turned hooks on */
export function rawBits(stars: number, hooks: boolean, newBest: boolean): number {
  const s = Math.max(1, Math.min(3, Math.round(stars)));
  return hooks ? s * 2 + (newBest ? 2 : 0) : s;
}

export const DAILY_CAP_GENTLE = 12;
export const DAILY_CAP_HOOKS = 40;

/** Bits actually paid: the raw reward, trimmed so the day's total never passes the cap */
export function rewardFor(stars: number, paidToday: number, hooks: boolean, newBest: boolean): number {
  const cap = hooks ? DAILY_CAP_HOOKS : DAILY_CAP_GENTLE;
  return Math.max(0, Math.min(rawBits(stars, hooks, newBest), cap - Math.max(0, paidToday)));
}

export function todayStr(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export interface MiniResult {
  bits: number;
  newBest: boolean;
  best: number;
  plays: number;
  /** true when today's cap stopped some or all of the reward */
  capped: boolean;
}

/** Records one finished play on the save (call inside update()). Returns what happened. */
export function applyMiniResult(s: BotopiaSave, id: MiniId, percent: number, stars: number, date = todayStr()): MiniResult {
  const m = (s.minis ??= { best: {}, today: { date, paid: 0 } });
  m.best ??= {};
  if (!m.today || m.today.date !== date) m.today = { date, paid: 0 };
  const prev = m.best[id] ?? { best: 0, plays: 0 };
  const newBest = percent > prev.best && prev.plays > 0;
  const hooks = s.motivation?.hooks === true;
  const want = rawBits(stars, hooks, newBest);
  const bits = rewardFor(stars, m.today.paid, hooks, newBest);
  m.best[id] = { best: Math.max(prev.best, percent), plays: prev.plays + 1 };
  m.today.paid += bits;
  s.bits += bits;
  return { bits, newBest, best: m.best[id].best, plays: m.best[id].plays, capped: bits < want };
}

// ---------- Bug Catch

export interface BugParams {
  bugs: number;
  /** how long each bug stays, in milliseconds */
  stayMs: number;
}

export const bugParams = (level: Level): BugParams => [{ bugs: 8, stayMs: 2600 }, { bugs: 10, stayMs: 1900 }, { bugs: 12, stayMs: 1400 }][level];

// ---------- Order Up

export interface OrderStep {
  emoji: string;
  th: string;
  en: string;
}
export interface OrderStory {
  id: string;
  title: { th: string; en: string };
  steps: OrderStep[];
}

export const ORDER_STORIES: OrderStory[] = [
  {
    id: "sandwich",
    title: { th: "ทำแซนด์วิช", en: "Make a sandwich" },
    steps: [
      { emoji: "🍞", th: "หยิบขนมปัง", en: "Get the bread" },
      { emoji: "🧈", th: "ทาเนย", en: "Spread butter" },
      { emoji: "🧀", th: "วางชีส", en: "Add cheese" },
      { emoji: "🥬", th: "วางผัก", en: "Add lettuce" },
      { emoji: "🥪", th: "ปิดขนมปัง", en: "Close the bread" },
      { emoji: "😋", th: "กินอร่อย", en: "Eat it" },
    ],
  },
  {
    id: "teeth",
    title: { th: "แปรงฟัน", en: "Brush your teeth" },
    steps: [
      { emoji: "🪥", th: "หยิบแปรง", en: "Pick up the brush" },
      { emoji: "🧴", th: "บีบยาสีฟัน", en: "Add toothpaste" },
      { emoji: "😁", th: "ถูฟัน", en: "Scrub your teeth" },
      { emoji: "🚰", th: "บ้วนปาก", en: "Rinse your mouth" },
      { emoji: "🧼", th: "ล้างแปรง", en: "Wash the brush" },
      { emoji: "✨", th: "ฟันสะอาด", en: "Shiny clean" },
    ],
  },
  {
    id: "plant",
    title: { th: "ปลูกต้นไม้", en: "Grow a plant" },
    steps: [
      { emoji: "🕳️", th: "ขุดหลุม", en: "Dig a hole" },
      { emoji: "🌰", th: "ใส่เมล็ด", en: "Drop the seed" },
      { emoji: "🟤", th: "กลบดิน", en: "Cover with soil" },
      { emoji: "💧", th: "รดน้ำ", en: "Add water" },
      { emoji: "🌱", th: "ต้นอ่อนงอก", en: "A sprout grows" },
      { emoji: "🌻", th: "ดอกไม้บาน", en: "The flower blooms" },
    ],
  },
  {
    id: "hands",
    title: { th: "ล้างมือ", en: "Wash your hands" },
    steps: [
      { emoji: "🚰", th: "เปิดน้ำ", en: "Turn on the tap" },
      { emoji: "🧼", th: "ใช้สบู่", en: "Use soap" },
      { emoji: "👐", th: "ถูมือ", en: "Rub your hands" },
      { emoji: "💦", th: "ล้างฟอง", en: "Rinse the foam" },
      { emoji: "🧻", th: "เช็ดมือ", en: "Dry your hands" },
      { emoji: "🙌", th: "มือสะอาด", en: "Clean hands" },
    ],
  },
  {
    id: "cake",
    title: { th: "ทำเค้ก", en: "Bake a cake" },
    steps: [
      { emoji: "🥣", th: "ผสมแป้ง", en: "Mix the batter" },
      { emoji: "🥚", th: "ตอกไข่", en: "Crack an egg" },
      { emoji: "🔥", th: "เข้าเตาอบ", en: "Bake it" },
      { emoji: "🎂", th: "ตกแต่งหน้าเค้ก", en: "Decorate" },
      { emoji: "🕯️", th: "ปักเทียน", en: "Add a candle" },
      { emoji: "🎉", th: "ร้องเพลงวันเกิด", en: "Sing happy birthday" },
    ],
  },
];

export interface OrderRound {
  story: OrderStory;
  /** the steps used, in the right order */
  steps: OrderStep[];
  /** indexes into `steps` in the order the cards are shown (never already in the right order) */
  shown: number[];
}

export const orderCount = (level: Level): number => [4, 5, 6][level];

export function genOrder(level: Level, rng: Rng, skipStory?: string): OrderRound {
  const pool = ORDER_STORIES.filter((s) => s.id !== skipStory);
  const story = pool[Math.floor(rng() * pool.length)];
  const n = orderCount(level);
  // the first steps of a story keep the story clear; a shorter game just uses the first n
  const steps = story.steps.slice(0, n);
  let shown = shuffle(rng, steps.map((_, i) => i));
  let guard = 0;
  while (shown.every((v, i) => v === i) && guard++ < 20) shown = shuffle(rng, steps.map((_, i) => i));
  if (shown.every((v, i) => v === i)) shown = shown.slice(1).concat(shown[0]);
  return { story, steps, shown };
}

export const orderCorrect = (round: OrderRound, placed: number[]): boolean => placed.length === round.steps.length && placed.every((v, i) => v === i);

// ---------- Pattern Parade

export const PATTERN_ICONS = ["🔴", "🔵", "🟢", "🟡", "⭐", "❤️", "🌙", "🍎"];

export interface PatternRound {
  /** the icons shown before the question mark */
  seq: string[];
  unit: string[];
  answer: string;
  options: string[];
}

const UNIT_SHAPES: number[][][] = [
  [[0, 1], [0, 0, 1]],
  [[0, 1, 2], [0, 0, 1], [0, 1, 1]],
  [[0, 1, 1, 2], [0, 1, 2, 3], [0, 0, 1, 2]],
];

export function genPattern(level: Level, rng: Rng): PatternRound {
  const shapes = UNIT_SHAPES[level];
  const shape = shapes[Math.floor(rng() * shapes.length)];
  const kinds = Math.max(...shape) + 1;
  const icons = shuffle(rng, PATTERN_ICONS);
  const unit = shape.map((k) => icons[k]);
  // show at least two full repeats, and stop in the middle of a repeat so the next one is not obvious
  const len = unit.length * 2 + randInt(rng, 0, unit.length - 1);
  const seq = Array.from({ length: len }, (_, i) => unit[i % unit.length]);
  const answer = unit[len % unit.length];
  const distract = icons.filter((x) => x !== answer);
  // distractors come first from the pattern's own icons, so the child must really follow the loop
  const own = shuffle(rng, icons.slice(0, kinds).filter((x) => x !== answer));
  const rest = shuffle(rng, distract.filter((x) => !own.includes(x)));
  const options = shuffle(rng, [answer, ...own.concat(rest).slice(0, 3)]);
  return { seq, unit, answer, options };
}

// ---------- Binary Lamps

export interface BinaryRound {
  lamps: number;
  /** place values from left to right: 4,2,1 or 8,4,2,1 ... */
  values: number[];
  target: number;
}

export const binaryLamps = (level: Level): number => [3, 4, 5][level];

export function genBinary(level: Level, rng: Rng, skipTarget?: number): BinaryRound {
  const lamps = binaryLamps(level);
  const max = 2 ** lamps - 1;
  let target = randInt(rng, 1, max);
  let guard = 0;
  while (target === skipTarget && guard++ < 20) target = randInt(rng, 1, max);
  return { lamps, values: Array.from({ length: lamps }, (_, i) => 2 ** (lamps - 1 - i)), target };
}

export const binaryValue = (values: number[], on: boolean[]): number => values.reduce((a, v, i) => a + (on[i] ? v : 0), 0);

// ---------- Robot Route

export type Dir = "U" | "D" | "L" | "R";
export interface Cell {
  x: number;
  y: number;
}
export interface RouteRound {
  size: number;
  start: Cell;
  flag: Cell;
  rocks: Cell[];
  /** the shortest way, in steps */
  best: number;
  /** most arrows the child may place */
  maxMoves: number;
}

const DELTA: Record<Dir, Cell> = { U: { x: 0, y: -1 }, D: { x: 0, y: 1 }, L: { x: -1, y: 0 }, R: { x: 1, y: 0 } };
const sameCell = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;

export const routeSize = (level: Level): number => [3, 4, 5][level];
const ROCKS = [0, 2, 4];

/** shortest number of steps from start to flag around rocks, or -1 when there is no way */
export function shortestRoute(size: number, start: Cell, flag: Cell, rocks: Cell[]): number {
  const dist = new Map<string, number>([[`${start.x},${start.y}`, 0]]);
  const queue: Cell[] = [start];
  for (let qi = 0; qi < queue.length; qi++) {
    const c = queue[qi];
    const d = dist.get(`${c.x},${c.y}`) as number;
    if (sameCell(c, flag)) return d;
    for (const dir of Object.keys(DELTA) as Dir[]) {
      const n = { x: c.x + DELTA[dir].x, y: c.y + DELTA[dir].y };
      if (n.x < 0 || n.y < 0 || n.x >= size || n.y >= size || rocks.some((r) => sameCell(r, n)) || dist.has(`${n.x},${n.y}`)) continue;
      dist.set(`${n.x},${n.y}`, d + 1);
      queue.push(n);
    }
  }
  return -1;
}

export function genRoute(level: Level, rng: Rng): RouteRound {
  const size = routeSize(level);
  for (let tries = 0; tries < 200; tries++) {
    const start = { x: randInt(rng, 0, size - 1), y: randInt(rng, 0, size - 1) };
    const flag = { x: randInt(rng, 0, size - 1), y: randInt(rng, 0, size - 1) };
    if (Math.abs(start.x - flag.x) + Math.abs(start.y - flag.y) < size - 1) continue;
    const rocks: Cell[] = [];
    for (let g = 0; rocks.length < ROCKS[level] && g < 60; g++) {
      const r = { x: randInt(rng, 0, size - 1), y: randInt(rng, 0, size - 1) };
      if (!sameCell(r, start) && !sameCell(r, flag) && !rocks.some((o) => sameCell(o, r))) rocks.push(r);
    }
    const best = shortestRoute(size, start, flag, rocks);
    if (best > 0) return { size, start, flag, rocks, best, maxMoves: best + 3 };
  }
  // cannot happen in practice, but a fixed open board is always solvable
  const start = { x: 0, y: 0 };
  const flag = { x: size - 1, y: size - 1 };
  return { size, start, flag, rocks: [], best: 2 * (size - 1), maxMoves: 2 * (size - 1) + 3 };
}

export interface RouteRun {
  /** where the robot is after each step that worked, starting with the start cell */
  path: Cell[];
  /** flag = arrived, short = ran out of arrows before the flag, bump = a rock or the edge stopped it */
  status: "flag" | "short" | "bump";
  /** index in `moves` of the arrow that bumped (status bump only) */
  bumpAt: number;
}

export function runRoute(round: RouteRound, moves: Dir[]): RouteRun {
  const path: Cell[] = [round.start];
  let pos = round.start;
  for (let i = 0; i < moves.length; i++) {
    const n = { x: pos.x + DELTA[moves[i]].x, y: pos.y + DELTA[moves[i]].y };
    if (n.x < 0 || n.y < 0 || n.x >= round.size || n.y >= round.size || round.rocks.some((r) => sameCell(r, n))) return { path, status: "bump", bumpAt: i };
    pos = n;
    path.push(n);
    if (sameCell(pos, round.flag)) return { path, status: "flag", bumpAt: -1 };
  }
  return { path, status: "short", bumpAt: -1 };
}

/** one shortest list of arrows (used by tests to prove a round is solvable by arrows) */
export function solveRoute(round: RouteRound): Dir[] | null {
  const key = (c: Cell) => `${c.x},${c.y}`;
  const from = new Map<string, { prev: string; dir: Dir } | null>([[key(round.start), null]]);
  const queue: Cell[] = [round.start];
  for (let qi = 0; qi < queue.length; qi++) {
    const c = queue[qi];
    if (sameCell(c, round.flag)) {
      const out: Dir[] = [];
      let k = key(c);
      for (let e = from.get(k); e; e = from.get(k)) {
        out.unshift(e.dir);
        k = e.prev;
      }
      return out;
    }
    for (const dir of Object.keys(DELTA) as Dir[]) {
      const n = { x: c.x + DELTA[dir].x, y: c.y + DELTA[dir].y };
      if (n.x < 0 || n.y < 0 || n.x >= round.size || n.y >= round.size || round.rocks.some((r) => sameCell(r, n)) || from.has(key(n))) continue;
      from.set(key(n), { prev: key(c), dir });
      queue.push(n);
    }
  }
  return null;
}

export const ROUNDS: Record<MiniId, number> = { bug: 0, order: 3, pattern: 5, binary: 4, route: 3 };
