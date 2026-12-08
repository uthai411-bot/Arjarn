// Assembly Anchorage (Grade 12): Little Man Computer programs. Assembler + simulator are
// pure logic, no React, so the browser game and scripts/verify-lmc-levels.mjs share them.
//
// The machine: 100 mailboxes (0–99), an accumulator, a program counter, an input tray and an
// output tray. Instructions (opcode in the hundreds digit, address in the last two):
//   ADD 1xx  SUB 2xx  STA 3xx  LDA 5xx  BRA 6xx  BRZ 7xx  BRP 8xx  INP 901  OUT 902  HLT 000
//   DAT n    (not an instruction: reserves a mailbox holding n, default 0)
// Source lines look like "[label] MNEMONIC [operand]". Comments start with //, ; or #.
// Values are whole numbers from -999 to 999. BRP branches when the accumulator is zero or
// positive; BRZ when it is zero.
import type { Line } from "./robotLevels";
import type { LearnCard } from "./codeLevels";

export const MNEMONICS = ["INP", "OUT", "LDA", "STA", "ADD", "SUB", "BRA", "BRZ", "BRP", "HLT", "DAT"] as const;
export type Mnemonic = (typeof MNEMONICS)[number];

const OPCODE: Record<string, number> = { ADD: 100, SUB: 200, STA: 300, LDA: 500, BRA: 600, BRZ: 700, BRP: 800 };
const NO_OPERAND: Record<string, number> = { INP: 901, OUT: 902, HLT: 0 };

export const MEMORY_SIZE = 100;
export const MAX_VALUE = 999;
export const LMC_LINE_SLACK = 2;

export interface LmcTest {
  inputs: number[];
  outputs: number[];
  hidden?: boolean;
}

export interface LmcLevelData {
  id: string;
  title: Line;
  difficulty: 1 | 2 | 3 | 4 | 5;
  boss?: boolean;
  learn: LearnCard;
  task: Line;
  starter: string;
  tests: LmcTest[];
  reference: string;
  /** Plausible wrong programs; each must fail a test (verifier only). */
  wrongs?: string[];
  /** Instructions (incl. DAT) in the reference. 3 stars needs at most this + LMC_LINE_SLACK. */
  optimalLines: number;
  /** Cycle cap per test (default 5000). */
  cycleLimit?: number;
  intro: Line;
  win: Line;
  lesson: Line;
  hints: [Line, Line, Line];
}

export const DEFAULT_CYCLE_LIMIT = 5000;

export interface LmcProgram {
  /** Initial memory (100 mailboxes). */
  memory: number[];
  /** Source line (1-based) of each used mailbox. */
  lineOf: number[];
  labels: Record<string, number>;
  /** Number of instructions (including DAT). */
  count: number;
}

export type AssembleResult = { ok: true; program: LmcProgram } | { ok: false; line: number; error: Line };

function stripComment(line: string): string {
  const idx = [line.indexOf("//"), line.indexOf(";"), line.indexOf("#")].filter((i) => i >= 0);
  return (idx.length ? line.slice(0, Math.min(...idx)) : line).trim();
}

const isMnemonic = (t: string) => (MNEMONICS as readonly string[]).includes(t);
const LABEL_RE = /^[A-Z_][A-Z0-9_]*$/;

