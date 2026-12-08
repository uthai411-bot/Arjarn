// Turing Tower (Grade 12): write a Turing machine's transition table. Pure data + pure
// logic, no React, so the browser game and scripts/verify-turing-levels.mjs share one engine.
//
// Conventions (taught in the levels):
//   - The tape starts with the input, the head on its first symbol (or on a blank if empty).
//   - "_" is the blank. The machine starts in the level's first working state.
//   - A rule is (state, read) → (write, move L/R, next state). At most one rule per (state, read).
//   - "transform" levels must end in HALT; the answer is the tape with the blanks at both ends trimmed.
//   - "decide" levels accept by reaching YES. Reaching NO, or getting stuck (no rule fits), rejects.
//   - A machine that runs past the step limit fails the test (it probably never stops).
import type { Line } from "./robotLevels";
import type { LearnCard } from "./codeLevels";

export type TmMove = "L" | "R";

export interface TmRule {
  state: string;
  read: string;
  write: string;
  move: TmMove;
  next: string;
}

export const BLANK = "_";
export const HALT = "HALT";
export const YES = "YES";
export const NO = "NO";

export interface TmTest {
  input: string;
  /** transform levels: the tape when the machine halts (blanks at both ends trimmed). */
  output?: string;
  /** decide levels: should the machine accept? */
  accept?: boolean;
  hidden?: boolean;
}

export interface TuringLevelData {
  id: string;
  title: Line;
  difficulty: 1 | 2 | 3 | 4 | 5;
  boss?: boolean;
  learn: LearnCard;
  task: Line;
  goal: "transform" | "decide";
  /** Tape symbols the learner may use, not counting the blank. */
  symbols: string[];
  /** Working states the learner may use. The first is the start state. */
  states: string[];
  tests: TmTest[];
  starter: TmRule[];
  reference: TmRule[];
  /** Plausible wrong machines; each must fail a test (verifier only). */
  wrongs?: TmRule[][];
  /** Rules in the reference. 3 stars needs at most this many. The verifier searches for a
   *  smaller machine (and fails if it finds one) where the search is small enough. */
  optimalRules: number;
  /** Step limit per test (default 2000). */
  stepLimit?: number;
  intro: Line;
  win: Line;
  lesson: Line;
  hints: [Line, Line, Line];
}

export const DEFAULT_STEP_LIMIT = 2000;

/** The states a rule may go to: working states then the level's halting states. */
export function haltStates(goal: TuringLevelData["goal"]): string[] {
  return goal === "transform" ? [HALT] : [YES, NO];
}

export const isHalting = (state: string) => state === HALT || state === YES || state === NO;

export interface TmConfig {
  state: string;
  /** Tape cells by position (blank cells may be missing). */
  tape: Map<number, string>;
  head: number;
  steps: number;
}

export type TmStatus = "running" | "halt" | "yes" | "no" | "stuck" | "timeout";

export function initialConfig(input: string, start: string): TmConfig {
  const tape = new Map<number, string>();
  [...input].forEach((ch, i) => {
    if (ch !== BLANK) tape.set(i, ch);
  });
  return { state: start, tape, head: 0, steps: 0 };
}

export const ruleKey = (state: string, read: string) => `${state}\u0001${read}`;

export function ruleTable(rules: TmRule[]): Map<string, TmRule> {
  const t = new Map<string, TmRule>();
  for (const r of rules) if (!t.has(ruleKey(r.state, r.read))) t.set(ruleKey(r.state, r.read), r);
  return t;
}

export const readCell = (c: TmConfig, pos = c.head) => c.tape.get(pos) ?? BLANK;

export function statusOf(c: TmConfig): TmStatus {
  if (c.state === HALT) return "halt";
  if (c.state === YES) return "yes";
  if (c.state === NO) return "no";
  return "running";
}

/** One step in place. Returns the rule used, or null if the machine is stuck or halted. */
export function stepTm(c: TmConfig, table: Map<string, TmRule>): TmRule | null {
  if (isHalting(c.state)) return null;
  const rule = table.get(ruleKey(c.state, readCell(c)));
  if (!rule) return null;
  if (rule.write === BLANK) c.tape.delete(c.head);
  else c.tape.set(c.head, rule.write);
  c.head += rule.move === "L" ? -1 : 1;
  c.state = rule.next;
  c.steps++;
  return rule;
}

export function cloneConfig(c: TmConfig): TmConfig {
  return { state: c.state, tape: new Map(c.tape), head: c.head, steps: c.steps };
}

