// Build Lab — the Scout Bot: a little robot the child programs with blocks to fetch crates on small
// scout maps and bring the items home. Pure and deterministic: the UI replays the frames run()
// returns, and scripts/verify-botopia.mjs proves every mission's solution wins, fits par, and that
// the simpler idea the mission teaches past (no loop, no condition, list order) does not.
//
// Map legend: '.' floor  '#' rock  'H' home (the bot starts here)  'c' crate
// Blocks:
//   nearest   find the nearest crate (by steps around rocks)     next   find the next crate on the list
//   go        walk to the crate it found (one battery per step)  pick   pick the crate up (bag)
//   home      walk home and unload the bag
//   rep N { } repeat      while crates { } while crates are left      until full { } until the bag is full
//   if full { } if the bag is full

import type { ItemId } from "./items.ts";

export type ScoutAct = "nearest" | "next" | "go" | "pick" | "home";
export type ScoutBlock =
  | { k: "act"; a: ScoutAct }
  | { k: "rep"; n: number; body: ScoutBlock[] }
  | { k: "while"; body: ScoutBlock[] }
  | { k: "until"; body: ScoutBlock[] }
  | { k: "if"; body: ScoutBlock[] };
export type ScoutKind = ScoutBlock["k"] | ScoutAct;

export interface ScoutMission {
  id: string;
  title: string;
  /** one or two read-aloud sentences */
  story: string;
  /** the idea it teaches, for the older children */
  idea: string;
  map: string[];
  bag: number;
  battery: number;
  palette: ScoutKind[];
  par: number;
  solution: ScoutBlock[];
  /** programs that must NOT win (the simpler idea the mission teaches past) */
  mustFail: ScoutBlock[][];
  /** the order of the crate list for "next" (indexes in reading order); default reading order */
  listOrder?: number[];
  /** items the crates hold, brought home on a win (once a day) */
  reward: Partial<Record<ItemId, number>>;
}

const A = (a: ScoutAct): ScoutBlock => ({ k: "act", a });
const FETCH = [A("nearest"), A("go"), A("pick")];

export const MISSIONS: ScoutMission[] = [
  {
    id: "s1",
    title: "First fetch",
    story: "One crate is out there. Find it, go to it, pick it up and bring it home!",
    idea: "A program is steps in order.",
    map: ["#########", "#H......#", "#.......#", "#....c..#", "#########"],
    bag: 3,
    battery: 30,
    palette: ["nearest", "go", "pick", "home"],
    par: 4,
    solution: [...FETCH, A("home")],
    mustFail: [[A("go"), A("pick"), A("home")], [A("nearest"), A("go"), A("home")]],
    reward: { battery: 1, wire: 1 },
  },
  {
    id: "s2",
    title: "Three crates",
    story: "Three crates! Use Repeat so you don't have to build the same blocks three times.",
    idea: "A loop repeats steps.",
    map: ["#########", "#H..c...#", "#.....c.#", "#.c.....#", "#########"],
    bag: 5,
    battery: 60,
    palette: ["nearest", "go", "pick", "home", "rep"],
    par: 5,
    solution: [{ k: "rep", n: 3, body: FETCH }, A("home")],
    mustFail: [[{ k: "rep", n: 2, body: FETCH }, A("home")]],
    reward: { gear: 1, battery: 1, wire: 1 },
  },
  {
    id: "s3",
    title: "Small bag",
    story: "The bag holds only 2 crates. Fill it, go home, and go again!",
    idea: "Loops inside loops, and 'until' stops when the bag is full.",
    map: ["##########", "#H.c....c#", "#..#..#..#", "#c.....c.#", "##########"],
    bag: 2,
    battery: 80,
    palette: ["nearest", "go", "pick", "home", "rep", "until"],
    par: 6,
    solution: [{ k: "rep", n: 2, body: [{ k: "until", body: FETCH }, A("home")] }],
    mustFail: [[{ k: "rep", n: 4, body: FETCH }, A("home")]],
    reward: { fuel: 2, magnet: 1 },
  },
  {
    id: "s4",
    title: "Odd one out",
    story: "Five crates and a bag of 2. Keep going while crates are left, and go home when the bag is full.",
    idea: "'If' checks something and only acts when it is true.",
    map: ["##########", "#H...c...#", "#.##...#c#", "#c...c...#", "#...#..c.#", "##########"],
    bag: 2,
    battery: 110,
    palette: ["nearest", "go", "pick", "home", "rep", "while", "until", "if"],
    par: 7,
    solution: [{ k: "while", body: [...FETCH, { k: "if", body: [A("home")] }] }, A("home")],
    mustFail: [
      [{ k: "while", body: [...FETCH, { k: "if", body: [A("home")] }] }],
      [{ k: "rep", n: 2, body: [{ k: "until", body: FETCH }, A("home")] }],
    ],
    reward: { fuel: 2, battery: 1, crystal: 1 },
  },
  {
    id: "s5",
    title: "Nearest first",
    story: "The battery is small! The list order zigzags far. Always go to the nearest crate instead.",
    idea: "Nearest-first: a simple, greedy plan that often saves a lot of steps.",
    map: ["###########", "#c...c...c#", "#.........#", "#....H....#", "#.........#", "#c...c...c#", "###########"],
    bag: 6,
    battery: 44,
    palette: ["nearest", "next", "go", "pick", "home", "rep", "while"],
    par: 5,
    listOrder: [0, 5, 1, 3, 2, 4],
    solution: [{ k: "while", body: FETCH }, A("home")],
    mustFail: [[{ k: "while", body: [A("next"), A("go"), A("pick")] }, A("home")]],
    reward: { crystal: 1, fuel: 2, magnet: 1 },
  },
];

