// Grade 6 "typed robot code": a tiny, strict subset of Python that drives the same robot
// on the same boards as the block islands. Pure (no React), so scripts/verify-text-robot.mjs
// can load it directly.
//
// What it understands (everything else gets a kid-friendly "this island only understands…"):
//   forward()  left()  right()  pass
//   for i in range(N):          N = 1..20, or the input of the function it is in
//   while <condition>:
//   if <condition>: / elif <condition>: / else:
//   def name():  /  def name(n):        at the left edge, before it is used
//   name()  /  name(3)  /  name(n)      calling a function
// Conditions: wall_ahead() on_red() on_blue() on_flag(), joined with not / and / or and
// brackets, with Python's precedence (not, then and, then or).
// Blocks are made by indentation, 4 spaces per level (a Tab counts as 4 spaces).
//
// A run gives the same TraceEvent[] / RunResult as the block engine. Each event's blockId is
// "L<line>", the source line that made it, so the editor can light up the running line.
import type { Cond, RobotLevel, RunResult } from "./robotEngine";
import { MAX_EVENTS, createRobotSim } from "./robotEngine.ts";
import type { Line } from "./robotLevels";
import type { LearnCard } from "./codeLevels";

// ─── level data ─────────────────────────────────────────────────────────────

/** Ideas a level can require. Checked on the parsed program (not by searching the text). */
export type TextFeature =
  | "left"
  | "right"
  | "for"
  | "nested"
  | "while"
  | "if"
  | "elif"
  | "else"
  | "not"
  | "and"
  | "or"
  | "def"
  | "param";

export const FEATURE_LABEL: Record<TextFeature, Line> = {
  left: { en: "left()", th: "left()" },
  right: { en: "right()", th: "right()" },
  for: { en: "a for loop", th: "ลูป for" },
  nested: { en: "a loop inside a loop", th: "ลูปซ้อนลูป" },
  while: { en: "a while loop", th: "ลูป while" },
  if: { en: "if", th: "if" },
  elif: { en: "elif", th: "elif" },
  else: { en: "else", th: "else" },
  not: { en: "not", th: "not" },
  and: { en: "and", th: "and" },
  or: { en: "or", th: "or" },
  def: { en: "def (your own function)", th: "def (ฟังก์ชันของเราเอง)" },
  param: { en: "a function input, like def hop(n):", th: "ฟังก์ชันที่รับค่า เช่น def hop(n):" },
};

/** A read-only block program shown next to the editor ("type these blocks as code"). */
export type ShownBlock =
  | { type: "forward" | "left" | "right" }
  | { type: "repeat"; count: number; body: ShownBlock[] };

export interface TextRobotLevelData {
  id: string;
  title: Line;
  difficulty: 1 | 2 | 3 | 4 | 5;
  boss?: boolean;
  learn: LearnCard;
  /** What to do, shown above the editor. */
  task: Line;
  /** Code in the editor at the start (may hold typos to fix, or only a comment). */
  starter: string;
  /** Blocks to translate into text, shown above the editor. */
  shownBlocks?: ShownBlock[];
  /** 1–3 boards; one program must solve them all. */
  boards: RobotLevel[];
  wallStyle?: "rock" | "water";
  /** A shortest answer (verifier only, never shown). */
  reference: string;
  /** Lines in the reference (blank lines and comments don't count). 3 stars allows + LINE_SLACK. */
  optimalLines: number;
  mustUse: TextFeature[];
  /** Plausible wrong programs; each must fail (verifier only). */
  wrongs: string[];
  intro: Line;
  win: Line;
  lesson: Line;
  /** Nudge → the pattern → nearly the answer. */
  hints: [Line, Line, Line];
}

// ─── program tree ───────────────────────────────────────────────────────────

/** A count: a number typed in the code, or the input of the function it is in. */
export type Arg = { kind: "num"; value: number } | { kind: "param"; name: string };

export type CondExpr =
  | { op: "sense"; sense: Cond }
  | { op: "not"; a: CondExpr }
  | { op: "and" | "or"; a: CondExpr; b: CondExpr };

export interface Branch {
  line: number;
  /** null = else */
  cond: CondExpr | null;
  body: Stmt[];
}

export interface DefStmt {
  k: "def";
  line: number;
  name: string;
  param: string | null;
  body: Stmt[];
}

export type Stmt =
  | { k: "move"; line: number; move: "forward" | "left" | "right" }
  | { k: "pass"; line: number }
  | { k: "for"; line: number; name: string; count: Arg; body: Stmt[] }
  | { k: "while"; line: number; cond: CondExpr; body: Stmt[] }
  | { k: "if"; line: number; branches: Branch[] }
  | DefStmt
  | { k: "call"; line: number; name: string; arg: Arg | null };

export interface TextProgram {
  body: Stmt[];
  defs: Record<string, DefStmt>;
}

export type TextErrorKind =
  | "unknown_name"
  | "missing_parens"
  | "missing_colon"
  | "indent"
  | "range"
  | "not_defined_yet"
  | "args"
  | "unsupported";

export interface TextError {
  kind: TextErrorKind;
  line: number;
  msg: Line;
}

