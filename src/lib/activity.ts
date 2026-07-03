import { storageKey } from "@/lib/mode";

const ACTIVITY_KEY_PREFIX = "ajarn.activity.";

type DailyMinutes = Record<string, number>;

function todayISODate(): string {
  return new Date().toISOString().slice(0, 10);
}

function loadDailyMinutes(profileId: string): DailyMinutes {
  if (typeof window === "undefined") return {};
  const raw = window.localStorage.getItem(storageKey(ACTIVITY_KEY_PREFIX + profileId));
  if (!raw) return {};
  try {
    return JSON.parse(raw) as DailyMinutes;
  } catch {
    return {};
  }
}

function saveDailyMinutes(profileId: string, data: DailyMinutes): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(storageKey(ACTIVITY_KEY_PREFIX + profileId), JSON.stringify(data));
}

/** Call periodically (e.g. every 30s) while a profile is actively playing. */
export function recordActivityMinutes(profileId: string, minutes: number): void {
  const data = loadDailyMinutes(profileId);
  const today = todayISODate();
  data[today] = (data[today] ?? 0) + minutes;
  saveDailyMinutes(profileId, data);
}

export function getMinutesThisWeek(profileId: string): number {
  const data = loadDailyMinutes(profileId);
  let total = 0;
  const cursor = new Date();
  for (let i = 0; i < 7; i++) {
    const key = cursor.toISOString().slice(0, 10);
    total += data[key] ?? 0;
    cursor.setDate(cursor.getDate() - 1);
  }
  return Math.round(total);
}
