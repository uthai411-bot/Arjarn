// Botopia School catalog: every course from Grade 1 to Grade 12, the subject teachers, and the
// grade-access rule. Small enough to ship in the bundle; course content loads from public/school/.
import type { Family, Track } from "./types";

export interface Teacher {
  family: Family;
  name: string;
  /** English name, when `name` is Thai (shown in English mode; `name` also seeds the avatar look). */
  nameEn?: string;
  emoji: string;
  /** One line on the teacher's style, also given to the AI. */
  style: string;
  color: string;
}

export const TEACHERS: Record<Family, Teacher> = {
  math: { family: "math", name: "Teacher Pip", emoji: "🦊", color: "#f2994a", style: "a cheerful fox who loves patterns and asks 'how do you know?'" },
  english: { family: "english", name: "Teacher Wren", emoji: "🐦", color: "#4f8ef7", style: "a warm songbird who loves stories, words and clear writing" },
  science: { family: "science", name: "Teacher Nova", emoji: "🐙", color: "#27ae60", style: "a curious octopus who turns every idea into a small experiment" },
  computing: { family: "computing", name: "Teacher Byte", emoji: "🤖", color: "#7c4dff", style: "a calm robot who breaks problems into small steps and tests them" },
  thai: { family: "thai", name: "ครูมะลิ", nameEn: "Teacher Mali", emoji: "🐘", color: "#e0598b", style: "a gentle elephant who teaches Thai language and literature with rhymes and stories" },
  ai: { family: "ai", name: "Teacher Echo", emoji: "🦜", color: "#f5c518", style: "a clever parrot who copies patterns very well, says 'I might be wrong, how can we check?', and never does your thinking for you" },
  social: { family: "social", name: "Teacher Atlas", emoji: "🐢", color: "#16a3a3", style: "a wise turtle who has travelled through history and around the world" },
};

export const FAMILY_ORDER: Family[] = ["math", "english", "science", "computing", "thai", "social", "ai"];

export const FAMILY_NAME: Record<Family, string> = {
  math: "Mathematics",
  english: "English",
  science: "Science",
  computing: "Computing",
  thai: "Thai",
  social: "Social Studies",
  ai: "AI",
};

/** Subject names in Thai, for Thai-mode chrome (FAMILY_NAME is the English twin). */
export const FAMILY_NAME_TH: Record<Family, string> = {
  math: "คณิตศาสตร์",
  english: "ภาษาอังกฤษ",
  science: "วิทยาศาสตร์",
  computing: "วิทยาการคำนวณ",
  thai: "ภาษาไทย",
  social: "สังคมศึกษา",
  ai: "ปัญญาประดิษฐ์ (AI)",
};
export const familyName = (f: Family, lang: "th" | "en") => (lang === "th" ? FAMILY_NAME_TH[f] : FAMILY_NAME[f]);

export const TRACKS: Record<Exclude<Track, "core">, { name: string; detail: string; detailTh?: string; emoji: string }> = {
  uk: { name: "UK", detail: "IGCSE → A-Level", emoji: "🇬🇧" },
  ib: { name: "IB", detail: "IB Diploma", emoji: "🌐" },
  us: { name: "US", detail: "High school + AP", emoji: "🇺🇸" },
  th: { name: "Thai", detail: "Science–Math programme", detailTh: "สายวิทย์–คณิต", emoji: "🇹🇭" },
};

export interface Course {
  /** "g3-math", "g11-uk-physics" */
  id: string;
  grade: number;
  family: Family;
  track: Track;
  title: string;
  /** English title of a Thai-language course (the Thai subject, the Thai-system science track). */
  titleEn?: string;
  /** Thai title of an English-language course, for Thai mode (`title` stays English: the AI teacher's prompt uses it). */
  titleTh?: string;
  /** Exam / standard label, e.g. "IGCSE 0580" or "AP Calculus AB". */
  label?: string;
  /** English label, when label is Thai. */
  labelEn?: string;
  /** Thai label, when label is English. */
  labelTh?: string;
  lang: "en" | "th";
  /**
   * The English ladder (Sky Bus English, Pre-A1 to B2): open to every age and grade, hidden from the grade shelves,
   * shown on its own "English from zero" card. `grade` is a technical value (3) that gives practice-set and lesson rules.
   */
  ladder?: boolean;
}

