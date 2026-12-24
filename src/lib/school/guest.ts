// Guest learner (the free English ladder without any sign-up). Everything stays in this browser:
// localStorage keys end in ".guest" (lib/mode.ts), nothing is synced, and the server refuses every /api call
// without a family session, so a guest never reaches the AI teacher, the quiz maker or the paid voice.
import { getMode, setMode } from "@/lib/mode";
import { saveProfiles, setActiveProfileId } from "@/lib/storage";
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

/** Deletes everything the guest saved in this browser. */
export function clearGuestData() {
  if (typeof window === "undefined") return;
  const ls = window.localStorage;
  for (const k of Object.keys(ls)) if (k.endsWith(".guest")) ls.removeItem(k);
  setMode("real");
}

export const isGuest = () => getMode() === "guest";
