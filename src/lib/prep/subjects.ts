import type { PrepIndex, PrepQuestion, PrepSet, PrepTopic, Subject } from "./types";

export interface SubjectInfo {
  id: Subject;
  emoji: string;
  title: { th: string; en: string };
  blurb: { th: string; en: string };
  /** Option labels shown before each choice. */
  labels: [string, string, string, string];
  color: string;
  tint: string;
}

export const SUBJECTS: SubjectInfo[] = [
  {
    id: "math",
    emoji: "🧮",
    title: { th: "คณิตศาสตร์", en: "Mathematics" },
    blurb: { th: "จำนวน เศษส่วน ทศนิยม ร้อยละ เรขาคณิต โจทย์ปัญหา", en: "Numbers, fractions, percent, geometry, word problems" },
    labels: ["ก", "ข", "ค", "ง"],
    color: "#2563EB",
    tint: "#DBEAFE",
  },
  {
    id: "science",
    emoji: "🔬",
    title: { th: "วิทยาศาสตร์", en: "Science" },
    blurb: { th: "สิ่งมีชีวิต สาร แรง พลังงาน โลกและอวกาศ การทดลอง", en: "Living things, matter, forces, energy, Earth & space" },
    labels: ["ก", "ข", "ค", "ง"],
    color: "#059669",
    tint: "#D1FAE5",
  },
  {
    id: "english",
    emoji: "🔤",
    title: { th: "ภาษาอังกฤษ", en: "English" },
    blurb: { th: "ไวยากรณ์ คำศัพท์ บทสนทนา การอ่าน", en: "Grammar, vocabulary, conversation, reading" },
    labels: ["A", "B", "C", "D"],
    color: "#DB2777",
    tint: "#FCE7F3",
  },
];

export const PREP_HREF = "/prep";
export const subjectHref = (s: Subject) => `/prep/${s}`;
export const setHref = (s: Subject, n: number) => `/prep/${s}/set/${n}`;
export const lessonHref = (s: Subject, topic: string) => `/prep/${s}/lesson/${topic}`;

export function findSubject(id: string): SubjectInfo | null {
  return SUBJECTS.find((s) => s.id === id) ?? null;
}

export const setId = (s: Subject, n: number) => `${s}-${String(n).padStart(3, "0")}`;
const setFile = (s: Subject, n: number) => `/prep/${s}/set-${String(n).padStart(3, "0")}.json`;

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export const loadIndex = (s: Subject) => getJson<PrepIndex>(`/prep/${s}/index.json`);
export const loadTopics = (s: Subject) => getJson<PrepTopic[]>(`/prep/${s}/topics.json`);
export const loadSet = (s: Subject, n: number) => getJson<PrepSet>(setFile(s, n));

export const LEVEL_LABEL: Record<1 | 2 | 3, { th: string; en: string; color: string }> = {
  1: { th: "อุ่นเครื่อง", en: "Warm-up", color: "#16A34A" },
  2: { th: "มาตรฐานสาธิต", en: "Satit standard", color: "#2563EB" },
  3: { th: "ท้าทาย", en: "Challenge", color: "#9333EA" },
};

// ---------- answer checking ----------

/** Parses "3", "-2.5", "3/4", "2 3/4" and Thai/English digit groupings like "1,200". */
export function parseNumber(raw: string): number | null {
  const s = raw.trim().replace(/,/g, "").replace(/\s+/g, " ");
  if (!s) return null;
  const mixed = /^(-?\d+) (\d+)\/(\d+)$/.exec(s);
  if (mixed) {
    const whole = Number(mixed[1]);
    const frac = Number(mixed[2]) / Number(mixed[3]);
    return whole < 0 ? whole - frac : whole + frac;
  }
  const frac = /^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(s);
  if (frac) return Number(frac[2]) === 0 ? null : Number(frac[1]) / Number(frac[2]);
  if (/^-?\d+(?:\.\d+)?$/.test(s)) return Number(s);
  return null;
}

export type Response = number | string | null;

export function isCorrect(q: PrepQuestion, r: Response): boolean {
  if (r === null || r === "") return false;
  if (q.kind === "choice") return r === q.answer;
  const want = parseNumber(q.answer);
  const got = parseNumber(String(r));
  if (want === null || got === null) return String(r).trim() === q.answer.trim();
  return Math.abs(want - got) < 1e-9;
}
