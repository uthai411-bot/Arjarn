// Code levels: the learner writes real code (Python, SQL or HTML) and hidden tests judge it.
// Used from Grade 7 up. Every level is proven by scripts/verify-code-levels.mjs:
// the reference passes every test, the starter and each `wrongs` sample fail at least one,
// and the reference fits in `optimalLines`.
import type { Line } from "./robotLevels";

/** A short lesson shown before the level and on demand ("📘 Lesson"). */
export interface LearnCard {
  title: Line;
  points: Line[];
  /** Example code shown in the card (not the answer). */
  example?: string;
}

export interface HtmlCheck {
  tag: string;
  /** Exact number of matching elements; otherwise at least `minCount` (default 1). */
  count?: number;
  minCount?: number;
  /** Case-insensitive substring of the element's text. */
  text?: string;
  /** Attribute values to match; "*" = present (any value), "+" = present and not empty. */
  attr?: Record<string, string>;
  /** Tag of an ancestor the element must be inside. */
  inside?: string;
}

/** Python tests may set `pre`: Python run after the level setup and before the learner's
 *  code, for this test only (e.g. different starting values for a hidden test). */
export type CodeTest =
  /** Run the program with this input; its printed output must match. */
  | { kind: "io"; stdin?: string; stdout: string; pre?: string; hidden?: boolean }
  /** Run the code, then evaluate `call`; the value must equal `expect` (a Python literal). */
  | { kind: "call"; call: string; expect: string; pre?: string; hidden?: boolean }
  /** Run the code, then run these assertions (Python) in the same namespace. `__stdout__` holds what it printed. */
  | { kind: "assert"; code: string; label: Line; pre?: string; hidden?: boolean }
  /** SQL: the query's rows must equal these (any order unless `ordered`). `pre` is SQL run after the
   *  level setup for this test only (e.g. extra rows), so hard-coded answers fail hidden tests. */
  | { kind: "rows"; expect: (string | number | null)[][]; ordered?: boolean; pre?: string; hidden?: boolean }
  /** HTML: the page must contain matching elements. */
  | { kind: "html"; check: HtmlCheck; label: Line };

/** A syntax requirement, checked on the Python AST. `key` examples: "For", "While", "If",
 *  "FunctionDef", "Return", "ClassDef", "Recursion", "ListComp", "Dict", "call:len",
 *  "method:append", "import:random". */
export interface CodeRequirement {
  key: string;
  label: Line;
}

export interface CodeLevelData {
  id: string;
  title: Line;
  difficulty: 1 | 2 | 3 | 4 | 5;
  boss?: boolean;
  mode: "python" | "sql" | "html";
  learn: LearnCard;
  /** What to build, shown above the editor. */
  task: Line;
  starter: string;
  /** Python run before the learner's code (python mode), or the SQL script that builds the tables (sql mode). */
  setup?: string;
  /** Input used by the ▶ Run button (python mode). */
  sampleInput?: string;
  tests: CodeTest[];
  mustUse?: CodeRequirement[];
  mustNotUse?: CodeRequirement[];
  /** Lines in the reference. 3 stars needs at most optimalLines + LINE_SLACK. */
  optimalLines?: number;
  reference: string;
  /** Plausible wrong answers; each must fail at least one test (verifier only). */
  wrongs?: string[];
  intro: Line;
  win: Line;
  lesson: Line;
  /** Nudge → the pattern → the full answer (the third may show code). */
  hints: [Line, Line, Line];
}

export const LINE_SLACK = 2;

export function isCodeOptimal(level: CodeLevelData, lines: number): boolean {
  return level.optimalLines === undefined || lines <= level.optimalLines + LINE_SLACK;
}

export function testLabel(test: CodeTest, index: number): Line {
  switch (test.kind) {
    case "io":
      return test.stdin
        ? { en: `Test ${index + 1}: input ${JSON.stringify(test.stdin.split("\n").join(", "))}`, th: `ทดสอบ ${index + 1}: ป้อน ${JSON.stringify(test.stdin.split("\n").join(", "))}` }
        : { en: `Test ${index + 1}: output`, th: `ทดสอบ ${index + 1}: ผลลัพธ์` };
    case "call":
      return { en: `${test.call} → ${test.expect}`, th: `${test.call} → ${test.expect}` };
    case "rows":
      return { en: `Test ${index + 1}: result rows`, th: `ทดสอบ ${index + 1}: แถวผลลัพธ์` };
    default:
      return test.label;
  }
}
