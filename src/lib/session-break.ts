// How long a child studies before the "good stopping point" note. The parent sets it per child on the parent
// page (save.motivation.breakMin; 20 by default, 0 = never). The note is a gentle suggestion only: the teacher
// always still answers the question.

import { motivationOf, peekSave } from "@/lib/botopia/save";
import { getSessionMinutesElapsed } from "@/lib/storage";

/** Minutes before the note; Infinity when the parent switched it off. */
export function breakLimitMinutes(profileId: string): number {
  const save = peekSave(profileId);
  const m = save ? motivationOf(save).breakMin : 20;
  return m > 0 ? m : Infinity;
}

/** True when this child has studied past the parent's limit this session. */
export function pastBreak(profileId: string): boolean {
  return getSessionMinutesElapsed(profileId) >= breakLimitMinutes(profileId);
}