// Course titles follow the child's app language; exam courses (IGCSE, AP, IB …) keep their proper English name.
// The language a course is TAUGHT in is `lang`, shown as a badge on its card.
export const courseTitle = (c: Course, lang: "th" | "en") => (lang === "en" ? c.titleEn : c.titleTh) ?? c.title;
export const courseLabel = (c: Course, lang: "th" | "en") => (lang === "en" ? c.labelEn : c.labelTh) ?? c.label;
export const teacherName = (t: Teacher, lang: "th" | "en") => (lang === "en" && t.nameEn ? t.nameEn : t.name);
export const trackDetail = (k: Exclude<Track, "core">, lang: "th" | "en") => (lang === "th" && TRACKS[k].detailTh ? TRACKS[k].detailTh! : TRACKS[k].detail);

/** Thai grade name: 1–6 ป.1–ป.6, 7–12 ม.1–ม.6. */
export const thaiGrade = (g: number) => (g <= 6 ? `ป.${g}` : `ม.${g - 6}`);
/** The grade in the reader's language: "ป.3" in Thai, "Grade 3" in English. */
export const gradeLabel = (g: number, lang: "th" | "en") => (lang === "th" ? thaiGrade(g) : `Grade ${g}`);
/** UK year group for a grade (ป.1 = Year 2). */
export const ukYear = (g: number) => g + 1;

const thaiTitle = (grade: number) => `ภาษาไทย ${thaiGrade(grade)}`;
const coreLabelTh = (grade: number) => `หลักสูตรแกนกลางฯ ${thaiGrade(grade)}`;

const AI_LABEL_TH = "รู้จัก ใช้ และสร้าง AI";

function core(grade: number): Course[] {
  const label = grade <= 8 ? `UK Year ${ukYear(grade)}` : "IGCSE year 1";
  // The AI subject starts in Grade 3 (Grades 10–12 use the shared course from sharedUpper).
  const list = FAMILY_ORDER.filter((family) => family !== "ai" || grade >= 3).map((family) => ({
    id: `g${grade}-${family}`,
    grade,
    family,
    track: "core" as Track,
    title: family === "thai" ? thaiTitle(grade) : `${FAMILY_NAME[family]} · Grade ${grade}`,
    titleEn: family === "thai" ? `Thai Language · Grade ${grade}` : undefined,
    titleTh: family === "thai" ? undefined : `${FAMILY_NAME_TH[family]} ${thaiGrade(grade)}`,
    labelTh: family === "ai" ? AI_LABEL_TH : undefined,
    label: family === "thai" || family === "social" ? coreLabelTh(grade) : family === "ai" ? "AI literacy and building" : label,
    labelEn: family === "thai" || family === "social" ? `Thai core curriculum · Grade ${grade}` : undefined,
    lang: family === "thai" ? "th" : "en",
  })) as Course[];
  return grade >= 3 ? [...list, aiThai(grade)] : list;
}

/** The AI subject taught in Thai (the English one stays as it is; a child follows whichever suits them). */
function aiThai(grade: number): Course {
  return { id: `g${grade}-ai-th`, grade, family: "ai", track: "core", title: `ปัญญาประดิษฐ์ (AI) ${thaiGrade(grade)}`, titleEn: `AI in Thai · Grade ${grade}`, label: "AI ฉบับภาษาไทย", labelEn: "AI, Thai edition", lang: "th" };
}

function c(grade: number, track: Track, slug: string, family: Family, title: string, label?: string): Course {
  return { id: `g${grade}-${track}-${slug}`, grade, family, track, title, label, lang: "en" };
}

/** A Thai-system (สสวท.) course: taught in Thai, with an English title for English mode. */
function courseTh(grade: number, slug: string, family: Family, titleTh: string, titleEn: string): Course {
  const m = `ม.${grade - 6}`;
  return { id: `g${grade}-th-${slug}`, grade, family, track: "th", title: `${titleTh} ${m}`, titleEn: `${titleEn} (Thai ${m.replace("ม.", "M.")})`, label: `สสวท. ${m}`, labelEn: `IPST ${m.replace("ม.", "M.")}`, lang: "th" };
}

