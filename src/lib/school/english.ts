// Sky Bus English settings: Thai help, the microphone ("Say it") and the age-based look.
// Parent switches live on the child's profile (profile.english, parent-only, see account/rules.ts);
// the microphone also has a device switch the learner can use any time (never synced).
import { getMode } from "@/lib/mode";
import { loadProfiles, saveProfile } from "@/lib/storage";
import { schedule as syncSoon } from "@/lib/account/sync";
import type { Profile } from "@/types";
import type { SchoolRecord } from "./progress";
import { ageGrade } from "./catalog";
import { band, type Band } from "./game";

export type ThaiHelp = "on" | "tap" | "off";

/** What a parent can set for one child on the parent page ("English"). Missing = the defaults below. */
export interface EnglishSwitch {
  /** Thai help: "on" always shows it, "tap" shows a small button, "off" hides it. Missing = automatic (by stage, age and placement). */
  thaiHelp?: ThaiHelp;
  /** The "Say it" microphone button. Missing = on. */
  mic?: boolean;
  /** Voice speed (0.7-1.2). Missing = by age. */
  speed?: number;
}

const STAGE = ["en-pre", "en-a1", "en-a2", "en-b1", "en-b2"];
/** 0 = Pre-A1 ... 4 = B2; -1 when not a ladder course. */
export const stageIndex = (courseId: string) => STAGE.indexOf(courseId);

/**
 * Thai help for a ladder level. Pre-A1 and A1: on. A2: tap to show. B1 and B2: off ("fades by B1").
 * A learner over 35 who placed at band 0-1 gets it on at every stage (parent decision 2026-12-24).
 * The parent's switch beats all of that.
 */
export function thaiHelpFor(profile: Pick<Profile, "english"> | null | undefined, rec: Pick<SchoolRecord, "placement"> | null | undefined, courseId: string): ThaiHelp {
  const forced = profile?.english?.thaiHelp;
  if (forced) return forced;
  if (rec?.placement?.thaiAll) return "on";
  const i = stageIndex(courseId);
  return i <= 1 ? "on" : i === 2 ? "tap" : "off";
}

const MIC_KEY = "ajarn.english.mic";
const MIC_NOTE_KEY = "ajarn.english.micNote";

/** The learner's own device switch for the microphone button (default on). Not synced. */
export function micDeviceOn(): boolean {
  try {
    return window.localStorage.getItem(MIC_KEY) !== "off";
  } catch {
    return true;
  }
}
export function setMicDevice(on: boolean) {
  try {
    window.localStorage.setItem(MIC_KEY, on ? "on" : "off");
  } catch {
    /* not saved */
  }
}
/** Has the learner seen and accepted the "audio goes to the browser vendor" notice on this device? */
export function micNoticeSeen(): boolean {
  try {
    return window.localStorage.getItem(MIC_NOTE_KEY) === "1";
  } catch {
    return false;
  }
}
export function setMicNoticeSeen() {
  try {
    window.localStorage.setItem(MIC_NOTE_KEY, "1");
  } catch {
    /* not saved */
  }
}

/** The "Say it" button may show: the parent has not switched it off, and the learner has not. */
export const micAllowed = (p: Pick<Profile, "english"> | null | undefined) => p?.english?.mic !== false && micDeviceOn();

/** Voice speed by age when nothing is set: slower for the youngest. */
export const defaultSpeed = (age: number) => (age <= 8 ? 0.8 : age <= 12 ? 0.9 : 1);

/** Parent area only. */
export function setEnglishSwitch(profileId: string, change: Partial<EnglishSwitch>) {
  const p = loadProfiles().find((x) => x.id === profileId);
  if (!p) return;
  const cur: EnglishSwitch = { ...p.english };
  for (const [k, v] of Object.entries(change)) {
    if (v === undefined) delete (cur as Record<string, unknown>)[k];
    else (cur as Record<string, unknown>)[k] = v;
  }
  const next: Profile = { ...p };
  if (Object.keys(cur).length) next.english = cur;
  else delete next.english;
  saveProfile(next);
  if (getMode() === "real") syncSoon(300);
}

/** Look by age (DESIGN.md section 1): little = under 9, teen = 13-17, adult = 18+; the content is the same for everyone. */
export const lookOf = (age: number): "kid" | "teen" | "adult" => (age < 13 ? "kid" : age < 18 ? "teen" : "adult");

/** The screen band of a course for this learner: ladder courses follow the learner's age (the level is the same for everyone), others the course grade. */
export const bandFor = (course: { grade: number; ladder?: boolean }, age: number): Band => band(course.ladder ? ageGrade(age) : course.grade);
