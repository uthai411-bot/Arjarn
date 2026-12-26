// Botopia School: the Grade 1–12 curriculum. Content types.
// Course content lives in public/school/<courseId>.json so each course loads on its own.
// scripts/verify-school.mjs checks every file against these rules; AUTHORING.md says how to write one.

/** The six subject families. Every course belongs to one; a grade's check test in a family opens the next grade. */
export type Family = "math" | "english" | "science" | "computing" | "thai" | "social" | "ai";

/** Grades 10–12 follow one of four systems; grades 1–9 (and Thai + Social at 10–12) are shared. */
export type Track = "core" | "uk" | "ib" | "us" | "th";

/**
 * Inline text format (same as the exam-prep pages):
 * - `[[3/4]]` stacked fraction, `[[2 3/4]]` mixed number
 * - `**bold**`, `__underlined__`, `___` (3+ underscores) an answer blank
 * - a newline starts a new line
 */
export type RichText = string;

export interface Table {
  header: RichText[];
  rows: RichText[][];
  caption?: RichText;
}

export type LessonBlock =
  /** A paragraph of explanation. */
  | { type: "text"; text: RichText }
  /** A worked example, one step per entry. */
  | { type: "example"; title: RichText; steps: RichText[] }
  /** Words to know. */
  | { type: "terms"; terms: { term: RichText; meaning: RichText }[] }
  /** A short highlighted tip or common mistake. */
  | { type: "tip"; text: RichText }
  | { type: "table"; table: Table }
  /** A simple SVG drawing, shown as an image (never run as code). */
  | { type: "figure"; svg: string; alt: string }
  /** A "think about it" question the child can talk through with the subject teacher. */
  | { type: "think"; text: RichText };

interface QuestionBase {
  /** Unique within the course, e.g. "g3-math-t04-q2". */
  id: string;
  stem: RichText;
  table?: Table;
  figure?: string;
  figureAlt?: string;
  /** A gentle first hint, shown before the solution. */
  hint: RichText;
  /** Worked solution, one step per entry, ending with the answer. */
  solution: RichText[];
  /**
   * English ladder: the words a listening question speaks (a 🔊 and a slow 🐢 button on the question; the stem is NOT read).
   * Up to 200 characters, plain text (no markup). Without it nothing is spoken for the question.
   */
  audio?: string;
  /**
   * English ladder, optional: a short phrase the learner can say aloud into the microphone (the "Say it" button); the
   * browser's speech recogniser compares it with this text. Never graded, never stored.
   */
  say?: string;
  /** Math/physics: a Python expression whose value must equal `value` (checked by the verifier). */
  check?: string;
  value?: string;
}

export interface ChoiceQuestion extends QuestionBase {
  kind: "choice";
  /** 3 or 4 options. */
  options: RichText[];
  /** Index of the correct option. */
  answer: number;
}

/** Type a number; equivalent forms ("0.5", "1/2") are accepted. */
export interface NumberQuestion extends QuestionBase {
  kind: "number";
  answer: string;
  unit?: string;
}

/** Type a short word or phrase; any of `answers` is accepted (case and extra spaces ignored). */
export interface WordQuestion extends QuestionBase {
  kind: "word";
  answers: string[];
}

/**
 * Open writing (a sentence, a paragraph, a reply): the child writes in a box and ticks a checklist of what a good answer
 * contains; nothing is sent anywhere. The first try counts as right when the text has at least `minWords` words and at least
 * 80% of the checklist is ticked; a model answer is shown afterwards (and as the worked solution).
 * The answer value is "<ticks as 1/0 per checklist line>|<text>", e.g. "101|My dog is brown."
 */
export interface WriteQuestion extends QuestionBase {
  kind: "write";
  /** 3–5 things a good answer has, as "I ..." statements the child ticks. */
  checklist: RichText[];
  /** An example of a good answer, shown after the child has tried. */
  model: RichText;
  /** Fewest words that count as a real attempt (default 6). */
  minWords?: number;
}

export type Question = ChoiceQuestion | NumberQuestion | WordQuestion | WriteQuestion;

export interface Topic {
  /** "t01", "t02", ... unique within the course. */
  id: string;
  title: RichText;
  /** What the child will be able to do, 2–4 short lines. */
  goals: RichText[];
  /** The curriculum statement this topic covers, e.g. "NC Y4: recall multiplication facts up to 12 × 12". */
  standard: string;
  lesson: LessonBlock[];
  /** 5–15 practice questions, easiest first (Grade 3+ maths/science/English: 10–15; 10+ plays the whole set). */
  practice: Question[];
  /** 2 different questions for the course check test. */
  check: Question[];
  /** Short mission name shown on the level, e.g. "Catch the Moon Train". */
  quest?: string;
  /** Story that opens the level with a puzzle (hook) and solves it at the end (ending). */
  story?: { hook: StoryLine[]; ending: StoryLine[] };
  /** 1–2 surprising true facts ("Did you know?"). */
  facts?: RichText[];
  /** The story episode (2–3 minutes, game-world adventure) that opens the level; replaces story.hook. */
  episode?: StoryLine[];
  /** The cartoon class: the teacher and cast teach the topic as a conversation, with check-in questions. */
  teach?: Beat[];
  /**
   * Teacher-led class (pilot): replaces `teach` when present. One teacher explains, shows, works an example, then the child tries,
   * in 3–5 parts, each part marked with the goals (1-based, from `goals`) it teaches; the last part is the recap.
   * `teach` stays as the story-style class. Checked by verify-school.
   */
  lecture?: Beat[];
  /** "Watch and talk": a mission to look for, the level's video, quick questions, then a move break. */
  watch?: Watch;
  /** Extra practice sets after the main one: [Round 2 core, Round 3 challenge, Round 4 exam style], 10–30 questions each. */
  levels?: PracticeLevel[];
  /** Memory and exam tricks ("Trick time"): a page of the class, cards in the notes and beside the questions, and the course's trick book. */
  tricks?: Trick[];
  /** Exam coach: how to spot the question types, traps, a ten-second check and three exam-style questions to try. */
  exam?: ExamCoach;
}

