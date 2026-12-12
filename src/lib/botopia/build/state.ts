// Build Lab — what a child has: the item bag, the parts they made, their builds and best results.
// Stored in the Botopia save as `build` (missing in older saves). Pure functions: the UI calls them
// inside update(), and scripts/verify-botopia.mjs tests them.

import { BAG_MAX_EACH, ITEM_IDS, STARTER_PACK, isItemId, type ItemId } from "./items.ts";
import { BLUEPRINTS, isBlueprintId, slotOf, type Blueprint, type BlueprintId } from "./blueprints.ts";
import type { Crate } from "./crates.ts";

export type Bag = Partial<Record<ItemId, number>>;

export interface BuildRec {
  /** slot -> variant on the build now (only variants already made) */
  picks: Record<string, string>;
  /** "slot/variant" parts made for this blueprint (made once, swapped for free) */
  made: string[];
  main: string;
  accent: string;
  /** the child's name for it (checked by the chat filter) */
  name: string;
  /** best stars in its test (0-3) */
  stars: number;
  /** best score: race = lap seconds (lower is better), others = points (higher is better) */
  best: number | null;
  /** race: the best lap as x,z pairs every GHOST_STEP seconds (tenths of a metre) */
  ghost?: number[];
  /** times tested */
  tests: number;
}

export interface ScoutRec {
  done: boolean;
  /** fewest blocks used */
  best: number | null;
  /** last day items were brought back from this mission (once a day each) */
  day?: string;
}

export interface BuildState {
  bag: Bag;
  /** the starter pack was given */
  starter: boolean;
  /** crates already opened on this wave */
  wave: string;
  taken: string[];
  /** items found in all (for the Super Finder badge) */
  found: number;
  builds: Partial<Record<BlueprintId, BuildRec>>;
  scout: Record<string, ScoutRec>;
  /** room prizes already given ("ROOMCODE:show:3"), so a reload never pays twice */
  prized: string[];
}

export const MAX_NAME = 24;
export const GHOST_STEP = 0.25;
export const MAX_GHOST = 2400;

export const freshBuild = (): BuildState => ({ bag: {}, starter: false, wave: "", taken: [], found: 0, builds: {}, scout: {}, prized: [] });

const num = (v: unknown, lo: number, hi: number, d: number) => (typeof v === "number" && Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v * 100) / 100)) : d);
const isHex = (c: unknown): c is string => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c);

/** Repairs a stored Build Lab state (old, missing or edited by hand): unknown items, parts and blueprints are dropped. */
export function cleanBuild(raw: unknown): BuildState {
  const s = freshBuild();
  if (!raw || typeof raw !== "object") return s;
  const r = raw as Record<string, unknown>;
  const bag = (r.bag && typeof r.bag === "object" ? r.bag : {}) as Record<string, unknown>;
  for (const [k, v] of Object.entries(bag)) if (isItemId(k)) s.bag[k] = num(v, 0, BAG_MAX_EACH, 0);
  s.starter = r.starter === true;
  s.wave = typeof r.wave === "string" ? r.wave.slice(0, 20) : "";
  s.taken = Array.isArray(r.taken) ? r.taken.filter((x): x is string => typeof x === "string").slice(0, 40) : [];
  s.found = num(r.found, 0, 1e6, 0);
  const builds = (r.builds && typeof r.builds === "object" ? r.builds : {}) as Record<string, unknown>;
  for (const [id, v] of Object.entries(builds)) {
    if (!isBlueprintId(id) || !v || typeof v !== "object") continue;
    const bp = BLUEPRINTS.find((b) => b.id === id) as Blueprint;
    const b = v as Record<string, unknown>;
    const made = (Array.isArray(b.made) ? b.made : []).filter((m): m is string => {
      if (typeof m !== "string") return false;
      const [slot, variant] = m.split("/");
      return !!slotOf(bp, slot)?.variants.some((x) => x.id === variant);
    });
    const picks: Record<string, string> = {};
    for (const [slot, variant] of Object.entries((b.picks && typeof b.picks === "object" ? b.picks : {}) as Record<string, unknown>))
      if (typeof variant === "string" && made.includes(`${slot}/${variant}`)) picks[slot] = variant;
    const ghost = Array.isArray(b.ghost) ? b.ghost.filter((x): x is number => typeof x === "number" && Number.isFinite(x)).slice(0, MAX_GHOST) : undefined;
    s.builds[id] = {
      picks,
      made: [...new Set(made)],
      main: isHex(b.main) ? b.main : bp.main,
      accent: isHex(b.accent) ? b.accent : bp.accent,
      name: typeof b.name === "string" ? b.name.slice(0, MAX_NAME) : "",
      stars: num(b.stars, 0, 3, 0),
      best: b.best === null || b.best === undefined ? null : num(b.best, 0, 1e5, 0),
      ...(ghost && ghost.length ? { ghost } : {}),
      tests: num(b.tests, 0, 1e6, 0),
    };
  }
  const scout = (r.scout && typeof r.scout === "object" ? r.scout : {}) as Record<string, unknown>;
  for (const [id, v] of Object.entries(scout)) {
    if (!/^[a-z0-9-]{1,20}$/.test(id) || !v || typeof v !== "object") continue;
    const x = v as Record<string, unknown>;
    s.scout[id] = { done: x.done === true, best: x.best == null ? null : num(x.best, 0, 999, 0), ...(typeof x.day === "string" ? { day: x.day.slice(0, 10) } : {}) };
  }
  s.prized = Array.isArray(r.prized) ? r.prized.filter((x): x is string => typeof x === "string" && x.length <= 40).slice(-30) : [];
  return s;
}

