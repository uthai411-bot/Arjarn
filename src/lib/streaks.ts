import { Profile } from "@/types";
import { completionDates } from "@/lib/progress";

function toDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Consecutive-day streak ending today or yesterday (a day counts if >= 1
 * mission was completed that day). Breaks as soon as a gap is found.
 */
export function currentStreak(profile: Profile): number {
  const days = new Set(completionDates(profile));
  if (days.size === 0) return 0;

  const today = new Date();
  const todayKey = toDateOnly(today);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = toDateOnly(yesterday);

  // Streak is only "alive" if today or yesterday had activity.
  if (!days.has(todayKey) && !days.has(yesterdayKey)) return 0;

  let streak = 0;
  const cursor = days.has(todayKey) ? new Date(today) : new Date(yesterday);
  for (;;) {
    const key = toDateOnly(cursor);
    if (!days.has(key)) break;
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