export type ParseResult = { ok: true; program: TextProgram } | { ok: false; error: TextError };

// ─── words the island knows ─────────────────────────────────────────────────

const MOVES = ["forward", "left", "right"] as const;
type Move = (typeof MOVES)[number];
const SENSORS: Record<string, Cond> = { wall_ahead: "blocked", on_red: "red", on_blue: "blue", on_flag: "goal" };
const KEYWORDS = ["for", "in", "while", "if", "elif", "else", "def", "pass", "not", "and", "or"];
/** Real Python words this island doesn't use. */
const OTHER_PYTHON = [
  "True",
  "False",
  "None",
  "return",
  "break",
  "continue",
  "print",
  "import",
  "from",
  "class",
  "lambda",
  "global",
  "nonlocal",
  "try",
  "except",
  "finally",
  "with",
  "as",
  "is",
  "del",
  "yield",
  "assert",
  "raise",
  "async",
  "await",
  "input",
  "len",
];
export const MAX_COUNT = 20;
/** Statements a run may execute before it counts as a runaway (loops of `pass`, etc.). */
export const MAX_STEPS = 20000;
const INDENT = 4;

const isMove = (w: string): w is Move => (MOVES as readonly string[]).includes(w);
const reserved = (w: string) => isMove(w) || w in SENSORS || w === "range" || KEYWORDS.includes(w) || OTHER_PYTHON.includes(w);

const ONLY: Line = {
  en: "This island only understands forward(), left(), right(), for, while, if / elif / else, def and pass.",
  th: "เกาะนี้รู้จักแค่ forward(), left(), right(), for, while, if / elif / else, def และ pass",
};

function fail(kind: TextErrorKind, line: number, en: string, th: string): { ok: false; error: TextError } {
  return { ok: false, error: { kind, line, msg: { en, th } } };
}

/** Thrown inside the parser, caught once in parseText. */
class ParseFail extends Error {
  readonly error: TextError;
  constructor(error: TextError) {
    super(error.msg.en);
    this.error = error;
  }
}
const stop = (kind: TextErrorKind, line: number, en: string, th: string): never => {
  throw new ParseFail(fail(kind, line, en, th).error);
};

// ─── "did you mean …?" ──────────────────────────────────────────────────────

/** Edit distance where swapping two neighbouring letters counts as one edit. */
export function editDistance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
}

/** The closest known word, if it is close enough to be a typo. */
export function suggest(word: string, candidates: string[]): string | null {
  let best: string | null = null;
  let bestD = Infinity;
  for (const c of candidates) {
    const dist = c.toLowerCase() === word.toLowerCase() ? 0.5 : editDistance(word.toLowerCase(), c.toLowerCase());
    if (dist < bestD) {
      bestD = dist;
      best = c;
    }
  }
  const limit = word.length <= 2 ? 0.5 : word.length <= 4 ? 1 : 2;
  return best !== null && bestD <= limit ? best : null;
}

// ─── tokens ─────────────────────────────────────────────────────────────────

interface Tok {
  t: "name" | "num" | "op";
  v: string;
}

const TWO_CHAR = ["==", "!=", "<=", ">=", "&&", "||", "**", "//", "+=", "-="];

function tokenize(text: string, line: number): Tok[] {
  const toks: Tok[] = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (ch === " ") {
      i++;
      continue;
    }
    const word = /^[A-Za-z_][A-Za-z0-9_]*/.exec(text.slice(i));
    if (word) {
      toks.push({ t: "name", v: word[0] });
      i += word[0].length;
      continue;
    }
    const num = /^[0-9]+(\.[0-9]+)?/.exec(text.slice(i));
    if (num) {
      toks.push({ t: "num", v: num[0] });
      i += num[0].length;
      continue;
    }
    if (ch === '"' || ch === "'")
      stop("unsupported", line, `Quotes " " are for text, and this island has no text. ${ONLY.en}`, `เครื่องหมายคำพูด " " ใช้กับข้อความ แต่เกาะนี้ไม่มีข้อความ ${ONLY.th}`);
    const two = text.slice(i, i + 2);
    if (TWO_CHAR.includes(two)) {
      toks.push({ t: "op", v: two });
      i += 2;
      continue;
    }
    toks.push({ t: "op", v: ch });
    i++;
  }
  return toks;
}

// ─── lines and indentation ──────────────────────────────────────────────────

interface SrcLine {
  line: number;
  indent: number;
  text: string;
}

/** Drops comments and blank lines; tabs count as 4 spaces. */
function codeLines(src: string): SrcLine[] {
  const out: SrcLine[] = [];
  src.split(/\r?\n/).forEach((raw, i) => {
    const hash = raw.indexOf("#");
    const noComment = (hash >= 0 ? raw.slice(0, hash) : raw).replace(/\t/g, " ".repeat(INDENT)).trimEnd();
    if (!noComment.trim()) return;
    const indent = noComment.length - noComment.trimStart().length;
    out.push({ line: i + 1, indent, text: noComment.trim() });
  });
  return out;
}

