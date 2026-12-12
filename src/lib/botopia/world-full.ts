// Every island with its FULL levels, loaded all at once. For server pages and scripts only
// (verify:botopia, static page building): importing this in a client component would put ~4 MB
// of level data back into every Botopia page. Pages use world.ts (the light index + loadLevel).

import type { BotLevel } from "./levels.ts";
import { ISLAND_DEFS } from "./islands/index.ts";
import { type Island, ISLANDS as INDEX, PLAY_ORDER, READY_COUNT, makeIsland, placeLevels } from "./world.ts";

export type FullIsland = Omit<Island, "levels"> & { levels: BotLevel[] };

/** Every island with its full levels (ISLANDS[id - 1]). */
export const ISLANDS: FullIsland[] = ISLAND_DEFS.map((defs, k) => makeIsland(k, placeLevels(defs, k) as BotLevel[]));

const ready = (id: number) => INDEX[id - 1]?.levels.length === 5;
/** Every playable full level, by level number. */
export const ALL_LEVELS: BotLevel[] = ISLANDS.filter((i) => ready(i.id)).flatMap((i) => i.levels);

export function fullLevel(n: number): BotLevel | null {
  return ALL_LEVELS.find((l) => l.n === n) ?? null;
}

export { PLAY_ORDER, READY_COUNT };
