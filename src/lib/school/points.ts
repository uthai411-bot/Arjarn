// Learning points: the game layer over School and Sky Bus English. Rules only, no browser and no imports, because the
// server (account/service.ts, family ranking) and scripts/verify-points.mjs use this file too.
//
// Made to reward effort fairly: every set is worth the same whatever its length or grade, so a Grade 1 child can beat a
// Grade 6 one; a set pays once a day, so repeating an easy one does not pay again; points are never taken away; nothing
// is random and nothing can be bought.

export type Score = [number, number];
export type SetKind = "lesson" | "extra" | "review" | "check";
export type PointReason = "answers" | "finish" | "stars" | "extra" | "review" | "better" | "perfect" | "first" | "check" | "skip" | "brave";
export interface PointLine {
  why: PointReason;
  n: number;
}
export interface Points {
  total: number;
  /** points per local day (YYYY-MM-DD), the last DAYS days */
  days: Record<string, number>;
}
const DAYS = 60;

const share = (s: Score) => (s[1] > 0 ? s[0] / s[1] : 0);
/** Same steps as game.ts stars(). */
export const starsOf = (s: Score) => (share(s) >= 0.9 ? 3 : share(s) >= 0.75 ? 2 : share(s) >= 0.6 ? 1 : 0);

/** A finished set. `prev`: the best score before it; `doneToday`: this very set was already finished today. */
export function setPoints(x: { kind: SetKind; score: Score; prev: Score | null; doneToday: boolean; firstToday: boolean; passedNow?: boolean }): PointLine[] {
  const out: PointLine[] = [];
  const add = (why: PointReason, n: number) => n > 0 && out.push({ why, n });
  if (!x.doneToday) {
    add("answers", Math.round(20 * share(x.score)));
    add("finish", 10);
  }
  if (x.kind === "lesson" || x.kind === "extra") add("stars", 10 * Math.max(0, starsOf(x.score) - (x.prev ? starsOf(x.prev) : 0)));
  // the extras: going further than the lesson asks
  if (!x.doneToday && x.kind === "extra") add("extra", 15);
  if (!x.doneToday && x.kind === "review") add("review", 15);
  if (x.prev && share(x.score) > share(x.prev)) add("better", 10);
  if (!x.doneToday && share(x.score) === 1) add("perfect", 10);
  if (x.passedNow) add("check", 50);
  if (x.firstToday) add("first", 10);
  return out;
}

/** A pre-test. Skipping pays once per test; trying one pays a little, once a day. */
export function pretestPoints(x: { scope: string; passed: boolean; passedBefore: boolean; doneToday: boolean; firstToday: boolean }): PointLine[] {
  const out: PointLine[] = [];
  if (x.passed && !x.passedBefore) out.push({ why: "skip", n: x.scope === "all" ? 100 : x.scope[0] === "u" ? 40 : 20 });
  else if (!x.passed && !x.doneToday) out.push({ why: "brave", n: 5 });
  if (x.firstToday) out.push({ why: "first", n: 10 });
  return out;
}

export const sum = (lines: PointLine[]) => lines.reduce((n, l) => n + l.n, 0);

/** The parts of a School record that points need (read on the server from a saved copy, so everything is optional). */
export interface PointRecord {
  topics?: Record<string, Record<string, { best: Score; via?: string }>>;
  levels?: Record<string, Record<string, Record<string, { best: Score }>>>;
  checks?: Record<string, { passed: boolean }>;
  pts?: Points;
}

/** What a child had already earned before points existed: finished sets and stars, without the extras. */
export function startPoints(rec: PointRecord): number {
  let n = 0;
  const set = (s: Score) => (n += Math.round(20 * share(s)) + 10 + 10 * starsOf(s));
  for (const topics of Object.values(rec.topics ?? {})) for (const r of Object.values(topics)) if (!r.via) set(r.best);
  for (const topics of Object.values(rec.levels ?? {})) for (const levels of Object.values(topics)) for (const r of Object.values(levels)) set(r.best);
  for (const c of Object.values(rec.checks ?? {})) if (c.passed) n += 50;
  return n;
}

export const pointsOf = (rec: PointRecord): Points => rec.pts ?? { total: startPoints(rec), days: {} };

export function addPoints(p: Points, day: string, n: number): Points {
  const days = { ...p.days, [day]: (p.days[day] ?? 0) + n };
  for (const d of Object.keys(days).sort().slice(0, -DAYS)) delete days[d];
  return { total: p.total + n, days };
}

/** Points since Monday. `today` as YYYY-MM-DD. */
export function weekPoints(days: Record<string, number>, today: string): number {
  const d = new Date(`${today}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  const monday = d.toISOString().slice(0, 10);
  return Object.entries(days).reduce((n, [k, v]) => n + (k >= monday && k <= today ? v : 0), 0);
}

/** Level 2 at 100 points, 3 at 300, 4 at 600, 5 at 1000 ...: each level needs 100 more than the one before. */
export function levelOf(total: number): { level: number; from: number; to: number } {
  let level = 1;
  while (total >= 50 * level * (level + 1)) level++;
  return { level, from: 50 * level * (level - 1), to: 50 * level * (level + 1) };
}

/** Highest first; equal points share a place. */
export function rank<T extends { points: number }>(rows: T[]): (T & { place: number })[] {
  const sorted = [...rows].sort((a, b) => b.points - a.points);
  return sorted.map((r) => ({ ...r, place: sorted.findIndex((x) => x.points === r.points) + 1 }));
}
