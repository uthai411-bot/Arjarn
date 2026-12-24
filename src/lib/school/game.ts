// Game layer for Botopia School: age bands, stars, level unlocking and favourite themes.
// Design notes (see AUTHORING.md "Stories"): progress feedback, not rewards to chase — no lives, no timers,
// no streak loss. Stars show how well a level went; levels are open unless they truly build on another.
import type { TopicResult } from "./progress";

/** How playful the screens are, by the course's grade (content level). */
export type Band = "little" | "explorer" | "agent" | "teen" | "senior";

export function band(grade: number): Band {
  if (grade <= 2) return "little";
  if (grade <= 4) return "explorer";
  if (grade <= 6) return "agent";
  if (grade <= 9) return "teen";
  return "senior";
}

/** Bands that get the picture maps, comic stories and prerequisite locks. */
export const playful = (b: Band) => b === "little" || b === "explorer" || b === "agent";

/** Lesson blocks per step inside a level (younger children get shorter steps). */
export const chunkSize = (b: Band) => (b === "little" ? 2 : b === "explorer" ? 3 : b === "agent" ? 4 : 99);

/** 0–3 stars from a practice result (share right first time). */
export function stars(r: TopicResult | undefined): number {
  if (!r) return 0;
  if (r.via === "placement") return 1; // the placement test put the learner past this level: it counts as done, with one star
  const p = r.best[0] / r.best[1];
  return p >= 0.9 ? 3 : p >= 0.75 ? 2 : p >= 0.6 ? 1 : 0;
}

/**
 * Is a level open? Levels are open by default so a child can start with whatever they're curious about.
 * In the playful bands a level with real prerequisites (`needs`, from the course map overlay, see map.ts)
 * opens once each of them has a star. A level already played always stays open. Older bands: all open.
* A parent can switch "Open every level" on for a child (school/open-levels.ts): then every level is open.
 * Membership (account/membership.ts `can`) is checked on top of this, never instead of it.
 */
export function levelOpen(b: Band, id: string, results: Record<string, TopicResult>, needs: string[] = [], openAll = false): boolean {
  if (openAll || !playful(b) || results[id] || !needs.length) return true;
  return needs.every((n) => stars(results[n]) > 0);
}

/** The prerequisites still missing a star (empty when the level is open). */
export function missingNeeds(b: Band, id: string, results: Record<string, TopicResult>, needs: string[] = [], openAll = false): string[] {
  return levelOpen(b, id, results, needs, openAll) ? [] : needs.filter((n) => stars(results[n]) === 0);
}

/** Things a child can pick as favourites; the AI teacher retells a level's story in one of them. */
export const THEMES: { id: string; emoji: string; en: string; th: string }[] = [
  { id: "space", emoji: "🚀", en: "Space", th: "อวกาศ" },
  { id: "dinosaurs", emoji: "🦕", en: "Dinosaurs", th: "ไดโนเสาร์" },
  { id: "animals", emoji: "🐘", en: "Animals", th: "สัตว์" },
  { id: "ocean", emoji: "🐠", en: "Ocean", th: "ใต้ทะเล" },
  { id: "robots", emoji: "🤖", en: "Robots", th: "หุ่นยนต์" },
  { id: "art", emoji: "🎨", en: "Art", th: "ศิลปะ" },
  { id: "music", emoji: "🎵", en: "Music", th: "ดนตรี" },
  { id: "sport", emoji: "⚽", en: "Sport", th: "กีฬา" },
  { id: "fairy-tales", emoji: "🏰", en: "Fairy tales", th: "เทพนิยาย" },
  { id: "food", emoji: "🍜", en: "Cooking", th: "ทำอาหาร" },
  { id: "nature", emoji: "🌳", en: "Nature", th: "ธรรมชาติ" },
  { id: "detectives", emoji: "🔎", en: "Detectives", th: "นักสืบ" },
];

export const themeById = (id: string) => THEMES.find((t) => t.id === id);

/** Effort-focused praise (Mueller & Dweck): praise the strategy, never "clever". */
export function praise(p: number, th: boolean): string {
  if (p >= 0.9) return th ? "ตั้งใจคิดทีละขั้น เยี่ยมมาก!" : "You thought it through step by step. Brilliant effort!";
  if (p >= 0.6) return th ? "พยายามได้ดีมาก! ลองอีกรอบเพื่อเก็บดาวเพิ่มได้นะ" : "Great effort! Play again any time to earn more stars.";
  return th ? "ทุกครั้งที่ลอง สมองแข็งแรงขึ้น อ่านอีกรอบแล้วลองใหม่นะ" : "Every try makes your brain stronger. Look at the lesson again, then have another go.";
}
