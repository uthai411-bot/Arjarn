/**
 * Where a child is inside a level (step, and line of the class), kept for this browser tab only.
 * If the page is reloaded or the level is rebuilt (phone dropped the tab, pull to refresh, a new version loaded),
 * the child lands back where they were instead of at the start of the story.
 */
const key = (id: string) => `ajarn.pos.${id}`;

export function readPos(id: string): number | null {
  try {
    const v = window.sessionStorage.getItem(key(id));
    if (v === null) return null;
    const n = Number(v);
    return Number.isInteger(n) && n >= 0 ? n : null;
  } catch {
    return null;
  }
}

export function savePos(id: string, n: number) {
  try {
    window.sessionStorage.setItem(key(id), String(n));
  } catch {
    /* private mode: nothing to keep */
  }
}

export function clearPos(id: string) {
  try {
    window.sessionStorage.removeItem(key(id));
  } catch {
    /* ignore */
  }
}
