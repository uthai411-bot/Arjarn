// The AI subject switch (Botopia School, Grades 3–12): on unless a parent switched it off for this child.
// Parent-only: the server refuses a change to "@profile.aiSubject" from a child's own device (see account/rules.ts).
import { getMode } from "@/lib/mode";
import { loadProfiles, saveProfile } from "@/lib/storage";
import { schedule as syncSoon } from "@/lib/account/sync";
import type { Profile } from "@/types";
import { findCourse } from "./catalog";

export const aiAllowed = (p: Profile | null | undefined) => p?.aiSubject !== false;

/** True when this course is the AI subject and the parent has it switched off for this child. */
export const aiBlocked = (p: Profile | null | undefined, courseId: string) => findCourse(courseId)?.family === "ai" && !aiAllowed(p);

/** Parent area only. */
export function setAiAllowed(profileId: string, on: boolean) {
  const p = loadProfiles().find((x) => x.id === profileId);
  if (!p) return;
  const next: Profile = { ...p };
  if (on) delete next.aiSubject;
  else next.aiSubject = false;
  saveProfile(next);
  if (getMode() === "real") syncSoon(300);
}
