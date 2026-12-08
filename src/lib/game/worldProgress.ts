// Prototype-only progress, kept in this browser. Real progress moves to the database (plan P0).
import { Island, levelIdOf } from "./world";

const STORAGE_KEY = "ajarn.prototype.world.v1";

export interface WorldProgress {
  /** Best stars earned per level id. */
  stars: Record<string, number>;
  /** Parent/reviewer switch: open every island and level for testing. */
  unlockAll: boolean;
}

export const EMPTY_PROGRESS: WorldProgress = { stars: {}, unlockAll: false };

export function loadWorldProgress(): WorldProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw);
    return { stars: parsed.stars ?? {}, unlockAll: Boolean(parsed.unlockAll) };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function saveWorldProgress(progress: WorldProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Storage can be unavailable (private mode); the prototype still works without it.
  }
}

export function islandStars(island: Island, stars: Record<string, number>): number {
  return island.levels.reduce((sum, _, i) => sum + (stars[levelIdOf(island, i)] ?? 0), 0);
}

/** An island opens once the previous island's boss (last level) in the same grade has been beaten. */
export function isIslandUnlocked(islands: Island[], index: number, progress: WorldProgress): boolean {
  if (index === 0 || progress.unlockAll) return true;
  const prev = islands[index - 1];
  return Boolean(progress.stars[levelIdOf(prev, prev.levels.length - 1)]);
}

/** A level opens once the previous level in the same island has any stars. */
export function isLevelUnlocked(island: Island, index: number, progress: WorldProgress): boolean {
  if (index === 0 || progress.unlockAll) return true;
  return Boolean(progress.stars[levelIdOf(island, index - 1)]);
}
