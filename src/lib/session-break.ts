// How long a child studies before the "good stopping point" note. The parent sets it per child on the parent
// page (save.motivation.breakMin; 20 by default, 0 = never). The note is a gentle suggestion only: the teacher
// always still answers the question.
//
// Only real study counts: StudyClock (mounted once in the layout) ticks while a learning page is on screen and
// the child has touched it in the last 10 minutes. A pause of 10 minutes or more is a break: counting starts again.

import { motivationOf, peekSave } from "@/lib/botopia/save";
import { storageKey } from "@/lib/mode";
import { scheduleOn } from "@/lib/schedule/events";
import { type StudyState, breakDue, currentStudy, tickStudy } from "./study-time";

export { IDLE_MS } from "./study-time";

// the device-only "ajarn.sessionStart." key (never synced); older versions kept a bare start time here, which counts as "just started"
const keyOf = (profileId: string) => storageKey(`ajarn.sessionStart.${profileId}`);

const read = (profileId: string) => currentStudy(window.localStorage.getItem(keyOf(profileId)), Date.now());
const write = (profileId: string, s: StudyState) => window.localStorage.setItem(keyOf(profileId), JSON.stringify(s));

export function recordStudy(profileId: string) {
  write(profileId, tickStudy(read(profileId), Date.now()));
}

/** Minutes before the note; Infinity when the parent switched it off. */
export function breakLimitMinutes(profileId: string): number {
  const save = peekSave(profileId);
  const m = save ? motivationOf(save).breakMin : 20;
  return m > 0 ? m : Infinity;
}

/**
 * Minutes studied without a break when the note is due, else null. Always null while a Family Schedule is on:
 * the schedule is the one timer then.
 */
export function breakMinutes(profileId: string): number | null {
  if (typeof window === "undefined" || scheduleOn()) return null;
  const s = read(profileId);
  return breakDue(s, breakLimitMinutes(profileId)) ? Math.round(s.ms / 60_000) : null;
}

export function closeBreak(profileId: string) {
  const s = read(profileId);
  write(profileId, { ...s, closed: s.ms });
}