/** Lines that count toward "lines used": not blank and not only a comment. */
export function countCodeLines(src: string): number {
  return codeLines(src).length;
}

// ─── parser ─────────────────────────────────────────────────────────────────

const HEADERS = ["for", "while", "if", "elif", "else", "def"];

interface Ctx {
  /** The function being parsed (null at the top level). */
  fn: DefStmt | null;
  /** def names in the whole file → line, for "used before it is made". */
  laterDefs: Map<string, number>;
  defs: Record<string, DefStmt>;
}

class Parser {
  private i = 0;
  private readonly lines: SrcLine[];
  private readonly ctx: Ctx;
  constructor(lines: SrcLine[], ctx: Ctx) {
    this.lines = lines;
    this.ctx = ctx;
  }

  parseProgram(): Stmt[] {
    if (this.lines.length && this.lines[0].indent > 0) {
      const l = this.lines[0];
      stop("indent", l.line, `Line ${l.line} starts with spaces, but nothing above it needs them. Move it to the left edge.`, `บรรทัด ${l.line} ขึ้นต้นด้วยช่องว่าง แต่ไม่มีบรรทัดไหนข้างบนต้องการ ให้ชิดซ้ายสุด`);
    }
    return this.block(0);
  }

  /** Statements at exactly `indent` spaces, until a line with fewer spaces. */
  private block(indent: number): Stmt[] {
    const out: Stmt[] = [];
    let prevHeader = false;
    while (this.i < this.lines.length) {
      const l = this.lines[this.i];
      if (l.indent < indent) break;
      if (l.indent > indent) {
        if (prevHeader)
          stop("indent", l.line, `The spaces at the start of line ${l.line} don't line up with any line above. Use steps of 4 spaces.`, `ช่องว่างหน้าบรรทัด ${l.line} ไม่ตรงกับบรรทัดไหนข้างบนเลย ให้ย่อหน้าทีละ 4 ช่อง`);
        stop("indent", l.line, `Line ${l.line} has extra spaces at the start. Line it up with the line above.`, `บรรทัด ${l.line} มีช่องว่างข้างหน้าเกินมา ให้ตรงกับบรรทัดข้างบน`);
      }
      const stmt = this.statement(l, indent);
      if (stmt) out.push(stmt);
      prevHeader = stmt !== null && stmt.k !== "move" && stmt.k !== "pass" && stmt.k !== "call";
    }
    return out;
  }

