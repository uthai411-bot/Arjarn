// Family Schedule: tiny, import-free hooks that the existing completion paths call. Safe anywhere
// (Node verify scripts, server rendering): without a window they do nothing.
import type { DoneEvent } from "./core.ts";

export const DONE_EVENT = "botopia:schedule-done";

/** A School level or a Botopia level/case/race/test was finished. The engine decides whether it counts. */
export function reportDone(ev: DoneEvent): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent<DoneEvent>(DONE_EVENT, { detail: ev }));
  } catch {
    /* very old browsers: nothing to count */
  }
}

/** A finished Botopia coding level (levels, practice, arenas, team and family levels). */
export const reportCoding = (id: string) => reportDone({ kind: "botopia", id: `botopia:${id}`, coding: true });
/** A finished Botopia case, race or build test (counts for "finish your level", not as learning). */
export const reportPlay = (id: string) => reportDone({ kind: "botopia", id: `botopia:${id}`, coding: false });

// While a Family Schedule is on for the signed-in child, the old 20-minute nudges stay quiet: the
// schedule is the one timer (set by the engine, read by Botopia's break reminder and School's soft end).
let on = false;
export const scheduleOn = () => on;
export function setScheduleOn(v: boolean) {
  on = v;
}
