// Small pictures of the boards a child sent to the teacher, so the parent's transcript shows what was sent.
// Kept apart from the transcripts (one value per child: "ajarn.boardthumbs.<childId>", synced like the
// child's other values) and capped, oldest pictures dropped first; the transcript text always stays.

import { storageKey } from "@/lib/mode";

const MAX_PICS = 12;
const MAX_CHARS = 450_000;

interface ThumbStore {
  order: string[];
  img: Record<string, string>;
}

const key = (childId: string) => storageKey(`ajarn.boardthumbs.${childId}`);

function load(childId: string): ThumbStore {
  try {
    const j = JSON.parse(window.localStorage.getItem(key(childId)) ?? "null") as ThumbStore | null;
    if (j && Array.isArray(j.order) && j.img && typeof j.img === "object") return j;
  } catch {
    /* unreadable: start again */
  }
  return { order: [], img: {} };
}

/** Saves a thumbnail and returns its id ("" if it could not be kept). */
export function saveThumb(childId: string, dataUrl: string): string {
  if (typeof window === "undefined" || !/^data:image\/(jpeg|webp|png);base64,/.test(dataUrl) || dataUrl.length > 90_000) return "";
  const s = load(childId);
  const id = `b${Date.now().toString(36)}`;
  s.order.push(id);
  s.img[id] = dataUrl;
  const size = () => s.order.reduce((n, k) => n + (s.img[k]?.length ?? 0), 0);
  while (s.order.length > MAX_PICS || (s.order.length > 1 && size() > MAX_CHARS)) delete s.img[s.order.shift()!];
  try {
    window.localStorage.setItem(key(childId), JSON.stringify(s));
    return id;
  } catch {
    return "";
  }
}

export function getThumb(childId: string, id: string): string | null {
  if (typeof window === "undefined" || !id) return null;
  return load(childId).img[id] ?? null;
}

// ------------------------------------------------------------------ the child's picture checks today (friendly early stop;
// the server keeps the real count)

const dayKey = (childId: string) => storageKey(`ajarn.boardchecks.${childId}`);
const today = () => new Date().toISOString().slice(0, 10);

export function checksToday(childId: string): number {
  try {
    const j = JSON.parse(window.localStorage.getItem(dayKey(childId)) ?? "null") as { day: string; n: number } | null;
    return j && j.day === today() ? j.n : 0;
  } catch {
    return 0;
  }
}

export function countCheck(childId: string) {
  try {
    window.localStorage.setItem(dayKey(childId), JSON.stringify({ day: today(), n: checksToday(childId) + 1 }));
  } catch {
    /* ignore */
  }
}
