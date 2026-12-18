// Botopia Family Story: siblings on one device share story trophies and play "Relay" together.
// Pure functions only (no storage, no React) so scripts/verify-familystory.mjs can test them.
//
// - per-child story progress per arc, and "family arcs" (finished by two or more siblings)
// - the Family Treasure: one family trophy per family arc, derived from ARCS (no hard-coded list)
// - Relay: the tablet is passed around; each child solves one small robot-route puzzle made for their age band.
//   There is no loser, no timer, and every try can be repeated.

import { ARCS, cleanStory, type Arc, type Bi, type StoryState } from "./story.ts";

export interface ChildStory {
  id: string;
  name: string;
  emoji: string;
  age: number;
  story: StoryState;
}

export interface ArcStatus {
  arc: Arc;
  done: number;
  total: number;
  cards: number;
  cardTotal: number;
  finished: boolean;
}

/** One child's progress on one arc. */
export function arcStatus(story: StoryState | null | undefined, arc: Arc): ArcStatus {
  const st = cleanStory(story);
  const done = arc.islands.filter((i) => st.done.includes(i.island)).length;
  const cards = arc.cards.filter((c) => st.cards.includes(c.id)).length;
  return { arc, done, total: arc.islands.length, cards, cardTotal: arc.cards.length, finished: arc.islands.length > 0 && done === arc.islands.length };
}

/** Every arc's status for one child. */
export const childProgress = (story: StoryState | null | undefined, arcs: Arc[] = ARCS): ArcStatus[] => arcs.map((a) => arcStatus(story, a));

/** Arcs finished by two or more siblings, with who finished them. */
export function familyArcs(children: ChildStory[], arcs: Arc[] = ARCS): Array<{ arc: Arc; by: ChildStory[] }> {
  return arcs
    .map((arc) => ({ arc, by: children.filter((c) => arcStatus(c.story, arc).finished) }))
    .filter((x) => x.by.length >= 2);
}

// ---------- Family Treasure

export interface FamilyTrophy {
  /** "family-" + arc id, e.g. "family-g1-a" */
  id: string;
  arcId: string;
  name: Bi;
  emoji: string;
}

/** Eight trophy looks; a family with more arcs than that starts the list again. */
export const TROPHY_EMOJI = ["🏆", "🌟", "👑", "🏅", "💎", "🎖️", "🪄", "🔮"];

/** One family trophy per arc, in arc order, derived from the arcs that exist. */
export function familyTrophies(arcs: Arc[] = ARCS): FamilyTrophy[] {
  return arcs.map((arc, i) => ({
    id: `family-${arc.id}`,
    arcId: arc.id,
    name: { th: `ถ้วยครอบครัว: ${arc.title.th}`, en: `Family trophy: ${arc.title.en}` },
    emoji: TROPHY_EMOJI[i % TROPHY_EMOJI.length],
  }));
}

/** Trophy ids the family has collected (every family arc gives one). */
export function collectedTrophies(children: ChildStory[], arcs: Arc[] = ARCS): string[] {
  const ids = new Set(familyArcs(children, arcs).map((f) => f.arc.id));
  return familyTrophies(arcs).filter((t) => ids.has(t.arcId)).map((t) => t.id);
}

// ---------- Relay: fair puzzles per age band

export type Band = "tiny" | "small" | "mid" | "big";
export type Dir = "U" | "D" | "L" | "R";
export const DIRS: Dir[] = ["U", "R", "D", "L"];
const DELTA: Record<Dir, [number, number]> = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };

export const bandOf = (age: number): Band => (age <= 6 ? "tiny" : age <= 9 ? "small" : age <= 11 ? "mid" : "big");

/** Grid size, shortest route length and number of rocks for each age band. Everyone gets a puzzle that fits. */
export const BAND_RULES: Record<Band, { size: number; steps: [number, number]; rocks: number; maxCommands: number }> = {
  tiny: { size: 3, steps: [2, 3], rocks: 0, maxCommands: 6 },
  small: { size: 4, steps: [3, 4], rocks: 2, maxCommands: 8 },
  mid: { size: 5, steps: [5, 6], rocks: 5, maxCommands: 10 },
  big: { size: 6, steps: [8, 10], rocks: 9, maxCommands: 14 },
};

export interface Puzzle {
  band: Band;
  size: number;
  start: [number, number];
  goal: [number, number];
  /** rock cells the robot cannot enter */
  rocks: Array<[number, number]>;
  /** length of the shortest route (the answer may be longer: any route that reaches the goal wins) */
  best: number;
  maxCommands: number;
}