/** The tape between its first and last non-blank cells ("" if all blank). */
export function tapeString(c: TmConfig): string {
  const keys = [...c.tape.keys()];
  if (!keys.length) return "";
  const lo = Math.min(...keys);
  const hi = Math.max(...keys);
  let s = "";
  for (let i = lo; i <= hi; i++) s += c.tape.get(i) ?? BLANK;
  return s;
}

export interface TmResult {
  status: Exclude<TmStatus, "running">;
  tape: string;
  steps: number;
}

export function runTm(rules: TmRule[], input: string, start: string, stepLimit = DEFAULT_STEP_LIMIT): TmResult {
  const table = ruleTable(rules);
  const c = initialConfig(input, start);
  for (;;) {
    const st = statusOf(c);
    if (st !== "running") return { status: st, tape: tapeString(c), steps: c.steps };
    if (c.steps >= stepLimit) return { status: "timeout", tape: tapeString(c), steps: c.steps };
    if (!stepTm(c, table)) return { status: "stuck", tape: tapeString(c), steps: c.steps };
  }
}

export function testPasses(level: Pick<TuringLevelData, "goal">, test: TmTest, r: TmResult): boolean {
  if (level.goal === "transform") return r.status === "halt" && r.tape === test.output;
  if (r.status === "timeout") return false;
  return (r.status === "yes") === Boolean(test.accept);
}

/** Problems with a rule list: unknown states/symbols, two rules for the same (state, read). */
export function rulesProblems(level: Pick<TuringLevelData, "symbols" | "states" | "goal">, rules: TmRule[]): Line[] {
  const p: Line[] = [];
  const syms = [...level.symbols, BLANK];
  const targets = [...level.states, ...haltStates(level.goal)];
  const seen = new Set<string>();
  rules.forEach((r, i) => {
    const n = i + 1;
    if (!level.states.includes(r.state)) p.push({ en: `Rule ${n}: ${r.state} is not a working state.`, th: `กฎข้อ ${n}: ${r.state} ไม่ใช่สถานะทำงาน` });
    if (!syms.includes(r.read) || !syms.includes(r.write))
      p.push({ en: `Rule ${n} uses a symbol this tape does not have.`, th: `กฎข้อ ${n} ใช้สัญลักษณ์ที่เทปนี้ไม่มี` });
    if (r.move !== "L" && r.move !== "R") p.push({ en: `Rule ${n}: move must be L or R.`, th: `กฎข้อ ${n}: ต้องเลื่อน L หรือ R` });
    if (!targets.includes(r.next)) p.push({ en: `Rule ${n}: unknown next state ${r.next}.`, th: `กฎข้อ ${n}: ไม่รู้จักสถานะถัดไป ${r.next}` });
    const k = ruleKey(r.state, r.read);
    if (seen.has(k))
      p.push({
        en: `Two rules for (${r.state}, read ${r.read}). A Turing machine must be deterministic.`,
        th: `มีกฎสองข้อสำหรับ (${r.state}, อ่าน ${r.read}) เครื่องทัวริงต้องรู้ชัดว่าจะทำอะไร`,
      });
    seen.add(k);
  });
  return p;
}

export interface TmCheck {
  problems: Line[];
  results: { result: TmResult; pass: boolean }[];
}

export function checkMachine(level: TuringLevelData, rules: TmRule[]): TmCheck {
  const problems = rulesProblems(level, rules);
  const results = level.tests.map((t) => {
    const result = runTm(rules, t.input, level.states[0], level.stepLimit ?? DEFAULT_STEP_LIMIT);
    return { result, pass: testPasses(level, t, result) };
  });
  return { problems, results };
}

export const machinePasses = (level: TuringLevelData, rules: TmRule[]) => {
  const c = checkMachine(level, rules);
  return c.problems.length === 0 && c.results.every((r) => r.pass);
};

/** "q0, 1 → 0, R, q0" */
export const formatRule = (r: TmRule) => `${r.state}, ${r.read} → ${r.write}, ${r.move}, ${r.next}`;

export function answerHint(rules: TmRule[]): Line {
  const d = rules.map(formatRule).join("\n");
  return { en: `One answer (state, read → write, move, next):\n${d}`, th: `คำตอบหนึ่งแบบ (สถานะ, อ่าน → เขียน, เลื่อน, ถัดไป):\n${d}` };
}

/** Parse "q0 1 0 R q0" lines (compact level authoring). */
export function rules(src: string): TmRule[] {
  return src
    .trim()
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [state, read, write, move, next] = l.split(/\s+/);
      return { state, read, write, move: move as TmMove, next };
    });
}
