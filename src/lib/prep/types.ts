// Satit (demonstration school) M.1 entrance-exam practice: content types.
// Content lives in public/prep/<subject>/ as JSON so each set loads on its own
// (about 12,000 questions in all would be far too big for one bundle).
// scripts/verify-prep.mjs checks every file against these rules.

/** Regular (Thai-curriculum) track, then the English Program (EP) track. */
export type Subject = "math" | "science" | "english" | "ep-math" | "ep-science" | "ep-english";

/**
 * Inline text format used by stems, options, passages and solution steps:
 * - `[[3/4]]` draws a stacked fraction, `[[2 3/4]]` a mixed number.
 * - `**bold**` for emphasis, `__word__` for an underlined word (English error-spotting).
 * - A newline starts a new line.
 */
export type RichText = string;

export interface PrepTable {
  header: RichText[];
  rows: RichText[][];
  caption?: RichText;
}

interface QuestionBase {
  /** Unique across the subject, e.g. "math-007-12". */
  id: string;
  /** Topic id from topics.json; links a wrong answer to its lesson. */
  topic: string;
  /** 1 = straightforward, 2 = typical exam, 3 = hard / tricky. */
  difficulty: 1 | 2 | 3;
  stem: RichText;
  /** Passage id from the set's `passages` (reading / cloze / data questions). */
  passage?: string;
  table?: PrepTable;
  /** A simple SVG drawing (shown as an image, never run as code). */
  figure?: string;
  figureAlt?: string;
  /** Level-4 sets: marks for this question (a set adds up to 100). */
  marks?: number;
  /** Up to 3 progressive hints shown after the exam (idea first, then the first step); never the answer. */
  hints?: RichText[];
  /** Worked solution, one step per entry. */
  solution: RichText[];
  /** The usual mistake and why it's wrong. */
  trap?: RichText;
  /** Science: a process-skills / data question (experiment set-up, variables, reading data). */
  process?: boolean;
  /** EP math: a multi-step (Singapore/Cambridge-style) word problem. */
  multiStep?: boolean;
  /**
   * Math only: a Python expression for the answer. The verifier evaluates it and checks it
   * equals `value`, and that `value` appears in the correct option and in no other option.
   */
  check?: string;
  value?: string;
}

export interface ChoiceQuestion extends QuestionBase {
  kind: "choice";
  /** Exactly 4 options. */
  options: [RichText, RichText, RichText, RichText];
  /** Index 0–3 of the correct option. */
  answer: 0 | 1 | 2 | 3;
}

/** Fill in a number (some schools' math papers use written answers). */
export interface NumberQuestion extends QuestionBase {
  kind: "number";
  /** The exact answer, e.g. "36", "2.5" or "3/4". Equivalent forms are accepted. */
  answer: string;
  unit?: string;
}

export type PrepQuestion = ChoiceQuestion | NumberQuestion;

export interface PrepPassage {
  id: string;
  title?: RichText;
  text: RichText;
}

export interface PrepSet {
  /** "math-007" */
  id: string;
  subject: Subject;
  /** 1–100 */
  number: number;
  /** 1 = warm-up (ป.4–5 level), 2 = standard Satit level, 3 = challenge, 4 = Olympiad stretch (sets 101+), 5 = O-NET ป.6 mock (sets 201+, grade 6). */
  level: 1 | 2 | 3 | 4 | 5;
  /** Level 4 only: the grade (4, 5 or 6) the stretch builds on. */
  grade?: 4 | 5 | 6;
  timeMinutes: number;
  passages?: PrepPassage[];
  questions: PrepQuestion[];
}

export interface LessonExample {
  question: RichText;
  steps: RichText[];
}

export interface PrepTopic {
  id: string;
  subject: Subject;
  /** The school grade the topic is usually taught in. */
  grade: 4 | 5 | 6;
  title: { th: string; en: string };
  /** Short summary points (the lesson). */
  points: RichText[];
  examples: LessonExample[];
  /** Exam tips: what the papers like to ask, common traps. */
  tips?: RichText[];
}

/** One row of public/prep/<subject>/index.json. */
export interface PrepSetSummary {
  number: number;
  level: 1 | 2 | 3 | 4 | 5;
  grade?: 4 | 5 | 6;
  questions: number;
  timeMinutes: number;
}

export interface PrepIndex {
  subject: Subject;
  sets: PrepSetSummary[];
}