export function assemble(src: string): AssembleResult {
  type Parsed = { line: number; label?: string; op: string; operand?: string };
  const parsed: Parsed[] = [];
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  for (let i = 0; i < lines.length; i++) {
    const text = stripComment(lines[i]).toUpperCase();
    if (!text) continue;
    const n = i + 1;
    const toks = text.split(/\s+/);
    let label: string | undefined;
    if (!isMnemonic(toks[0])) {
      label = toks.shift();
      if (!LABEL_RE.test(label!))
        return { ok: false, line: n, error: { en: `Line ${n}: "${label}" is not an instruction or a label name.`, th: `บรรทัด ${n}: "${label}" ไม่ใช่คำสั่งหรือชื่อป้าย` } };
      if (!toks.length)
        return { ok: false, line: n, error: { en: `Line ${n}: label ${label} needs an instruction after it.`, th: `บรรทัด ${n}: ป้าย ${label} ต้องมีคำสั่งตามหลัง` } };
    }
    const op = toks[0];
    if (!isMnemonic(op))
      return { ok: false, line: n, error: { en: `Line ${n}: unknown instruction "${op}".`, th: `บรรทัด ${n}: ไม่รู้จักคำสั่ง "${op}"` } };
    if (toks.length > 2)
      return { ok: false, line: n, error: { en: `Line ${n}: too many parts. Use [label] INSTRUCTION [operand].`, th: `บรรทัด ${n}: มีหลายส่วนเกินไป ใช้รูปแบบ [ป้าย] คำสั่ง [ตัวถูกดำเนินการ]` } };
    parsed.push({ line: n, label, op, operand: toks[1] });
  }
  if (parsed.length > MEMORY_SIZE)
    return { ok: false, line: parsed[MEMORY_SIZE].line, error: { en: "The program does not fit in 100 mailboxes.", th: "โปรแกรมยาวเกิน 100 ช่องความจำ" } };

  const labels: Record<string, number> = {};
  for (let addr = 0; addr < parsed.length; addr++) {
    const p = parsed[addr];
    if (!p.label) continue;
    if (p.label in labels)
      return { ok: false, line: p.line, error: { en: `Line ${p.line}: label ${p.label} is used twice.`, th: `บรรทัด ${p.line}: ป้าย ${p.label} ถูกใช้ซ้ำ` } };
    labels[p.label] = addr;
  }

  const memory = new Array<number>(MEMORY_SIZE).fill(0);
  const lineOf = new Array<number>(MEMORY_SIZE).fill(0);
  for (let addr = 0; addr < parsed.length; addr++) {
    const { line: n, op, operand } = parsed[addr];
    lineOf[addr] = n;
    if (op in NO_OPERAND) {
      if (operand !== undefined)
        return { ok: false, line: n, error: { en: `Line ${n}: ${op} takes no operand.`, th: `บรรทัด ${n}: ${op} ไม่ต้องมีตัวถูกดำเนินการ` } };
      memory[addr] = NO_OPERAND[op];
    } else if (op === "DAT") {
      const v = operand === undefined ? 0 : Number(operand);
      if (!/^-?\d+$/.test(operand ?? "0") || Math.abs(v) > MAX_VALUE)
        return { ok: false, line: n, error: { en: `Line ${n}: DAT needs a whole number from -999 to 999.`, th: `บรรทัด ${n}: DAT ต้องเป็นจำนวนเต็มตั้งแต่ -999 ถึง 999` } };
      memory[addr] = v;
    } else {
      if (operand === undefined)
        return { ok: false, line: n, error: { en: `Line ${n}: ${op} needs a mailbox (a label or a number).`, th: `บรรทัด ${n}: ${op} ต้องบอกช่องความจำ (ป้ายหรือตัวเลข)` } };
      let target: number;
      if (/^\d+$/.test(operand)) target = Number(operand);
      else if (operand in labels) target = labels[operand];
      else return { ok: false, line: n, error: { en: `Line ${n}: no label called ${operand}.`, th: `บรรทัด ${n}: ไม่มีป้ายชื่อ ${operand}` } };
      if (target < 0 || target >= MEMORY_SIZE)
        return { ok: false, line: n, error: { en: `Line ${n}: mailbox ${target} does not exist (0–99).`, th: `บรรทัด ${n}: ไม่มีช่องความจำ ${target} (มี 0–99)` } };
      memory[addr] = OPCODE[op] + target;
    }
  }
  return { ok: true, program: { memory, lineOf, labels, count: parsed.length } };
}

export interface LmcState {
  pc: number;
  acc: number;
  memory: number[];
  /** Index of the next input to read. */
  inputPos: number;
  outputs: number[];
  cycles: number;
  status: "running" | "halted" | "error";
  error?: Line;
  /** Mailbox of the last instruction executed (for highlighting). */
  lastPc: number | null;
}

export function initialState(program: LmcProgram): LmcState {
  return { pc: 0, acc: 0, memory: [...program.memory], inputPos: 0, outputs: [], cycles: 0, status: "running", lastPc: null };
}

function fail(s: LmcState, error: Line): LmcState {
  return { ...s, status: "error", error };
}

