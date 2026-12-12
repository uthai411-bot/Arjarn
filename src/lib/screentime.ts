import { DailyScreenTimeLog, Prerequisite, Profile, ScreenTimeSettings } from "@/types";
import { loadProfiles, saveProfile } from "@/lib/storage";

const SCREENTIME_LOG_PREFIX = "ajarn.screentime.";

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function logKey(profileId: string): string {
  return `${SCREENTIME_LOG_PREFIX}${profileId}.${todayKey()}`;
}

// ─── Default Settings ──────────────────────────────────────────────────────

export function defaultScreenTimeSettings(): ScreenTimeSettings {
  return {
    enabled: false,
    dailyFreeMinutes: 60,
    prerequisites: [
      {
        id: "ajarn-default",
        type: "ajarn_mission",
        label: "ทำภารกิจ Botopia 1 อัน",
        emoji: "🎓",
        requiredCount: 1,
      },
    ],
  };
}

// ─── Log Read / Write ──────────────────────────────────────────────────────

export function loadTodayLog(profileId: string): DailyScreenTimeLog {
  if (typeof window === "undefined") return emptyLog();
  const raw = window.localStorage.getItem(logKey(profileId));
  if (!raw) return emptyLog();
  try {
    return JSON.parse(raw) as DailyScreenTimeLog;
  } catch {
    return emptyLog();
  }
}

function emptyLog(): DailyScreenTimeLog {
  return {
    date: todayKey(),
    completedPrerequisiteIds: [],
    earnedMinutes: 0,
    usedMinutes: 0,
  };
}

export function saveTodayLog(profileId: string, log: DailyScreenTimeLog): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(logKey(profileId), JSON.stringify(log));
}

// ─── Prerequisite Logic ────────────────────────────────────────────────────

/** Returns IDs of prerequisites that are already done today */
export function completedPrerequisiteIds(profileId: string): string[] {
  return loadTodayLog(profileId).completedPrerequisiteIds;
}

export function markPrerequisiteDone(profileId: string, prereqId: string): void {
  const log = loadTodayLog(profileId);
  if (!log.completedPrerequisiteIds.includes(prereqId)) {
    log.completedPrerequisiteIds = [...log.completedPrerequisiteIds, prereqId];
  }
  saveTodayLog(profileId, log);
}

export function allPrerequisitesDone(
  profileId: string,
  prerequisites: Prerequisite[]
): boolean {
  const done = completedPrerequisiteIds(profileId);
  return prerequisites.every((p) => done.includes(p.id));
}

/** Count Botopia missions completed today from the profile's progress */
export function countAjarnMissionsToday(profile: Profile): number {
  const today = todayKey();
  let count = 0;
  for (const stages of Object.values(profile.progress)) {
    for (const missions of Object.values(stages)) {
      for (const m of Object.values(missions)) {
        if (m.completed && m.completedAt === today) count++;
      }
    }
  }
  return count;
}

/**
 * Auto-complete any ajarn_mission prerequisites whose requiredCount is met.
 * Call this after saving a mission result.
 */
export function syncAjarnMissionPrerequisites(profile: Profile): void {
  const settings = profile.screenTime;
  if (!settings?.enabled) return;
  const todayCount = countAjarnMissionsToday(profile);
  for (const p of settings.prerequisites) {
    if (p.type === "ajarn_mission" && todayCount >= (p.requiredCount ?? 1)) {
      markPrerequisiteDone(profile.id, p.id);
    }
  }
}

// ─── Free Time Tracking ────────────────────────────────────────────────────

export function getRemainingFreeMinutes(profileId: string, dailyFreeMinutes: number): number {
  const log = loadTodayLog(profileId);
  return Math.max(0, dailyFreeMinutes - log.usedMinutes);
}

export function recordUsedMinutes(profileId: string, minutes: number): void {
  const log = loadTodayLog(profileId);
  log.usedMinutes = log.usedMinutes + minutes;
  saveTodayLog(profileId, log);
}

// ─── Settings Persistence (stored on the Profile) ─────────────────────────

export function getScreenTimeSettings(profile: Profile): ScreenTimeSettings {
  return profile.screenTime ?? defaultScreenTimeSettings();
}

export function saveScreenTimeSettings(
  profileId: string,
  settings: ScreenTimeSettings
): void {
  const profiles = loadProfiles();
  const next = profiles.map((p) =>
    p.id === profileId ? { ...p, screenTime: settings } : p
  );
  // saveProfiles is not exported, but saveProfile is — call it per-profile
  const updated = next.find((p) => p.id === profileId);
  if (updated) saveProfile(updated);
}