/** Thai language and Social Studies stay shared at grades 10–12, whatever system a child follows. */
function sharedUpper(grade: number): Course[] {
  return [
    { id: `g${grade}-thai`, grade, family: "thai", track: "core", title: thaiTitle(grade), titleEn: `Thai Language · Grade ${grade}`, label: "หลักสูตรแกนกลางฯ", labelEn: "Thai core curriculum", lang: "th" },
    { id: `g${grade}-social`, grade, family: "social", track: "core", title: `Social Studies · Grade ${grade}`, titleTh: `${FAMILY_NAME_TH.social} ${thaiGrade(grade)}`, label: `Thai core curriculum · Grade ${grade}`, labelTh: coreLabelTh(grade), lang: "en" },
    { id: `g${grade}-ai`, grade, family: "ai", track: "core", title: `AI · Grade ${grade}`, titleTh: `${FAMILY_NAME_TH.ai} ${thaiGrade(grade)}`, label: "AI literacy and building", labelTh: AI_LABEL_TH, lang: "en" },
    aiThai(grade),
  ];
}

const UPPER: Course[] = [
  // Grade 10 (ม.4, UK Year 11): IGCSE exam year / US Grade 10 / Thai ม.4. IB starts in Grade 11.
  c(10, "uk", "math", "math", "IGCSE Mathematics (Extended)", "IGCSE 0580"),
  c(10, "uk", "addmath", "math", "IGCSE Additional Mathematics", "IGCSE 0606"),
  c(10, "uk", "english", "english", "IGCSE First Language English", "IGCSE 0500"),
  c(10, "uk", "literature", "english", "IGCSE Literature in English", "IGCSE 0475"),
  c(10, "uk", "biology", "science", "IGCSE Biology", "IGCSE 0610"),
  c(10, "uk", "chemistry", "science", "IGCSE Chemistry", "IGCSE 0620"),
  c(10, "uk", "physics", "science", "IGCSE Physics", "IGCSE 0625"),
  c(10, "uk", "cs", "computing", "IGCSE Computer Science", "IGCSE 0478"),
  c(10, "us", "algebra2", "math", "Algebra II", "US Grade 10"),
  c(10, "us", "english", "english", "English 10", "US Grade 10"),
  c(10, "us", "chemistry", "science", "Chemistry", "US Grade 10"),
  c(10, "us", "csp", "computing", "AP Computer Science Principles", "AP CSP"),
  c(10, "us", "world", "social", "AP World History: Modern", "AP World"),
  courseTh(10, "math", "math", "คณิตศาสตร์เพิ่มเติม", "Additional Mathematics"),
  courseTh(10, "physics", "science", "ฟิสิกส์", "Physics"),
  courseTh(10, "chemistry", "science", "เคมี", "Chemistry"),
  courseTh(10, "biology", "science", "ชีววิทยา", "Biology"),
  ...sharedUpper(10),
  // Grade 11 (ม.5, UK Year 12): AS level / IB DP year 1 / AP / Thai ม.5
  c(11, "uk", "math", "math", "A-Level Mathematics (AS)", "A-Level"),
  c(11, "uk", "furthermath", "math", "A-Level Further Mathematics (AS)", "A-Level"),
  c(11, "uk", "physics", "science", "A-Level Physics (AS)", "A-Level"),
  c(11, "uk", "chemistry", "science", "A-Level Chemistry (AS)", "A-Level"),
  c(11, "uk", "biology", "science", "A-Level Biology (AS)", "A-Level"),
  c(11, "uk", "cs", "computing", "A-Level Computer Science (AS)", "A-Level"),
  c(11, "uk", "economics", "social", "A-Level Economics (AS)", "A-Level"),
  c(11, "uk", "literature", "english", "A-Level English Literature (AS)", "A-Level"),
  c(11, "ib", "math", "math", "Mathematics: Analysis & Approaches HL · DP1", "IB DP"),
  c(11, "ib", "physics", "science", "Physics HL · DP1", "IB DP"),
  c(11, "ib", "chemistry", "science", "Chemistry HL · DP1", "IB DP"),
  c(11, "ib", "biology", "science", "Biology HL · DP1", "IB DP"),
  c(11, "ib", "cs", "computing", "Computer Science · DP1", "IB DP"),
  c(11, "ib", "economics", "social", "Economics · DP1", "IB DP"),
  c(11, "ib", "english", "english", "English A: Language & Literature · DP1", "IB DP"),
  c(11, "ib", "tok", "social", "Theory of Knowledge · DP1", "IB DP core"),
  c(11, "us", "calcab", "math", "AP Calculus AB", "AP"),
  c(11, "us", "physics1", "science", "AP Physics 1", "AP"),
  c(11, "us", "chemistry", "science", "AP Chemistry", "AP"),
  c(11, "us", "englang", "english", "AP English Language & Composition", "AP"),
  c(11, "us", "csa", "computing", "AP Computer Science A", "AP"),
  c(11, "us", "ushistory", "social", "AP US History", "AP"),
  courseTh(11, "math", "math", "คณิตศาสตร์เพิ่มเติม", "Additional Mathematics"),
  courseTh(11, "physics", "science", "ฟิสิกส์", "Physics"),
  courseTh(11, "chemistry", "science", "เคมี", "Chemistry"),
  courseTh(11, "biology", "science", "ชีววิทยา", "Biology"),
  ...sharedUpper(11),
  // Grade 12 (ม.6, UK Year 13): A2 / IB DP year 2 / AP / Thai ม.6
  c(12, "uk", "math", "math", "A-Level Mathematics (A2)", "A-Level"),
  c(12, "uk", "furthermath", "math", "A-Level Further Mathematics (A2)", "A-Level"),
  c(12, "uk", "physics", "science", "A-Level Physics (A2)", "A-Level"),
  c(12, "uk", "chemistry", "science", "A-Level Chemistry (A2)", "A-Level"),
  c(12, "uk", "biology", "science", "A-Level Biology (A2)", "A-Level"),
  c(12, "uk", "cs", "computing", "A-Level Computer Science (A2)", "A-Level"),
  c(12, "uk", "economics", "social", "A-Level Economics (A2)", "A-Level"),
  c(12, "uk", "literature", "english", "A-Level English Literature (A2)", "A-Level"),
  c(12, "ib", "math", "math", "Mathematics: Analysis & Approaches HL · DP2", "IB DP"),
  c(12, "ib", "physics", "science", "Physics HL · DP2", "IB DP"),
  c(12, "ib", "chemistry", "science", "Chemistry HL · DP2", "IB DP"),
  c(12, "ib", "biology", "science", "Biology HL · DP2", "IB DP"),
  c(12, "ib", "cs", "computing", "Computer Science · DP2", "IB DP"),
  c(12, "ib", "economics", "social", "Economics · DP2", "IB DP"),
  c(12, "ib", "english", "english", "English A: Language & Literature · DP2", "IB DP"),
  c(12, "ib", "tok", "social", "Theory of Knowledge · DP2 + Extended Essay", "IB DP core"),
  c(12, "us", "calcbc", "math", "AP Calculus BC", "AP"),
  c(12, "us", "stats", "math", "AP Statistics", "AP"),
  c(12, "us", "physicsc", "science", "AP Physics C: Mechanics", "AP"),
  c(12, "us", "biology", "science", "AP Biology", "AP"),
  c(12, "us", "englit", "english", "AP English Literature & Composition", "AP"),
  c(12, "us", "macro", "social", "AP Macroeconomics", "AP"),
  courseTh(12, "math", "math", "คณิตศาสตร์เพิ่มเติม", "Additional Mathematics"),
  courseTh(12, "physics", "science", "ฟิสิกส์", "Physics"),
  courseTh(12, "chemistry", "science", "เคมี", "Chemistry"),
  courseTh(12, "biology", "science", "ชีววิทยา", "Biology"),
  ...sharedUpper(12),
];

