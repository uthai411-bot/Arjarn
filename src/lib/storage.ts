import { CareerId, Profile } from "@/types";

const PROFILES_KEY = "ajarn.profiles";
const ACTIVE_KEY = "ajarn.activeProfileId";

function seedProfiles(): Profile[] {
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
  const raw = window.localStorage.getItem(PROFILES_KEY);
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
  window.localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
}

export function saveProfile(updated: Profile): void {
  const profiles = loadProfiles();
  const next = profiles.map((p) => (p.id === updated.id ? updated : p));
  saveProfiles(next);
}

export function getActiveProfileId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACTIVE_KEY);
}

export function setActiveProfileId(id: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACTIVE_KEY, id);
}

export function getActiveProfile(): Profile | null {
  const id = getActiveProfileId();
  if (!id) return null;
  return loadProfiles().find((p) => p.id === id) ?? null;
}
