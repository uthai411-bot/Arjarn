import { CareerId, Profile } from "@/types";
import { getMode, storageKey } from "@/lib/mode";
import { scheduleOn } from "@/lib/schedule/events";

const PROFILES_KEY = "ajarn.profiles";
const ACTIVE_KEY = "ajarn.activeProfileId";
const SESSION_START_PREFIX = "ajarn.sessionStart.";

export function seedProfiles(): Profile[] {
  const now = new Date().toISOString();
  const seed: Array<[string, string, number, CareerId]> = [
    ["น้องบีม", "🦁", 5, "doctor"],
    ["น้องฟ้าใส", "🦊", 7, "it_engineer"],
    ["น้องไผ่", "🐼", 10, "it_engineer"],
    ["น้องเต๋า", "🐯", 12, "doctor"],
  ];
  return seed.map(([name, avatarEmoji, age, career], i) => ({
    id: `profile-${i + 1}`,
    name,
    avatarEmoji,
    age,
    career,
    language: "th",
    progress: {},
    createdAt: now,
  }));
}

export function loadProfiles(): Profile[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(storageKey(PROFILES_KEY));
  // real mode: the profiles are the signed-in family's children (src/lib/account/client.ts applyMe);
  // only demo mode makes up sample children
  if (getMode() === "real") {
    try {
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? (list as Profile[]) : [];
    } catch {
      return [];
    }
  }
  if (getMode() === "guest") {
    // guest: only the learner made on the English page, never the sample children
    try {
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? (list as Profile[]) : [];
    } catch {
      return [];
    }
  }
  if (!raw) {
    const seeded = seedProfiles();
    saveProfiles(seeded);
    return seeded;
  }
  try {
    return JSON.parse(raw) as Profile[];
  } catch {
    const seeded = seedProfiles();
    saveProfiles(seeded);
    return seeded;
  }
}

export function saveProfiles(profiles: Profile[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(storageKey(PROFILES_KEY), JSON.stringify(profiles));
}

export function saveProfile(updated: Profile): void {
  const profiles = loadProfiles();
  const next = profiles.map((p) => (p.id === updated.id ? updated : p));
  saveProfiles(next);
}

export function resetProfileProgress(profileId: string): void {
  const profiles = loadProfiles();
  const next = profiles.map((p) => (p.id === profileId ? { ...p, progress: {} } : p));
  saveProfiles(next);
}

export function getActiveProfileId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(storageKey(ACTIVE_KEY));
}

export function setActiveProfileId(id: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(storageKey(ACTIVE_KEY), id);
  window.localStorage.setItem(storageKey(SESSION_START_PREFIX + id), Date.now().toString());
}

export function getActiveProfile(): Profile | null {
  const id = getActiveProfileId();
  if (!id) return null;
  return loadProfiles().find((p) => p.id === id) ?? null;
}

/**
 * Minutes since this profile's play session started (set when the profile was picked), for the gentle
 * ~20-minute "good stopping point". 0 while a Family Schedule is on: the schedule is the one timer then.
 */
export function getSessionMinutesElapsed(profileId: string): number {
  if (typeof window === "undefined" || scheduleOn()) return 0;
  const raw = window.localStorage.getItem(storageKey(SESSION_START_PREFIX + profileId));
  if (!raw) return 0;
  return (Date.now() - Number(raw)) / 60000;
}