export const count = (bag: Bag, id: ItemId) => bag[id] ?? 0;
export const bagTotal = (bag: Bag) => ITEM_IDS.reduce((t, id) => t + count(bag, id), 0);

/** Adds items (capped per item); returns how many really went in. */
export function addItems(st: BuildState, items: Bag): number {
  let n = 0;
  for (const id of ITEM_IDS) {
    const k = items[id] ?? 0;
    if (k <= 0) continue;
    const before = count(st.bag, id);
    st.bag[id] = Math.min(BAG_MAX_EACH, before + k);
    n += st.bag[id]! - before;
  }
  st.found += n;
  return n;
}

/** Gives the starter pack once. */
export function giveStarter(st: BuildState): boolean {
  if (st.starter) return false;
  st.starter = true;
  for (const [id, k] of Object.entries(STARTER_PACK) as Array<[ItemId, number]>) st.bag[id] = Math.min(BAG_MAX_EACH, count(st.bag, id) + k);
  return true;
}

/** A new wave clears the list of opened crates. */
export function syncWave(st: BuildState, wave: string) {
  if (st.wave === wave) return;
  st.wave = wave;
  st.taken = [];
}

/** Opens a crate (once per wave); returns false if it was already opened. */
export function takeCrate(st: BuildState, crate: Crate, wave: string): boolean {
  syncWave(st, wave);
  if (st.taken.includes(crate.id)) return false;
  st.taken.push(crate.id);
  addItems(st, { [crate.item]: crate.count });
  return true;
}

/** What is still missing to make a recipe: item -> how many more. */
export function missing(bag: Bag, recipe: Bag): Bag {
  const out: Bag = {};
  for (const [id, k] of Object.entries(recipe) as Array<[ItemId, number]>) if (count(bag, id) < k) out[id] = k - count(bag, id);
  return out;
}
export const canMake = (bag: Bag, recipe: Bag) => Object.keys(missing(bag, recipe)).length === 0;

export function recOf(st: BuildState, bp: Blueprint): BuildRec {
  return (st.builds[bp.id] ??= { picks: {}, made: [], main: bp.main, accent: bp.accent, name: "", stars: 0, best: null, tests: 0 });
}

export const isMade = (rec: BuildRec | undefined, slot: string, variant: string) => !!rec?.made.includes(`${slot}/${variant}`);

/**
 * Puts a part on the build: a part already made just snaps on; a new part uses up its recipe first.
 * Returns "made" (new part), "swapped" (already made), or null (not enough items / unknown part).
 */
export function fitPart(st: BuildState, bp: Blueprint, slot: string, variant: string): "made" | "swapped" | null {
  const v = slotOf(bp, slot)?.variants.find((x) => x.id === variant);
  if (!v) return null;
  const rec = recOf(st, bp);
  if (isMade(rec, slot, variant)) {
    rec.picks[slot] = variant;
    return "swapped";
  }
  if (!canMake(st.bag, v.recipe)) return null;
  for (const [id, k] of Object.entries(v.recipe) as Array<[ItemId, number]>) st.bag[id] = count(st.bag, id) - k;
  rec.made.push(`${slot}/${variant}`);
  rec.picks[slot] = variant;
  return "made";
}

/** Every slot has a part. */
export const isComplete = (bp: Blueprint, rec: BuildRec | undefined) => !!rec && bp.slots.every((s) => !!rec.picks[s.id]);

/** How many slots are filled. */
export const filled = (bp: Blueprint, rec: BuildRec | undefined) => (rec ? bp.slots.filter((s) => !!rec.picks[s.id]).length : 0);

export interface TestOutcome {
  stars: number;
  score: number;
  /** race: a lower score (seconds) is better */
  lowerBetter?: boolean;
  ghost?: number[];
}

export interface TestRecordResult {
  first: boolean;
  newStars: number;
  better: boolean;
}

/** Keeps the best stars and score of a test run. */
export function recordTest(st: BuildState, bp: Blueprint, o: TestOutcome): TestRecordResult {
  const rec = recOf(st, bp);
  const first = rec.tests === 0;
  rec.tests++;
  const stars = Math.max(0, Math.min(3, Math.round(o.stars)));
  const newStars = Math.max(0, stars - rec.stars);
  rec.stars = Math.max(rec.stars, stars);
  const score = Math.round(o.score * 100) / 100;
  const better = rec.best === null || (o.lowerBetter ? score < rec.best : score > rec.best);
  if (better) {
    rec.best = score;
    if (o.ghost) rec.ghost = o.ghost.slice(0, MAX_GHOST);
  }
  return { first, newStars, better: better && !first };
}

export const builtCount = (st: BuildState) => BLUEPRINTS.filter((bp) => (st.builds[bp.id]?.tests ?? 0) > 0).length;