export const missionOf = (id: string) => MISSIONS.find((m) => m.id === id);

export function countScout(list: ScoutBlock[]): number {
  return list.reduce((t, b) => t + 1 + (b.k === "act" ? 0 : countScout(b.body)), 0);
}

/** Every block kind a program uses. */
export function kindsOf(list: ScoutBlock[], out = new Set<ScoutKind>()): Set<ScoutKind> {
  for (const b of list) {
    out.add(b.k === "act" ? b.a : b.k);
    if (b.k !== "act") kindsOf(b.body, out);
  }
  return out;
}

export interface ScoutFrame {
  x: number;
  y: number;
  bag: number;
  home: number;
  battery: number;
  crates: Array<[number, number]>;
  target: [number, number] | null;
  /** path of the block running ("0/1/2" = block 2 inside block 1 inside block 0) */
  at: string;
  say?: string;
}

export interface ScoutResult {
  win: boolean;
  frames: ScoutFrame[];
  reason: string;
  delivered: number;
  total: number;
}

interface World {
  w: number;
  h: number;
  rock: Set<string>;
  home: [number, number];
  crates: Array<[number, number]>;
}

export function parseScout(map: string[]): World {
  const rock = new Set<string>();
  const crates: Array<[number, number]> = [];
  let home: [number, number] = [1, 1];
  map.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === "#") rock.add(`${x},${y}`);
      if (c === "H") home = [x, y];
      if (c === "c") crates.push([x, y]);
    }),
  );
  return { w: Math.max(...map.map((r) => r.length)), h: map.length, rock, home, crates };
}

/** Shortest walk from a to b around rocks (breadth-first search); the steps, not counting a. */
export function walk(wd: World, a: [number, number], b: [number, number]): Array<[number, number]> | null {
  const key = (p: [number, number]) => `${p[0]},${p[1]}`;
  const prev = new Map<string, string | null>([[key(a), null]]);
  const q: Array<[number, number]> = [a];
  while (q.length) {
    const p = q.shift()!;
    if (p[0] === b[0] && p[1] === b[1]) break;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n: [number, number] = [p[0] + dx, p[1] + dy];
      if (n[0] < 0 || n[1] < 0 || n[0] >= wd.w || n[1] >= wd.h || wd.rock.has(key(n)) || prev.has(key(n))) continue;
      prev.set(key(n), key(p));
      q.push(n);
    }
  }
  if (!prev.has(key(b))) return null;
  const out: Array<[number, number]> = [];
  for (let k: string | null = key(b); k && k !== key(a); k = prev.get(k) ?? null) out.unshift(k.split(",").map(Number) as [number, number]);
  return out;
}

class Stop {
  reason: string;
  constructor(reason: string) {
    this.reason = reason;
  }
}

const MAX_FRAMES = 3000;