/** Small seeded random numbers (same seed, same puzzle). */
export function rng(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const same = (a: [number, number], b: [number, number]) => a[0] === b[0] && a[1] === b[1];
const inside = (size: number, x: number, y: number) => x >= 0 && y >= 0 && x < size && y < size;

/** Shortest number of moves from start to goal around the rocks (Infinity when the goal cannot be reached). */
export function shortest(p: Pick<Puzzle, "size" | "start" | "goal" | "rocks">): number {
  const key = (x: number, y: number) => y * p.size + x;
  const rock = new Set(p.rocks.map(([x, y]) => key(x, y)));
  const seen = new Map<number, number>([[key(...p.start), 0]]);
  const q: Array<[number, number]> = [p.start];
  for (let i = 0; i < q.length; i++) {
    const [x, y] = q[i];
    const d = seen.get(key(x, y))!;
    if (x === p.goal[0] && y === p.goal[1]) return d;
    for (const dir of DIRS) {
      const nx = x + DELTA[dir][0];
      const ny = y + DELTA[dir][1];
      if (!inside(p.size, nx, ny) || rock.has(key(nx, ny)) || seen.has(key(nx, ny))) continue;
      seen.set(key(nx, ny), d + 1);
      q.push([nx, ny]);
    }
  }
  return Infinity;
}

/** Make one puzzle for an age band. Always solvable, and its shortest route is within the band's range. */
export function makePuzzle(band: Band, seed: number): Puzzle {
  const rules = BAND_RULES[band];
  const r = rng(seed * 7919 + band.length * 101);
  const pick = (n: number) => Math.floor(r() * n);
  for (let attempt = 0; attempt < 400; attempt++) {
    const start: [number, number] = [pick(rules.size), pick(rules.size)];
    const goal: [number, number] = [pick(rules.size), pick(rules.size)];
    if (same(start, goal)) continue;
    const rocks: Array<[number, number]> = [];
    while (rocks.length < rules.rocks) {
      const c: [number, number] = [pick(rules.size), pick(rules.size)];
      if (same(c, start) || same(c, goal) || rocks.some((o) => same(o, c))) continue;
      rocks.push(c);
    }
    const p = { size: rules.size, start, goal, rocks };
    const best = shortest(p);
    if (best >= rules.steps[0] && best <= rules.steps[1]) return { band, ...p, best, maxCommands: rules.maxCommands };
  }
  // fallback that always satisfies the rules: a straight walk with no rocks
  const best = rules.steps[0];
  return { band, size: rules.size, start: [0, 0], goal: [Math.min(best, rules.size - 1), best - Math.min(best, rules.size - 1)], rocks: [], best, maxCommands: rules.maxCommands };
}

export interface RunResult {
  ok: boolean;
  /** where the robot stopped */
  at: [number, number];
  /** every cell it visited, the start first */
  path: Array<[number, number]>;
  /** index of the command that bumped into a rock or the edge (-1 = none) */
  bumped: number;
}

/** Run a list of moves. A bump stops the robot there (the child just tries again). */
export function runRoute(p: Puzzle, moves: Dir[]): RunResult {
  let [x, y] = p.start;
  const path: Array<[number, number]> = [[x, y]];
  for (let i = 0; i < moves.length; i++) {
    const nx = x + DELTA[moves[i]][0];
    const ny = y + DELTA[moves[i]][1];
    if (!inside(p.size, nx, ny) || p.rocks.some((c) => c[0] === nx && c[1] === ny)) return { ok: false, at: [x, y], path, bumped: i };
    x = nx;
    y = ny;
    path.push([x, y]);
  }
  return { ok: x === p.goal[0] && y === p.goal[1], at: [x, y], path, bumped: -1 };
}

export interface Turn {
  childId: string;
  band: Band;
  puzzle: Puzzle;
}

/** A relay: 2 to 4 children, one turn each, a puzzle for each child's own age band. */
export function makeRelay(players: Array<{ id: string; age: number }>, seed: number): Turn[] {
  return players.slice(0, 4).map((p, i) => {
    const band = bandOf(p.age);
    return { childId: p.id, band, puzzle: makePuzzle(band, seed + i * 31 + 1) };
  });
}

/** How hard a puzzle is for its band, 0..1 (used by the fairness check). */
export const difficulty = (p: Puzzle): number => p.best / (p.size * 2);

// ---------- Relay rewards (small, capped per child per day)

export const RELAY_BITS = 5;
export const RELAY_BITS_PER_DAY = 15;

/** Per child: the day, Bits already paid that day and Bits waiting to be moved into the child's own save. */
export interface RelayInbox {
  date: string;
  paid: number;
  pending: number;
}

export const blankInbox = (date: string): RelayInbox => ({ date, paid: 0, pending: 0 });

export function cleanInbox(v: unknown, date: string): RelayInbox {
  const o = (v && typeof v === "object" ? v : {}) as Partial<RelayInbox>;
  const n = (x: unknown) => (typeof x === "number" && Number.isFinite(x) && x > 0 ? Math.floor(x) : 0);
  // a new day starts the cap again; Bits still waiting are kept
  return { date, paid: o.date === date ? Math.min(n(o.paid), RELAY_BITS_PER_DAY) : 0, pending: Math.min(n(o.pending), 200) };
}

/** Give one relay prize to a child's inbox, up to the daily cap. Returns the new inbox and the Bits added. */
export function awardRelay(inbox: unknown, date: string): { inbox: RelayInbox; bits: number } {
  const cur = cleanInbox(inbox, date);
  const bits = Math.max(0, Math.min(RELAY_BITS, RELAY_BITS_PER_DAY - cur.paid));
  return { inbox: { date, paid: cur.paid + bits, pending: cur.pending + bits }, bits };
}

/** Move waiting Bits out of the inbox (the caller adds them to the active child's own save). */
export function claimInbox(inbox: unknown, date: string): { inbox: RelayInbox; bits: number } {
  const cur = cleanInbox(inbox, date);
  return { inbox: { ...cur, pending: 0 }, bits: cur.pending };
}