/** Execute one instruction (fetch–decode–execute). Returns a new state. */
export function stepLmc(s: LmcState, inputs: number[]): LmcState {
  if (s.status !== "running") return s;
  if (s.pc < 0 || s.pc >= MEMORY_SIZE) return fail(s, { en: "The program counter ran off the end of memory.", th: "ตัวนับโปรแกรมวิ่งเลยหน่วยความจำไปแล้ว" });
  const instr = s.memory[s.pc];
  const op = Math.floor(instr / 100);
  const addr = instr % 100;
  const next: LmcState = { ...s, pc: s.pc + 1, cycles: s.cycles + 1, lastPc: s.pc };
  const checkRange = (v: number) =>
    Math.abs(v) > MAX_VALUE
      ? fail(next, { en: `Overflow: ${v} does not fit (-999 to 999).`, th: `ล้น: ${v} เก็บไม่ได้ (ได้แค่ -999 ถึง 999)` })
      : null;
  if (instr < 0)
    return fail(next, { en: `Mailbox ${s.pc} holds ${instr}, which is data, not an instruction. Did the program run into a DAT?`, th: `ช่อง ${s.pc} เก็บ ${instr} ซึ่งเป็นข้อมูล ไม่ใช่คำสั่ง โปรแกรมวิ่งเข้าไปใน DAT หรือเปล่า?` });
  switch (op) {
    case 0:
      if (instr !== 0) break;
      return { ...next, pc: s.pc, status: "halted" };
    case 1: {
      const v = s.acc + s.memory[addr];
      return checkRange(v) ?? { ...next, acc: v };
    }
    case 2: {
      const v = s.acc - s.memory[addr];
      return checkRange(v) ?? { ...next, acc: v };
    }
    case 3: {
      const memory = [...s.memory];
      memory[addr] = s.acc;
      return { ...next, memory };
    }
    case 5:
      return { ...next, acc: s.memory[addr] };
    case 6:
      return { ...next, pc: addr };
    case 7:
      return s.acc === 0 ? { ...next, pc: addr } : next;
    case 8:
      return s.acc >= 0 ? { ...next, pc: addr } : next;
    case 9:
      if (addr === 1) {
        if (s.inputPos >= inputs.length)
          return fail(next, { en: "INP: the input tray is empty. The program asked for more input than this test gives.", th: "INP: ถาดรับข้อมูลว่างแล้ว โปรแกรมขอข้อมูลมากกว่าที่การทดสอบนี้ให้" });
        return { ...next, acc: inputs[s.inputPos], inputPos: s.inputPos + 1 };
      }
      if (addr === 2) return { ...next, outputs: [...s.outputs, s.acc] };
      break;
  }
  return fail(next, { en: `Mailbox ${s.pc} holds ${instr}, which is not an instruction. Did the program run into a DAT?`, th: `ช่อง ${s.pc} เก็บ ${instr} ซึ่งไม่ใช่คำสั่ง โปรแกรมวิ่งเข้าไปใน DAT หรือเปล่า?` });
}

export interface LmcRun {
  status: "halted" | "error" | "timeout";
  outputs: number[];
  cycles: number;
  error?: Line;
}

export function runLmc(program: LmcProgram, inputs: number[], cycleLimit = DEFAULT_CYCLE_LIMIT): LmcRun {
  let s = initialState(program);
  while (s.status === "running") {
    if (s.cycles >= cycleLimit) return { status: "timeout", outputs: s.outputs, cycles: s.cycles };
    s = stepLmc(s, inputs);
  }
  return { status: s.status === "halted" ? "halted" : "error", outputs: s.outputs, cycles: s.cycles, error: s.error };
}

export const sameOutputs = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => v === b[i]);

/** A test passes if the program halts normally with exactly the expected outputs. */
export function lmcTestPasses(test: LmcTest, run: LmcRun): boolean {
  return run.status === "halted" && sameOutputs(run.outputs, test.outputs);
}

export interface LmcCheck {
  assembled: AssembleResult;
  runs: LmcRun[];
  passed: number;
}

export function checkProgram(level: LmcLevelData, src: string): LmcCheck {
  const assembled = assemble(src);
  if (!assembled.ok) return { assembled, runs: [], passed: 0 };
  const runs = level.tests.map((t) => runLmc(assembled.program, t.inputs, level.cycleLimit ?? DEFAULT_CYCLE_LIMIT));
  const passed = runs.filter((r, i) => lmcTestPasses(level.tests[i], r)).length;
  return { assembled, runs, passed };
}

export const programPasses = (level: LmcLevelData, src: string) => {
  const c = checkProgram(level, src);
  return c.assembled.ok && c.passed === level.tests.length;
};

export const isLmcOptimal = (level: LmcLevelData, count: number) => count <= level.optimalLines + LMC_LINE_SLACK;

/** Mnemonic + address of a mailbox value, for the memory view (e.g. 105 → "ADD 05"). */
export function disassemble(v: number): string {
  if (v === 901) return "INP";
  if (v === 902) return "OUT";
  if (v === 0) return "HLT";
  const op = Math.floor(v / 100);
  const name = Object.entries(OPCODE).find(([, c]) => c === op * 100)?.[0];
  return v > 0 && name ? `${name} ${String(v % 100).padStart(2, "0")}` : "";
}

export function answerHint(src: string): Line {
  return { en: `One answer:\n${src.trim()}`, th: `คำตอบหนึ่งแบบ:\n${src.trim()}` };
}