/** Runs a program on a mission. Win = every crate brought home before the battery runs out. */
export function runScout(m: ScoutMission, prog: ScoutBlock[]): ScoutResult {
  const wd = parseScout(m.map);
  const total = wd.crates.length;
  const s = { x: wd.home[0], y: wd.home[1], bag: 0, home: 0, battery: m.battery, crates: (m.listOrder ?? wd.crates.map((_, i) => i)).map((i) => [...wd.crates[i]] as [number, number]), target: null as [number, number] | null };
  const frames: ScoutFrame[] = [];
  const snap = (at: string, say?: string) => {
    if (frames.length > MAX_FRAMES) throw new Stop("The program ran too long. Is a loop that never ends?");
    frames.push({ x: s.x, y: s.y, bag: s.bag, home: s.home, battery: s.battery, crates: s.crates.map((c) => [...c] as [number, number]), target: s.target ? [...s.target] : null, at, ...(say ? { say } : {}) });
  };
  const goTo = (to: [number, number], at: string) => {
    const path = walk(wd, [s.x, s.y], to);
    if (!path) throw new Stop("The bot can't get there.");
    for (const [x, y] of path) {
      if (s.battery <= 0) throw new Stop("The battery ran out! Find a shorter way.");
      s.battery--;
      s.x = x;
      s.y = y;
      snap(at);
    }
  };
  const act = (a: ScoutAct, at: string) => {
    if (a === "nearest" || a === "next") {
      if (!s.crates.length) {
        s.target = null;
        return snap(at, "No crates left!");
      }
      if (a === "next") s.target = s.crates[0];
      else {
        let best: [number, number] | null = null,
          bd = Infinity;
        for (const c of s.crates) {
          const d = walk(wd, [s.x, s.y], c)?.length ?? Infinity;
          if (d < bd) {
            bd = d;
            best = c;
          }
        }
        s.target = best;
      }
      return snap(at, a === "nearest" ? "Found the nearest!" : "Next on the list!");
    }
    if (a === "go") {
      if (!s.target) throw new Stop("Find a crate first, then Go.");
      return goTo(s.target, at);
    }
    if (a === "pick") {
      const i = s.crates.findIndex((c) => c[0] === s.x && c[1] === s.y);
      if (i < 0) throw new Stop("There's no crate here to pick up.");
      if (s.bag >= m.bag) throw new Stop("The bag is full! Go home first.");
      s.crates.splice(i, 1);
      s.bag++;
      s.target = null;
      return snap(at, "Got it!");
    }
    goTo(wd.home, at);
    s.home += s.bag;
    s.bag = 0;
    snap(at, "Home! Unloaded.");
  };
  const runList = (list: ScoutBlock[], base: string) => {
    list.forEach((b, i) => {
      const at = base ? `${base}/${i}` : `${i}`;
      if (b.k === "act") return act(b.a, at);
      if (b.k === "rep") for (let n = 0; n < b.n; n++) runList(b.body, at);
      else if (b.k === "while") {
        while (s.crates.length) {
          const before = frames.length;
          runList(b.body, at);
          if (frames.length === before) throw new Stop("This loop does nothing, so it never ends.");
        }
      } else if (b.k === "until") {
        while (s.bag < m.bag && s.crates.length) {
          const before = frames.length;
          runList(b.body, at);
          if (frames.length === before) throw new Stop("This loop does nothing, so it never ends.");
        }
      } else if (b.k === "if") {
        if (s.bag >= m.bag) runList(b.body, at);
      }
    });
  };
  snap("");
  let reason = "";
  try {
    runList(prog, "");
  } catch (e) {
    if (e instanceof Stop) reason = e.reason;
    else throw e;
  }
  const win = !reason && s.home === total;
  if (!win && !reason) reason = s.bag > 0 ? "Some crates are still in the bag. Bring them home!" : `Only ${s.home} of ${total} crates came home.`;
  return { win, frames, reason, delivered: s.home, total };
}

/** Repairs a stored or edited program: unknown blocks dropped, sizes capped. */
export function cleanScout(raw: unknown, depth = 0): ScoutBlock[] {
  if (!Array.isArray(raw) || depth > 3) return [];
  const out: ScoutBlock[] = [];
  for (const b of raw.slice(0, 20)) {
    if (!b || typeof b !== "object") continue;
    const r = b as Record<string, unknown>;
    if (r.k === "act" && ["nearest", "next", "go", "pick", "home"].includes(r.a as string)) out.push({ k: "act", a: r.a as ScoutAct });
    else if (r.k === "rep") out.push({ k: "rep", n: Math.max(1, Math.min(9, Math.round(Number(r.n) || 2))), body: cleanScout(r.body, depth + 1) });
    else if (r.k === "while" || r.k === "until" || r.k === "if") out.push({ k: r.k, body: cleanScout(r.body, depth + 1) });
  }
  return out;
}