/** Sky Bus English: one ladder for every age. Levels per course: 30, 60, 60, 60, 60 (6 or 12 units of 5). */
export const LADDER: Course[] = [
  { id: "en-pre", stage: "Pre-A1", name: "Hello", th: "สวัสดี" },
  { id: "en-a1", stage: "A1", name: "Traveller", th: "นักเดินทาง" },
  { id: "en-a2", stage: "A2", name: "Explorer", th: "นักสำรวจ" },
  { id: "en-b1", stage: "B1", name: "Speaker", th: "นักพูด" },
  { id: "en-b2", stage: "B2", name: "Fluent", th: "คล่องแคล่ว" },
].map((s) => ({
  id: s.id,
  grade: 3,
  family: "english" as Family,
  track: "core" as Track,
  title: `Sky Bus English ${s.stage} · ${s.name}`,
  titleEn: `Sky Bus English ${s.stage} · ${s.name}`,
  label: `ภาษาอังกฤษตั้งแต่ศูนย์ · ${s.stage} ${s.th}`,
  labelEn: `English from zero · ${s.stage} ${s.name}`,
  lang: "en" as const,
  ladder: true,
}));

export const COURSES: Course[] = [...Array.from({ length: 9 }, (_, i) => core(i + 1)).flat(), ...UPPER, ...LADDER];

