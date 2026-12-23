import type { PrepIndex, PrepQuestion, PrepSet, PrepTopic, Subject } from "./types";

export type Track = "regular" | "ep";

export interface SubjectInfo {
  id: Subject;
  /** Regular Thai-curriculum entrance exam, or the English Program (EP) exam. */
  track: Track;
  /** UI language of this subject's pages (EP pages are entirely in English). */
  lang: "th" | "en";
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
    track: "regular",
    lang: "th",
    emoji: "🧮",
    title: { th: "คณิตศาสตร์", en: "Mathematics" },
    blurb: { th: "จำนวน เศษส่วน ทศนิยม ร้อยละ เรขาคณิต โจทย์ปัญหา", en: "Numbers, fractions, percent, geometry, word problems" },
    labels: ["ก", "ข", "ค", "ง"],
    color: "#2563EB",
    tint: "#DBEAFE",
  },
  {
    id: "science",
    track: "regular",
    lang: "th",
    emoji: "🔬",
    title: { th: "วิทยาศาสตร์", en: "Science" },
    blurb: { th: "สิ่งมีชีวิต สาร แรง พลังงาน โลกและอวกาศ การทดลอง", en: "Living things, matter, forces, energy, Earth & space" },
    labels: ["ก", "ข", "ค", "ง"],
    color: "#059669",
    tint: "#D1FAE5",
  },
  {
    id: "english",
    track: "regular",
    lang: "th",
    emoji: "🔤",
    title: { th: "ภาษาอังกฤษ", en: "English" },
    blurb: { th: "ไวยากรณ์ คำศัพท์ บทสนทนา การอ่าน", en: "Grammar, vocabulary, conversation, reading" },
    labels: ["A", "B", "C", "D"],
    color: "#DB2777",
    tint: "#FCE7F3",
  },
  {
    id: "ep-math",
    track: "ep",
    lang: "en",
    emoji: "📐",
    title: { th: "คณิตศาสตร์ (EP)", en: "Mathematics (EP)" },
    blurb: { th: "คณิตศาสตร์ภาษาอังกฤษ จำนวน เศษส่วน เรขาคณิต โจทย์ปัญหา", en: "Numbers, fractions, percent, geometry and word problems, all in English" },
    labels: ["A", "B", "C", "D"],
    color: "#EA580C",
    tint: "#FFEDD5",
  },
  {
    id: "ep-science",
    track: "ep",
    lang: "en",
    emoji: "🧪",
    title: { th: "วิทยาศาสตร์ (EP)", en: "Science (EP)" },
    blurb: { th: "วิทยาศาสตร์ภาษาอังกฤษ สิ่งมีชีวิต สาร แรง พลังงาน การทดลอง", en: "Living things, materials, forces, energy, Earth & space and experiments, in English" },
    labels: ["A", "B", "C", "D"],
    color: "#0891B2",
    tint: "#CFFAFE",
  },
  {
    id: "ep-english",
    track: "ep",
    lang: "en",
    emoji: "📚",
    title: { th: "ภาษาอังกฤษ (EP)", en: "English (EP)" },
    blurb: { th: "ภาษาอังกฤษระดับ EP ไวยากรณ์ คำศัพท์ การอ่าน การเขียน", en: "Grammar, vocabulary, reading comprehension and writing skills at EP level" },
    labels: ["A", "B", "C", "D"],
    color: "#7C3AED",
    tint: "#EDE9FE",
  },
];

/** The subjects of one track, in display order. */
export function subjectsByTrack(track: Track): SubjectInfo[] {
  return SUBJECTS.filter((s) => s.track === track);
}

export const PREP_HREF = "/prep";
export const subjectHref = (s: Subject) => `/prep/${s}`;
export const setHref = (s: Subject, n: number) => `/prep/${s}/set/${n}`;
export const lessonHref = (s: Subject, topic: string) => `/prep/${s}/lesson/${topic}`;

export function findSubject(id: string): SubjectInfo | null {
  return SUBJECTS.find((s) => s.id === id) ?? null;
}

export const setId = (s: Subject, n: number) => `${s}-${String(n).padStart(3, "0")}`;

/**
 * Splits an attempts key like "ep-english-007" into its subject and set number.
 * Subject ids contain dashes, so match on the trailing number, never split on "-".
 */
export function parseSetId(id: string): { subject: SubjectInfo; number: number } | null {
  const m = /^(.+)-(\d+)$/.exec(id);
  const subject = m ? findSubject(m[1]) : null;
  return m && subject ? { subject, number: Number(m[2]) } : null;
}

/** Whether an attempts key belongs to this subject ("english-…" never matches "ep-english-…"). */
export const isSetOf = (id: string, s: Subject) => parseSetId(id)?.subject.id === s;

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
// The Cloudflare build (scripts/cf-build.mjs) merges each subject's set-NNN.json files into a few
// bundles of `size` sets (sets-01.json holds sets 1..size, and so on; each bundle stays under ~300 KB)
// and tells the pages here. Unset (next dev): one file per set, as authored in public/prep.
const BUNDLE_SIZE: Record<string, number> = (() => {
  try {
    return JSON.parse(process.env.NEXT_PUBLIC_PREP_BUNDLES || "{}") as Record<string, number>;
  } catch {
    return {};
  }
})();
const bundles = new Map<string, Promise<Record<string, PrepSet> | null>>();

export async function loadSet(s: Subject, n: number): Promise<PrepSet | null> {
  const size = BUNDLE_SIZE[s];
  if (!size || size < 2) return getJson<PrepSet>(setFile(s, n));
  const url = `/prep/${s}/sets-${String(Math.floor((n - 1) / size) + 1).padStart(2, "0")}.json`;
  let p = bundles.get(url);
  if (!p) {
    p = getJson<Record<string, PrepSet>>(url).then((b) => {
      if (!b) bundles.delete(url); // offline: try again next time
      return b;
    });
    bundles.set(url, p);
  }
  return (await p)?.[String(n)] ?? null;
}

/** Level names and colours. Pages show the name via prepText(lang).levelName (EP names differ). */
export const LEVEL_LABEL: Record<1 | 2 | 3 | 4 | 5, { th: string; en: string; color: string }> = {
  1: { th: "อุ่นเครื่อง", en: "Warm-up", color: "#16A34A" },
  2: { th: "มาตรฐานสาธิต", en: "Satit standard", color: "#2563EB" },
  3: { th: "ท้าทาย", en: "Challenge", color: "#9333EA" },
  4: { th: "โอลิมปิก", en: "Olympiad", color: "#BE123C" },
  5: { th: "O-NET ป.6 จำลอง", en: "O-NET P6 mock", color: "#0F766E" },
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
