// Build Lab — item crates. A new "wave" of crates comes every half hour; what is in each crate and
// where it stands depend only on the wave (the same for every child on that wave), never on luck
// that can be bought or replayed (no loot boxes: crates are free, and every item can be found).

import { ITEMS, type ItemId, type Zone } from "./items.ts";

/** Minutes between two waves of crates. */
export const WAVE_MINUTES = 30;

/** How many crates each zone gets per wave. */
export const CRATES_PER_WAVE: Record<Exclude<Zone, "scout">, number> = { plaza: 10, park: 6, sky: 1 };

/** "2026-12-12#21": the date and the half hour. */
export function waveKey(now = new Date()): string {
  const d = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return `${d}#${Math.floor((now.getHours() * 60 + now.getMinutes()) / WAVE_MINUTES)}`;
}

/** Minutes until the next wave (for "New crates in 12 minutes"). */
export function minutesToNextWave(now = new Date()): number {
  const m = now.getHours() * 60 + now.getMinutes();
  return WAVE_MINUTES - (m % WAVE_MINUTES);
}

/** A small seeded random number generator (the same seed always gives the same numbers). */
export function seeded(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick an item for a zone, weighted by how often it is found there. */
export function rollItem(zone: Zone, r: () => number): ItemId {
  const pool = ITEMS.filter((i) => (i.found[zone] ?? 0) > 0);
  const total = pool.reduce((t, i) => t + (i.found[zone] ?? 0), 0);
  let x = r() * total;
  for (const i of pool) {
    x -= i.found[zone] ?? 0;
    if (x <= 0) return i.id;
  }
  return pool[pool.length - 1].id;
}

export interface Crate {
  id: string;
  zone: Zone;
  item: ItemId;
  count: number;
}

/** The crates of one zone on one wave (where they stand is chosen by the 3D Plaza from the same seed). */
export function cratesOf(zone: Exclude<Zone, "scout">, wave: string): Crate[] {
  const r = seeded(`${wave}/${zone}`);
  return Array.from({ length: CRATES_PER_WAVE[zone] }, (_, i) => {
    const item = rollItem(zone, r);
    // crates further away (the park, the Sky Run) hold two
    return { id: `${zone}-${i}`, zone, item, count: zone === "plaza" ? 1 : 2 };
  });
}