export const isLadder = (id: string) => LADDER.some((c) => c.id === id);
/** Ladder stages in order, with the CEFR-style stage label ("Pre-A1" ... "B2"). */
export const LADDER_STAGES = [
  { id: "en-pre", stage: "Pre-A1", levels: 30 },
  { id: "en-a1", stage: "A1", levels: 60 },
  { id: "en-a2", stage: "A2", levels: 60 },
  { id: "en-b1", stage: "B1", levels: 60 },
  { id: "en-b2", stage: "B2", levels: 60 },
];

export const findCourse = (id: string) => COURSES.find((c) => c.id === id) ?? null;
export const coursesOf = (grade: number, track?: Track) =>
  COURSES.filter((c) => !c.ladder && c.grade === grade && (grade < 10 || !track || c.track === track || c.track === "core"));
export const tracksAt = (grade: number): Exclude<Track, "core">[] =>
  grade < 10 ? [] : grade === 10 ? ["uk", "us", "th"] : ["uk", "ib", "us", "th"];

/**
 * The Grade 10–12 system on the shelf: the one the child chose; before a choice, the Thai system in Thai mode and UK in
 * English mode. A child who already started UK courses without choosing keeps them.
 */
export function trackFor(grade: number, rec: { track?: Track; topics: Record<string, unknown> }, lang: "en" | "th"): Exclude<Track, "core"> | undefined {
  const tracks = tracksAt(grade);
  const chosen = tracks.find((k) => k === rec.track);
  if (chosen || !tracks.length) return chosen;
  const started = Object.keys(rec.topics).some((id) => /^g1[0-2]-uk-/.test(id));
  return lang === "th" && !started ? "th" : tracks[0];
}

export const GRADES = Array.from({ length: 12 }, (_, i) => i + 1);

/** The grade a child of this age is in (ป.1 at 6). Under-6s start at Grade 1. */
export const ageGrade = (age: number) => Math.min(12, Math.max(1, age - 5));

export const SCHOOL_HREF = "/school";
export const courseHref = (id: string) => `/school/${id}`;
// All levels of a course share one page (keeps the static site well under the hosting file limit).
export const playHref = (course: string) => `/school/${course}/play`;
export const topicHref = (course: string, topic: string) => `${playHref(course)}#${topic}`;
export const checkHref = (course: string) => `/school/${course}/check`;
export const courseFile = (id: string) => `/school/${id}.json`;

/** Check-test pass mark. */
export const PASS = 0.8;

/** One edition of the AI subject at a time. Grades 3–9 follow the child's app language (the TH/EN button);
 *  Grades 10–12 follow the system: Thai system → Thai edition, UK/US/IB → English. */
export function aiInThai(grade: number, track: Track | undefined, lang: "en" | "th"): boolean {
  return grade >= 10 ? track === "th" : lang === "th";
}

/** "g5-ai" ↔ "g5-ai-th" */
export function otherAiEdition(id: string): string {
  return id.endsWith("-ai-th") ? id.slice(0, -3) : `${id}-th`;
}
