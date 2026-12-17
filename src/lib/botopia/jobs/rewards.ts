// Dream Jobs City rewards: fair and fixed. The first finish of a case pays XP and Bits (a boss pays
// more), each new star pays a little, replays pay nothing (no reason to grind). Badges come from fixed
// totals. No random prizes, nothing to buy.

import { type BotopiaSave, type Reward, addBits, addXp, giveBadge } from "../save";
import { BOOK_GOAL } from "./badges.ts";
import { JOBS, TITLES, caseOf, jobOfCase } from "./jobs.ts";
import { bookPages, cleanJobs, fairDone, jobStats, recordCase, titleIdx, type JobsState } from "./state.ts";
import type { Tier } from "./types.ts";
import { jt, jx, type JLang } from "./th.ts";

export const CASE_FIRST = { xp: 25, bits: 15 };
export const BOSS_FIRST = { xp: 60, bits: 40 };
export const STAR_BITS = 5;

const cleaned = new WeakSet<object>();
/** The Dream Jobs part of a save, repaired and ready to change (inside update()). */
export function jobsOf(s: BotopiaSave): JobsState {
  if (!s.jobs || !cleaned.has(s.jobs)) {
    s.jobs = cleanJobs(s.jobs);
    cleaned.add(s.jobs);
  }
  return s.jobs;
}

/** A finished case: keeps the best stars and gives the rewards (with a new title when one is reached). */
export function finishCase(s: BotopiaSave, id: string, stars: number, tier: Tier, lang: JLang = "en"): Reward[] {
  const out: Reward[] = [];
  const c = caseOf(id);
  const job = jobOfCase(id);
  if (!c || !job) return out;
  const st = jobsOf(s);
  const before = titleIdx(st, job);
  const r = recordCase(st, id, stars, tier);
  if (r.first) {
    out.push({ kind: "star", text: jx(lang, `ไขคดีสำเร็จ: ${c.title}! ได้หน้าใหม่ในสมุดการค้นพบ`, `Case solved: ${c.title}! A new page for your Discovery Book.`) });
    const pay = c.boss ? BOSS_FIRST : CASE_FIRST;
    addXp(s, pay.xp, out);
    addBits(s, pay.bits, out);
  }
  if (r.newStars > 0) {
    out.push({ kind: "star", text: jx(lang, `ได้ดาวใหม่ ${r.newStars} ดวง!`, `${r.newStars} new star${r.newStars > 1 ? "s" : ""}!`) });
    addBits(s, STAR_BITS * r.newStars, out);
  }
  const after = titleIdx(st, job);
  if (after > before) out.push({ kind: "rank", text: jx(lang, `${jt(lang, job.name)} ${jt(lang, TITLES[after].name)}!`, `${job.name} ${TITLES[after].name}!`) });
  jobChecks(s, out);
  return out;
}

/** Badges from totals (cases done, stars, tasters tried, pages collected). */
export function jobChecks(s: BotopiaSave, out: Reward[]) {
  const st = jobsOf(s);
  for (const j of JOBS) {
    const { done, stars } = jobStats(st, j);
    if (done >= 1) giveBadge(s, `job-${j.id}-first`, out);
    if (done >= 6) giveBadge(s, `job-${j.id}-pro`, out);
    if (done >= j.cases.length) giveBadge(s, `job-${j.id}-expert`, out);
    if (stars >= 27) giveBadge(s, `job-${j.id}-legend`, out);
  }
  if (fairDone(st)) giveBadge(s, "job-fair", out);
  if (bookPages(st) >= BOOK_GOAL) giveBadge(s, "job-book", out);
}
