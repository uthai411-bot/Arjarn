// Botopia — the islands and every level (island i, level j => n = (i-1)*5 + j).
// The 16-grade curriculum (docs/botopia-curriculum.json, generated into curriculum.ts) says which grade each
// island belongs to and the PLAY ORDER (GRADES flattened). Ids are only storage keys: the 20 original
// islands keep ids 1-20 (levels 1-100), the new ones are 21-178 in curriculum order.
// An island is "Coming soon" until it has all 5 levels: see islandReady(). Who may play what: progress.ts.
// Pages get a light index of every level (LevelInfo, islands/summary.ts). The full level data of an island
// loads only when one of its levels is played: loadLevel / loadIsland (one small file per island).
// Server code and scripts that need every full level at once use world-full.ts.

import type { BotLevel, LevelDef, LevelInfo, Theme } from "./levels.ts";
import { GRADES, ISLAND_META, type GradeId, type Strand } from "./curriculum.ts";
import { LEVEL_INFO } from "./islands/summary.ts";
import { LOAD_ISLAND } from "./islands/load.ts";

export interface Island {
  id: number;
  name: string;
  /** short grade label for the UI: "G4", "Y1" */
  grade: string;
  gradeId: GradeId;
  /** 1-based position inside its grade */
  order: number;
  theme: Theme;
  color: string;
  /** music and skills band: 1 = G1-G6, 2 = G7-G8, 3 = G9-G10, 4 = G11-G12, 5-8 = University Years 1-4 */
  world: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  /** computing topic */
  cs: string;
  /** AI and society idea */
  ai: string;
  /** the new part Nano gets for beating the boss */
  part: string;
  badge: { id: string; name: string };
  strands: Strand[];
  objectives: string[];
  /** the light index of its levels; the full levels come from loadIsland(id) */
  levels: LevelInfo[];
}

const WORLD_OF: Record<GradeId, Island["world"]> = {
  G1: 1, G2: 1, G3: 1, G4: 1, G5: 1, G6: 1, G7: 2, G8: 2, G9: 3, G10: 3, G11: 4, G12: 4, Y1: 5, Y2: 6, Y3: 7, Y4: 8,
};

/** Place an island's levels in the world: level number, island, index and the island's theme as default. */
export function placeLevels<T extends { theme?: Theme }>(defs: T[], k: number): Array<T & { n: number; island: number; idx: number }> {
  const theme = ISLAND_META[k + 1].theme;
  return defs.map((d, j) => ({ ...d, theme: d.theme ?? theme, n: k * 5 + j + 1, island: k + 1, idx: j + 1 }));
}

/** An island from its metadata and the given levels (the index here, the full levels in world-full.ts). */
export function makeIsland<L>(k: number, levels: L[]): Omit<Island, "levels"> & { levels: L[] } {
  const id = k + 1;
  const m = ISLAND_META[id];
  return {
    id,
    name: m.name,
    grade: m.grade,
    gradeId: m.grade,
    order: m.order,
    theme: m.theme,
    color: m.color,
    world: WORLD_OF[m.grade],
    cs: m.cs,
    ai: m.ai,
    part: m.part,
    badge: m.badge,
    strands: m.strands,
    objectives: m.objectives,
    levels,
  };
}

/** Every island, ordered by id (ISLANDS[id - 1]). */
export const ISLANDS: Island[] = LEVEL_INFO.map((info, k) => makeIsland(k, placeLevels(info, k) as LevelInfo[]));

/** Can this island be played? False for "Coming soon" islands (fewer than 5 levels): never open, never counted. */
export function islandReady(id: number): boolean {
  return ISLANDS[id - 1]?.levels.length === 5;
}

/** Island ids in play order: grade by grade (G1 .. G12, Y1 .. Y4), "Coming soon" islands included. */
export const PLAY_ORDER: number[] = GRADES.flatMap((g) => g.islands);
const PLAY_POS = new Map(PLAY_ORDER.map((id, k) => [id, k]));
/** Position of an island in the play order (0-based). */
export const playPos = (id: number): number => PLAY_POS.get(id) ?? -1;

/** How many islands can be played. */
export const READY_COUNT = ISLANDS.filter((i) => islandReady(i.id)).length;

/** Every playable level (only from ready islands), by level number. Level numbers stay (island - 1) * 5 + idx. */
export const ALL_LEVELS: LevelInfo[] = ISLANDS.filter((i) => islandReady(i.id)).flatMap((i) => i.levels);
/** The same levels in play order (the order the Next button walks). */
export const PLAY_LEVELS: LevelInfo[] = PLAY_ORDER.filter(islandReady).flatMap((id) => ISLANDS[id - 1].levels);
export const LEVEL_COUNT = ALL_LEVELS.length;
/** levels on the original World 1 islands (1-8) */
export const WORLD1_COUNT = 40;
/** levels that hide a golden Lost Gear (Worlds 2 and up have none) */
export const LOST_LEVELS = ALL_LEVELS.filter((l) => l.lost);

/** The index entry of a playable level (title, kind, blocks...). For the whole level: loadLevel(n). */
export function getLevel(n: number): LevelInfo | null {
  return ALL_LEVELS.find((l) => l.n === n) ?? null;
}

// full levels of the islands loaded so far, and the loads on the way
const full = new Map<number, BotLevel[]>();
const loading = new Map<number, Promise<BotLevel[]>>();

/** The full levels of an island (a small file of its own, loaded once). */
export function loadIsland(id: number): Promise<BotLevel[]> {
  const have = full.get(id);
  if (have) return Promise.resolve(have);
  let p = loading.get(id);
  if (!p) {
    const load = LOAD_ISLAND[id];
    p = (load ? load() : Promise.resolve([] as LevelDef[])).then(
      (defs) => {
        const levels = placeLevels(defs, id - 1) as BotLevel[];
        full.set(id, levels);
        loading.delete(id);
        return levels;
      },
      (err) => {
        loading.delete(id); // a failed download can be tried again
        throw err;
      },
    );
    loading.set(id, p);
  }
  return p;
}

/** The full level n, or null for a level that can't be played. */
export async function loadLevel(n: number): Promise<BotLevel | null> {
  if (!getLevel(n)) return null;
  const id = Math.floor((n - 1) / 5) + 1;
  return (await loadIsland(id)).find((l) => l.n === n) ?? null;
}

/** The full level n if its island is loaded already (no waiting), else null. */
export function loadedLevel(n: number): BotLevel | null {
  return full.get(Math.floor((n - 1) / 5) + 1)?.find((l) => l.n === n) ?? null;
}

export function islandOf(n: number): Island {
  return ISLANDS[Math.floor((n - 1) / 5)];
}

/** "Grade 4", "Uni Year 1" */
export const gradeName = (g: string): string => (g.startsWith("Y") ? `Uni Year ${g.slice(1)}` : `Grade ${g.slice(1)}`);