  /** The indented lines under a header line. */
  private body(header: SrcLine, indent: number): Stmt[] {
    const next = this.lines[this.i];
    if (!next || next.indent <= indent) {
      const word = header.text.split(/[ (:]/)[0];
      stop("indent", next?.line ?? header.line, `Line ${header.line} ends with ":", so the next line must be pushed in by 4 spaces. Put what ${word} should do there (or pass).`, `บรรทัด ${header.line} จบด้วย ":" บรรทัดถัดไปจึงต้องย่อหน้าเข้าไป 4 ช่อง ใส่สิ่งที่ ${word} ต้องทำไว้ตรงนั้น (หรือ pass)`);
    }
    if (next.indent !== indent + INDENT)
      stop("indent", next.line, `Push line ${next.line} in by exactly 4 spaces (one Tab) more than line ${header.line}.`, `ย่อหน้าบรรทัด ${next.line} เข้าไปอีก 4 ช่องพอดี (กด Tab 1 ครั้ง) จากบรรทัด ${header.line}`);
    return this.block(indent + INDENT);
  }

  private statement(l: SrcLine, indent: number): Stmt | null {
    const toks = tokenize(l.text, l.line);
    const first = toks[0];
    this.i++;
    if (first.t === "name" && HEADERS.includes(first.v)) {
      const colon = toks.findIndex((t) => t.v === ":");
      if (colon === -1)
        stop("missing_colon", l.line, `Add a colon ":" at the end of line ${l.line}. A ${first.v} line always ends with ":".`, `เติมโคลอน ":" ท้ายบรรทัด ${l.line} บรรทัดที่ขึ้นต้นด้วย ${first.v} ต้องจบด้วย ":" เสมอ`);
      if (colon !== toks.length - 1)
        stop("indent", l.line, `Put the part after ":" on its own new line, pushed in by 4 spaces.`, `ย้ายส่วนที่อยู่หลัง ":" ไปขึ้นบรรทัดใหม่ แล้วย่อหน้าเข้าไป 4 ช่อง`);
      const head = toks.slice(0, -1);
      switch (first.v) {
        case "for":
          return this.forStmt(l, head, indent);
        case "while": {
          const cond = this.condition(head.slice(1), l.line, "while");
          return { k: "while", line: l.line, cond, body: this.body(l, indent) };
        }
        case "if":
          return this.ifStmt(l, head, indent);
        case "def":
          return this.defStmt(l, head, indent);
        default:
          stop("unsupported", l.line, `"${first.v}" must come right after an if block (at the same indent as its if).`, `"${first.v}" ต้องอยู่ต่อจากบล็อก if ทันที (ย่อหน้าเท่ากับ if ของมัน)`);
      }
    }
    if (first.t === "name" && first.v === "pass") {
      if (toks.length > 1) stop("unsupported", l.line, `"pass" stands alone on its line.`, `"pass" ต้องอยู่คนเดียวในบรรทัด`);
      return { k: "pass", line: l.line };
    }
    return this.callStmt(l, toks);
  }

  private forStmt(l: SrcLine, head: Tok[], indent: number): Stmt {
    const n = l.line;
    const shape = () =>
      stop("unsupported", n, `Write a for loop like this: for i in range(3):`, `เขียนลูป for แบบนี้: for i in range(3):`);
    const name = head[1];
    if (!name || name.t !== "name") return shape();
    if (reserved(name.v))
      stop("unsupported", n, `"${name.v}" is already a Python word. Name the counter something else, like i.`, `"${name.v}" เป็นคำของไพทอนอยู่แล้ว ตั้งชื่อตัวนับเป็นอย่างอื่น เช่น i`);
    if (head[2]?.v !== "in") return shape();
    const range = head[3];
    if (!range) return shape();
    if (range.t === "name" && range.v !== "range") {
      const s = suggest(range.v, ["range"]);
      if (s)
        stop("unknown_name", n, `I don't know "${range.v}". Did you mean range()?`, `ฉันไม่รู้จัก "${range.v}" หมายถึง range() หรือเปล่า?`);
      stop("unsupported", n, `On this island a for loop counts with range(), like for i in range(3):`, `บนเกาะนี้ ลูป for นับด้วย range() เช่น for i in range(3):`);
    }
    if (range.v !== "range") return shape();
    if (head[4]?.v !== "(")
      stop("missing_parens", n, `range needs brackets with a number inside, like range(3).`, `range ต้องมีวงเล็บและตัวเลขข้างใน เช่น range(3)`);
    const close = head.findIndex((t, i) => i > 4 && t.v === ")");
    if (close === -1)
      stop("missing_parens", n, `Close the bracket: range(3) needs a ")" too.`, `ปิดวงเล็บด้วย: range(3) ต้องมี ")" ด้วย`);
    const inside = head.slice(5, close);
    if (inside.some((t) => t.v === ","))
      stop("unsupported", n, `On this island range() takes one number only, like range(4).`, `บนเกาะนี้ range() ใส่ตัวเลขได้ตัวเดียว เช่น range(4)`);
    if (close !== head.length - 1) return shape();
    const count = this.arg(inside, n, "range");
    if (!count)
      stop("range", n, `Put a number from 1 to ${MAX_COUNT} inside range(), like range(3).`, `ใส่ตัวเลข 1 ถึง ${MAX_COUNT} ใน range() เช่น range(3)`);
    return { k: "for", line: n, name: name.v, count: count as Arg, body: this.body(l, indent) };
  }

  private ifStmt(l: SrcLine, head: Tok[], indent: number): Stmt {
    const branches: Branch[] = [
      { line: l.line, cond: this.condition(head.slice(1), l.line, "if"), body: this.body(l, indent) },
    ];
    while (this.i < this.lines.length) {
      const next = this.lines[this.i];
      if (next.indent !== indent) break;
      const word = /^(elif|else)\b/.exec(next.text)?.[1];
      if (!word) break;
      const toks = tokenize(next.text, next.line);
      const colon = toks.findIndex((t) => t.v === ":");
      if (colon === -1)
        stop("missing_colon", next.line, `Add a colon ":" at the end of line ${next.line}. A ${word} line always ends with ":".`, `เติมโคลอน ":" ท้ายบรรทัด ${next.line} บรรทัดที่ขึ้นต้นด้วย ${word} ต้องจบด้วย ":" เสมอ`);
      if (colon !== toks.length - 1)
        stop("indent", next.line, `Put the part after ":" on its own new line, pushed in by 4 spaces.`, `ย้ายส่วนที่อยู่หลัง ":" ไปขึ้นบรรทัดใหม่ แล้วย่อหน้าเข้าไป 4 ช่อง`);
      this.i++;
      if (word === "else") {
        if (toks.length !== 2)
          stop("unsupported", next.line, `"else:" has nothing between else and the colon.`, `"else:" ไม่มีอะไรอยู่ระหว่าง else กับโคลอน`);
        branches.push({ line: next.line, cond: null, body: this.body(next, indent) });
        break;
      }
      branches.push({ line: next.line, cond: this.condition(toks.slice(1, -1), next.line, "elif"), body: this.body(next, indent) });
    }
    return { k: "if", line: l.line, branches };
  }

  private defStmt(l: SrcLine, head: Tok[], indent: number): Stmt {
    const n = l.line;
    if (indent > 0 || this.ctx.fn)
      stop("unsupported", n, `Start "def" at the left edge, not inside another block.`, `เริ่ม "def" ที่ชิดซ้ายสุด ไม่ใช่ข้างในบล็อกอื่น`);
    const name = head[1];
    if (!name || name.t !== "name")
      stop("unsupported", n, `Give your function a name, like def hop():`, `ตั้งชื่อฟังก์ชันด้วย เช่น def hop():`);
    if (reserved(name.v))
      stop("unsupported", n, `"${name.v}" is already a Python or robot word. Pick another name, like hop.`, `"${name.v}" เป็นคำของไพทอนหรือหุ่นยนต์อยู่แล้ว เลือกชื่ออื่น เช่น hop`);
    const before = this.ctx.defs[name.v];
    if (before)
      stop("unsupported", n, `You already made a function called ${name.v} on line ${before.line}. Give this one a new name.`, `เธอสร้างฟังก์ชันชื่อ ${name.v} ไว้แล้วที่บรรทัด ${before.line} ตั้งชื่อใหม่ให้อันนี้นะ`);
    if (head[2]?.v !== "(" || head[head.length - 1].v !== ")")
      stop("missing_parens", n, `A def needs brackets after the name: def ${name.v}(): or def ${name.v}(n):`, `def ต้องมีวงเล็บหลังชื่อ: def ${name.v}(): หรือ def ${name.v}(n):`);
    const inside = head.slice(3, -1);
    let param: string | null = null;
    if (inside.length === 1 && inside[0].t === "name") {
      param = inside[0].v;
      if (reserved(param) || param === name.v)
        stop("unsupported", n, `"${param}" can't be the input's name. Try n.`, `"${param}" ใช้เป็นชื่อค่าที่รับเข้ามาไม่ได้ ลองใช้ n`);
    } else if (inside.length > 0) {
      stop("unsupported", n, `On this island a function takes one input at most, like def hop(n):`, `บนเกาะนี้ ฟังก์ชันรับค่าได้มากที่สุด 1 ค่า เช่น def hop(n):`);
    }
    const def: DefStmt = { k: "def", line: n, name: name.v, param, body: [] };
    this.ctx.fn = def;
    def.body = this.body(l, indent);
    this.ctx.fn = null;
    this.ctx.defs[def.name] = def;
    return def;
  }

  /** A count inside brackets: one number 1..20, or the function's input name. null = empty. */
  private arg(inside: Tok[], line: number, what: string): Arg | null {
    if (inside.length === 0) return null;
    if (inside.length === 1 && inside[0].t === "num") {
      const value = Number(inside[0].v);
      if (!Number.isInteger(value) || value < 1 || value > MAX_COUNT)
        stop("range", line, `${what}() needs a whole number from 1 to ${MAX_COUNT}, not ${inside[0].v}.`, `${what}() ต้องใช้จำนวนเต็มตั้งแต่ 1 ถึง ${MAX_COUNT} ไม่ใช่ ${inside[0].v}`);
      return { kind: "num", value };
    }
    if (inside.length === 1 && inside[0].t === "name") {
      const w = inside[0].v;
      const param = this.ctx.fn?.param;
      if (param && w === param) return { kind: "param", name: w };
      const s = param ? suggest(w, [param]) : null;
      if (s)
        stop("unknown_name", line, `I don't know "${w}". Did you mean ${s}?`, `ฉันไม่รู้จัก "${w}" หมายถึง ${s} หรือเปล่า?`);
      stop("unknown_name", line, `I don't know "${w}" here. Use a number like ${what}(3)${param ? `, or ${param}` : ""}.`, `ฉันไม่รู้จัก "${w}" ตรงนี้ ใช้ตัวเลข เช่น ${what}(3)${param ? ` หรือ ${param}` : ""}`);
    }
    if (inside.some((t) => ["+", "-", "*", "/", "//", "**"].includes(t.v)))
      stop("unsupported", line, `This island has no maths inside brackets. Use one number, like ${what}(3).`, `เกาะนี้ยังไม่มีการคำนวณในวงเล็บ ใช้ตัวเลขตัวเดียว เช่น ${what}(3)`);
    return stop("unsupported", line, `Put one number inside the brackets, like ${what}(3).`, `ใส่ตัวเลขตัวเดียวในวงเล็บ เช่น ${what}(3)`);
  }

  // ── statements that are calls: forward() / hop() / hop(3) ──
  private callStmt(l: SrcLine, toks: Tok[]): Stmt {
    const n = l.line;
    const first = toks[0];
    if (first.t !== "name") {
      if (first.v === "(") stop("unsupported", n, `A line can't start with a bracket. Start with a command, like forward().`, `บรรทัดขึ้นต้นด้วยวงเล็บไม่ได้ ให้ขึ้นต้นด้วยคำสั่ง เช่น forward()`);
      return stop("unsupported", n, `I can't read line ${n}. ${ONLY.en}`, `ฉันอ่านบรรทัด ${n} ไม่ออก ${ONLY.th}`);
    }
    const w = first.v;
    if (toks[1]?.v === "=" || toks[1]?.v === "+=" || toks[1]?.v === "-=")
      stop("unsupported", n, `This island has no variables (=) yet. ${ONLY.en}`, `เกาะนี้ยังไม่มีตัวแปร (=) ${ONLY.th}`);
    if (w in SENSORS)
      stop("unsupported", n, `${w}() is a question. Ask it after if or while, like: if ${w}():`, `${w}() เป็นคำถาม ใช้ถามหลัง if หรือ while เช่น if ${w}():`);
    if (w === "range")
      stop("unsupported", n, `range() goes inside a for loop: for i in range(3):`, `range() ใช้ในลูป for: for i in range(3):`);
    if (KEYWORDS.includes(w) || OTHER_PYTHON.includes(w)) {
      if (w === "not" || w === "and" || w === "or" || w === "in")
        stop("unsupported", n, `"${w}" belongs inside a condition, after if or while.`, `"${w}" ใช้ในเงื่อนไขหลัง if หรือ while`);
      stop("unsupported", n, `"${w}" is real Python, but not on this island. ${ONLY.en}`, `"${w}" เป็นไพทอนจริง แต่ยังไม่มีบนเกาะนี้ ${ONLY.th}`);
    }

    const known = isMove(w) || w in this.ctx.defs;
    if (!known) {
      const later = this.ctx.laterDefs.get(w);
      if (later !== undefined) {
        if (this.ctx.fn?.name === w)
          stop("unsupported", n, `${w}() can't use itself on this island. Call it from outside its def.`, `บนเกาะนี้ ${w}() เรียกใช้ตัวเองไม่ได้ ให้เรียกจากข้างนอก def`);
        stop("not_defined_yet", n, `${w}() is used on line ${n}, but it is made on line ${later}. Python reads from the top, so move the def above.`, `บรรทัด ${n} เรียกใช้ ${w}() แต่ฟังก์ชันนี้สร้างที่บรรทัด ${later} ไพทอนอ่านจากบนลงล่าง จึงต้องย้าย def ขึ้นไปไว้ข้างบน`);
      }
      const options = [...MOVES, ...Object.keys(this.ctx.defs), ...Array.from(this.ctx.laterDefs.keys()), ...KEYWORDS];
      const s = suggest(w, options);
      const shown = s && (isMove(s) || s in this.ctx.defs || this.ctx.laterDefs.has(s)) ? `${s}()` : s;
      if (s)
        stop("unknown_name", n, `I don't know "${w}". Did you mean ${shown}?`, `ฉันไม่รู้จัก "${w}" หมายถึง ${shown} หรือเปล่า?`);
      stop("unknown_name", n, `I don't know "${w}". Robot commands are forward(), left() and right().`, `ฉันไม่รู้จัก "${w}" คำสั่งหุ่นยนต์คือ forward(), left() และ right()`);
    }

    if (toks[1]?.v !== "(")
      stop("missing_parens", n, `Add brackets: ${w}() — a command needs () to run.`, `เติมวงเล็บ: ${w}() คำสั่งต้องมี () จึงจะทำงาน`);
    const close = toks.findIndex((t, i) => i > 1 && t.v === ")");
    if (close === -1)
      stop("missing_parens", n, `Close the bracket: ${w}() needs a ")" too.`, `ปิดวงเล็บด้วย: ${w}() ต้องมี ")" ด้วย`);
    if (close !== toks.length - 1) {
      const extra = toks[close + 1];
      if (extra.v === ":")
        stop("unsupported", n, `Only for, while, if, elif, else and def lines end with ":". Remove it.`, `มีแค่บรรทัด for, while, if, elif, else และ def ที่จบด้วย ":" ให้ลบออก`);
      stop("unsupported", n, `Put one command on each line.`, `เขียนคำสั่งบรรทัดละหนึ่งคำสั่ง`);
    }
    const inside = toks.slice(2, close);

    if (isMove(w)) {
      if (inside.length)
        stop("args", n, `${w}() takes no number here. To repeat it, use a for loop: for i in range(3):`, `${w}() ไม่ต้องใส่ตัวเลข ถ้าจะทำซ้ำให้ใช้ลูป for: for i in range(3):`);
      return { k: "move", line: n, move: w };
    }
    const def = this.ctx.defs[w];
    if (def.param && inside.length === 0)
      stop("args", n, `${w}() needs a number for ${def.param}, like ${w}(3).`, `${w}() ต้องใส่ตัวเลขให้ ${def.param} ด้วย เช่น ${w}(3)`);
    if (!def.param && inside.length > 0)
      stop("args", n, `${w}() takes no number. Write ${w}()`, `${w}() ไม่รับตัวเลข ให้เขียน ${w}()`);
    return { k: "call", line: n, name: w, arg: this.arg(inside, n, w) };
  }

  // ── conditions: not > and > or, like Python ──
  private condition(toks: Tok[], line: number, after: string): CondExpr {
    if (toks.length === 0)
      stop("unsupported", line, `Ask a question after ${after}, like: ${after} on_red():`, `ใส่คำถามหลัง ${after} เช่น ${after} on_red():`);
    let p = 0;
    const peek = () => toks[p];
    const bad = (t: Tok | undefined): never => {
      if (!t) return stop("unsupported", line, `The condition on line ${line} stops too early.`, `เงื่อนไขบรรทัด ${line} จบเร็วเกินไป`);
      const map: Record<string, Line> = {
        "!": { en: `Python says "not", not "!".`, th: `ไพทอนใช้คำว่า "not" ไม่ใช่ "!"` },
        "&&": { en: `Python says "and", not "&&".`, th: `ไพทอนใช้คำว่า "and" ไม่ใช่ "&&"` },
        "||": { en: `Python says "or", not "||".`, th: `ไพทอนใช้คำว่า "or" ไม่ใช่ "||"` },
        "&": { en: `Python says "and", not "&".`, th: `ไพทอนใช้คำว่า "and" ไม่ใช่ "&"` },
        "|": { en: `Python says "or", not "|".`, th: `ไพทอนใช้คำว่า "or" ไม่ใช่ "|"` },
      };
      const m = map[t.v];
      if (m) return stop("unsupported", line, m.en, m.th);
      if (["==", "!=", "<", ">", "<=", ">=", "="].includes(t.v))
        return stop("unsupported", line, `This island has no comparisons like ${t.v}. Ask wall_ahead(), on_red(), on_blue() or on_flag().`, `เกาะนี้ยังไม่มีการเปรียบเทียบอย่าง ${t.v} ให้ถาม wall_ahead(), on_red(), on_blue() หรือ on_flag()`);
      return stop("unsupported", line, `I can't read "${t.v}" in the condition on line ${line}.`, `ฉันอ่าน "${t.v}" ในเงื่อนไขบรรทัด ${line} ไม่ออก`);
    };
    const atom = (): CondExpr => {
      const t = peek();
      if (!t) return bad(t);
      if (t.v === "(") {
        p++;
        const inner = orExpr();
        if (peek()?.v !== ")")
          stop("missing_parens", line, `A bracket "(" on line ${line} is never closed.`, `วงเล็บ "(" ในบรรทัด ${line} ไม่ได้ปิด`);
        p++;
        return inner;
      }
      if (t.t !== "name") return bad(t);
      const w = t.v;
      if (w in SENSORS) {
        p++;
        if (peek()?.v !== "(")
          stop("missing_parens", line, `Add brackets: ${w}() — a question needs () to ask it.`, `เติมวงเล็บ: ${w}() คำถามต้องมี () จึงจะถามได้`);
        p++;
        if (peek()?.v !== ")") {
          if (peek() && peek().v !== ":" && toks.slice(p).some((x) => x.v === ")"))
            stop("args", line, `${w}() takes nothing inside the brackets.`, `${w}() ไม่ต้องใส่อะไรในวงเล็บ`);
          stop("missing_parens", line, `Close the bracket: ${w}() needs a ")" too.`, `ปิดวงเล็บด้วย: ${w}() ต้องมี ")" ด้วย`);
        }
        p++;
        return { op: "sense", sense: SENSORS[w] };
      }
      if (isMove(w) || w in this.ctx.defs)
        stop("unsupported", line, `${w}() is a move, not a question. Ask wall_ahead(), on_red(), on_blue() or on_flag().`, `${w}() เป็นคำสั่งเดิน ไม่ใช่คำถาม ให้ถาม wall_ahead(), on_red(), on_blue() หรือ on_flag()`);
      if (w === "True" || w === "False")
        stop("unsupported", line, `This island doesn't use ${w}. Ask wall_ahead(), on_red(), on_blue() or on_flag().`, `เกาะนี้ไม่ใช้ ${w} ให้ถาม wall_ahead(), on_red(), on_blue() หรือ on_flag()`);
      const s = suggest(w, [...Object.keys(SENSORS), "not", "and", "or"]);
      if (s) {
        const shown = s in SENSORS ? `${s}()` : s;
        stop("unknown_name", line, `I don't know "${w}". Did you mean ${shown}?`, `ฉันไม่รู้จัก "${w}" หมายถึง ${shown} หรือเปล่า?`);
      }
      return stop("unknown_name", line, `I don't know "${w}". Questions are wall_ahead(), on_red(), on_blue() and on_flag().`, `ฉันไม่รู้จัก "${w}" คำถามมี wall_ahead(), on_red(), on_blue() และ on_flag()`);
    };
    const notExpr = (): CondExpr => {
      if (peek()?.v === "not") {
        p++;
        return { op: "not", a: notExpr() };
      }
      return atom();
    };
    const andExpr = (): CondExpr => {
      let a = notExpr();
      while (peek()?.v === "and") {
        p++;
        a = { op: "and", a, b: notExpr() };
      }
      return a;
    };
    const orExpr = (): CondExpr => {
      let a = andExpr();
      while (peek()?.v === "or") {
        p++;
        a = { op: "or", a, b: andExpr() };
      }
      return a;
    };
    const expr = orExpr();
    if (p < toks.length) {
      const t = toks[p];
      if (t.v === ")")
        stop("missing_parens", line, `There is an extra ")" on line ${line}.`, `บรรทัด ${line} มี ")" เกินมา`);
      if (t.t === "name" && (t.v in SENSORS || t.v === "not"))
        stop("unsupported", line, `Join two questions with "and" or "or".`, `เชื่อมสองคำถามด้วย "and" หรือ "or"`);
      bad(t);
    }
    return expr;
  }
}

/** Parses a program. The first problem found (top to bottom) is reported. */
export function parseText(src: string): ParseResult {
  const lines = codeLines(src);
  const laterDefs = new Map<string, number>();
  for (const l of lines) {
    const m = /^def\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(l.text);
    if (m && !laterDefs.has(m[1])) laterDefs.set(m[1], l.line);
  }
  const ctx: Ctx = { fn: null, laterDefs, defs: {} };
  try {
    const body = new Parser(lines, ctx).parseProgram();
    return { ok: true, program: { body, defs: ctx.defs } };
  } catch (e) {
    if (e instanceof ParseFail) return { ok: false, error: e.error };
    throw e;
  }
}

// ─── features (mustUse) ─────────────────────────────────────────────────────

function condFeatures(c: CondExpr, out: Set<TextFeature>) {
  if (c.op === "sense") return;
  out.add(c.op);
  condFeatures(c.a, out);
  if (c.op !== "not") condFeatures(c.b, out);
}

export function featuresOf(program: TextProgram): Set<TextFeature> {
  const out = new Set<TextFeature>();
  const walk = (body: Stmt[], inLoop: boolean) => {
    for (const s of body) {
      switch (s.k) {
        case "move":
          if (s.move !== "forward") out.add(s.move);
          break;
        case "for":
        case "while":
          out.add(s.k);
          if (inLoop) out.add("nested");
          if (s.k === "while") condFeatures(s.cond, out);
          walk(s.body, true);
          break;
        case "if":
          out.add("if");
          s.branches.forEach((b, i) => {
            if (b.cond === null) out.add("else");
            else {
              if (i > 0) out.add("elif");
              condFeatures(b.cond, out);
            }
            walk(b.body, inLoop);
          });
          break;
        case "def":
          out.add("def");
          if (s.param) out.add("param");
          walk(s.body, false);
          break;
        default:
          break;
      }
    }
  };
  walk(program.body, false);
  return out;
}

export function missingFeatures(program: TextProgram, mustUse: TextFeature[]): TextFeature[] {
  const have = featuresOf(program);
  return mustUse.filter((f) => !have.has(f));
}

// ─── running ────────────────────────────────────────────────────────────────

export const lineBlockId = (line: number) => `L${line}`;
export const lineOfBlockId = (id: string): number | null => (/^L(\d+)$/.test(id) ? Number(id.slice(1)) : null);

export function evalCond(c: CondExpr, sense: (s: Cond) => boolean): boolean {
  switch (c.op) {
    case "sense":
      return sense(c.sense);
    case "not":
      return !evalCond(c.a, sense);
    case "and":
      return evalCond(c.a, sense) && evalCond(c.b, sense);
    case "or":
      return evalCond(c.a, sense) || evalCond(c.b, sense);
  }
}

/**
 * Runs a parsed program on one board. A run that hits the event cap (MAX_EVENTS) or the
 * statement cap (MAX_STEPS) without bumping is "stuck": a loop that never ends.
 */
export function runText(level: RobotLevel, program: TextProgram): RunResult {
  const sim = createRobotSim(level);
  let steps = 0;
  let runaway = false;
  const value = (a: Arg, env: Record<string, number>) => (a.kind === "num" ? a.value : (env[a.name] ?? 0));
  const test = (c: CondExpr) => evalCond(c, (s) => sim.check(s));

  const exec = (body: Stmt[], env: Record<string, number>) => {
    for (const s of body) {
      if (sim.stopped) return;
      if (++steps > MAX_STEPS) {
        runaway = true;
        sim.stopped = true;
        return;
      }
      const id = lineBlockId(s.line);
      switch (s.k) {
        case "move":
          if (s.move === "forward") sim.forward(id);
          else sim.turn(id, s.move === "left" ? -1 : 1);
          break;
        case "for": {
          const n = value(s.count, env);
          for (let i = 0; i < n && !sim.stopped; i++) exec(s.body, env);
          break;
        }
        case "while":
          while (!sim.stopped) {
            const ok = test(s.cond);
            sim.emit(id, "check", false, ok);
            if (!ok || sim.stopped) break;
            exec(s.body, env);
            if (++steps > MAX_STEPS) {
              runaway = true;
              sim.stopped = true;
            }
          }
          break;
        case "if":
          for (const b of s.branches) {
            if (b.cond === null) {
              exec(b.body, env);
              break;
            }
            const ok = test(b.cond);
            sim.emit(lineBlockId(b.line), "check", false, ok);
            if (sim.stopped) break;
            if (ok) {
              exec(b.body, env);
              break;
            }
          }
          break;
        case "call": {
          const def = program.defs[s.name];
          sim.emit(id, "call");
          const inner = def.param && s.arg ? { [def.param]: value(s.arg, env) } : {};
          exec(def.body, inner);
          break;
        }
        default:
          break;
      }
    }
  };

  exec(program.body, {});
  return sim.finish(runaway || sim.events.length >= MAX_EVENTS);
}

/** Parse once, run on every board. */
export function runTextOnBoards(boards: RobotLevel[], src: string): { parse: ParseResult; results: RunResult[] } {
  const parse = parseText(src);
  return { parse, results: parse.ok ? boards.map((b) => runText(b, parse.program)) : [] };
}