/** Source and proof sums: content-review/tricks/exam/<course>/<topic>.json (scripts/tricks.mjs). */
export interface ExamCoach {
  /** What the child sees in the question, and what to do. */
  spot: { see: RichText; use: RichText }[];
  /** Mistakes that lose marks: a wrong answer and why it is wrong. */
  traps: { wrong: RichText; fix: RichText }[];
  /** A way to check the answer in about ten seconds. */
  check: RichText;
  /** Three new exam-style questions, easy to hard. `trick` is the name of the trick that helps. */
  try: { q: RichText; options: RichText[]; answer: number; steps: RichText[]; trick?: string }[];
}

/** A quick way to remember or work something out. Source and proof sums: content-review/tricks/<course>.json (scripts/tricks.mjs). */
export interface Trick {
  /** Unique in the course, e.g. "Finger Nines". */
  name: string;
  emoji: string;
  /** The short line or rhyme to remember. */
  say: RichText;
  /** Optional SVG drawing of the shape to look for, shown as an image. */
  figure?: { svg: string; alt: string };
  /** 2–4 short steps. */
  steps: RichText[];
  example: { q: RichText; steps: RichText[] };
  /** Finishes "Use it in a test when ...". */
  when: RichText;
  /** Why it works, so it is maths and not magic. */
  why: RichText;
  /** 3–6 class lines with a quick question. */
  class: Beat[];
}

/** One extra practice set of a topic. Question ids: `tNN-L2-pK`, `tNN-L3-pK`, `tNN-L4-pK`. */
export interface PracticeLevel {
  practice: Question[];
}

export interface Watch {
  /** What to look for while watching, said by a big brother / sister figure. */
  mission: RichText;
  /** 2–4 quick questions after the video. Never graded; answerable from the idea itself, not from one video's details. */
  questions: { ask: RichText; options: RichText[]; answer: number; yes: RichText; no: RichText }[];
  /** A 20-second movement game that uses the idea. */
  move: RichText;
}

/** A picture shown inside a class line. */
export type Visual =
  /** A simple SVG drawing, shown as an image (never run as code). */
  | { type: "figure"; svg: string; alt: string }
  | { type: "big"; text: RichText }
  /** Place-value blocks: hundreds squares, tens sticks, ones cubes. */
  | { type: "blocks"; h: number; t: number; o: number; label?: RichText }
  /** A number line from..to with a mark every `step`; `hops` draws jumps between the listed numbers; `names` replaces the printed numbers, one per mark (e.g. fractions). */
  | { type: "line"; from: number; to: number; step: number; hops?: number[]; names?: string[]; label?: RichText }
  | { type: "table"; table: Table }
  | { type: "emoji"; text: string; label?: RichText };

/** One beat of the cartoon class. */
export type Beat =
  /** Starts a new part of the class, e.g. "Part 1: What is a hundred?". */
  | { part: RichText; goals?: number[] }
  /** Someone speaks ("teacher", "narrator" or a cast name), optionally with a picture. */
  | { who: string; text: RichText; show?: Visual; mood?: Mood }
  /** Someone asks the child a quick question; `yes` / `no` is the teacher's reply. Never graded. */
  | { who: string; ask: RichText; options: RichText[]; answer: number; yes: RichText; no: RichText; show?: Visual; mood?: Mood };

/** How a line should sound when read aloud (otherwise worked out from the punctuation). */
export type Mood = "hype" | "excited" | "curious" | "suspense" | "calm" | "sad";

/** One line of a story: who speaks ("teacher", "narrator" or a cast name) and what they say. */
export interface StoryLine {
  who: string;
  text: RichText;
  mood?: Mood;
  show?: Visual;
}

/** A recurring story character for a course. */
export interface CastMember {
  name: string;
  /** One emoji used as the character's face. */
  emoji: string;
  /** Few words, e.g. "curious inventor, age 7". */
  role: string;
  /** Drawing hint for the cartoon avatar when the emoji does not say (e.g. 🔍). */
  look?: "girl" | "boy";
}

export interface Unit {
  id: string;
  title: RichText;
  /** Optional review (e.g. English-as-a-second-language power-up): left out of the grade check. */
  optional?: boolean;
  topics: Topic[];
}

export interface CourseContent {
  id: string;
  /** "en", or "th" for Thai-language courses. */
  lang: "en" | "th";
  intro: RichText;
  /** 2–3 recurring characters (with the subject teacher) used in the stories. */
  cast?: CastMember[];
  units: Unit[];
}
