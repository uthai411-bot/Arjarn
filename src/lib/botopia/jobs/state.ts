// Dream Jobs City progress, stored in the Botopia save as `jobs` (missing in older saves). Pure
// functions: the screens call them inside update(), and scripts/jobs-checks.ts tests them.

import { JOBS, TITLES, caseOf, jobOf } from "./jobs.ts";
import type { Job, JobCase, Tier } from "./types.ts";

export interface CaseRec {
  done: boolean;
  /** best stars (1-3 once done) */
  stars: number;
  /** finished plays (a replay counts towards "what you seem to enjoy") */
  plays: number;
  /** highest tier finished */
  tier: Tier;
}

export interface JobsState {
  cases: Record<string, CaseRec>;
  /** the Career Fair welcome was shown */
  fairSeen: boolean;
  /** the child's own choice of difficulty (null = picked from age and grade) */
  tier: Tier | null;
}

export const freshJobs = (): JobsState => ({ cases: {}, fairSeen: false, tier: null });

const isTier = (v: unknown): v is Tier => v === 0 || v === 1 || v === 2;
const int = (v: unknown, lo: number, hi: number) => (typeof v === "number" && Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : lo);

/** Repairs a stored state (old, missing or edited by hand): unknown cases are dropped. */
export function cleanJobs(raw: unknown): JobsState {
  const s = freshJobs();
  if (!raw || typeof raw !== "object") return s;
  const r = raw as Record<string, unknown>;
  const cases = (r.cases && typeof r.cases === "object" ? r.cases : {}) as Record<string, unknown>;
  for (const [id, v] of Object.entries(cases)) {
    if (!caseOf(id) || !v || typeof v !== "object") continue;
    const c = v as Record<string, unknown>;
    const done = c.done === true;
    s.cases[id] = { done, stars: done ? int(c.stars, 1, 3) : 0, plays: int(c.plays, 0, 1e6), tier: isTier(c.tier) ? c.tier : 0 };
  }
  s.fairSeen = r.fairSeen === true;
  s.tier = isTier(r.tier) ? r.tier : null;
  return s;
}

export const recOf = (st: JobsState, id: string): CaseRec => st.cases[id] ?? { done: false, stars: 0, plays: 0, tier: 0 };

/** A case opens when the one before it is done (the first case and taster cases are always open). */
export function caseOpen(st: JobsState, job: Job, c: JobCase): boolean {
  if (c.n === 1 || c.taster) return true;
  const prev = job.cases.find((x) => x.n === c.n - 1);
  return !prev || recOf(st, prev.id).done;
}

export function jobStats(st: JobsState, job: Job) {
  const recs = job.cases.map((c) => recOf(st, c.id));
  return { done: recs.filter((r) => r.done).length, stars: recs.reduce((t, r) => t + r.stars, 0), plays: recs.reduce((t, r) => t + r.plays, 0), max: job.cases.length * 3 };
}

/** The job title (index into TITLES) from cases done and stars. */
export function titleIdx(st: JobsState, job: Job): number {
  const { done, stars } = jobStats(st, job);
  let i = 0;
  TITLES.forEach((t, k) => {
    if (done >= Math.min(t.cases, job.cases.length) && stars >= t.stars) i = k;
  });
  return i;
}
export const titleOf = (st: JobsState, job: Job) => TITLES[titleIdx(st, job)];

/** Saves a finished case. `first`: first time done; `newStars`: stars above the old best. */
export function recordCase(st: JobsState, id: string, stars: number, tier: Tier): { first: boolean; newStars: number } {
  if (!caseOf(id)) return { first: false, newStars: 0 };
  const old = recOf(st, id);
  const s = Math.max(1, Math.min(3, Math.round(stars)));
  st.cases[id] = { done: true, stars: Math.max(old.stars, s), plays: old.plays + 1, tier: Math.max(old.tier, tier) as Tier };
  return { first: !old.done, newStars: Math.max(0, s - old.stars) };
}

/** Taster cases, one per open job (the Career Fair). */
export const TASTERS: JobCase[] = JOBS.map((j) => j.cases.find((c) => c.taster) ?? j.cases[0]);
export const fairDone = (st: JobsState) => TASTERS.every((c) => recOf(st, c.id).done);

/**
 * The job the child seems to enjoy: stars plus replays (a replay counts double, it is a strong sign).
 * Null until every taster is done, or when nothing stands out.
 */
export function favourite(st: JobsState): Job | null {
  if (!fairDone(st)) return null;
  const score = (j: Job) => {
    const s = jobStats(st, j);
    return s.stars + 2 * (s.plays - s.done);
  };
  const ranked = [...JOBS].sort((a, b) => score(b) - score(a));
  if (ranked.length > 1 && score(ranked[0]) === score(ranked[1])) return null;
  return ranked[0] ?? null;
}

/** Discovery Book pages collected (one per finished case). */
export const bookPages = (st: JobsState) => Object.entries(st.cases).filter(([id, r]) => r.done && caseOf(id)).length;

/** Next case to play in a job (the first open one not done yet), or null when all are done. */
export function nextCase(st: JobsState, jobId: string): JobCase | null {
  const job = jobOf(jobId);
  if (!job) return null;
  return job.cases.find((c) => caseOpen(st, job, c) && !recOf(st, c.id).done) ?? null;
}

/** Difficulty from the child's age (or, without an age, the start grade): 5 -> little, 7 -> middle, 10+ -> big. */
export function autoTier(age: number | null, startGrade: string | undefined): Tier {
  if (typeof age === "number" && Number.isFinite(age)) return age <= 6 ? 0 : age <= 9 ? 1 : 2;
  if (startGrade === "G1") return 0;
  if (startGrade === "G2" || startGrade === "G3") return 1;
  return 2;
}
export const TIER_NAME: Record<Tier, { name: string; icon: string; who: string }> = {
  0: { name: "Little", icon: "🐣", who: "pictures and voice" },
  1: { name: "Middle", icon: "🙂", who: "simple rules" },
  2: { name: "Big", icon: "🧠", who: "numbers and reasoning" },
};
