// English placement test (Sky Bus English): pure logic, no React, no storage, so node can test it
// (scripts/verify-placement.mjs). The page is src/components/school/PlacementView.tsx; the question bank is
// public/school/en-placement.json (about 120 items, 12 per band, bands 0-9).
//
// Flow (DESIGN.md section 3): a staircase over 10 bands. A right answer goes up one band (two rights in a row at the
// same band: two bands), a wrong answer or a skip goes down one. Stops after 14 items, or 10 items once the learner
// has gone up-and-down twice (2 reversals), or after 3 skips in a row. The estimate is the mean band of the reversals
// (rounded down), or the highest band with 2 of the last 3 right. The learner STARTS one band below the estimate so
// the first level feels easy. Nothing in the test gives stars, Bits or badges: there is nothing to chase or to fake.

export const BANDS = 10;
export const MAX_ITEMS = 14;
export const MIN_FOR_REVERSAL_STOP = 10;
export const VERSION = 1;

export type Outcome = "right" | "wrong" | "skip";
export type Skill = "sound" | "vocab" | "grammar" | "listen" | "read";

export interface Asked {
  id: string;
  band: number;
  skill: Skill;
  outcome: Outcome;
}

export interface PlacementState {
  /** The band the next item is drawn from. */
  band: number;
  asked: Asked[];
  /** Band at each change of direction (up to down or down to up). */
  reversals: number[];
  /** Last move: 1 up, -1 down, 0 none yet. */
  dir: -1 | 0 | 1;
}

/** "How much English do you know?" answers: never / a little / some / a lot. */
export type Self = "never" | "little" | "some" | "lot";
export const SELF_BAND: Record<Self, number> = { never: 0, little: 1, some: 3, lot: 5 };

const clamp = (b: number) => Math.max(0, Math.min(BANDS - 1, b));

export function begin(self: Self): PlacementState {
  // the first item is one band below the learner's own guess, so it is easy
  return { band: clamp(SELF_BAND[self] - 1), asked: [], reversals: [], dir: 0 };
}

export function record(s: PlacementState, item: { id: string; band: number; skill: Skill }, outcome: Outcome): PlacementState {
  const prev = s.asked[s.asked.length - 1];
  // the staircase moves after every answer, so "two rights in a row" means the second one in a row climbs two bands
  const twoRights = outcome === "right" && prev?.outcome === "right";
  const next = clamp(item.band + (outcome === "right" ? (twoRights ? 2 : 1) : -1));
  const dir: -1 | 1 | 0 = next > item.band ? 1 : next < item.band ? -1 : 0;
  const reversals = [...s.reversals];
  if (dir !== 0 && s.dir !== 0 && dir !== s.dir) reversals.push(item.band);
  return { band: next, asked: [...s.asked, { id: item.id, band: item.band, skill: item.skill, outcome }], reversals, dir: dir === 0 ? s.dir : dir };
}

export function skipsInRow(s: PlacementState): number {
  let n = 0;
  for (let i = s.asked.length - 1; i >= 0 && s.asked[i].outcome === "skip"; i--) n++;
  return n;
}

export function done(s: PlacementState): boolean {
  const n = s.asked.length;
  return n >= MAX_ITEMS || (n >= MIN_FOR_REVERSAL_STOP && s.reversals.length >= 2) || skipsInRow(s) >= 3;
}

/** The estimated band (0-9). */
export function estimate(s: PlacementState): number {
  if (skipsInRow(s) >= 3 && s.asked.every((a) => a.outcome !== "right")) return 0;
  if (s.reversals.length >= 2) return clamp(Math.floor(s.reversals.reduce((a, b) => a + b, 0) / s.reversals.length));
  const last = s.asked.slice(-3);
  const rights = last.filter((a) => a.outcome === "right");
  if (rights.length >= 2) return clamp(Math.max(...rights.map((a) => a.band)));
  const anyRight = s.asked.filter((a) => a.outcome === "right");
  if (anyRight.length) return clamp(Math.max(...anyRight.map((a) => a.band)) - 1);
  return 0;
}

/** Where to start: one band below the estimate (a warm landing), never below 0. */
export const startBand = (est: number) => clamp(est - 1);

/** A learner over 35 who places in bands 0-1 gets Thai help at every stage (parent decision 2026-12-24). */
export const wantsThaiAll = (age: number, est: number) => age > 35 && est <= 1;

export interface BankItem {
  id: string;
  band: number;
  skill: Skill;
}

/** The next item: an unseen one of the current band, rotating skills; falls back to seen ones, then to a nearby band. */
export function pick<T extends BankItem>(bank: T[], s: PlacementState, seen: string[] = [], rnd: () => number = Math.random): T | null {
  const used = new Set([...s.asked.map((a) => a.id)]);
  const old = new Set(seen);
  const recentSkills = s.asked.slice(-2).map((a) => a.skill);
  for (const delta of [0, 1, -1, 2, -2]) {
    const b = s.band + delta;
    if (b < 0 || b >= BANDS) continue;
    const all = bank.filter((x) => x.band === b && !used.has(x.id));
    for (const pool of [all.filter((x) => !old.has(x.id)), all]) {
      const fresh = pool.filter((x) => !recentSkills.includes(x.skill));
      const from = fresh.length ? fresh : pool;
      if (from.length) return from[Math.floor(rnd() * from.length) % from.length];
    }
  }
  return null;
}

export interface StartTable {
  [band: string]: { course: string; topic: string };
}

/** The level a band starts at. */
export const startLevel = (table: StartTable, band: number) => table[String(clamp(band))];

/**
 * The levels a placement marks as done: every topic before the start topic, walking the ladder courses in order.
 * `courses` = [{id, topics:[ids in play order]}] for the courses that exist. Returns the topic ids per course.
 */
export function skippedLevels(courses: { id: string; topics: string[] }[], start: { course: string; topic: string }): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const c of courses) {
    if (c.id === start.course) {
      const i = c.topics.indexOf(start.topic);
      if (i > 0) out[c.id] = c.topics.slice(0, i);
      break;
    }
    out[c.id] = c.topics;
  }
  return out;
}
