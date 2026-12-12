// Botopia — who may play what: the curriculum path through all grades.
// Pure (Node-importable for scripts/verify-botopia.mjs, which unit-tests these rules), so imports use ".ts".
//
// Play order is the curriculum order (G1 .. G12, Y1 .. Y4), not island id order. An island is OPEN when:
//   - demo mode (a parent trying things), or
//   - any of its levels is done (finished or started islands never lock again), or
//   - it is the entry island: the first ready island of the start grade (or after it, while that grade is
//     still being built), or
//   - the previous READY island in play order has its boss beaten (the main path), or
//   - it is a Side Trail: it comes before the child's furthest progress, or its grade is below the start
//     grade. Side Trails are optional review and never block anything.
// A parent's grade limit stops NEW islands opening beyond that grade (started ones stay open).
// Level j of an island is open when the island is open and level j-1 is done.

import type { LevelInfo } from "./levels.ts";
import { GRADES, ISLAND_META, type GradeId } from "./curriculum.ts";
import { ISLANDS, PLAY_ORDER, islandReady, playPos } from "./world.ts";

export interface Plan {
  startGrade: GradeId;
  /** parent's grade limit: no new island opens beyond this grade */
  maxGrade?: GradeId | null;
  /** demo mode: everything open */
  demo?: boolean;
}

export type DoneRecs = Record<number, { done?: boolean } | undefined>;

export type IslandStateKind = "soon" | "locked" | "open" | "side" | "done";

export interface IslandState {
  id: number;
  ready: boolean;
  open: boolean;
  /** an optional Side Trail: before the furthest progress or below the start grade (and not finished) */
  side: boolean;
  /** boss beaten */
  done: boolean;
  kind: IslandStateKind;
}

export interface Path {
  islands: Record<number, IslandState>;
  /** the island the child is on now ("You are here"), null when everything open is finished */
  current: number | null;
  /** the level the Continue button plays */
  next: LevelInfo | null;
}

export const GRADE_IDS: GradeId[] = GRADES.map((g) => g.id);
export const gradeIdx = (g: GradeId): number => GRADE_IDS.indexOf(g);
export const isGradeId = (x: unknown): x is GradeId => typeof x === "string" && (GRADE_IDS as string[]).includes(x);

/** Default start grade: G4 for a child who already played (the old game started at G4), else by age. */
export function defaultStartGrade(_hasProgress: boolean, age?: number | null): GradeId {
  // Botopia is where coding starts, so nobody is dropped mid-way: ages 6-8 begin in Little Bots at their
  // own grade (G1-G3), everyone else at Big Bots 1 (G4 re-teaches the Little Bots ideas). A parent can
  // move the start grade on the parent page.
  if (typeof age !== "number" || !Number.isFinite(age) || age >= 9) return "G4";
  return GRADE_IDS[Math.max(0, Math.floor(age) - 6)];
}

const lvDone = (levels: DoneRecs, id: number, idx: number) => !!levels[(id - 1) * 5 + idx]?.done;
const started = (levels: DoneRecs, id: number) => [1, 2, 3, 4, 5].some((j) => lvDone(levels, id, j));

/** Works out every island's state, the current island and the Continue level. `ready` is for tests. */
export function computePath(levels: DoneRecs, plan: Plan, ready: (id: number) => boolean = islandReady): Path {
  const startIdx = gradeIdx(plan.startGrade);
  const limitIdx = plan.maxGrade ? gradeIdx(plan.maxGrade) : Infinity;
  const furthest = Math.max(-1, ...PLAY_ORDER.filter((id) => started(levels, id)).map(playPos));
  const entry = PLAY_ORDER.find((id) => ready(id) && gradeIdx(ISLAND_META[id].grade) >= startIdx) ?? null;
  const islands: Record<number, IslandState> = {};
  let prev: number | null = null;
  for (const id of PLAY_ORDER) {
    const g = gradeIdx(ISLAND_META[id].grade);
    const ok = ready(id);
    const done = ok && lvDone(levels, id, 5);
    const main = id === entry || (prev !== null && lvDone(levels, prev, 5));
    // islands behind the child's furthest progress open too (so a new island never blocks the way), but
    // only islands below the start grade are optional Side Trails
    const sideWay = playPos(id) < furthest || g < startIdx;
    const open = ok && (!!plan.demo || started(levels, id) || (g <= limitIdx && (main || sideWay)));
    const side = open && !done && g < startIdx;
    const kind: IslandStateKind = !ok ? "soon" : done ? "done" : !open ? "locked" : side ? "side" : "open";
    islands[id] = { id, ready: ok, open, side, done, kind };
    if (ok) prev = id;
  }
  // "You are here": the first unfinished open island from the start grade on (an island added behind the
  // child's progress is picked up in order), else the first unfinished Side Trail
  const unfinished = (id: number) => islands[id].open && [1, 2, 3, 4, 5].some((j) => !lvDone(levels, id, j));
  const current = PLAY_ORDER.find((id) => unfinished(id) && !islands[id].side) ?? PLAY_ORDER.find(unfinished) ?? null;
  const next = current === null ? null : (ISLANDS[current - 1].levels.find((l) => !levels[l.n]?.done) ?? null);
  return { islands, current, next };
}

/** Level n is open when its island is open and the level before it is done. */
export function levelOpenIn(path: Path, levels: DoneRecs, lv: LevelInfo, demo = false): boolean {
  if (!path.islands[lv.island]?.open) return false;
  return lv.idx === 1 || demo || !!levels[lv.n - 1]?.done;
}

/**
 * Where the Next button goes after level `lv`: the next level on the same island, or after the boss the
 * first unfinished level of the next open island in play order ("Coming soon" islands are skipped).
 */
export function nextAfter(path: Path, levels: DoneRecs, lv: LevelInfo): { level: LevelInfo; newIsland: boolean } | null {
  if (lv.idx < 5) {
    const l = ISLANDS[lv.island - 1].levels[lv.idx];
    if (l) return { level: l, newIsland: false };
  }
  const from = playPos(lv.island);
  for (const id of PLAY_ORDER.slice(from + 1)) {
    const l = path.islands[id].open ? ISLANDS[id - 1].levels.find((x) => !levels[x.n]?.done) : undefined;
    if (l) return { level: l, newIsland: true };
  }
  return null;
}
