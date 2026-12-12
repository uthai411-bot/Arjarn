// Build Lab rewards: Bits, XP and badges for testing builds. Fair and fixed (no random prizes):
// the first finish of each blueprint pays the most, then each new star and each new best pays a
// little. Replaying the same result pays nothing, so there is no reason to grind.

import { type BotopiaSave, type Reward, addBits, addXp, giveBadge } from "../save";
import { blueprintOf, type BlueprintId } from "./blueprints.ts";
import { STAR_BADGE } from "./badges.ts";
import { builtCount, cleanBuild, recordTest, type BuildState, type TestOutcome } from "./state.ts";

export const FIRST_FINISH = { xp: 40, bits: 30 };
export const STAR_BITS = 10;
export const BEST_BITS = 5;
export const FINDER_GOAL = 50;

/** The Build Lab part of a save, repaired and ready to change (inside update()). */
export function buildOf(s: BotopiaSave): BuildState {
  if (!s.build || !cleaned.has(s.build)) {
    s.build = cleanBuild(s.build);
    cleaned.add(s.build);
  }
  return s.build;
}
/** states already repaired (a save copy keeps its own object, so each copy is repaired once) */
const cleaned = new WeakSet<object>();

/** Badges that depend on totals (items found, blueprints built). */
export function buildChecks(s: BotopiaSave, out: Reward[]) {
  const st = buildOf(s);
  if (st.found >= FINDER_GOAL) giveBadge(s, "build-finder", out);
  if (builtCount(st) >= 4) giveBadge(s, "build-all", out);
}

/** A finished test run of a build: keeps the best result and gives the rewards. */
export function finishBuildTest(s: BotopiaSave, id: BlueprintId, o: TestOutcome): Reward[] {
  const out: Reward[] = [];
  const bp = blueprintOf(id);
  if (!bp) return out;
  const st = buildOf(s);
  const r = recordTest(st, bp, o);
  if (r.first) {
    out.push({ kind: "star", text: `Your ${bp.name.toLowerCase()} finished its first test!` });
    addXp(s, FIRST_FINISH.xp, out);
    addBits(s, FIRST_FINISH.bits, out);
    giveBadge(s, "build-first", out);
  }
  if (r.newStars > 0) {
    out.push({ kind: "star", text: `${r.newStars} new star${r.newStars > 1 ? "s" : ""}!` });
    addBits(s, STAR_BITS * r.newStars, out);
  }
  if (r.better) {
    out.push({ kind: "star", text: "New personal best!" });
    addBits(s, BEST_BITS, out);
  }
  if ((st.builds[id]?.stars ?? 0) >= 3 && STAR_BADGE[id]) giveBadge(s, STAR_BADGE[id], out);
  buildChecks(s, out);
  return out;
}
