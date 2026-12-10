// Botopia — the AI labs. Pure and deterministic so scripts/verify-botopia.mjs can prove every lab
// level is winnable with its reference solution (and fails with its starter).
//
//   sort   (Data Farm)       rules on data columns sort produce into baskets
//   train  (Training Hall)   k-nearest neighbours learns from the examples the child gives
//   reward (Reward Maze)     tabular Q-learning: trial and error with rewards the child sets
//   chat   (Chatty Harbor)   keyword rules turn messages into intents

import type { ChatMsg, MapSpec, Pt, Rewards, SortItem, SortSolution } from "./levels.ts";

// ---------------------------------------------------------------- sort

export function sortItem(item: SortItem, sol: SortSolution): string {
  for (const r of sol.rules) {
    const v = item.f[r.feat];
    if (v === undefined) continue;
    if (r.op === ">" ? v > r.val : v < r.val) return r.basket;
  }
  return sol.otherwise;
}

export function sortScore(items: SortItem[], sol: SortSolution) {
  const results = items.map((it) => ({ item: it, got: sortItem(it, sol) }));
  const right = results.filter((r) => r.got === r.item.truth).length;
  return { results, right, acc: items.length ? right / items.length : 0 };
}

// ---------------------------------------------------------------- k-nearest neighbours

export function knnPredict(p: { x: number; y: number }, examples: Pt[], k: number): string | null {
  if (examples.length === 0) return null;
  const near = examples
    .map((e) => ({ e, d: (e.x - p.x) ** 2 + (e.y - p.y) ** 2 }))
    .sort((a, b) => a.d - b.d)
    .slice(0, Math.min(k, examples.length));
  const votes = new Map<string, number>();
  for (const n of near) votes.set(n.e.c, (votes.get(n.e.c) ?? 0) + 1);
  let best = near[0].e.c;
  let bv = 0;
  // ties go to the class of the nearest neighbour among the tied classes
  for (const n of near) {
    const v = votes.get(n.e.c)!;
    if (v > bv) {
      bv = v;
      best = n.e.c;
    }
  }
  return best;
}

export function knnScore(set: Pt[], examples: Pt[], k: number) {
  const results = set.map((p) => ({ p, got: knnPredict(p, examples, k) }));
  const right = results.filter((r) => r.got === r.p.c).length;
  return { results, right, acc: set.length ? right / set.length : 0 };
}

// ---------------------------------------------------------------- Q-learning

export interface Maze {
  w: number;
  h: number;
  grid: string[];
  start: { x: number; y: number };
}

export function parseMaze(rows: string[]): Maze {
  let start = { x: 0, y: 0 };
  rows.forEach((r, y) => {
    const x = r.indexOf("S");
    if (x >= 0) start = { x, y };
  });
  return { w: rows[0].length, h: rows.length, grid: rows, start };
}

const MX = [0, 1, 0, -1];
const MY = [-1, 0, 1, 0];
export const ACTION_ARROW = ["↑", "→", "↓", "←"];

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One move in the maze: walls block (Nano stays put), lava and the flag end the try. */
export function mazeStep(m: Maze, x: number, y: number, a: number, r: Rewards) {
  const nx = x + MX[a];
  const ny = y + MY[a];
  const c = nx < 0 || ny < 0 || nx >= m.w || ny >= m.h ? "#" : m.grid[ny][nx];
  if (c === "#") return { x, y, reward: r.step, done: false, hit: "wall" as const };
  if (c === "F") return { x: nx, y: ny, reward: r.step + r.flag, done: true, hit: "flag" as const };
  if (c === "X") return { x: nx, y: ny, reward: r.step + r.lava, done: true, hit: "lava" as const };
  if (c === "c") return { x: nx, y: ny, reward: r.step + r.coin, done: false, hit: "coin" as const };
  return { x: nx, y: ny, reward: r.step, done: false, hit: null };
}

export interface QState {
  q: number[][][]; // q[y][x][action]
  episodes: number;
}

export function freshQ(m: Maze): QState {
  return { q: Array.from({ length: m.h }, () => Array.from({ length: m.w }, () => [0, 0, 0, 0])), episodes: 0 };
}

const ALPHA = 0.5;
const GAMMA = 0.9;
const EPISODE_LEN = 80;

function bestAction(qs: number[]): number {
  let b = 0;
  for (let a = 1; a < 4; a++) if (qs[a] > qs[b] + 1e-9) b = a;
  return b;
}

