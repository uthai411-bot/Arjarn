// Course map overlays: a picture, a short label and real prerequisites per topic, kept apart from the
// course content in public/school/map/<courseId>.json (so course files and map art can change on their
// own). A course without an overlay still works: the subject's picture, the topic title, all open.
// scripts/verify-school.mjs checks every overlay (ids exist, needs point to earlier topics, no cycles).
import type { CourseContent, Family } from "./types";

/** Scenery for a unit on the explorer world map. */
export type Land =
  | "meadow" | "forest" | "jungle" | "sea" | "beach" | "river" | "island" | "mountain" | "desert"
  | "snow" | "volcano" | "space" | "sky" | "city" | "castle" | "cave" | "farm" | "garden" | "lab" | "temple";

export interface TopicArt {
  /** One emoji now; `img` (a path under /school/map/art/) can replace it later with custom sticker art. */
  icon?: string;
  img?: string;
  /** Short label under the button (≤ 22 characters), in the course language. */
  label?: string;
  /** Thai label for an English course, shown when the child's language is Thai (optional). */
  labelTh?: string;
  /** Topic ids in the same course this one truly builds on. Default: open. */
  needs?: string[];
}

export interface CourseMap {
  course: string;
  units?: Record<string, { land?: Land; icon?: string }>;
  topics: Record<string, TopicArt>;
}

/** Fallback picture per subject, for courses without an overlay. */
export const FAMILY_ICON: Record<Family, string> = {
  math: "🔢",
  english: "📖",
  science: "🔬",
  computing: "💻",
  thai: "🐘",
  social: "🌏",
  ai: "🦜",
};

export const LANDS: Land[] = [
  "meadow", "forest", "jungle", "sea", "beach", "river", "island", "mountain", "desert", "snow",
  "volcano", "space", "sky", "city", "castle", "cave", "farm", "garden", "lab", "temple",
];

/** Most characters a short label should have (counted as letters a reader sees). */
export const LABEL_MAX = 22;

const cache = new Map<string, Promise<CourseMap | null>>();

/** The course's map overlay, or null when it has none (or it can't load). */
export function loadMap(courseId: string): Promise<CourseMap | null> {
  let p = cache.get(courseId);
  if (!p) {
    p = fetch(`/school/map/${courseId}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<CourseMap>) : null))
      .then((m) => (m && typeof m === "object" && m.topics ? m : null))
      .catch(() => null);
    cache.set(courseId, p);
  }
  return p;
}

/** Prerequisites of a topic that exist in the course and come before it (anything else is ignored). */
export function needsOf(map: CourseMap | null | undefined, content: CourseContent, id: string): string[] {
  const list = map?.topics[id]?.needs ?? [];
  if (!list.length) return [];
  const ids = content.units.flatMap((u) => u.topics.map((t) => t.id));
  const at = ids.indexOf(id);
  return list.filter((n) => {
    const k = ids.indexOf(n);
    return k >= 0 && k < at;
  });
}
