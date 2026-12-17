// Build Lab rewards: Bits, XP and badges for testing builds. Fair and fixed (no random prizes):
// the first finish of each blueprint pays the most, then each new star and each new best pays a
// little. Replaying the same result pays nothing, so there is no reason to grind.

import { type BotopiaSave, type Reward, addBits, addXp, giveBadge } from "../save";
import { blueprintOf, type BlueprintId } from "./blueprints.ts";
import { STAR_BADGE } from "./badges.ts";
import { MISSIONS, type ScoutMission } from "./scout.ts";
import { itemDef } from "./items.ts";
import { addItems, builtCount, cleanBuild, recordTest, type BuildState, type TestOutcome } from "./state.ts";
import { bt, bx, type BLang } from "./th.ts";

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
export function finishBuildTest(s: BotopiaSave, id: BlueprintId, o: TestOutcome, lang: BLang = "en"): Reward[] {
  const out: Reward[] = [];
  const bp = blueprintOf(id);
  if (!bp) return out;
  const st = buildOf(s);
  const r = recordTest(st, bp, o);
  if (r.first) {
    out.push({ kind: "star", text: bx(lang, `${bt(lang, bp.name)}ของเธอผ่านการทดสอบครั้งแรกแล้ว!`, `Your ${bp.name.toLowerCase()} finished its first test!`) });
    addXp(s, FIRST_FINISH.xp, out);
    addBits(s, FIRST_FINISH.bits, out);
    giveBadge(s, "build-first", out);
  }
  if (r.newStars > 0) {
    out.push({ kind: "star", text: bx(lang, `ได้ดาวใหม่ ${r.newStars} ดวง!`, `${r.newStars} new star${r.newStars > 1 ? "s" : ""}!`) });
    addBits(s, STAR_BITS * r.newStars, out);
  }
  if (r.better) {
    out.push({ kind: "star", text: bt(lang, "New personal best!") });
    addBits(s, BEST_BITS, out);
  }
  if ((st.builds[id]?.stars ?? 0) >= 3 && STAR_BADGE[id]) giveBadge(s, STAR_BADGE[id], out);
  buildChecks(s, out);
  return out;
}

export const SCOUT_FIRST = { xp: 20, bits: 15 };

/** A Scout Bot mission won: first win pays XP and Bits, the crates' items come home once a day,
 *  fewer blocks than before pays a little, and finishing every mission gives the Scout Coder badge. */
export function finishScout(s: BotopiaSave, m: ScoutMission, blocks: number, day: string, lang: BLang = "en"): Reward[] {
  const out: Reward[] = [];
  const st = buildOf(s);
  const rec = st.scout[m.id] ?? { done: false, best: null };
  if (!rec.done) {
    out.push({ kind: "star", text: bx(lang, `ภารกิจ "${bt(lang, m.title)}" สำเร็จ!`, `Mission "${m.title}" done!`) });
    addXp(s, SCOUT_FIRST.xp, out);
    addBits(s, SCOUT_FIRST.bits, out);
  } else if (rec.best != null && blocks < rec.best) {
    out.push({ kind: "star", text: bt(lang, "Fewer blocks than before!") });
    addBits(s, BEST_BITS, out);
  }
  if (rec.day !== day) {
    const n = addItems(st, m.reward);
    const names = Object.keys(m.reward).map((id) => itemDef(id)?.icon ?? "").join(" ");
    if (n) out.push({ kind: "star", text: bx(lang, `หุ่นสอดแนมเอาของกลับบ้าน ${n} ชิ้น ${names}`, `The Scout Bot brought home ${n} items ${names}`) });
    rec.day = day;
  }
  rec.done = true;
  rec.best = rec.best == null ? blocks : Math.min(rec.best, blocks);
  st.scout[m.id] = rec;
  if (MISSIONS.every((x) => st.scout[x.id]?.done)) giveBadge(s, "scout-coder", out);
  return out;
}

export const TEAM_BITS = 20;
export const SHOW_BITS = 15;
export const WIN_BITS = 25;

/** A room prize, given once per key (a reload or a second event never pays twice). */
function once(s: BotopiaSave, key: string): boolean {
  const st = buildOf(s);
  if (st.prized.includes(key)) return false;
  st.prized = [...st.prized, key].slice(-30);
  return true;
}

/** The room's team build is finished and this child helped (gave items or put on a part). */
export function finishTeamBuild(s: BotopiaSave, key: string, lang: BLang = "en"): Reward[] {
  const out: Reward[] = [];
  if (!once(s, key)) return out;
  out.push({ kind: "star", text: bt(lang, "Your team finished the build together!") });
  addBits(s, TEAM_BITS, out);
  giveBadge(s, "team-build", out);
  return out;
}

/** Show & Vote ended: everyone who entered gets a prize, the winners (ties too) a winner badge. */
export function finishShow(s: BotopiaSave, key: string, entered: boolean, won: boolean, lang: BLang = "en"): Reward[] {
  const out: Reward[] = [];
  if (!entered || !once(s, key)) return out;
  out.push({ kind: "star", text: bt(lang, "Thanks for showing your build!") });
  addBits(s, SHOW_BITS, out);
  giveBadge(s, "show-star", out);
  if (won) {
    out.push({ kind: "star", text: bt(lang, "Your build won Show & Vote!") });
    addBits(s, WIN_BITS, out);
    giveBadge(s, "show-winner", out);
  }
  return out;
}
