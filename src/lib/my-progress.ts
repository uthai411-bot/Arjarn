// What a child sees about their own learning, gathered from School, the Botopia game and the dream-job missions.
// Worked out from the saves; nothing is stored here. Kind by design: days and stars only add up, a missed day is
// just an empty circle (no streak to lose), and low scores show as "more stars to collect", never as a mark.
import { arenaStars, dayKey, peekSave, totalStars as gameStars } from "@/lib/botopia/save";
import { totalStars as missionStars } from "@/lib/progress";
import { aiBlocked } from "@/lib/school/ai-switch";
import { findCourse } from "@/lib/school/catalog";
import { stars } from "@/lib/school/game";
import { type SchoolRecord, addDays, dueTopics, loadSchool, ymd } from "@/lib/school/progress";
import { activity, courseReports } from "@/lib/school/report";
import type { Profile } from "@/types";

export const schoolStars = (rec: SchoolRecord, course?: string) =>
  Object.entries(rec.topics)
    .filter(([id]) => !course || id === course)
    .reduce((n, [, topics]) => n + Object.values(topics).reduce((m, r) => m + stars(r), 0), 0);

/** Stars from School, the game and the missions together: the ⭐ number everywhere outside a lesson. */
export function allStars(profile: Profile) {
  const save = peekSave(profile.id);
  const school = schoolStars(loadSchool(profile.id));
  const game = save ? gameStars(save) + arenaStars(save) : 0;
  const missions = missionStars(profile);
  return { school, game, missions, total: school + game + missions };
}

/** The last 7 days, oldest first: did the child finish or study something? */
export function learnedDays(profileId: string, rec: SchoolRecord, now = new Date()): { date: Date; on: boolean }[] {
  const save = peekSave(profileId);
  const tried = new Set(activity(rec).map((e) => ymd(new Date(e.at))));
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(now, i - 6);
    const day = ymd(date);
    const studied = Object.values(rec.days?.[day] ?? {}).some((s) => s > 0);
    return { date, on: studied || tried.has(day) || !!save?.log?.[dayKey(6 - i)]?.levels.length };
  });
}

/** Subjects the child has opened and may still open, the latest first. */
export const myCourses = (profile: Profile, rec: SchoolRecord) => courseReports(rec).filter((c) => findCourse(c.id) && !aiBlocked(profile, c.id));

/** Levels where another go brings more: ones ready for review, then ones without a star. */
export function moreStars(profile: Profile, rec: SchoolRecord): { c: string; t: string; why: "review" | "again" }[] {
  const courses = myCourses(profile, rec);
  const again = courses.flatMap((c) => c.weak.map((t) => ({ c: c.id, t, why: "again" as const })));
  const review = courses.flatMap((c) => dueTopics(rec, c.id).map((t) => ({ c: c.id, t, why: "review" as const })));
  return [...again, ...review.filter((r) => !again.some((a) => a.c === r.c && a.t === r.t))];
}
