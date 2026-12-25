// Guest learner (the free English ladder without any sign-up). Everything stays in this browser:
// localStorage keys end in ".guest" (lib/mode.ts), nothing is synced, and the server refuses every /api call
// without a family session, so a guest never reaches the AI teacher, the quiz maker or the paid voice.
import { getMode, setMode } from "@/lib/mode";
import { getActiveProfile, saveProfile, saveProfiles, setActiveProfileId } from "@/lib/storage";
import type { Language, Profile } from "@/types";

export const GUEST_ID = "guest-learner";

/** Starts (or restarts) the guest learner on this device. Age is a number only: no name, no email, no birth date. */
export function startGuest(age: number, language: Language, nickname = ""): Profile {
  setMode("guest");
  const a = Math.max(5, Math.min(99, Math.round(age)));
  const p: Profile = {
    id: GUEST_ID,
    name: nickname.trim().slice(0, 20) || (language === "th" ? "ผู้เรียน" : "Learner"),
    avatarEmoji: a < 13 ? "🐦" : a < 18 ? "🎧" : "🧳",
    age: a,
    career: "it_engineer",
    language,
    progress: {},
    createdAt: new Date().toISOString(),
  };
  saveProfiles([p]);
  setActiveProfileId(p.id);
  return p;
}

/** Back to the normal sign-in (guest data stays on this device until it is deleted). */
export function leaveGuest() {
  setMode("real");
}

const SCHOOL = "ajarn.school.v1";
const schoolStore = (k: string): Record<string, { topics?: object; placement?: unknown }> => {
  try {
    return JSON.parse(window.localStorage.getItem(k) ?? "{}") ?? {};
  } catch {
    return {};
  }
};

/** A guest on this device has English progress that a new own account could take over. */
export function guestHasProgress(): boolean {
  if (typeof window === "undefined") return false;
  const r = schoolStore(`${SCHOOL}.guest`)[GUEST_ID];
  return !!r && (Object.keys(r.topics ?? {}).length > 0 || !!r.placement);
}

/** Moves the guest's School progress into the own account just signed in here (the cloud sync picks it up), then clears the guest copy. */
export function moveGuestProgress(): void {
  const id = getActiveProfile()?.id;
  const r = schoolStore(`${SCHOOL}.guest`)[GUEST_ID];
  if (!id || id === GUEST_ID || !r) return;
  const store = schoolStore(SCHOOL);
  if (Object.keys(store[id]?.topics ?? {}).length) return;
  store[id] = r;
  window.localStorage.setItem(SCHOOL, JSON.stringify(store));
  clearGuestData();
}

/** The new own account speaks the language chosen on the sign-up form. */
export function setOwnLanguage(language: Language): void {
  const p = getActiveProfile();
  if (p && p.language !== language) saveProfile({ ...p, language });
}

/** Deletes everything the guest saved in this browser. */
export function clearGuestData() {
  if (typeof window === "undefined") return;
  const ls = window.localStorage;
  for (const k of Object.keys(ls)) if (k.endsWith(".guest")) ls.removeItem(k);
  setMode("real");
}

export const isGuest = () => getMode() === "guest";