/** Train for more tries. Deterministic: the same rewards and try count always give the same brain. */
export function trainQ(m: Maze, st: QState, r: Rewards, tries: number): { st: QState; lastPath: Array<[number, number]> } {
  const q = st.q.map((row) => row.map((c) => [...c]));
  let lastPath: Array<[number, number]> = [];
  for (let e = 0; e < tries; e++) {
    const ep = st.episodes + e;
    const rnd = mulberry(1000 + ep * 7919);
    // explore a lot at first, then less and less
    const eps = Math.max(0.05, 0.6 * Math.pow(0.97, ep));
    let x = m.start.x;
    let y = m.start.y;
    const path: Array<[number, number]> = [[x, y]];
    for (let t = 0; t < EPISODE_LEN; t++) {
      const a = rnd() < eps ? Math.floor(rnd() * 4) : bestAction(q[y][x]);
      const s = mazeStep(m, x, y, a, r);
      const target = s.reward + (s.done ? 0 : GAMMA * Math.max(...q[s.y][s.x]));
      q[y][x][a] += ALPHA * (target - q[y][x][a]);
      x = s.x;
      y = s.y;
      path.push([x, y]);
      if (s.done) break;
    }
    lastPath = path;
  }
  return { st: { q, episodes: st.episodes + tries }, lastPath };
}

/** Follow the best-known move from the start (no exploring). */
export function testQ(m: Maze, st: QState, r: Rewards, maxSteps: number) {
  let x = m.start.x;
  let y = m.start.y;
  const path: Array<[number, number]> = [[x, y]];
  let end: "flag" | "lava" | "lost" = "lost";
  for (let t = 0; t < maxSteps; t++) {
    const s = mazeStep(m, x, y, bestAction(st.q[y][x]), r);
    x = s.x;
    y = s.y;
    path.push([x, y]);
    if (s.hit === "flag" || s.hit === "lava") {
      end = s.hit;
      break;
    }
  }
  return { path, end, steps: path.length - 1 };
}

export const qArrow = (st: QState, x: number, y: number) => ACTION_ARROW[bestAction(st.q[y][x])];
export const qValue = (st: QState, x: number, y: number) => Math.max(...st.q[y][x]);

// ---------------------------------------------------------------- chat intents

export function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9' ]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/** Count keyword hits per intent. The last intent is the fallback ("I don't understand"). */
export function classify(text: string, intents: string[], kw: Record<string, string[]>) {
  const tk = tokens(text);
  const joined = ` ${tk.join(" ")} `;
  let best = intents[intents.length - 1];
  let bs = 0;
  const hits: string[] = [];
  for (const id of intents.slice(0, -1)) {
    let s = 0;
    for (const w of kw[id] ?? []) {
      const ww = tokens(w).join(" ");
      if (ww && joined.includes(` ${ww} `)) {
        s++;
        hits.push(ww);
      }
    }
    if (s > bs) {
      bs = s;
      best = id;
    }
  }
  return { intent: best, hits };
}

export function chatScore(msgs: ChatMsg[], intents: string[], kw: Record<string, string[]>) {
  const results = msgs.map((m) => ({ m, ...classify(m.text, intents, kw) }));
  const right = results.filter((r) => r.intent === r.m.intent).length;
  return { results, right, acc: msgs.length ? right / msgs.length : 0 };
}

export const wordCount = (kw: Record<string, string[]>) => Object.values(kw).reduce((t, l) => t + l.length, 0);

// ---------------------------------------------------------------- 3D map for a maze

/**
 * Turn a Reward Maze grid into a map for the 3D scene: floor at height 1, '#' walls, 'X' lava,
 * 'c' coins, Nano on 'S', the flag on 'F', plus a strip below the maze with the player start and
 * a Lost Gear pillar. Reward levels use this for their heights/objects.
 */
export function mazeMap(rows: string[]): MapSpec {
  const w = rows[0].length + 2;
  const water = ".".repeat(w);
  const heights = [water];
  const objects = [water];
  for (const r of rows) {
    heights.push("." + "1".repeat(r.length) + ".");
    objects.push("." + [...r].map((c) => (c === "#" ? "H" : c === "S" ? "E" : c === "F" ? "F" : c === "X" ? "X" : c === "c" ? "c" : ".")).join("") + ".");
  }
  heights.push("." + "1".repeat(w - 4) + "12.", water);
  objects.push("." + "P" + ".".repeat(w - 4) + "L.", water);
  return { heights, objects };
}
