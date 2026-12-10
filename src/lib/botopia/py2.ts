// Botopia Worlds 2+ — a small, safe Python interpreter for Nano. Pure code (no browser APIs), so
// scripts/verify-botopia.mjs and scripts/verify-py2.mjs can run it in Node; imports use ".ts".
//
// It reads a real subset of Python 3, so the code a child writes here runs in real Python too (apart
// from Nano's own functions):
//   values      whole numbers (any size), "text" (escapes like \n, f"{x:.2f}" strings), True / False / None,
//               [lists], (tuples,), {dictionaries}, {sets}
//   statements  x = 1   a, b = b, a   x = y = 0   x += 1 (-= *= //= %= **= |= ...)   xs[i] = v   obj.x = v
//               if / elif / else   while   for (also  for k, v in d.items():)   break  continue  pass
//               def with default and keyword inputs, *args, nested functions, return, lambda
//               global / nonlocal   class (inheritance, super())   try / except / else / finally
//               raise   assert   del   one-line bodies like  if x < 0: return 0
//   expressions + - * // % ** (and | & ^ << >> ~ on whole numbers and sets)   comparisons, also chained (0 <= x < 9)
//               in   not in   is   is not   and  or  not   x if c else y   slices xs[a:b:step]
//               [x * x for x in xs if x > 0]   {k: v for k, v in pairs}   {x % 3 for x in xs}
//   built-ins   print len range max min sum abs str int ord chr sorted list (World 2), tuple dict set bool
//               enumerate zip any all round reversed divmod pow isinstance type repr map filter format
//               getattr setattr hasattr super, and the exception names (ValueError, KeyError, ...)
//   methods     see METHODS (list, text, dictionary, tuple, set, deque)
//   Nano        forward() left() right() jump() mine()
//               path_ahead() path_left() path_right() rock_ahead() at_flag()
//               number()  sign()  on_crystal()  facing() ("N" "E" "S" "W")
// University levels (py2Mode "uni", parsePy2(src, { uni: true })) also get decimal numbers (2.5, 7 / 2,
// float( ), round(x, 2)) and import: math, collections (deque) and heapq. Other levels keep whole
// numbers only, so "/" and 3.5 stay errors with a "use //" hint, exactly as before.
// Small differences from CPython, on purpose: a set keeps insertion order (so {3, 1} prints {3, 1});
// d.keys() / d.values() / d.items(), map, filter, zip, enumerate, reversed and (x for ...) give lists;
// those (and generators) skip the list size limit, since they stand in for one-at-a-time iterators;
// a for loop walks a snapshot of its list; a function may read a global name it later assigns (no
// UnboundLocalError); and functions defined at the top may be called from lines above their def.
// Slow work inside one line (maths on huge numbers, sum(range(10**5))) also uses up ticks (see heavy).
// A level may switch some built-ins off (py2Ban), e.g. sorted() on a level where you write the sort, and
// raise the safety limits (py2Limits). A program runs to the end. It wins if Nano FINISHES on the flag
// (with every gear) and printed exactly the lines the map asks for.

import { parseLevel, type CodeLevelDef, type Cmd, type MapSpec, type PyData, type Py2Limits } from "./levels.ts";
import { Halt, Run, failMessage, noChanges, type SimResult } from "./sim.ts";
import { oracleExtras } from "./oracle.ts";

// ---------------------------------------------------------------- errors

export class Py2Error extends Error {
  line: number;
  /** the Python exception this raises; null for a mistake in how the code is written, or one of Nano's
   *  safety limits (try / except can't catch those) */
  exc: PyInst | null;
  constructor(line: number, msg: string, exc: PyInst | null = null) {
    super(`Line ${line}: ${msg}`);
    this.line = line;
    this.exc = exc;
  }
}

const DIV_MSG = "Nano uses whole numbers: divide with // (for example 7 // 2 is 3).";
const FLOAT_MSG = "Nano only uses whole numbers here, like 3 (not 3.5).";

// ---------------------------------------------------------------- tokens

type Tok = { t: "num" | "float" | "str" | "fstr" | "name" | "op"; v: string };

const OPS = [
  "//=", "**=", "<<=", ">>=", "**", "==", "!=", "<=", ">=", "+=", "-=", "*=", "/=", "%=", "|=", "&=", "^=", "<<", ">>", "//", "->",
  "+", "-", "*", "/", "%", "<", ">", "=", "(", ")", "[", "]", "{", "}", ",", ":", ".", "|", "&", "^", "~",
];
const AUG = ["+=", "-=", "*=", "/=", "//=", "%=", "**=", "|=", "&=", "^=", "<<=", ">>="];
const ESC: Record<string, string> = { n: "\n", t: "\t", r: "\r", "0": "\0", a: "\x07", b: "\b", f: "\f", v: "\v", "\\": "\\", "'": "'", '"': '"' };

/** Read the quoted text that starts at text[i]: its value, and the position after the closing quote. */
function readStr(text: string, i: number, line: number, raw: boolean): [string, number] {
  const q = text.startsWith(text[i].repeat(3), i) ? text[i].repeat(3) : text[i]; // "text" or """text"""
  let v = "";
  for (let j = i + q.length; j < text.length; j++) {
    const c = text[j];
    if (text.startsWith(q, j)) return [v, j + q.length];
    if (c !== "\\" || j + 1 >= text.length) {
      v += c;
      continue;
    }
    const d = text[++j];
    const hex = d === "x" ? 2 : d === "u" ? 4 : 0;
    if (raw) v += "\\" + d;
    else if (d in ESC) v += ESC[d];
    else if (hex && /^[0-9a-fA-F]+$/.test(text.substr(j + 1, hex)) && text.substr(j + 1, hex).length === hex) {
      v += String.fromCharCode(parseInt(text.substr(j + 1, hex), 16));
      j += hex;
    } else v += "\\" + d;
  }
  throw new Py2Error(line, `this text needs a closing ${q} quote.`);
}

function tokenize(text: string, line: number, uni: boolean): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === " ") {
      i++;
      continue;
    }
    if (/[0-9]/.test(c)) {
      let j = i;
      if (c === "0" && /[xXoObB]/.test(text[i + 1] ?? "")) {
        j = i + 2;
        while (j < text.length && /[0-9a-zA-Z_]/.test(text[j])) j++;
        let v: bigint;
        try {
          v = BigInt(text.slice(i, i + 2).toLowerCase() + text.slice(i + 2, j).replace(/_/g, ""));
        } catch {
          throw new Py2Error(line, `"${text.slice(i, j)}" isn't a number Python can read.`);
        }
        out.push({ t: "num", v: String(v) });
        i = j;
        continue;
      }
      while (j < text.length && /[0-9_]/.test(text[j])) j++;
      let float = false;
      if (text[j] === ".") {
        if (!uni) throw new Py2Error(line, FLOAT_MSG);
        float = true;
        j++;
        while (j < text.length && /[0-9_]/.test(text[j])) j++;
      }
      if (uni && /[eE]/.test(text[j] ?? "") && /^[+-]?[0-9]/.test(text.slice(j + 1, j + 3))) {
        float = true;
        j += /[+-]/.test(text[j + 1]) ? 2 : 1;
        while (j < text.length && /[0-9]/.test(text[j])) j++;
      }
      out.push({ t: float ? "float" : "num", v: text.slice(i, j).replace(/_/g, "") });
      i = j;
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i;
      while (j < text.length && /[A-Za-z0-9_]/.test(text[j])) j++;
      const name = text.slice(i, j);
      // f"..." and r"..." strings
      if (/^([fFrR]|[fF][rR]|[rR][fF])$/.test(name) && (text[j] === '"' || text[j] === "'")) {
        const [v, end] = readStr(text, j, line, /[rR]/.test(name));
        out.push({ t: /[fF]/.test(name) ? "fstr" : "str", v });
        i = end;
        continue;
      }
      out.push({ t: "name", v: name });
      i = j;
      continue;
    }
    if (c === '"' || c === "'") {
      const [v, end] = readStr(text, i, line, false);
      out.push({ t: "str", v });
      i = end;
      continue;
    }
    const op = OPS.find((o) => text.startsWith(o, i));
    if (!op) throw new Py2Error(line, `I don't understand the symbol "${c}".`);
    out.push({ t: "op", v: op });
    i += op.length;
  }
  return out;
}

// ---------------------------------------------------------------- syntax tree

type Arg = { e: Expr; kw?: string; star?: 1 | 2 };
type CompFor = { target: Expr; it: Expr; ifs: Expr[] };
/** f-string pieces: plain text, or a {field!conv:spec} (the spec may hold fields too) */
type FPart = string | { e: Expr; conv: string; spec: FPart[] };
interface Param {
  name: string;
  dflt: Expr | null;
}
interface Params {
  list: Param[];
  star: string | null;
  kwstar: string | null;
}

type Expr =
  | { k: "num"; v: number | bigint }
  | { k: "float"; v: number }
  | { k: "str"; v: string }
  | { k: "fstr"; parts: FPart[] }
  | { k: "const"; v: boolean | null }
  | { k: "name"; v: string }
  | { k: "list" | "tuple" | "set"; items: Expr[] }
  | { k: "dict"; items: Array<[Expr, Expr]> }
  | { k: "comp"; kind: "list" | "set" | "dict" | "gen"; elt: Expr; val: Expr | null; fors: CompFor[] }
  | { k: "slice"; obj: Expr; a: Expr | null; b: Expr | null; c: Expr | null }
  | { k: "bin"; op: string; a: Expr; b: Expr }
  | { k: "cmp"; ops: string[]; items: Expr[] }
  | { k: "not" | "neg" | "pos" | "inv"; a: Expr }
  | { k: "if"; cond: Expr; a: Expr; b: Expr }
  | { k: "lambda"; params: Params; body: Expr }
  | { k: "call"; f: Expr; args: Arg[] }
  | { k: "method"; obj: Expr; m: string; args: Arg[] }
  | { k: "attr"; obj: Expr; name: string }
  | { k: "index"; obj: Expr; i: Expr }
  | { k: "star"; e: Expr };

interface Handler {
  type: Expr | null;
  as: string | null;
  body: Stmt[];
}
interface FnDef {
  name: string;
  params: Params;
  body: Stmt[];
  line: number;
}

type Stmt =
  | { k: "expr"; e: Expr; line: number }
  | { k: "set"; targets: Expr[]; e: Expr; line: number }
  | { k: "aug"; target: Expr; op: string; e: Expr; line: number }
  | { k: "if"; arms: Array<{ cond: Expr; body: Stmt[] }>; else: Stmt[] | null; line: number }
  | { k: "while"; cond: Expr; body: Stmt[]; else: Stmt[] | null; line: number }
  | { k: "for"; target: Expr; it: Expr; body: Stmt[]; else: Stmt[] | null; line: number }
  | { k: "return"; e: Expr | null; line: number }
  | { k: "def"; fn: FnDef; line: number }
  | { k: "class"; name: string; bases: Expr[]; body: Stmt[]; line: number }
  | { k: "try"; body: Stmt[]; handlers: Handler[]; else: Stmt[] | null; fin: Stmt[] | null; line: number }
  | { k: "raise"; e: Expr | null; line: number }
  | { k: "assert"; cond: Expr; msg: Expr | null; line: number }
  | { k: "global" | "nonlocal"; names: string[]; line: number }
  | { k: "import"; items: Array<{ mod: string; name: string | null; as: string }>; line: number }
  | { k: "del"; targets: Expr[]; line: number }
  | { k: "break" | "continue" | "pass"; line: number };

export interface Py2Program {
  main: Stmt[];
  /** functions defined at the top, so (as in World 2) a line above a def may already call it */
  fns: Record<string, FnDef>;
  /** lines of code (not blank, not only a comment): World 2's "par" measure */
  lines: number;
  /** read as a university level: decimal numbers, "/" and import are allowed */
  uni: boolean;
}

export interface Py2Options {
  uni?: boolean;
}

/** How a level's Python is read. */
export const py2Options = (lv: { py2Mode?: "uni" }): Py2Options => ({ uni: lv.py2Mode === "uni" });

const ACT: Record<string, Cmd> = { forward: "F", left: "L", right: "R", jump: "J", mine: "M" };
const SENSORS = ["path_ahead", "path_left", "path_right", "rock_ahead", "at_flag", "number", "sign", "on_crystal", "facing"];
const BUILTINS = [
  ...["print", "len", "range", "max", "min", "sum", "abs", "str", "int", "ord", "chr", "sorted", "list"],
  ...["float", "bool", "tuple", "dict", "set", "enumerate", "zip", "any", "all", "round", "reversed", "divmod", "pow"],
  ...["isinstance", "type", "repr", "map", "filter", "format", "getattr", "setattr", "hasattr", "super", "input"],
];
const METHODS: Record<string, string[]> = {
  list: ["append", "pop", "insert", "index", "count", "remove", "reverse", "sort", "extend", "copy", "clear"],
  text: [
    ...["upper", "lower", "find", "index", "count", "split", "join", "replace", "isdigit", "startswith", "strip"],
    ...["endswith", "lstrip", "rstrip", "isalpha", "isupper", "islower", "isalnum", "isspace", "title", "capitalize"],
    ...["rfind", "zfill", "ljust", "rjust", "center", "format"],
  ],
  dict: ["get", "keys", "values", "items", "pop", "update", "setdefault", "copy", "clear", "popitem"],
  tuple: ["index", "count"],
  set: ["add", "remove", "discard", "pop", "clear", "copy", "union", "intersection", "difference", "symmetric_difference", "issubset", "issuperset", "isdisjoint", "update"],
  deque: ["append", "appendleft", "pop", "popleft", "extend", "extendleft", "clear", "copy", "count", "rotate"],
};
const KIND_NAME: Record<string, string> = { list: "a list", text: "text", dict: "a dictionary", tuple: "a tuple", set: "a set", deque: "a deque" };
const ALL_METHODS = [...new Set(Object.values(METHODS).flat())];
/** attributes a program without classes or import may still read */
const ATTRS = ["__name__", "__class__", "args"];
const KEYWORDS = [
  ...["if", "elif", "else", "while", "for", "in", "def", "return", "and", "or", "not", "True", "False", "None", "break", "continue", "pass"],
  ...["class", "try", "except", "finally", "raise", "assert", "import", "from", "as", "is", "lambda", "global", "nonlocal", "del"],
  ...["with", "yield", "async", "await"],
];
/** The modules a "uni" level may import, and what each one has. */
const MODULES: Record<string, string[]> = {
  math: [
    ...["sqrt", "floor", "ceil", "gcd", "lcm", "log", "log2", "log10", "isqrt", "factorial", "fabs", "trunc", "exp"],
    ...["sin", "cos", "tan", "atan2", "hypot", "isclose", "pow", "pi", "e", "tau", "inf", "nan"],
  ],
  collections: ["deque"],
  heapq: ["heappush", "heappop", "heapify"],
};
const EXC_TREE: Array<[string, string]> = [
  ["BaseException", "object"],
  ["Exception", "BaseException"],
  ["ArithmeticError", "Exception"],
  ["ZeroDivisionError", "ArithmeticError"],
  ["OverflowError", "ArithmeticError"],
  ["LookupError", "Exception"],
  ["IndexError", "LookupError"],
  ["KeyError", "LookupError"],
  ["ValueError", "Exception"],
  ["TypeError", "Exception"],
  ["NameError", "Exception"],
  ["AttributeError", "Exception"],
  ["AssertionError", "Exception"],
  ["RuntimeError", "Exception"],
  ["RecursionError", "RuntimeError"],
  ["NotImplementedError", "RuntimeError"],
  ["StopIteration", "Exception"],
];

/** Every name the editor's "Did you mean" can suggest. */
export const PY2_NAMES = [...Object.keys(ACT), ...SENSORS, ...BUILTINS, ...ALL_METHODS, ...EXC_TREE.map(([n]) => n)];

/** a def or class may not reuse these names */
const reserved = (name: string) => name in ACT || SENSORS.includes(name) || BUILTINS.includes(name);

/** the option nearest to word (2 typos at most); strict also skips guesses that change half the word (walk -> all) */
function closest(word: string, options: string[], strict = false): string | null {
  const dist = (a: string, b: string) => {
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return dp[a.length][b.length];
  };
  let best: string | null = null;
  let bd = 3;
  for (const o of options) {
    const d = dist(word.toLowerCase(), o.toLowerCase());
    if (d < bd && !(strict && d * 2 >= word.length)) {
      bd = d;
      best = o;
    }
  }
  return best;
}

/** whole-number literal: a plain JS number while exact, a BigInt beyond that */
const intLit = (s: string): number | bigint => (s.length < 16 ? Number(s) : normInt(BigInt(s)));

interface Ctx {
  uni: boolean;
  /** a university program, or one with classes or imports: any attribute name may exist */
  open: boolean;
}

/** Expression parser for one line's tokens (precedence climbing, the same order as Python). */
class ExprParser {
  toks: Tok[];
  pos = 0;
  line: number;
  ctx: Ctx;
  constructor(toks: Tok[], line: number, ctx: Ctx) {
    this.toks = toks;
    this.line = line;
    this.ctx = ctx;
  }
  peek(v?: string) {
    const t = this.toks[this.pos];
    return v === undefined ? t : t && (t.t === "op" || t.t === "name") && t.v === v ? t : undefined;
  }
  isOp(v: string, off = 0) {
    const t = this.toks[this.pos + off];
    return !!t && t.t === "op" && t.v === v;
  }
  isName(v: string, off = 0) {
    const t = this.toks[this.pos + off];
    return !!t && t.t === "name" && t.v === v;
  }
  eat(v: string) {
    if (this.peek(v)) {
      this.pos++;
      return true;
    }
    return false;
  }
  need(v: string, what: string) {
    if (!this.eat(v)) throw new Py2Error(this.line, what);
  }
  done() {
    return this.pos >= this.toks.length;
  }
  fail(msg: string): never {
    throw new Py2Error(this.line, msg);
  }
  /** a, b, c  (a tuple when there is a comma) */
  exprList(): Expr {
    const first = this.starOr();
    if (!this.isOp(",")) return first;
    const items = [first];
    while (this.eat(",")) {
      if (this.done() || [")", "]", "}", "=", ":"].some((v) => this.isOp(v))) break;
      items.push(this.starOr());
    }
    return { k: "tuple", items };
  }
  starOr(): Expr {
    return this.eat("*") ? { k: "star", e: this.bitor() } : this.expr();
  }
  expr(): Expr {
    if (this.isName("lambda")) {
      this.pos++;
      const params = this.params(":");
      return { k: "lambda", params, body: this.expr() };
    }
    const a = this.or();
    if (!this.isName("if")) return a;
    this.pos++;
    const cond = this.or();
    if (!this.eat("else")) this.fail("a one-line if needs an else, like  x if x > 0 else 0");
    return { k: "if", cond, a, b: this.expr() };
  }
  /** inputs of a def (up to ")") or a lambda (up to ":"), with defaults, *args and **kwargs */
  params(end: string): Params {
    const out: Params = { list: [], star: null, kwstar: null };
    if (this.eat(end)) return out;
    const name = () => {
      const p = this.toks[this.pos++];
      if (p?.t !== "name" || KEYWORDS.includes(p.v)) this.fail("the inputs of a function are names, like  def walk(steps):");
      return p.v;
    };
    for (;;) {
      if (this.eat("**")) out.kwstar = name();
      else if (this.eat("*")) out.star = name();
      else {
        const p = name();
        if (end === ")" && this.eat(":")) this.expr(); // a type hint: Python ignores it, so do we
        let dflt: Expr | null = null;
        if (this.eat("=")) dflt = this.expr();
        else if (out.list.some((x) => x.dflt)) this.fail(`"${p}" needs a default value too, because the input before it has one.`);
        out.list.push({ name: p, dflt });
      }
      if (this.eat(end)) return out;
      if (!this.eat(",")) this.fail("put commas between the function's inputs.");
      if (end === ")" && this.eat(")")) return out;
    }
  }
  or(): Expr {
    let a = this.and();
    while (this.eat("or")) a = { k: "bin", op: "or", a, b: this.and() };
    return a;
  }
  and(): Expr {
    let a = this.not();
    while (this.eat("and")) a = { k: "bin", op: "and", a, b: this.not() };
    return a;
  }
  not(): Expr {
    if (this.eat("not")) return { k: "not", a: this.not() };
    return this.cmp();
  }
  cmp(): Expr {
    const items = [this.bitor()];
    const ops: string[] = [];
    for (;;) {
      const t = this.peek();
      let op: string | null = null;
      if (t?.t === "op" && ["==", "!=", "<", ">", "<=", ">="].includes(t.v)) op = t.v;
      else if (t?.t === "name" && t.v === "in") op = "in";
      else if (t?.t === "name" && t.v === "not" && this.isName("in", 1)) {
        this.pos++;
        op = "not in";
      } else if (t?.t === "name" && t.v === "is") op = this.isName("not", 1) ? "is not" : "is";
      else if (t?.t === "op" && t.v === "=") this.fail("to compare two values use == (two equals signs). One = stores a value.");
      if (!op) break;
      this.pos += op === "is not" ? 2 : 1;
      ops.push(op);
      items.push(this.bitor());
    }
    return ops.length ? { k: "cmp", ops, items } : items[0];
  }
  /** one level of left-to-right binary operators */
  binLevel(ops: string[], next: () => Expr): Expr {
    let a = next();
    for (;;) {
      const t = this.peek();
      if (t?.t === "op" && ops.includes(t.v)) {
        this.pos++;
        a = { k: "bin", op: t.v, a, b: next() };
      } else return a;
    }
  }
  bitor(): Expr {
    return this.binLevel(["|"], () => this.binLevel(["^"], () => this.binLevel(["&"], () => this.binLevel(["<<", ">>"], () => this.sum()))));
  }
  sum(): Expr {
    return this.binLevel(["+", "-"], () => this.term());
  }
  term(): Expr {
    let a = this.unary();
    for (;;) {
      const t = this.peek();
      if (t?.t === "op" && t.v === "/" && !this.ctx.uni) this.fail(DIV_MSG);
      if (t?.t === "op" && ["*", "/", "//", "%"].includes(t.v)) {
        this.pos++;
        a = { k: "bin", op: t.v, a, b: this.unary() };
      } else return a;
    }
  }
  unary(): Expr {
    if (this.eat("-")) return { k: "neg", a: this.unary() };
    if (this.eat("+")) return { k: "pos", a: this.unary() };
    if (this.eat("~")) return { k: "inv", a: this.unary() };
    const a = this.post();
    if (this.eat("**")) return { k: "bin", op: "**", a, b: this.unary() };
    return a;
  }
  args(): Arg[] {
    const out: Arg[] = [];
    if (this.eat(")")) return out;
    for (;;) {
      if (this.eat("**")) out.push({ e: this.expr(), star: 2 });
      else if (this.eat("*")) out.push({ e: this.expr(), star: 1 });
      else if (this.toks[this.pos]?.t === "name" && this.isOp("=", 1)) {
        const kw = this.toks[this.pos].v;
        this.pos += 2;
        out.push({ e: this.expr(), kw });
      } else {
        const e = this.expr();
        out.push({ e: this.isName("for") ? this.compTail("gen", e, null) : e });
      }
      if (this.eat(")")) return out;
      this.need(",", "put a comma between values, and close the brackets with ).");
      if (this.eat(")")) return out;
    }
  }
  post(): Expr {
    let e = this.atom();
    for (;;) {
      if (this.eat("[")) e = this.subscript(e);
      else if (this.eat(".")) {
        const t = this.toks[this.pos++];
        if (t?.t !== "name") this.fail("write a name after the dot, like scores.append(3).");
        if (!this.ctx.open && !ALL_METHODS.includes(t.v) && !ATTRS.includes(t.v)) {
          const s = closest(t.v, ALL_METHODS);
          this.fail(`Nano doesn't know the method .${t.v}( ).${s ? ` Did you mean .${s}( )?` : ""}`);
        }
        e = this.eat("(") ? { k: "method", obj: e, m: t.v, args: this.args() } : { k: "attr", obj: e, name: t.v };
      } else if (this.eat("(")) e = { k: "call", f: e, args: this.args() };
      else return e;
    }
  }
  /** after "[": xs[i]  d[a, b]  xs[a:b]  xs[a:b:step] */
  subscript(obj: Expr): Expr {
    const a = this.isOp(":") ? null : this.exprList();
    if (this.eat(":")) {
      const b = this.isOp(":") || this.isOp("]") ? null : this.expr();
      let c: Expr | null = null;
      if (this.eat(":")) c = this.isOp("]") ? null : this.expr();
      this.need("]", "close the square bracket with ].");
      return { k: "slice", obj, a, b, c };
    }
    this.need("]", "close the square bracket with ].");
    return { k: "index", obj, i: a! };
  }
  /** the "for x in xs if c" part of a comprehension */
  compTail(kind: "list" | "set" | "dict" | "gen", elt: Expr, val: Expr | null): Expr {
    const fors: CompFor[] = [];
    while (this.eat("for")) {
      const target = this.targets();
      if (!this.eat("in")) this.fail("write a comprehension like this:  [x * 2 for x in xs]");
      const it = this.or();
      const ifs: Expr[] = [];
      while (this.eat("if")) ifs.push(this.or());
      fors.push({ target, it, ifs });
    }
    return { k: "comp", kind, elt, val, fors };
  }
  /** loop names: x   or   a, b   or   (i, (x, y)) */
  targets(): Expr {
    const one = (): Expr => (this.eat("*") ? { k: "star", e: this.bitor() } : this.bitor());
    const first = one();
    if (!this.isOp(",")) return first;
    const items = [first];
    while (this.eat(",")) {
      if (this.done() || this.isName("in") || this.isOp("=")) break;
      items.push(one());
    }
    return { k: "tuple", items };
  }
  /** split an f-string into text and {fields} */
  fparts(raw: string): FPart[] {
    const out: FPart[] = [];
    let lit = "";
    for (let i = 0; i < raw.length; ) {
      const c = raw[i];
      if ((c === "{" || c === "}") && raw[i + 1] === c) {
        lit += c;
        i += 2;
        continue;
      }
      if (c === "}") this.fail("a single } in an f-string must be written twice: }}");
      if (c !== "{") {
        lit += c;
        i++;
        continue;
      }
      let depth = 0;
      let q: string | null = null;
      let bang = -1;
      let colon = -1;
      let j = i + 1;
      for (; j < raw.length; j++) {
        const d = raw[j];
        if (q) {
          if (d === q) q = null;
        } else if (d === "'" || d === '"') q = d;
        else if ("([{".includes(d)) depth++;
        else if (")]".includes(d)) depth--;
        else if (d === "}") {
          if (depth === 0) break;
          depth--;
        } else if (depth === 0 && colon < 0 && bang < 0 && d === "!" && raw[j + 1] !== "=") bang = j;
        else if (depth === 0 && colon < 0 && d === ":") colon = j;
      }
      if (j >= raw.length) this.fail("an f-string has a { without its closing }.");
      let src = raw.slice(i + 1, bang >= 0 ? bang : colon >= 0 ? colon : j);
      let conv = bang >= 0 ? raw.slice(bang + 1, colon >= 0 ? colon : j) : "";
      // f"{x=}" shows the code too: x=5
      if (/[^=!<>]=\s*$/.test(src)) {
        lit += src;
        src = src.replace(/=\s*$/, "");
        if (!conv && colon < 0) conv = "r";
      }
      if (lit) out.push(lit);
      lit = "";
      const sub = new ExprParser(tokenize(src.trim(), this.line, this.ctx.uni), this.line, this.ctx);
      if (sub.done()) this.fail("an f-string has an empty { }.");
      const e = sub.exprList();
      if (!sub.done()) this.fail(`I can't read the f-string part {${src}}.`);
      out.push({ e, conv, spec: colon >= 0 ? this.fparts(raw.slice(colon + 1, j)) : [] });
      i = j + 1;
    }
    if (lit) out.push(lit);
    return out;
  }
  atom(): Expr {
    const t = this.toks[this.pos++];
    if (!t) this.fail("this line ends too early. Something is missing at the end.");
    if (t.t === "num") return { k: "num", v: intLit(t.v) };
    if (t.t === "float") return { k: "float", v: Number(t.v) };
    if (t.t === "str" || t.t === "fstr") {
      // texts written side by side join up: "ab" "cd" (this also reads a one-line """docstring""")
      const parts: FPart[] = [];
      let fmt = false;
      for (let s: Tok | undefined = t; s && (s.t === "str" || s.t === "fstr"); s = this.toks[this.pos]) {
        if (s !== t) this.pos++;
        if (s.t === "fstr") {
          fmt = true;
          parts.push(...this.fparts(s.v));
        } else parts.push(s.v);
      }
      return fmt ? { k: "fstr", parts } : { k: "str", v: parts.join("") };
    }
    if (t.t === "op" && t.v === "(") {
      if (this.eat(")")) return { k: "tuple", items: [] };
      const e = this.starOr();
      if (this.isName("for")) {
        const g = this.compTail("gen", e, null);
        this.need(")", "close the bracket with ).");
        return g;
      }
      if (!this.isOp(",")) {
        this.need(")", "close the bracket with ).");
        return e;
      }
      const items = [e];
      while (this.eat(",")) {
        if (this.isOp(")")) break;
        items.push(this.starOr());
      }
      this.need(")", "close the bracket with ).");
      return { k: "tuple", items };
    }
    if (t.t === "op" && t.v === "{") {
      if (this.eat("}")) return { k: "dict", items: [] };
      const k = this.expr();
      if (this.eat(":")) {
        const v = this.expr();
        if (this.isName("for")) {
          const c = this.compTail("dict", k, v);
          this.need("}", "close the dictionary with }.");
          return c;
        }
        const items: Array<[Expr, Expr]> = [[k, v]];
        while (!this.eat("}")) {
          this.need(",", "put commas between dictionary items, and close it with }.");
          if (this.eat("}")) break;
          const k2 = this.expr();
          this.need(":", 'a dictionary item is  key: value, like {"left": 3}.');
          items.push([k2, this.expr()]);
        }
        return { k: "dict", items };
      }
      if (this.isName("for")) {
        const c = this.compTail("set", k, null);
        this.need("}", "close the set with }.");
        return c;
      }
      const items = [k];
      while (!this.eat("}")) {
        this.need(",", "put commas between set items, and close it with }.");
        if (this.eat("}")) break;
        items.push(this.expr());
      }
      return { k: "set", items };
    }
    if (t.t === "op" && t.v === "[") {
      if (this.eat("]")) return { k: "list", items: [] };
      const first = this.starOr();
      if (this.isName("for")) {
        const c = this.compTail("list", first, null);
        this.need("]", "close the list with ].");
        return c;
      }
      const items = [first];
      while (!this.eat("]")) {
        this.need(",", "put commas between list items, and close the list with ].");
        if (this.eat("]")) break;
        items.push(this.starOr());
      }
      return { k: "list", items };
    }
    if (t.t === "name") {
      if (t.v === "True" || t.v === "False") return { k: "const", v: t.v === "True" };
      if (t.v === "None") return { k: "const", v: null };
      if (KEYWORDS.includes(t.v)) this.fail(`"${t.v}" can't be used here.`);
      return { k: "name", v: t.v };
    }
    return this.fail(`I didn't expect "${t.v}" here.`);
  }
}

/** can this expression be on the left of = (or be a loop variable)? */
function assignable(e: Expr, many = true): boolean {
  if (e.k === "name" || e.k === "index" || e.k === "attr" || e.k === "slice") return true;
  if (many && (e.k === "tuple" || e.k === "list")) return e.items.every((x) => (x.k === "star" ? assignable(x.e, false) : assignable(x)));
  return false;
}

/** the colon that ends a compound statement's header (not one inside brackets or a lambda), or -1 */
function headerColon(toks: Tok[]): number {
  let depth = 0;
  let lambdas = 0;
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.t === "name" && t.v === "lambda" && depth === 0) lambdas++;
    if (t.t !== "op") continue;
    if (["(", "[", "{"].includes(t.v)) depth++;
    else if ([")", "]", "}"].includes(t.v)) depth--;
    else if (t.v === ":" && depth === 0) {
      if (!lambdas) return i;
      lambdas--;
    }
  }
  return -1;
}

const COMPOUND = ["if", "elif", "else", "while", "for", "def", "class", "try", "except", "finally"];

/** Parse World 2+ Python. Throws Py2Error with a child-friendly message. */
export function parsePy2(src: string, opts: Py2Options = {}): Py2Program {
  const uni = !!opts.uni;
  type Line = { n: number; ind: number; toks: Tok[]; text: string };
  const lines: Line[] = [];
  let count = 0;
  // a line whose brackets are still open continues on the next line, as in Python
  let pend: { n: number; ind: number; text: string } | null = null;
  let depth = 0;
  /** the quotes of a """text""" still open at the end of the line above */
  let open: string | null = null;
  const raws = src.split(/\r?\n/);
  for (let i = 0; i < raws.length; i++) {
    const raw = raws[i];
    const inText = open !== null;
    // strip a comment that is not inside a string, and count open brackets
    let cut = raw.length;
    let q: string | null = open;
    for (let j = 0; j < raw.length; j++) {
      const c = raw[j];
      if (q) {
        if (c === "\\") j++;
        else if (raw.startsWith(q, j)) {
          j += q.length - 1;
          q = null;
        }
      } else if (c === '"' || c === "'") {
        q = raw.startsWith(c.repeat(3), j) ? c.repeat(3) : c;
        j += q.length - 1;
      } else if (c === "#") {
        cut = j;
        break;
      } else if ("([{".includes(c)) depth++;
      else if (")]}".includes(c)) depth = Math.max(0, depth - 1);
    }
    open = q && q.length === 3 ? q : null;
    if (q && !open) depth = 0; // an unclosed quote: let the tokenizer report it on this line
    const code = raw.slice(0, cut).replace(/\s+$/, "");
    if (inText && pend) {
      // a line inside a """text""" is kept as it is, newline included
      pend.text += "\n" + (open ? raw : code);
      if (code.trim()) count++;
    } else {
      if (!code.trim()) continue;
      count++;
      if (/\t/.test(code)) throw new Py2Error(i + 1, "please use spaces, not tabs, to indent.");
      if (pend) pend.text += " " + code.trim();
      else pend = { n: i + 1, ind: code.length - code.trimStart().length, text: code.trim() };
    }
    if (depth > 0 || open) continue;
    lines.push({ ...pend, toks: tokenize(pend.text, pend.n, uni) });
    pend = null;
  }
  if (pend) lines.push({ ...pend, toks: tokenize(pend.text, pend.n, uni) });
  // one-line bodies:  if x > 3: return x  becomes a header line and an indented body line
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (!(l.toks[0]?.t === "name" && COMPOUND.includes(l.toks[0].v))) continue;
    const c = headerColon(l.toks);
    if (c < 0 || c === l.toks.length - 1) continue;
    lines.splice(i + 1, 0, { n: l.n, ind: l.ind + 1, toks: l.toks.slice(c + 1), text: l.text });
    l.toks = l.toks.slice(0, c + 1);
  }
  const ctx: Ctx = { uni, open: uni || lines.some((l) => l.toks.some((t) => t.t === "name" && (t.v === "class" || t.v === "import"))) };
  const prog: Py2Program = { main: [], fns: {}, lines: count, uni };
  let pos = 0;
  const isKw = (l: Line | undefined, v: string) => !!l && l.toks[0]?.t === "name" && l.toks[0].v === v;
  const isColon = (t?: Tok) => t?.t === "op" && t.v === ":";

  const block = (ind: number, inFn: boolean, inLoop: boolean, inClass = false): Stmt[] => {
    const out: Stmt[] = [];
    /** the indented lines under a header */
    const body = (n: number, what: string, fn = inFn, loop = inLoop, cls = false): Stmt[] => {
      const next = lines[pos];
      if (!next || next.ind <= ind) throw new Py2Error(n, what);
      return block(next.ind, fn, loop, cls);
    };
    /** a bare  else:  (or finally:) at this indent, after a block */
    const tail = (kw: string): Stmt[] | null => {
      const el = lines[pos];
      if (!(el && el.ind === ind && isKw(el, kw))) return null;
      pos++;
      if (!(el.toks.length === 2 && isColon(el.toks[1]))) throw new Py2Error(el.n, `write ${kw} like this:  ${kw}:`);
      return body(el.n, `the lines inside ${kw} need to be indented.`);
    };
    while (pos < lines.length) {
      const l = lines[pos];
      if (l.ind < ind) break;
      if (l.ind > ind) throw new Py2Error(l.n, "this line is indented more than it should be.");
      pos++;
      const tk = l.toks;
      const first = tk[0];
      const kw = first.t === "name" ? first.v : "";
      const header = (): Stmt[] => body(l.n, "the lines inside need to be indented (add 4 spaces in front).", inFn, inLoop || kw === "while" || kw === "for");
      /** parse tokens [from, to) as one expression (or a tuple when list is set); with colon, the line must end with ':' */
      const exprOf = (from: number, colon: boolean, list = false, to = tk.length): Expr => {
        let toks = tk.slice(from, to);
        if (colon) {
          const last = toks[toks.length - 1];
          if (!isColon(last)) throw new Py2Error(l.n, "this line needs a colon ( : ) at the end.");
          toks = toks.slice(0, -1);
        }
        if (!toks.length) throw new Py2Error(l.n, "something is missing after the keyword.");
        const p = new ExprParser(toks, l.n, ctx);
        const e = list ? p.exprList() : p.expr();
        if (!p.done()) throw new Py2Error(l.n, `I can't read "${l.text}". Check the brackets and symbols.`);
        return e;
      };
      const names = (from: number): string[] => {
        const out: string[] = [];
        for (let i = from; i < tk.length; i += 2) {
          if (tk[i]?.t !== "name" || KEYWORDS.includes(tk[i].v)) throw new Py2Error(l.n, `write it like this:  ${kw} count`);
          out.push(tk[i].v);
          if (i + 1 < tk.length && !(tk[i + 1].t === "op" && tk[i + 1].v === ",")) throw new Py2Error(l.n, "put commas between the names.");
        }
        if (!out.length) throw new Py2Error(l.n, `write it like this:  ${kw} count`);
        return out;
      };

      if (kw === "pass") {
        out.push({ k: "pass", line: l.n });
        continue;
      }
      if (kw === "break" || kw === "continue") {
        if (!inLoop) throw new Py2Error(l.n, `${kw} only works inside a loop.`);
        out.push({ k: kw, line: l.n });
        continue;
      }
      if (kw === "return") {
        if (!inFn) throw new Py2Error(l.n, "return only works inside a def function.");
        out.push({ k: "return", e: tk.length > 1 ? exprOf(1, false, true) : null, line: l.n });
        continue;
      }
      if (kw === "def") {
        const name = tk[1];
        if (name?.t !== "name" || !(tk[2]?.t === "op" && tk[2].v === "("))
          throw new Py2Error(l.n, "write a function like this:  def walk(steps):");
        if (!inClass && reserved(name.v)) throw new Py2Error(l.n, `"${name.v}" is already a Python or Nano name. Pick another name.`);
        const p = new ExprParser(tk.slice(3), l.n, ctx);
        const params = p.params(")");
        if (p.eat("->")) p.expr(); // a return type hint, ignored
        if (!p.eat(":") || !p.done()) throw new Py2Error(l.n, "this line needs a colon ( : ) at the end.");
        const fn: FnDef = { name: name.v, params, body: body(l.n, "the lines inside the function need to be indented.", true, false), line: l.n };
        if (ind === 0) prog.fns[name.v] = fn;
        out.push({ k: "def", fn, line: l.n });
        continue;
      }
      if (kw === "class") {
        const name = tk[1];
        if (name?.t !== "name" || KEYWORDS.includes(name.v)) throw new Py2Error(l.n, "write a class like this:  class Robot:");
        if (reserved(name.v)) throw new Py2Error(l.n, `"${name.v}" is already a Python or Nano name. Pick another name.`);
        const p = new ExprParser(tk.slice(2), l.n, ctx);
        const bases = p.eat("(") ? p.args() : [];
        if (bases.some((a) => a.kw || a.star)) throw new Py2Error(l.n, "a class lists the classes it builds on, like  class Puppy(Dog):");
        if (!p.eat(":") || !p.done()) throw new Py2Error(l.n, "this line needs a colon ( : ) at the end.");
        out.push({ k: "class", name: name.v, bases: bases.map((a) => a.e), body: body(l.n, "the lines inside the class need to be indented.", false, false, true), line: l.n });
        continue;
      }
      if (kw === "if") {
        const s: Stmt = { k: "if", arms: [{ cond: exprOf(1, true), body: header() }], else: null, line: l.n };
        while (pos < lines.length && lines[pos].ind === ind && isKw(lines[pos], "elif")) {
          const el = lines[pos++];
          const p = new ExprParser(el.toks.slice(1, -1), el.n, ctx);
          const last = el.toks[el.toks.length - 1];
          if (!isColon(last)) throw new Py2Error(el.n, "elif needs a colon ( : ) at the end.");
          if (el.toks.length < 3) throw new Py2Error(el.n, "write a condition after elif.");
          const cond = p.expr();
          if (!p.done()) throw new Py2Error(el.n, `I can't read "${el.text}".`);
          const next = lines[pos];
          if (!next || next.ind <= ind) throw new Py2Error(el.n, "the lines inside elif need to be indented.");
          s.arms.push({ cond, body: block(next.ind, inFn, inLoop) });
        }
        s.else = tail("else");
        out.push(s);
        continue;
      }
      if (kw === "elif" || kw === "else") throw new Py2Error(l.n, `"${kw}" needs an if just above it, at the same indent.`);
      if (kw === "except" || kw === "finally") throw new Py2Error(l.n, `"${kw}" needs a try just above it, at the same indent.`);
      if (kw === "while") {
        out.push({ k: "while", cond: exprOf(1, true), body: header(), else: null, line: l.n });
        (out[out.length - 1] as { else: Stmt[] | null }).else = tail("else");
        continue;
      }
      if (kw === "for") {
        const shape = "write a for loop like this:  for i in range(3):";
        const p = new ExprParser(tk.slice(1), l.n, ctx);
        let target: Expr;
        try {
          target = p.targets();
        } catch {
          throw new Py2Error(l.n, shape);
        }
        if (!assignable(target) || !p.eat("in")) throw new Py2Error(l.n, shape);
        const s: Stmt = { k: "for", target, it: exprOf(p.pos + 1, true, true), body: header(), else: null, line: l.n };
        s.else = tail("else");
        out.push(s);
        continue;
      }
      if (kw === "try") {
        if (!(tk.length === 2 && isColon(tk[1]))) throw new Py2Error(l.n, "write try like this:  try:");
        const s: Stmt = { k: "try", body: body(l.n, "the lines inside try need to be indented."), handlers: [], else: null, fin: null, line: l.n };
        while (pos < lines.length && lines[pos].ind === ind && isKw(lines[pos], "except")) {
          const el = lines[pos++];
          const p = new ExprParser(el.toks.slice(1), el.n, ctx);
          const h: Handler = { type: null, as: null, body: [] };
          if (!p.isOp(":")) {
            h.type = p.exprList();
            if (p.eat("as")) {
              const t = p.toks[p.pos++];
              if (t?.t !== "name" || KEYWORDS.includes(t.v)) throw new Py2Error(el.n, "write except like this:  except ValueError as e:");
              h.as = t.v;
            }
          }
          if (!p.eat(":") || !p.done()) throw new Py2Error(el.n, "write except like this:  except ValueError as e:");
          const next = lines[pos];
          if (!next || next.ind <= ind) throw new Py2Error(el.n, "the lines inside except need to be indented.");
          h.body = block(next.ind, inFn, inLoop);
          s.handlers.push(h);
        }
        if (s.handlers.length) s.else = tail("else");
        s.fin = tail("finally");
        if (!s.handlers.length && !s.fin) throw new Py2Error(l.n, "try needs an except (or finally) below it, at the same indent.");
        out.push(s);
        continue;
      }
      if (kw === "global" || kw === "nonlocal") {
        out.push({ k: kw, names: names(1), line: l.n });
        continue;
      }
      if (kw === "del") {
        const e = exprOf(1, false, true);
        const targets = e.k === "tuple" ? e.items : [e];
        if (!targets.every((t) => t.k === "name" || t.k === "index" || t.k === "attr" || t.k === "slice"))
          throw new Py2Error(l.n, "del removes a name or an item, like  del xs[0]  or  del d[key]");
        out.push({ k: "del", targets, line: l.n });
        continue;
      }
      if (kw === "raise") {
        let e: Expr | null = null;
        if (tk.length > 1) {
          const p = new ExprParser(tk.slice(1), l.n, ctx);
          e = p.expr();
          if (p.eat("from")) p.expr(); // the "cause" is shown by CPython only; Nano ignores it
          if (!p.done()) throw new Py2Error(l.n, `I can't read "${l.text}". Write it like  raise ValueError("bad value")`);
        }
        out.push({ k: "raise", e, line: l.n });
        continue;
      }
      if (kw === "assert") {
        const p = new ExprParser(tk.slice(1), l.n, ctx);
        if (p.done()) throw new Py2Error(l.n, "write assert like this:  assert x > 0, \"x must be positive\"");
        const cond = p.expr();
        const msg = p.eat(",") ? p.expr() : null;
        if (!p.done()) throw new Py2Error(l.n, `I can't read "${l.text}". Check the brackets and symbols.`);
        out.push({ k: "assert", cond, msg, line: l.n });
        continue;
      }
      if (kw === "import" || kw === "from") {
        if (!uni) throw new Py2Error(l.n, "import isn't needed on this island: everything Nano's Python knows here is built in.");
        out.push({ k: "import", items: parseImport(tk, l.n), line: l.n });
        continue;
      }
      if (kw === "with" || kw === "yield" || kw === "async" || kw === "await")
        throw new Py2Error(l.n, `"${kw}" isn't part of Nano's Python yet.`);
      // assignment:  name = e   a, b = e   x = y = e   name += e   xs[i] = e   obj.x = e
      const eqs: number[] = [];
      let aug = -1;
      for (let i = 0, d = 0; i < tk.length; i++) {
        const t = tk[i];
        if (t.t === "name" && t.v === "lambda" && d === 0) break;
        if (t.t !== "op") continue;
        if (["(", "[", "{"].includes(t.v)) d++;
        else if ([")", "]", "}"].includes(t.v)) d--;
        else if (d === 0 && t.v === "=") eqs.push(i);
        else if (d === 0 && aug < 0 && !eqs.length && AUG.includes(t.v)) aug = i;
      }
      const eq = aug >= 0 ? aug : eqs.length ? eqs[0] : -1;
      if (eq > 0) {
        if (isColon(tk[tk.length - 1])) throw new Py2Error(l.n, "a line that stores a value doesn't end with a colon.");
        const targetOf = (from: number, to: number, many: boolean): Expr => {
          const seg = tk.slice(from, to);
          if (!seg.length) throw new Py2Error(l.n, `I didn't expect "=" here.`);
          const check = (v: string) => {
            if (KEYWORDS.includes(v)) throw new Py2Error(l.n, `"${v}" is a Python keyword, so it can't be a variable name.`);
            if (v in ACT || SENSORS.includes(v)) throw new Py2Error(l.n, `"${v}" is one of Nano's commands. Pick another variable name.`);
          };
          if (seg.length === 1 && seg[0].t === "name") {
            check(seg[0].v);
            return { k: "name", v: seg[0].v };
          }
          const p = new ExprParser(seg, l.n, ctx);
          const t = many ? p.exprList() : p.expr();
          if (!p.done() || !assignable(t, many))
            throw new Py2Error(l.n, "the left side of = must be a variable name, like count = 0, or an item, like xs[0] = 5.");
          const walk = (x: Expr): void => (x.k === "name" ? check(x.v) : x.k === "tuple" || x.k === "list" ? x.items.forEach(walk) : x.k === "star" ? walk(x.e) : undefined);
          walk(t);
          return t;
        };
        if (aug >= 0) {
          if (tk[aug].v === "/=" && !uni) throw new Py2Error(l.n, DIV_MSG);
          const e = exprOf(aug + 1, false, true);
          out.push({ k: "aug", target: targetOf(0, aug, false), op: tk[aug].v, e, line: l.n });
        } else {
          const e = exprOf(eqs[eqs.length - 1] + 1, false, true);
          out.push({ k: "set", targets: eqs.map((q, j) => targetOf(j ? eqs[j - 1] + 1 : 0, q, true)), e, line: l.n });
        }
        continue;
      }
      if (isColon(tk[tk.length - 1])) throw new Py2Error(l.n, `I can't read "${l.text}". Lines ending in : start with if, elif, else, while, for or def.`);
      const e = exprOf(0, false, true);
      if (e.k === "name" && (e.v in ACT || SENSORS.includes(e.v) || BUILTINS.includes(e.v))) throw new Py2Error(l.n, `add brackets to call it: ${e.v}()`);
      if (e.k === "attr" && ALL_METHODS.includes(e.name)) throw new Py2Error(l.n, `add brackets: .${e.name}( )`);
      out.push({ k: "expr", e, line: l.n });
    }
    return out;
  };

  prog.main = block(0, false, false);
  if (pos < lines.length) throw new Py2Error(lines[pos].n, "this line is indented more than it should be.");
  return prog;
}

/** import math   import heapq as hq   from collections import deque   from math import (sqrt, pi) */
function parseImport(tk: Tok[], line: number): Array<{ mod: string; name: string | null; as: string }> {
  const out: Array<{ mod: string; name: string | null; as: string }> = [];
  const mods = Object.keys(MODULES);
  let i = 1;
  const mod = (): string => {
    const t = tk[i++];
    if (t?.t !== "name" || !(t.v in MODULES))
      throw new Py2Error(line, `Nano's Python has the modules ${mods.join(", ")}${t?.t === "name" ? `, not ${t.v}` : ""}.`);
    return t.v;
  };
  const alias = (dflt: string): string => {
    if (!(tk[i]?.t === "name" && tk[i].v === "as")) return dflt;
    const t = tk[i + 1];
    if (t?.t !== "name" || KEYWORDS.includes(t.v)) throw new Py2Error(line, "write it like this:  import math as m");
    i += 2;
    return t.v;
  };
  const comma = () => {
    if (!(tk[i]?.t === "op" && tk[i].v === ",")) throw new Py2Error(line, "put commas between the names you import.");
    i++;
  };
  if (tk[0].v === "import") {
    for (;;) {
      const m = mod();
      out.push({ mod: m, name: null, as: alias(m) });
      if (i >= tk.length) return out;
      comma();
    }
  }
  const m = mod();
  if (!(tk[i]?.t === "name" && tk[i].v === "import")) throw new Py2Error(line, `write it like this:  from ${m} import ${MODULES[m][0]}`);
  i++;
  const paren = tk[i]?.t === "op" && tk[i].v === "(";
  if (paren) i++;
  for (;;) {
    const t = tk[i++];
    if (t?.t !== "name") throw new Py2Error(line, `import the names you need, like  from ${m} import ${MODULES[m][0]}`);
    if (!MODULES[m].includes(t.v)) {
      const s = closest(t.v, MODULES[m]);
      throw new Py2Error(line, `${m} has no ${t.v}.${s ? ` Did you mean ${s}?` : ""}`);
    }
    out.push({ mod: m, name: t.v, as: alias(t.v) });
    if (paren && tk[i]?.t === "op" && tk[i].v === ")") {
      i++;
      break;
    }
    if (i >= tk.length) break;
    comma();
  }
  if (i < tk.length) throw new Py2Error(line, `I can't read this import line.`);
  return out;
}

// ---------------------------------------------------------------- values

type Int = number | bigint;
const B0 = BigInt(0);
const B1 = BigInt(1);
const B2 = BigInt(2);
const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);
/** Whole numbers stay plain JS numbers while they are exact, and become BigInt beyond that. */
const normInt = (b: bigint): Int => (b <= MAX_SAFE && b >= -MAX_SAFE ? Number(b) : b);
const toBig = (x: Int): bigint => (typeof x === "bigint" ? x : BigInt(x));
const bitLen = (b: bigint) => (b === B0 ? 0 : (b < B0 ? -b : b).toString(2).length);
/** the biggest whole number Nano works with: about 10 000 digits */
const MAX_BITS = 33000;
/** a whole number's size in 64-bit machine words (what BigInt maths costs) */
const words = (x: Int): number => (typeof x === "bigint" ? bitLen(x) / 64 + 1 : 1);
/** CPython (3.11+) won't turn a whole number of more than 4300 digits into text, or back */
const MAX_DIGITS = 4300;
let tenToMax: bigint | null = null;
const tooManyDigits = (b: bigint) => bitLen(b) > 14280 && (b < B0 ? -b : b) >= (tenToMax ??= BigInt(10) ** BigInt(MAX_DIGITS));
/** the longest range( ) sum( ), list( ) and friends may walk through at once */
const RANGE_MAX = 100000;

/** a decimal number (Python float) */
class PyFloat {
  readonly v: number;
  constructor(v: number) {
    this.v = v;
  }
}
class PyTuple {
  readonly items: Val[];
  constructor(items: Val[]) {
    this.items = items;
  }
}
/** A Python dictionary: keeps insertion order. Entries live under a hash text (see Interp.hkey). */
class PyDict {
  m = new Map<string, [Val, Val]>();
  get size() {
    return this.m.size;
  }
  keys(): Val[] {
    return [...this.m.values()].map((e) => e[0]);
  }
  values(): Val[] {
    return [...this.m.values()].map((e) => e[1]);
  }
}
/** A Python set. It keeps insertion order (CPython's order depends on hashes), so a program prints the same every run. */
class PySet {
  m = new Map<string, Val>();
  get size() {
    return this.m.size;
  }
}
class PyRange {
  readonly start: number;
  readonly stop: number;
  readonly step: number;
  constructor(start: number, stop: number, step: number) {
    this.start = start;
    this.stop = stop;
    this.step = step;
  }
  get size() {
    return Math.max(0, Math.ceil((this.stop - this.start) / this.step));
  }
}
class PyDeque {
  items: Val[];
  readonly maxlen: number | null;
  constructor(items: Val[], maxlen: number | null) {
    this.items = items;
    this.maxlen = maxlen;
  }
}
class PyFn {
  readonly name: string;
  readonly params: Params;
  /** default values, worked out when the def runs */
  readonly defaults: Array<Val | undefined>;
  readonly body: Stmt[] | null;
  /** a lambda's expression */
  readonly expr: Expr | null;
  readonly closure: Scope;
  readonly line: number;
  /** the class it was written in (super() needs it) */
  cls: PyClass | null = null;
  constructor(name: string, params: Params, defaults: Array<Val | undefined>, body: Stmt[] | null, expr: Expr | null, closure: Scope, line: number) {
    this.name = name;
    this.params = params;
    this.defaults = defaults;
    this.body = body;
    this.expr = expr;
    this.closure = closure;
    this.line = line;
  }
}
/** a built-in function or type, or a module's function (named "math.sqrt") */
class PyBuiltin {
  readonly name: string;
  constructor(name: string) {
    this.name = name;
  }
}
/** a method of a built-in value, picked up without calling it yet (xs.append), or str.lower */
class PyMethod {
  readonly obj: Val;
  readonly m: string;
  constructor(obj: Val, m: string) {
    this.obj = obj;
    this.m = m;
  }
}
class PyClass {
  readonly name: string;
  readonly attrs: Map<string, Val>;
  /** method resolution order (C3), the class itself first */
  readonly mro: PyClass[];
  /** an exception class */
  readonly exc: boolean;
  constructor(name: string, attrs: Map<string, Val>, mro: PyClass[] | null) {
    this.name = name;
    this.attrs = attrs;
    this.mro = [this, ...(mro ?? [])];
    this.exc = name === "BaseException" || this.mro.some((c) => c !== this && c.exc);
  }
}
class PyInst {
  readonly cls: PyClass;
  attrs = new Map<string, Val>();
  constructor(cls: PyClass) {
    this.cls = cls;
  }
}
class PyBound {
  readonly self: Val;
  readonly fn: PyFn;
  constructor(self: Val, fn: PyFn) {
    this.self = self;
    this.fn = fn;
  }
}
class PyModule {
  readonly name: string;
  constructor(name: string) {
    this.name = name;
  }
}
class PySuper {
  readonly cls: PyClass;
  readonly self: Val;
  constructor(cls: PyClass, self: Val) {
    this.cls = cls;
    this.self = self;
  }
}

type Val =
  | number
  | bigint
  | string
  | boolean
  | null
  | Val[]
  | PyFloat
  | PyTuple
  | PyDict
  | PySet
  | PyRange
  | PyDeque
  | PyFn
  | PyBuiltin
  | PyMethod
  | PyClass
  | PyInst
  | PyBound
  | PyModule
  | PySuper;
type Kw = Array<[string, Val]>;

/** C3 linearisation of the bases' orders (without the class itself), or null when there is none */
function c3(bases: PyClass[]): PyClass[] | null {
  const seqs = [...bases.map((b) => [...b.mro]), [...bases]];
  const out: PyClass[] = [];
  for (;;) {
    const live = seqs.filter((s) => s.length);
    if (!live.length) return out;
    const head = live.map((s) => s[0]).find((h) => !live.some((s) => s.indexOf(h) > 0));
    if (!head) return null;
    out.push(head);
    for (const s of live) if (s[0] === head) s.shift();
  }
}

const OBJECT = new PyClass("object", new Map(), []);
const EXC: Record<string, PyClass> = {};
for (const [name, base] of EXC_TREE) EXC[name] = new PyClass(name, new Map(), [...(base === "object" ? OBJECT : EXC[base]).mro]);

const BUILTIN_VALS = new Map<string, PyBuiltin>();
/** one PyBuiltin per name, so  type(x) == int  works */
const bi = (name: string): PyBuiltin => {
  let b = BUILTIN_VALS.get(name);
  if (!b) BUILTIN_VALS.set(name, (b = new PyBuiltin(name)));
  return b;
};
/** built-in types: what isinstance( ) checks for each */
const TYPES: Record<string, (v: Val) => boolean> = {
  int: (v) => typeof v === "number" || typeof v === "bigint" || typeof v === "boolean",
  float: (v) => v instanceof PyFloat,
  str: (v) => typeof v === "string",
  bool: (v) => typeof v === "boolean",
  list: (v) => Array.isArray(v),
  dict: (v) => v instanceof PyDict,
  tuple: (v) => v instanceof PyTuple,
  set: (v) => v instanceof PySet,
  range: (v) => v instanceof PyRange,
  "collections.deque": (v) => v instanceof PyDeque,
  NoneType: (v) => v === null,
  type: (v) => v instanceof PyClass || (v instanceof PyBuiltin && v.name in TYPES),
  function: (v) => v instanceof PyFn,
  module: (v) => v instanceof PyModule,
};

const isNum = (v: Val): v is number | bigint | boolean | PyFloat => typeof v === "number" || typeof v === "bigint" || typeof v === "boolean" || v instanceof PyFloat;
const isInt = (v: Val): v is number | bigint | boolean => typeof v === "number" || typeof v === "bigint" || typeof v === "boolean";
const intOf = (v: number | bigint | boolean): Int => (typeof v === "boolean" ? (v ? 1 : 0) : v);
const toF = (v: number | bigint | boolean | PyFloat): number => (v instanceof PyFloat ? v.v : Number(intOf(v)));

/** Python's type name, as CPython's messages use it */
const pyType = (v: Val): string =>
  v === null
    ? "NoneType"
    : typeof v === "boolean"
      ? "bool"
      : typeof v === "number" || typeof v === "bigint"
        ? "int"
        : typeof v === "string"
          ? "str"
          : Array.isArray(v)
            ? "list"
            : v instanceof PyFloat
              ? "float"
              : v instanceof PyTuple
                ? "tuple"
                : v instanceof PyDict
                  ? "dict"
                  : v instanceof PySet
                    ? "set"
                    : v instanceof PyRange
                      ? "range"
                      : v instanceof PyDeque
                        ? "collections.deque"
                        : v instanceof PyInst
                          ? v.cls.name
                          : v instanceof PyClass || (v instanceof PyBuiltin && v.name in TYPES)
                            ? "type"
                            : v instanceof PyModule
                              ? "module"
                              : v instanceof PyFn
                                ? "function"
                                : v instanceof PyBound
                                  ? "method"
                                  : "builtin_function_or_method";

/** the kind of value, in the words World 2's messages use */
const typeName = (v: Val): string =>
  v === null
    ? "None"
    : typeof v === "boolean"
      ? "True/False"
      : typeof v === "number" || typeof v === "bigint"
        ? "number"
        : typeof v === "string"
          ? "text"
          : v instanceof PyDict
            ? "dictionary"
            : Array.isArray(v)
              ? "list"
              : v instanceof PyFloat
                ? "decimal number"
                : v instanceof PyInst
                  ? `${v.cls.name} object`
                  : v instanceof PyFn || v instanceof PyBound || v instanceof PyBuiltin || v instanceof PyMethod
                    ? "function"
                    : pyType(v).replace("collections.", "");

/** Python's repr of a decimal number: the shortest digits that read back the same (0.1, 2.0, 1e-05, 1e+16) */
function floatRepr(x: number): string {
  if (Number.isNaN(x)) return "nan";
  if (!Number.isFinite(x)) return x > 0 ? "inf" : "-inf";
  if (x === 0) return Object.is(x, -0) ? "-0.0" : "0.0";
  const [mant, e] = x.toExponential().split("e");
  const exp = Number(e);
  const digits = mant.replace("-", "").replace(".", "");
  const sign = x < 0 ? "-" : "";
  if (exp < -4 || exp >= 16)
    return `${sign}${digits[0]}${digits.length > 1 ? "." + digits.slice(1) : ""}e${exp < 0 ? "-" : "+"}${String(Math.abs(exp)).padStart(2, "0")}`;
  if (exp < 0) return `${sign}0.${"0".repeat(-exp - 1)}${digits}`;
  if (digits.length <= exp + 1) return `${sign}${digits}${"0".repeat(exp + 1 - digits.length)}.0`;
  return `${sign}${digits.slice(0, exp + 1)}.${digits.slice(exp + 1)}`;
}

/** x with p digits after the point, rounding an exact tie to even like Python (toFixed rounds ties up) */
function fixed(x: number, p: number): string {
  if (!Number.isFinite(x)) return Number.isNaN(x) ? "nan" : x > 0 ? "inf" : "-inf";
  const sign = x < 0 || Object.is(x, -0) ? "-" : "";
  const a = Math.abs(x);
  if (a >= 1e21) return sign + BigInt(a).toString() + (p > 0 ? "." + "0".repeat(p) : "");
  const s = a.toFixed(p);
  const exact = a.toFixed(Math.min(100, p + 30));
  const [ip, fp = ""] = exact.split(".");
  if (fp[p] === "5" && /^0*$/.test(fp.slice(p + 1))) {
    const down = ip + (p > 0 ? "." + fp.slice(0, p) : "");
    if (Number(down[down.length - 1]) % 2 === 0) return sign + down;
  }
  return sign + s;
}

/** round to the nearest whole number, ties to even */
function halfEven(q: number): number {
  const f = Math.floor(q);
  const d = q - f;
  return d > 0.5 || (d === 0.5 && f % 2 !== 0) ? f + 1 : f;
}

/** Python's round(x, n) for a decimal number */
function roundFloat(x: number, n: number): number {
  if (!Number.isFinite(x) || n > 300) return x;
  if (n >= 0) return Math.abs(x) >= 1e21 || n > 100 ? x : Number(fixed(x, n));
  const m = 10 ** -n;
  return halfEven(x / m) * m;
}

/** Python's repr of a text: quotes and escapes chosen the same way */
function strRepr(s: string): string {
  const q = s.includes("'") && !s.includes('"') ? '"' : "'";
  let out = q;
  for (const ch of s) {
    const c = ch.charCodeAt(0);
    if (ch === q || ch === "\\") out += "\\" + ch;
    else if (ch === "\n") out += "\\n";
    else if (ch === "\r") out += "\\r";
    else if (ch === "\t") out += "\\t";
    else if (c < 32 || (c >= 0x7f && c <= 0xa0) || c === 0xad) out += "\\x" + c.toString(16).padStart(2, "0");
    else out += ch;
  }
  return out + q;
}

const LETTERS = new RegExp("^\\p{L}+$", "u");
const ALNUM = new RegExp("^[\\p{L}\\p{N}]+$", "u");
const UPPER = new RegExp("[\\p{Lu}\\p{Lt}]", "u");
const LOWER = new RegExp("\\p{Ll}", "u");
const cased = (ch: string) => ch.toLowerCase() !== ch.toUpperCase();

let nextId = 1;
const ids = new WeakMap<object, number>();
const idOf = (o: object): number => {
  let i = ids.get(o);
  if (i === undefined) ids.set(o, (i = nextId++));
  return i;
};

/** Map data (plain JSON) -> Python values; every run gets its own fresh copy. */
function fromData(d: PyData): Val {
  if (Array.isArray(d)) return d.map(fromData);
  if (d !== null && typeof d === "object") {
    const out = new PyDict();
    for (const [k, v] of Object.entries(d)) out.m.set("s" + k, [k, fromData(v)]);
    return out;
  }
  if (typeof d === "number" && !Number.isInteger(d)) return new PyFloat(d);
  return d;
}

class Return {
  v: Val;
  constructor(v: Val) {
    this.v = v;
  }
}
class Break {}
class Continue {}

/** Where names live: a function call, a class body, a comprehension or the whole program. */
class Scope {
  vars = new Map<string, Val>();
  readonly parent: Scope | null;
  /** the function running in this scope (super() needs its class) and its first input */
  readonly fn: PyFn | null;
  self: Val | undefined;
  readonly isClass: boolean;
  /** names declared  global  /  nonlocal  here */
  globals: Set<string> | null = null;
  nonlocals: Set<string> | null = null;
  constructor(parent: Scope | null, fn: PyFn | null = null, self: Val | undefined = undefined, isClass = false) {
    this.parent = parent;
    this.fn = fn;
    this.self = self;
    this.isClass = isClass;
  }
}

/** magic method names for the operators */
const DUNDER: Record<string, string> = { "+": "add", "-": "sub", "*": "mul", "/": "truediv", "//": "floordiv", "%": "mod", "**": "pow", "&": "and", "|": "or", "^": "xor", "<<": "lshift", ">>": "rshift" };
const RICH: Record<string, [string, string]> = { "<": ["__lt__", "__gt__"], ">": ["__gt__", "__lt__"], "<=": ["__le__", "__ge__"], ">=": ["__ge__", "__le__"] };
/** keyword inputs each built-in accepts */
const KW: Record<string, string[]> = {
  print: ["sep", "end"],
  sorted: ["key", "reverse"],
  max: ["key", "default"],
  min: ["key", "default"],
  sum: ["start"],
  enumerate: ["start"],
  round: ["ndigits"],
  int: ["base"],
  "collections.deque": ["maxlen"],
  "math.isclose": ["rel_tol", "abs_tol"],
};

/** A function the level provides (an oracle such as guess(x)). Each call costs `cost` ticks; fn may
 *  throw an Error whose message the child sees on the calling line. */
export interface Py2Extra {
  cost: number;
  fn: (args: unknown[]) => PyData;
}

class Interp {
  run: Run;
  prog: Py2Program;
  out: string[] = [];
  /** printed text still waiting for its newline, after print(x, end="") */
  buf = "";
  depth = 0;
  ban: string[];
  lim: Required<Py2Limits>;
  uni: boolean;
  globals = new Scope(null);
  /** the line running now (for errors inside str( ), sorting and friends) */
  line = 0;
  /** errors being handled by except blocks: a bare  raise  re-raises the newest */
  handling: Py2Error[] = [];
  /** top-level functions made before their def ran */
  fnCache = new Map<FnDef, PyFn>();
  /** functions the level provides (oracles); each call costs extra ticks */
  extra: Record<string, Py2Extra>;
  constructor(run: Run, prog: Py2Program, ban: string[], lim: Required<Py2Limits>, extra: Record<string, Py2Extra> = {}) {
    this.run = run;
    this.prog = prog;
    this.ban = ban;
    this.lim = lim;
    this.uni = prog.uni;
    this.extra = extra;
  }
  banned(name: string, line: number) {
    if (this.ban.includes(name)) this.err(line, `${name}( ) is switched off on this level: the mission is to write it yourself!`);
  }
  /** throw a Python error: msg is what the child sees; type (with arg: CPython's own words, or a KeyError's key) makes it catchable */
  err(line: number, msg: string, type: string | null = null, arg?: Val): never {
    throw new Py2Error(line, msg, type ? this.excOf(type, [arg === undefined ? msg : arg]) : null);
  }
  excOf(type: string, args: Val[]): PyInst {
    const e = new PyInst(EXC[type]);
    e.attrs.set("args", new PyTuple(args));
    return e;
  }
  /** a number used as a position, count or size: a plain JS whole number */
  int_(v: Val, line: number, what: string): number {
    if (typeof v === "boolean") return v ? 1 : 0; // Python: True + 1 == 2
    if (typeof v === "number") return v;
    if (typeof v === "bigint") return this.err(line, "that number is too big for Nano.", "OverflowError", "Python int too large to convert to C ssize_t");
    if (v instanceof PyFloat)
      return this.err(line, `${what} needs a whole number, but got ${floatRepr(v.v)}.`, "TypeError", `'float' object cannot be interpreted as an integer`);
    return this.err(line, `${what} needs a number, but got ${typeName(v)} ${this.repr(v, line)}.`, "TypeError", `'${pyType(v)}' object cannot be interpreted as an integer`);
  }
  truthy(v: Val): boolean {
    if (Array.isArray(v)) return v.length > 0;
    if (v instanceof PyDict || v instanceof PySet) return v.size > 0;
    if (v instanceof PyTuple || v instanceof PyDeque) return v.items.length > 0;
    if (v instanceof PyFloat) return v.v !== 0;
    if (v instanceof PyRange) return v.size > 0;
    if (typeof v === "bigint") return v !== B0;
    if (v instanceof PyInst) {
      const f = this.clsLookup(v.cls, "__bool__") ?? this.clsLookup(v.cls, "__len__");
      return f instanceof PyFn ? this.truthy(this.callFn(f, [v], [], this.line)) : true;
    }
    return !!v;
  }
  /** the items a for loop, sorted( ) or list( ) walks through (a copy) */
  items(v: Val, line: number, what: string): Val[] {
    if (v instanceof PyRange && v.size > RANGE_MAX) this.err(line, `that range is too big for Nano (more than ${RANGE_MAX}).`);
    this.walk(v, line);
    if (Array.isArray(v)) return [...v];
    if (typeof v === "string") return [...v];
    if (v instanceof PyDict) return v.keys();
    if (v instanceof PyTuple || v instanceof PyDeque) return [...v.items];
    if (v instanceof PySet) return [...v.m.values()];
    if (v instanceof PyRange) return [...this.iter(v, line, what)];
    if (v instanceof PyInst) {
      const f = this.clsLookup(v.cls, "__iter__");
      if (f instanceof PyFn) return this.items(this.callFn(f, [v], [], line), line, what);
    }
    return this.err(
      line,
      typeof v === "number" ? `${what} can't go through a number. Use range(${v}).` : `${what} needs a list, text or dictionary, not ${typeName(v)}.`,
      "TypeError",
      `'${pyType(v)}' object is not iterable`,
    );
  }
  /** On university levels, a built-in that walks through a long range, list or text (sum, sorted, in, ...) uses up
   *  ticks too (about one per 125 items), so a loop around it can't freeze the tablet. World 2's lists stay small. */
  walk(v: Val, line: number) {
    if (!this.uni) return;
    const n = Array.isArray(v) || typeof v === "string" ? v.length : v instanceof PyTuple || v instanceof PyDeque ? v.items.length : v instanceof PyDict || v instanceof PySet || v instanceof PyRange ? v.size : 0;
    this.heavy(n / 5, line);
  }
  /** like items( ), but a range is walked one number at a time */
  iter(v: Val, line: number, what: string): Iterable<Val> {
    if (!(v instanceof PyRange)) return this.items(v, line, what);
    const { start, stop, step } = v;
    return {
      *[Symbol.iterator]() {
        for (let i = start; step > 0 ? i < stop : i > stop; i += step) yield i;
      },
    };
  }

  // ------------------------------------------------ names

  lookup(name: string, scope: Scope): Val | undefined {
    for (let s: Scope | null = scope; s; s = s.parent) if (s.vars.has(name)) return s.vars.get(name);
    return undefined;
  }
  bind(name: string, v: Val, scope: Scope, line = this.line) {
    if (scope.globals?.has(name)) this.globals.vars.set(name, v);
    else if (scope.nonlocals?.has(name)) {
      for (let s = scope.parent; s && s !== this.globals; s = s.parent)
        if (s.vars.has(name)) {
          s.vars.set(name, v);
          return;
        }
      this.err(line, `nonlocal ${name}: no function around this one has a "${name}".`, "NameError", `no binding for nonlocal '${name}' found`);
    } else scope.vars.set(name, v);
  }
  /** a name that is not a variable: a built-in, an exception class, or a top-level function */
  builtinValue(name: string, call: boolean): Val | undefined {
    // a function the level provides (oracle) wins over the child's own def of the same name
    if (Object.hasOwn(this.extra, name)) return bi(name);
    if (BUILTINS.includes(name) || (call && SENSORS.includes(name))) return bi(name);
    if (name in EXC) return EXC[name];
    if (name === "object") return OBJECT;
    if (name === "__name__") return "__main__";
    const fd = this.prog.fns[name];
    return fd ? this.hoisted(fd) : undefined;
  }
  hoisted(fd: FnDef): PyFn {
    let f = this.fnCache.get(fd);
    if (!f) this.fnCache.set(fd, (f = this.makeFn(fd.name, fd.params, fd.body, null, this.globals, fd.line)));
    return f;
  }
  makeFn(name: string, params: Params, body: Stmt[] | null, expr: Expr | null, closure: Scope, line: number, defScope = closure): PyFn {
    const defaults = params.list.map((p) => (p.dflt ? this.eval(p.dflt, line, defScope) : undefined));
    return new PyFn(name, params, defaults, body, expr, closure, line);
  }

  // ------------------------------------------------ expressions

  eval(e: Expr, line: number, scope: Scope): Val {
    switch (e.k) {
      case "num":
      case "str":
      case "const":
        return e.v;
      case "float":
        return new PyFloat(e.v);
      case "fstr":
        return this.short(this.fstr(e.parts, line, scope), line);
      case "list":
        return this.listCap(this.spread(e.items, line, scope), line);
      case "tuple":
        return new PyTuple(this.spread(e.items, line, scope));
      case "set": {
        const s = new PySet();
        for (const v of this.spread(e.items, line, scope)) this.sadd(s, v, line);
        return s;
      }
      case "dict": {
        const d = new PyDict();
        for (const [k, v] of e.items) {
          const key = this.eval(k, line, scope);
          this.key(key, line);
          this.dset(d, key, this.eval(v, line, scope), line);
        }
        return d;
      }
      case "comp":
        return this.comp(e, line, scope);
      case "slice": {
        const obj = this.eval(e.obj, line, scope);
        const seq = Array.isArray(obj) || typeof obj === "string" ? obj : obj instanceof PyTuple ? obj.items : obj instanceof PyRange ? this.items(obj, line, "a slice") : null;
        if (seq === null) return this.err(line, `only lists and text can be sliced with [a:b], not ${typeName(obj)}.`, "TypeError", `'${pyType(obj)}' object is not subscriptable`);
        const ev = (x: Expr | null) => (x ? this.eval(x, line, scope) : null);
        const [a, b, c] = [ev(e.a), ev(e.b), ev(e.c)];
        const [start, stop, step] = this.sliceRange(seq.length, a, b, c, line);
        let out: Val[] | string;
        if (step === 1) out = seq.slice(start, Math.max(start, stop));
        else {
          const picked: Val[] = [];
          for (let i = start; step > 0 ? i < stop : i > stop; i += step) picked.push(seq[i]);
          out = typeof seq === "string" ? (picked as string[]).join("") : picked;
        }
        return obj instanceof PyTuple ? new PyTuple(out as Val[]) : out;
      }
      case "name": {
        if (Object.hasOwn(this.extra, e.v)) return bi(e.v);
        const v = this.lookup(e.v, scope);
        if (v !== undefined) return v;
        const b = this.builtinValue(e.v, false);
        if (b !== undefined) return b;
        if (e.v in ACT || SENSORS.includes(e.v)) this.err(line, `add brackets to use it: ${e.v}()`, "TypeError");
        const keys: string[] = [];
        for (let s: Scope | null = scope; s; s = s.parent) keys.push(...s.vars.keys());
        const s = closest(e.v, keys);
        return this.err(line, `"${e.v}" has no value yet. Give it one first, like ${e.v} = 0.${s ? ` Or did you mean ${s}?` : ""}`, "NameError", `name '${e.v}' is not defined`);
      }
      case "not":
        return !this.truthy(this.eval(e.a, line, scope));
      case "neg":
      case "pos":
      case "inv": {
        const v = this.eval(e.a, line, scope);
        const sym = e.k === "neg" ? "-" : e.k === "pos" ? "+" : "~";
        if (v instanceof PyInst) {
          const f = this.clsLookup(v.cls, e.k === "neg" ? "__neg__" : e.k === "pos" ? "__pos__" : "__invert__");
          if (f instanceof PyFn) return this.callFn(f, [v], [], line);
        }
        if (v instanceof PyFloat && e.k !== "inv") return new PyFloat(e.k === "neg" ? -v.v : v.v);
        if (!isInt(v)) return this.err(line, `${sym} needs a number, but got ${typeName(v)} ${this.repr(v, line)}.`, "TypeError", `bad operand type for unary ${sym}: '${pyType(v)}'`);
        const x = intOf(v);
        if (e.k === "pos") return x;
        if (e.k === "inv") return normInt(-toBig(x) - B1);
        return typeof x === "number" ? 0 - x : normInt(-x); // 0 - x: Python has no -0 whole number
      }
      case "if":
        return this.truthy(this.eval(e.cond, line, scope)) ? this.eval(e.a, line, scope) : this.eval(e.b, line, scope);
      case "lambda":
        return this.makeFn("<lambda>", e.params, null, e.body, scope, line);
      case "bin": {
        if (e.op === "and") {
          const a = this.eval(e.a, line, scope);
          return this.truthy(a) ? this.eval(e.b, line, scope) : a;
        }
        if (e.op === "or") {
          const a = this.eval(e.a, line, scope);
          return this.truthy(a) ? a : this.eval(e.b, line, scope);
        }
        return this.binop(e.op, this.eval(e.a, line, scope), this.eval(e.b, line, scope), line);
      }
      case "cmp": {
        let a = this.eval(e.items[0], line, scope);
        for (let i = 0; i < e.ops.length; i++) {
          const b = this.eval(e.items[i + 1], line, scope);
          if (!this.compare(e.ops[i], a, b, line)) return false;
          a = b;
        }
        return true;
      }
      case "index":
        return this.getItem(this.eval(e.obj, line, scope), () => this.eval(e.i, line, scope), line);
      case "attr":
        return this.getAttr(this.eval(e.obj, line, scope), e.name, line);
      case "method": {
        const obj = this.eval(e.obj, line, scope);
        const a = this.evalArgs(e.args, line, scope);
        if (obj instanceof PyInst || obj instanceof PyClass || obj instanceof PyModule || obj instanceof PySuper || obj instanceof PyBuiltin)
          return this.callValue(this.getAttr(obj, e.m, line), a.pos, a.kw, line, scope);
        return this.method(obj, e.m, a.pos, a.kw, line);
      }
      case "call": {
        if (e.f.k === "name") {
          const a = this.evalArgs(e.args, line, scope);
          return this.callName(e.f.v, a.pos, a.kw, line, scope);
        }
        const f = this.eval(e.f, line, scope);
        const a = this.evalArgs(e.args, line, scope);
        return this.callValue(f, a.pos, a.kw, line, scope);
      }
      case "star":
        return this.err(line, "a * only works inside brackets, like print(*xs).");
    }
  }

  /** list / tuple / set items, opening any *xs */
  spread(items: Expr[], line: number, scope: Scope): Val[] {
    const out: Val[] = [];
    for (const x of items) {
      if (x.k === "star") out.push(...this.items(this.eval(x.e, line, scope), line, "*"));
      else out.push(this.eval(x, line, scope));
    }
    return out;
  }
  evalArgs(args: Arg[], line: number, scope: Scope): { pos: Val[]; kw: Kw } {
    const pos: Val[] = [];
    const kw: Kw = [];
    for (const a of args) {
      const v = this.eval(a.e, line, scope);
      if (a.kw) kw.push([a.kw, v]);
      else if (a.star === 1) pos.push(...this.items(v, line, "*"));
      else if (a.star === 2) {
        if (!(v instanceof PyDict)) this.err(line, "** needs a dictionary.", "TypeError", `argument after ** must be a mapping, not ${pyType(v)}`);
        for (const [k, x] of v.m.values()) {
          if (typeof k !== "string") this.err(line, "the keys after ** must be texts.", "TypeError", "keywords must be strings");
          kw.push([k, x]);
        }
      } else pos.push(v);
    }
    return { pos, kw };
  }
  /** [start, stop, step] of a slice, Python's way (negative positions count from the end) */
  sliceRange(n: number, a: Val, b: Val, c: Val, line: number): [number, number, number] {
    const step = c === null ? 1 : this.int_(c, line, "a slice");
    if (step === 0) this.err(line, "a slice can't step by 0.", "ValueError", "slice step cannot be zero");
    const lo = step < 0 ? -1 : 0;
    const hi = step < 0 ? n - 1 : n;
    const at = (v: Val, dflt: number) => {
      if (v === null) return dflt;
      let i = this.int_(v, line, "a slice");
      if (i < 0) {
        i += n;
        if (i < 0) i = lo;
      } else if (i >= n) i = hi;
      return i;
    };
    return [at(a, step < 0 ? n - 1 : 0), at(b, step < 0 ? -1 : n), step];
  }
  comp(e: Extract<Expr, { k: "comp" }>, line: number, scope: Scope): Val {
    const inner = new Scope(scope, scope.fn, scope.self);
    const list: Val[] = [];
    const d = e.kind === "dict" ? new PyDict() : null;
    const s = e.kind === "set" ? new PySet() : null;
    const path = `py:${line}`;
    const walk = (i: number): void => {
      if (i === e.fors.length) {
        if (d) {
          const k = this.eval(e.elt, line, inner);
          this.key(k, line);
          this.dset(d, k, this.eval(e.val!, line, inner), line);
          this.dictCap(d, line);
        } else if (s) this.sadd(s, this.eval(e.elt, line, inner), line);
        else (e.kind === "gen" ? list : this.listCap(list, line)).push(this.eval(e.elt, line, inner));
        return;
      }
      const f = e.fors[i];
      for (const v of this.iter(this.eval(f.it, line, i ? inner : scope), line, "a comprehension")) {
        this.run.tick(path);
        this.assign(f.target, v, inner, line);
        if (f.ifs.every((c) => this.truthy(this.eval(c, line, inner)))) walk(i + 1);
      }
    };
    walk(0);
    // (x for ...) stands in for Python's one-at-a-time generator, so it isn't held to the list size limit (ticks bound it)
    return d ?? s ?? (e.kind === "gen" ? list : this.listCap(list, line));
  }
  fstr(parts: FPart[], line: number, scope: Scope): string {
    let s = "";
    for (const p of parts) {
      if (typeof p === "string") s += p;
      else {
        const v = this.eval(p.e, line, scope);
        const spec = this.fstr(p.spec, line, scope);
        s += p.conv === "r" || p.conv === "a" ? this.format(this.repr(v, line), spec, line) : p.conv === "s" ? this.format(this.str(v, line), spec, line) : this.format(v, spec, line);
      }
    }
    return s;
  }

  // ------------------------------------------------ operators

  binop(op: string, a: Val, b: Val, line: number): Val {
    if (a instanceof PyInst || b instanceof PyInst) {
      const name = DUNDER[op];
      const f = a instanceof PyInst ? this.clsLookup(a.cls, `__${name}__`) : undefined;
      if (f instanceof PyFn) return this.callFn(f, [a, b], [], line);
      const g = b instanceof PyInst ? this.clsLookup(b.cls, `__r${name}__`) : undefined;
      if (g instanceof PyFn) return this.callFn(g, [b, a], [], line);
      return this.err(line, `${op} doesn't work on ${typeName(a)} and ${typeName(b)}.`, "TypeError", `unsupported operand type(s) for ${op}: '${pyType(a)}' and '${pyType(b)}'`);
    }
    if (op === "+") {
      if (typeof a === "string" && typeof b === "string") return this.short(a + b, line);
      if (Array.isArray(a) && Array.isArray(b)) return this.listCap([...a, ...b], line);
      if (a instanceof PyTuple && b instanceof PyTuple) return new PyTuple(this.listCap([...a.items, ...b.items], line));
      if (isNum(a) && isNum(b)) return this.arith("+", a, b, line);
      this.err(line, `can't add ${typeName(a)} and ${typeName(b)}. Tip: str(5) turns a number into text.`, "TypeError", `unsupported operand type(s) for +: '${pyType(a)}' and '${pyType(b)}'`);
    }
    if (op === "*") {
      const rep = (seq: string | Val[] | PyTuple, n: Val): Val => {
        const k = Math.max(0, this.int_(n, line, "*"));
        const len = typeof seq === "string" || Array.isArray(seq) ? seq.length : seq.items.length;
        if (len * k > this.lim.size) {
          if (typeof seq === "string") this.err(line, "that text is getting far too long.");
          this.err(line, `that list is getting far too long (more than ${this.lim.size} items).`);
        }
        if (typeof seq === "string") return seq.repeat(k);
        const xs = Array.isArray(seq) ? seq : seq.items;
        const out: Val[] = [];
        for (let i = 0; i < k && xs.length; i++) out.push(...xs); // [] * 10**12 stays quick
        return Array.isArray(seq) ? out : new PyTuple(out);
      };
      const seq = (v: Val) => typeof v === "string" || Array.isArray(v) || v instanceof PyTuple;
      if (seq(a) && isInt(b)) return rep(a as string | Val[] | PyTuple, b);
      if (isInt(a) && seq(b)) return rep(b as string | Val[] | PyTuple, a);
    }
    if (a instanceof PySet && b instanceof PySet && ["|", "&", "-", "^"].includes(op)) {
      const out = new PySet();
      const add = (h: string, v: Val) => out.m.set(h, v);
      if (op === "|" || op === "^") for (const [h, v] of a.m) if (op === "|" || !b.m.has(h)) add(h, v);
      if (op === "&" || op === "-") for (const [h, v] of a.m) if (b.m.has(h) === (op === "&")) add(h, v);
      if (op === "|" || op === "^") for (const [h, v] of b.m) if (!a.m.has(h)) add(h, v);
      return this.setCap(out, line);
    }
    if (a instanceof PyDict && b instanceof PyDict && op === "|") {
      const out = new PyDict();
      for (const [h, e] of [...a.m, ...b.m]) out.m.set(h, out.m.has(h) ? [out.m.get(h)![0], e[1]] : [e[0], e[1]]);
      return this.dictCap(out, line);
    }
    if (isNum(a) && isNum(b)) return this.arith(op, a, b, line);
    if (op === "%" && typeof a === "string")
      return this.err(line, "Nano's Python formats text with f-strings, like f\"{x:.2f}\", not with %.", "TypeError");
    // the World 2 message names the value that isn't a number
    for (const v of [a, b])
      if (!isNum(v)) this.err(line, `${op} needs a number, but got ${typeName(v)} ${this.repr(v, line)}.`, "TypeError", `unsupported operand type(s) for ${op}: '${pyType(a)}' and '${pyType(b)}'`);
    return null;
  }

  /** maths on numbers: whole numbers stay exact (BigInt when big), decimals follow CPython */
  arith(op: string, a: number | bigint | boolean | PyFloat, b: number | bigint | boolean | PyFloat, line: number): Val {
    if (a instanceof PyFloat || b instanceof PyFloat) return this.farith(op, this.flt(a, line), this.flt(b, line), line);
    const x = intOf(a);
    const y = intOf(b);
    if (op === "/") return this.intDiv(x, y, line);
    const big = (r: bigint): Int => {
      if (bitLen(r) > MAX_BITS) this.err(line, "that number is too big for Nano.");
      return normInt(r);
    };
    const plain = typeof x === "number" && typeof y === "number";
    const small = (fast: (a: number, b: number) => number, slow: (a: bigint, b: bigint) => bigint) => {
      const r = plain ? fast(x as number, y as number) : NaN;
      return Number.isSafeInteger(r) ? r + 0 : big(slow(toBig(x), toBig(y))); // + 0 turns 0 * -1's -0 into 0
    };
    switch (op) {
      case "+":
        return small((a, b) => a + b, (a, b) => a + b);
      case "-":
        return small((a, b) => a - b, (a, b) => a - b);
      case "*":
        this.heavy(1 + (words(x) * words(y)) / 400, line);
        return small((a, b) => a * b, (a, b) => a * b);
      case "**": {
        if (y < 0) {
          if (!this.uni) this.err(line, "Nano uses whole numbers, so ** needs a power of 0 or more.", "ValueError");
          return this.farith("**", this.flt(x, line), this.flt(y, line), line);
        }
        const r = Number(x) ** Number(y);
        if (Number.isSafeInteger(r)) return r;
        if (!this.uni) this.err(line, "that number is too big for Nano.", "OverflowError");
        const bits = Number(y) * Math.log2(Math.abs(Number(x)) || 1);
        if (bits > MAX_BITS) this.err(line, "that number is too big for Nano.");
        this.heavy((bits / 64) ** 2 / 400, line);
        return big(toBig(x) ** toBig(y));
      }
      case "//":
      case "%": {
        if (y === 0) this.err(line, "you can't divide by zero.", "ZeroDivisionError", "division by zero");
        if (typeof x === "number" && typeof y === "number" && Math.abs(x) <= 2 ** 31 && Math.abs(y) <= 2 ** 31)
          return (op === "//" ? Math.floor(x / y) : ((x % y) + y) % y) + 0; // + 0: no -0 (0 // -5, 6 % -3)
        this.heavy(1 + (words(x) * words(y)) / 150, line); // dividing is slower than multiplying
        const p = toBig(x);
        const q = toBig(y);
        let d = p / q;
        let m = p % q;
        if (m !== B0 && m < B0 !== q < B0) {
          d -= B1;
          m += q;
        }
        return normInt(op === "//" ? d : m);
      }
      case "<<":
      case ">>":
        if (y < 0) this.err(line, "you can't shift by a negative number.", "ValueError", "negative shift count");
        if (op === "<<" && bitLen(toBig(x)) + Number(y) > MAX_BITS) this.err(line, "that number is too big for Nano.");
        return normInt(op === "<<" ? toBig(x) << toBig(y) : toBig(x) >> toBig(y));
      case "&":
        return normInt(toBig(x) & toBig(y));
      case "|":
        return normInt(toBig(x) | toBig(y));
      case "^":
        return normInt(toBig(x) ^ toBig(y));
    }
    return this.err(line, `${op} doesn't work on numbers.`, "TypeError");
  }

  /** Slow work inside one step (maths on huge whole numbers, a built-in walking 10 000 items) also uses up Nano's
   *  ticks: one per 25 microseconds it is guessed to take. So a loop of giant sums still meets the limit instead of
   *  freezing the tablet, while everyday numbers cost nothing extra. */
  heavy(us: number, line: number) {
    const t = Math.floor(us / 25);
    if (t < 1) return;
    if (t > this.lim.ticks) this.err(line, "that number is too big for Nano: the sum would take far too long.");
    this.run.ticks += t - 1;
    this.run.tick(`py:${line}`);
  }

  /** a number as a decimal; a whole number too big for one is an OverflowError, as in CPython */
  flt(v: number | bigint | boolean | PyFloat, line: number): number {
    const x = toF(v);
    if (typeof v === "bigint" && !Number.isFinite(x)) this.err(line, "that number is too big to become a decimal number.", "OverflowError", "int too large to convert to float");
    return x;
  }

  /** a / b for whole numbers: like CPython, the exact answer rounded once, even for huge numbers */
  intDiv(x: Int, y: Int, line: number): Val {
    if (typeof x === "number" && typeof y === "number") return this.farith("/", x, y, line);
    if (!this.uni) this.err(line, FLOAT_MSG);
    const n = toBig(x) < B0 ? -toBig(x) : toBig(x);
    const d = toBig(y) < B0 ? -toBig(y) : toBig(y);
    if (d === B0) this.err(line, "you can't divide by zero.", "ZeroDivisionError", "division by zero");
    this.heavy(1 + (words(x) * words(y)) / 150, line);
    // scale so the whole quotient has 64+ bits; a set last bit marks a remainder, so rounding to a float is exact
    const s = Math.max(0, 64 - (bitLen(n) - bitLen(d)));
    const big = n << BigInt(s);
    let q = big / d;
    if (big % d !== B0) q |= B1;
    let v = Number(q);
    for (let k = s; k > 0; k -= 1000) v /= 2 ** Math.min(k, 1000);
    if (!Number.isFinite(v)) this.err(line, "that answer is too big for a decimal number.", "OverflowError", "integer division result too large for a float");
    return new PyFloat(toBig(x) < B0 !== toBig(y) < B0 ? -v : v);
  }

  /** decimal-number maths, with CPython's rules for // % and ** */
  farith(op: string, x: number, y: number, line: number): Val {
    if (!this.uni) this.err(line, FLOAT_MSG);
    const zero = () => this.err(line, "you can't divide by zero.", "ZeroDivisionError", "division by zero");
    switch (op) {
      case "+":
        return new PyFloat(x + y);
      case "-":
        return new PyFloat(x - y);
      case "*":
        return new PyFloat(x * y);
      case "/":
        if (y === 0) zero();
        return new PyFloat(x / y);
      case "//":
      case "%": {
        if (y === 0) zero();
        let mod = x % y;
        let div = (x - mod) / y;
        if (mod) {
          if (y < 0 !== mod < 0) {
            mod += y;
            div -= 1;
          }
        } else mod = y < 0 ? -0 : 0;
        if (op === "%") return new PyFloat(mod);
        if (!div) return new PyFloat(x / y < 0 ? -0 : 0);
        let fd = Math.floor(div);
        if (div - fd > 0.5) fd += 1;
        return new PyFloat(fd);
      }
      case "**": {
        if (x === 0 && y < 0) this.err(line, "0 can't be raised to a negative power.", "ZeroDivisionError", "zero to a negative power");
        if (x < 0 && !Number.isInteger(y)) this.err(line, "that would be a complex number, which Nano doesn't use.", "ValueError", "math domain error");
        const r = x ** y;
        if (!Number.isFinite(r) && Number.isFinite(x) && Number.isFinite(y)) this.err(line, "that number is too big.", "OverflowError", "(34, 'Result too large')");
        return new PyFloat(r);
      }
    }
    return this.err(line, `${op} only works on whole numbers.`, "TypeError", `unsupported operand type(s) for ${op}: 'float' and 'float'`);
  }

  /** x += y: lists, sets and dictionaries change in place, like Python */
  inplace(op: string, a: Val, b: Val, line: number): Val {
    if (Array.isArray(a) && Array.isArray(b) && op === "+") {
      a.push(...b);
      this.listCap(a, line);
      return a;
    }
    const r = this.binop(op, a, b, line);
    if (Array.isArray(a) && Array.isArray(r)) a.splice(0, a.length, ...r);
    else if ((a instanceof PySet && r instanceof PySet) || (a instanceof PyDict && r instanceof PyDict)) (a as PySet).m = (r as PySet).m;
    else return r;
    return a;
  }

  compare(op: string, a: Val, b: Val, line: number): boolean {
    switch (op) {
      case "==":
        return this.eq(a, b, line);
      case "!=":
        return !this.eq(a, b, line);
      case "is":
        return a === b;
      case "is not":
        return a !== b;
      case "in":
        return this.contains(b, a, line);
      case "not in":
        return !this.contains(b, a, line);
    }
    if (a instanceof PyInst || b instanceof PyInst) {
      const [m, r] = RICH[op];
      const f = a instanceof PyInst ? this.clsLookup(a.cls, m) : undefined;
      if (f instanceof PyFn) return this.truthy(this.callFn(f, [a, b], [], line));
      const g = b instanceof PyInst ? this.clsLookup(b.cls, r) : undefined;
      if (g instanceof PyFn) return this.truthy(this.callFn(g, [b, a], [], line));
    }
    const same =
      (isNum(a) && isNum(b)) ||
      (typeof a === "string" && typeof b === "string") ||
      (Array.isArray(a) && Array.isArray(b)) ||
      (a instanceof PyTuple && b instanceof PyTuple) ||
      (a instanceof PySet && b instanceof PySet);
    if (!same) this.err(line, `can't compare ${typeName(a)} with ${typeName(b)}.`, "TypeError", `'${op}' not supported between instances of '${pyType(a)}' and '${pyType(b)}'`);
    if (op === "<") return this.lt(a, b, line);
    if (op === ">") return this.lt(b, a, line);
    if (a instanceof PySet && b instanceof PySet) return op === "<=" ? this.subset(a, b) : this.subset(b, a);
    return op === "<=" ? !this.lt(b, a, line) : !this.lt(a, b, line);
  }
  subset(a: PySet, b: PySet) {
    return [...a.m.keys()].every((h) => b.m.has(h));
  }
  /** a < b, Python's way (texts letter by letter, lists and tuples item by item) */
  lt(a: Val, b: Val, line: number): boolean {
    if (isNum(a) && isNum(b)) return a instanceof PyFloat || b instanceof PyFloat ? toF(a) < toF(b) : intOf(a) < intOf(b);
    if (typeof a === "string" && typeof b === "string") return a < b;
    if ((Array.isArray(a) && Array.isArray(b)) || (a instanceof PyTuple && b instanceof PyTuple)) {
      const x = Array.isArray(a) ? a : (a as PyTuple).items;
      const y = Array.isArray(b) ? b : (b as PyTuple).items;
      for (let i = 0; i < Math.min(x.length, y.length); i++) if (!this.eq(x[i], y[i], line)) return this.lt(x[i], y[i], line);
      return x.length < y.length;
    }
    if (a instanceof PySet && b instanceof PySet) return a.size < b.size && this.subset(a, b);
    if (a instanceof PyInst || b instanceof PyInst) return this.compare("<", a, b, line);
    return this.err(line, `can't compare ${typeName(a)} with ${typeName(b)}.`, "TypeError", `'<' not supported between instances of '${pyType(a)}' and '${pyType(b)}'`);
  }
  eq(a: Val, b: Val, line: number): boolean {
    if (a === b) return true;
    if (isNum(a) && isNum(b)) return a instanceof PyFloat || b instanceof PyFloat ? toF(a) === toF(b) : intOf(a) === intOf(b);
    if (Array.isArray(a) || a instanceof PyTuple || a instanceof PyDeque) {
      if (!(Array.isArray(a) ? Array.isArray(b) : b instanceof (a as object).constructor)) return false;
      const x = Array.isArray(a) ? a : (a as PyTuple).items;
      const y = Array.isArray(b) ? b : (b as PyTuple).items;
      return x.length === y.length && x.every((v, i) => this.eq(v, y[i], line));
    }
    if (a instanceof PyDict && b instanceof PyDict)
      return a.size === b.size && [...a.m].every(([h, [, v]]) => b.m.has(h) && this.eq(v, b.m.get(h)![1], line));
    if (a instanceof PySet && b instanceof PySet) return a.size === b.size && this.subset(a, b);
    if (a instanceof PyRange && b instanceof PyRange) return this.eq(this.items(a, line, "=="), this.items(b, line, "=="), line);
    for (const [x, y] of [
      [a, b],
      [b, a],
    ])
      if (x instanceof PyInst) {
        const f = this.clsLookup(x.cls, "__eq__");
        if (f instanceof PyFn) return this.truthy(this.callFn(f, [x, y], [], line));
      }
    return false;
  }
  contains(c: Val, x: Val, line: number): boolean {
    if (typeof c === "string") {
      if (typeof x !== "string")
        this.err(line, `to look inside text, the left side must be text too, not ${typeName(x)}.`, "TypeError", `'in <string>' requires string as left operand, not ${pyType(x)}`);
      return c.includes(x as string);
    }
    if (Array.isArray(c) || c instanceof PyTuple || c instanceof PyDeque) {
      this.walk(c, line);
      return (Array.isArray(c) ? c : c.items).some((y) => this.eq(y, x, line));
    }
    if (c instanceof PyDict || c instanceof PySet) return c.m.has(this.hkey(x, line));
    if (c instanceof PyRange) {
      if (!isNum(x) || !Number.isInteger(toF(x))) return false;
      const v = toF(x);
      const { start, stop, step } = c;
      return (step > 0 ? v >= start && v < stop : v <= start && v > stop) && (v - start) % step === 0;
    }
    if (c instanceof PyInst) {
      const f = this.clsLookup(c.cls, "__contains__");
      if (f instanceof PyFn) return this.truthy(this.callFn(f, [c, x], [], line));
      return this.items(c, line, "in").some((y) => this.eq(y, x, line));
    }
    return this.err(line, `"in" looks inside a list, text or dictionary, not ${typeName(c)}.`, "TypeError", `argument of type '${pyType(c)}' is not a container or iterable`);
  }

  // ------------------------------------------------ dictionaries and sets

  /** the text a dictionary or set files a value under: equal values (1, 1.0, True) share one */
  hkey(v: Val, line: number): string {
    if (v === null) return "n";
    if (typeof v === "boolean") return v ? "i1" : "i0";
    if (typeof v === "number" || typeof v === "bigint") return "i" + v;
    if (typeof v === "string") return "s" + v;
    if (v instanceof PyFloat) return Number.isInteger(v.v) ? "i" + BigInt(v.v) : "f" + v.v;
    if (v instanceof PyTuple) return "t(" + v.items.map((x) => this.hkey(x, line)).join(",") + ")";
    if (v instanceof PyInst) {
      const h = this.clsLookup(v.cls, "__hash__");
      if (h instanceof PyFn) return "h" + this.hkey(this.callFn(h, [v], [], line), line);
    }
    if (Array.isArray(v) || v instanceof PyDict || v instanceof PySet || v instanceof PyDeque)
      this.err(line, `a ${typeName(v)} can change, so it can't be a dictionary key or a set item. Use a tuple instead.`, "TypeError", `unhashable type: '${pyType(v)}'`);
    return "o" + idOf(v as object);
  }
  /** World 2's check for a dictionary key */
  key(k: Val, line: number) {
    if (Array.isArray(k) || k instanceof PyDict) this.err(line, "a dictionary key must be a number or text, not a list or dictionary.", "TypeError", `unhashable type: '${pyType(k)}'`);
  }
  dget(d: PyDict, k: Val, line: number): Val | undefined {
    return d.m.get(this.hkey(k, line))?.[1];
  }
  dset(d: PyDict, k: Val, v: Val, line: number) {
    const h = this.hkey(k, line);
    const old = d.m.get(h);
    if (old) old[1] = v;
    else d.m.set(h, [k, v]);
  }
  sadd(s: PySet, v: Val, line: number) {
    const h = this.hkey(v, line);
    if (!s.m.has(h)) s.m.set(h, v);
    this.setCap(s, line);
  }

  // ------------------------------------------------ items and attributes

  getItem(obj: Val, idx: () => Val, line: number): Val {
    if (obj instanceof PyDict) {
      const k = idx();
      const v = this.dget(obj, k, line);
      if (v === undefined)
        return this.err(line, `KeyError: the dictionary has no key ${this.repr(k, line)}. Check first with  if key in d:  or use d.get(key, 0).`, "KeyError", k);
      return v;
    }
    if (obj instanceof PyInst) {
      const f = this.clsLookup(obj.cls, "__getitem__");
      if (f instanceof PyFn) return this.callFn(f, [obj, idx()], [], line);
    }
    const i = this.int_(idx(), line, "a list position");
    const seq = Array.isArray(obj) || typeof obj === "string" ? obj : obj instanceof PyTuple || obj instanceof PyDeque ? obj.items : obj instanceof PyRange ? null : undefined;
    if (seq === undefined) return this.err(line, `only lists and text have positions [ ], not ${typeName(obj)}.`, "TypeError", `'${pyType(obj)}' object is not subscriptable`);
    const n = seq ? seq.length : (obj as PyRange).size;
    const j = i < 0 ? n + i : i;
    if (j < 0 || j >= n) {
      const what = Array.isArray(obj) || typeof obj === "string" ? "list" : pyType(obj).replace("collections.", "");
      this.err(
        line,
        `${what} index out of range: position ${i} doesn't exist. This ${what} has ${n} item${n === 1 ? "" : "s"}, at positions 0 to ${n - 1}.`,
        "IndexError",
        `${typeof obj === "string" ? "string" : what} index out of range`,
      );
    }
    return seq ? seq[j] : (obj as PyRange).start + j * (obj as PyRange).step;
  }
  /** obj[i] = v (or += and friends); the value is worked out after the list and position, as in World 2 */
  setItem(obj: Val, i: Val, op: string, value: () => Val, line: number) {
    if (obj instanceof PyDict) {
      this.key(i, line);
      const v = value();
      if (op === "=") this.dset(obj, i, v, line);
      else {
        const old = this.dget(obj, i, line);
        if (old === undefined)
          this.err(line, `KeyError: the dictionary has no key ${this.repr(i, line)} yet, so ${op} can't change it. Set it first, like d[key] = 0.`, "KeyError", i);
        this.dset(obj, i, this.inplace(op.slice(0, -1), old, v, line), line);
      }
      this.dictCap(obj, line);
      return;
    }
    if (obj instanceof PyInst) {
      const f = this.clsLookup(obj.cls, "__setitem__");
      if (f instanceof PyFn) {
        const v = op === "=" ? value() : this.inplace(op.slice(0, -1), this.getItem(obj, () => i, line), value(), line);
        this.callFn(f, [obj, i, v], [], line);
        return;
      }
    }
    if (typeof obj === "string")
      this.err(line, "text can't be changed letter by letter. Build a new text instead, like new = new + letter.", "TypeError", "'str' object does not support item assignment");
    const n = this.int_(i, line, "a list position");
    const xs = Array.isArray(obj) ? obj : obj instanceof PyDeque ? obj.items : null;
    if (!xs) return this.err(line, `only a list's items can be changed with [ ], not ${typeName(obj)}.`, "TypeError", `'${pyType(obj)}' object does not support item assignment`);
    const j = n < 0 ? xs.length + n : n;
    if (j < 0 || j >= xs.length)
      this.err(line, `list index out of range: this list has ${xs.length} items, at positions 0 to ${xs.length - 1}.`, "IndexError", "list assignment index out of range");
    const v = value();
    xs[j] = op === "=" ? v : this.inplace(op.slice(0, -1), xs[j], v, line);
  }
  clsLookup(cls: PyClass, name: string): Val | undefined {
    for (const c of cls.mro) if (c.attrs.has(name)) return c.attrs.get(name);
    return undefined;
  }
  getAttr(obj: Val, name: string, line: number): Val {
    const missing = (what: string, options: string[]): never => {
      const s = closest(name, options);
      return this.err(line, `${what} has no "${name}".${s ? ` Did you mean ${s}?` : ""}`, "AttributeError", `'${pyType(obj)}' object has no attribute '${name}'`);
    };
    if (obj instanceof PyInst) {
      if (obj.attrs.has(name)) return obj.attrs.get(name)!;
      if (name === "__class__") return obj.cls;
      const v = this.clsLookup(obj.cls, name);
      if (v !== undefined) return v instanceof PyFn ? new PyBound(obj, v) : v;
      return missing(`this ${obj.cls.name}`, [...obj.attrs.keys(), ...obj.cls.mro.flatMap((c) => [...c.attrs.keys()])]);
    }
    if (obj instanceof PyClass) {
      if (name === "__name__") return obj.name;
      const v = this.clsLookup(obj, name);
      if (v !== undefined) return v;
      return missing(`the class ${obj.name}`, obj.mro.flatMap((c) => [...c.attrs.keys()]));
    }
    if (obj instanceof PySuper) {
      const self = obj.self;
      const mro = self instanceof PyInst ? self.cls.mro : self instanceof PyClass ? self.mro : [];
      for (const c of mro.slice(mro.indexOf(obj.cls) + 1))
        if (c.attrs.has(name)) {
          const v = c.attrs.get(name)!;
          return v instanceof PyFn && self instanceof PyInst ? new PyBound(self, v) : v;
        }
      if (["__init__", "__str__", "__repr__"].includes(name) && self instanceof PyInst) return new PyMethod(self, name);
      return missing("super()", []);
    }
    if (obj instanceof PyModule) {
      if (!MODULES[obj.name].includes(name)) return missing(`the ${obj.name} module`, MODULES[obj.name]);
      return this.moduleMember(obj.name, name);
    }
    if (name === "__name__" && (obj instanceof PyFn || obj instanceof PyBuiltin)) return obj.name.replace(/^.*\./, "");
    if (obj instanceof PyBuiltin && obj.name in TYPES) {
      const kind = obj.name === "str" ? "text" : obj.name.replace("collections.", "");
      if (METHODS[kind]?.includes(name)) return new PyMethod(obj, name);
      return missing(obj.name, METHODS[kind] ?? []);
    }
    const kind = Array.isArray(obj) ? "list" : typeof obj === "string" ? "text" : obj instanceof PyDict ? "dict" : obj instanceof PyTuple ? "tuple" : obj instanceof PySet ? "set" : obj instanceof PyDeque ? "deque" : "";
    if (kind && METHODS[kind].includes(name)) return new PyMethod(obj, name);
    return missing(typeName(obj), kind ? METHODS[kind] : []);
  }
  setAttr(obj: Val, name: string, v: Val, line: number) {
    if (obj instanceof PyInst || (obj instanceof PyClass && !Object.values(EXC).includes(obj) && obj !== OBJECT)) obj.attrs.set(name, v);
    else this.err(line, `${typeName(obj)} can't get new attributes.`, "AttributeError", `'${pyType(obj)}' object has no attribute '${name}'`);
  }
  moduleMember(mod: string, name: string): Val {
    const consts: Record<string, number> = { pi: Math.PI, e: Math.E, tau: 2 * Math.PI, inf: Infinity, nan: NaN };
    if (mod === "math" && name in consts) return new PyFloat(consts[name]);
    return bi(`${mod}.${name}`);
  }

  // ------------------------------------------------ assignment

  assign(t: Expr, v: Val, scope: Scope, line: number) {
    switch (t.k) {
      case "name":
        this.bind(t.v, v, scope, line);
        return;
      case "index":
        this.setItem(this.eval(t.obj, line, scope), this.eval(t.i, line, scope), "=", () => v, line);
        return;
      case "attr":
        this.setAttr(this.eval(t.obj, line, scope), t.name, v, line);
        return;
      case "slice": {
        const xs = this.eval(t.obj, line, scope);
        if (!Array.isArray(xs)) return this.err(line, `only a list's items can be changed with [ ], not ${typeName(xs)}.`, "TypeError");
        const ev = (x: Expr | null) => (x ? this.eval(x, line, scope) : null);
        const [start, stop, step] = this.sliceRange(xs.length, ev(t.a), ev(t.b), ev(t.c), line);
        const vs = this.items(v, line, "a slice");
        if (step === 1) xs.splice(start, Math.max(0, stop - start), ...vs);
        else {
          const at: number[] = [];
          for (let i = start; step > 0 ? i < stop : i > stop; i += step) at.push(i);
          if (at.length !== vs.length) this.err(line, `this slice has ${at.length} places but got ${vs.length} values.`, "ValueError");
          at.forEach((i, j) => (xs[i] = vs[j]));
        }
        this.listCap(xs, line);
        return;
      }
      case "tuple":
      case "list":
        return this.unpack(t.items, v, scope, line);
    }
    this.err(line, "the left side of = must be a variable name, like count = 0, or an item, like xs[0] = 5.");
  }
  unpack(targets: Expr[], v: Val, scope: Scope, line: number) {
    if (!(isNum(v) || v === null || v instanceof PyFn)) {
      const xs = this.items(v, line, "unpacking");
      const star = targets.findIndex((t) => t.k === "star");
      const want = star < 0 ? targets.length : targets.length - 1;
      if (star < 0 ? xs.length !== want : xs.length < want) {
        const few = xs.length < want;
        this.err(
          line,
          `there ${xs.length === 1 ? "is 1 value" : `are ${xs.length} values`} to share out, but ${targets.length} names to put them in.`,
          "ValueError",
          `${few ? "not enough" : "too many"} values to unpack (expected ${star < 0 ? "" : "at least "}${want}, got ${xs.length})`,
        );
      }
      if (star < 0) targets.forEach((t, i) => this.assign(t, xs[i], scope, line));
      else {
        const after = targets.length - star - 1;
        targets.slice(0, star).forEach((t, i) => this.assign(t, xs[i], scope, line));
        this.assign((targets[star] as { e: Expr }).e, xs.slice(star, xs.length - after), scope, line);
        targets.slice(star + 1).forEach((t, i) => this.assign(t, xs[xs.length - after + i], scope, line));
      }
      return;
    }
    this.err(line, `${typeName(v)} ${this.repr(v, line)} can't be shared out into ${targets.length} names.`, "TypeError", `cannot unpack non-iterable ${pyType(v)} object`);
  }
  del(t: Expr, scope: Scope, line: number) {
    if (t.k === "name") {
      for (let s: Scope | null = scope; s; s = s.parent)
        if (s.vars.has(t.v)) {
          s.vars.delete(t.v);
          return;
        }
      this.err(line, `"${t.v}" has no value, so it can't be deleted.`, "NameError", `name '${t.v}' is not defined`);
    }
    if (t.k === "attr") {
      const o = this.eval(t.obj, line, scope);
      if (o instanceof PyInst && o.attrs.delete(t.name)) return;
      this.err(line, `there is no "${t.name}" to delete.`, "AttributeError", `'${pyType(o)}' object has no attribute '${t.name}'`);
    }
    if (t.k === "slice") {
      const xs = this.eval(t.obj, line, scope);
      if (!Array.isArray(xs)) return this.err(line, `only a list's items can be deleted, not ${typeName(xs)}.`, "TypeError");
      const ev = (x: Expr | null) => (x ? this.eval(x, line, scope) : null);
      const [start, stop, step] = this.sliceRange(xs.length, ev(t.a), ev(t.b), ev(t.c), line);
      const gone = new Set<number>();
      for (let i = start; step > 0 ? i < stop : i > stop; i += step) gone.add(i);
      xs.splice(0, xs.length, ...xs.filter((_, i) => !gone.has(i)));
      return;
    }
    if (t.k !== "index") return;
    const o = this.eval(t.obj, line, scope);
    const k = this.eval(t.i, line, scope);
    if (o instanceof PyDict) {
      if (!o.m.delete(this.hkey(k, line))) this.err(line, `KeyError: the dictionary has no key ${this.repr(k, line)}.`, "KeyError", k);
      return;
    }
    const xs = Array.isArray(o) ? o : o instanceof PyDeque ? o.items : null;
    if (!xs) return this.err(line, `only list and dictionary items can be deleted, not ${typeName(o)} items.`, "TypeError", `'${pyType(o)}' object doesn't support item deletion`);
    const i = this.int_(k, line, "a list position");
    const j = i < 0 ? xs.length + i : i;
    if (j < 0 || j >= xs.length) this.err(line, `list index out of range: this list has ${xs.length} items.`, "IndexError", "list assignment index out of range");
    xs.splice(j, 1);
  }

  // ------------------------------------------------ showing values

  repr(v: Val, line: number, seen: Set<object> = new Set()): string {
    if (v === null) return "None";
    if (v === true) return "True";
    if (v === false) return "False";
    if (typeof v === "bigint") this.digits(v, line);
    if (typeof v === "number" || typeof v === "bigint") return String(v);
    if (typeof v === "string") return strRepr(v);
    if (v instanceof PyFloat) return floatRepr(v.v);
    if (v instanceof PyInst) return this.instRepr(v, line);
    if (v instanceof PyClass) return `<class '${v.mro.includes(EXC.BaseException) || v === OBJECT ? "" : "__main__."}${v.name}'>`;
    if (v instanceof PyBuiltin) return v.name in TYPES ? `<class '${v.name}'>` : `<built-in function ${v.name.replace(/^.*\./, "")}>`;
    if (v instanceof PyFn) return `<function ${v.name}>`;
    if (v instanceof PyBound) return `<bound method ${v.fn.name}>`;
    if (v instanceof PyMethod) return `<built-in method ${v.m}>`;
    if (v instanceof PyModule) return `<module '${v.name}'>`;
    if (v instanceof PySuper) return "<super>";
    if (v instanceof PyRange) return `range(${v.start}, ${v.stop}${v.step !== 1 ? `, ${v.step}` : ""})`;
    if (seen.has(v)) return Array.isArray(v) ? "[...]" : v instanceof PyDict ? "{...}" : "(...)";
    seen.add(v);
    const r = (x: Val) => this.repr(x, line, seen);
    let s: string;
    if (Array.isArray(v)) s = `[${v.map(r).join(", ")}]`;
    else if (v instanceof PyTuple) s = v.items.length === 1 ? `(${r(v.items[0])},)` : `(${v.items.map(r).join(", ")})`;
    else if (v instanceof PyDict) s = `{${[...v.m.values()].map(([k, x]) => `${r(k)}: ${r(x)}`).join(", ")}}`;
    else if (v instanceof PySet) s = v.size ? `{${[...v.m.values()].map(r).join(", ")}}` : "set()";
    else s = `deque([${(v as PyDeque).items.map(r).join(", ")}]${(v as PyDeque).maxlen !== null ? `, maxlen=${(v as PyDeque).maxlen}` : ""})`;
    seen.delete(v);
    return s;
  }
  /** a huge whole number about to become text (or be read from text): CPython's digit limit, and its cost */
  digits(b: bigint, line: number) {
    if (tooManyDigits(b))
      this.err(line, `that number has more than ${MAX_DIGITS} digits, too many to show.`, "ValueError", `Exceeds the limit (${MAX_DIGITS} digits) for integer string conversion; use sys.set_int_max_str_digits() to increase the limit`);
    this.heavy(4 + words(b) ** 2 / 150, line);
  }
  str(v: Val, line: number): string {
    if (typeof v === "string") return v;
    if (v instanceof PyInst) {
      const f = this.clsLookup(v.cls, "__str__");
      if (f instanceof PyFn) return this.strResult(this.callFn(f, [v], [], line), "__str__", line);
      if (v.cls.exc && !(this.clsLookup(v.cls, "__repr__") instanceof PyFn)) return this.excStr(v, line);
    }
    return this.repr(v, line);
  }
  strResult(v: Val, what: string, line: number): string {
    if (typeof v !== "string") this.err(line, `${what} must return text, not ${typeName(v)}.`, "TypeError", `${what} returned non-string (type ${pyType(v)})`);
    return v as string;
  }
  instRepr(o: PyInst, line: number): string {
    const f = this.clsLookup(o.cls, "__repr__");
    if (f instanceof PyFn) return this.strResult(this.callFn(f, [o], [], line), "__repr__", line);
    if (o.cls.exc) {
      const a = o.attrs.get("args");
      const xs = a instanceof PyTuple ? a.items : [];
      return `${o.cls.name}(${xs.map((x) => this.repr(x, line)).join(", ")})`;
    }
    return `<${o.cls.name} object>`;
  }
  /** str(e) for an exception: its message */
  excStr(e: PyInst, line: number): string {
    const a = e.attrs.get("args");
    const xs = a instanceof PyTuple ? a.items : [];
    if (!xs.length) return "";
    if (xs.length > 1) return this.repr(new PyTuple(xs), line);
    return e.cls.mro.includes(EXC.KeyError) ? this.repr(xs[0], line) : this.str(xs[0], line);
  }

  /** format(v, spec): the mini-language after the colon in f"{x:>8.2f}" */
  format(v: Val, spec: string, line: number): string {
    if (!spec) return this.str(v, line);
    const m = /^(?:([\s\S])?([<>=^]))?([+\- ])?(#)?(0)?(\d+)?([,_])?(?:\.(\d+))?([bcdeEfFgGnosxX%])?$/.exec(spec);
    if (!m) return this.err(line, `"${spec}" isn't a format Nano knows. Try one like :.2f or :>5.`, "ValueError", "Invalid format specifier");
    const [, fillCh, alignCh, signCh = "-", alt, zero, widthS, group, precS, type = ""] = m;
    let fill = fillCh ?? " ";
    let align = alignCh;
    const prec = precS === undefined ? null : Number(precS);
    const width = widthS ? Number(widthS) : 0;
    if (width > this.lim.size) this.err(line, "that text is getting far too long.");
    const bad = (): never => this.err(line, `the format code "${type}" doesn't work on ${typeName(v)}.`, "ValueError", `Unknown format code '${type}' for object of type '${pyType(v)}'`);
    let sign = "";
    let prefix = "";
    let body: string;
    if (zero && !alignCh) {
      fill = "0";
      align = isNum(v) ? "=" : "<";
    }
    if (!isNum(v) || (typeof v === "boolean" && !type)) {
      if (type && type !== "s") bad();
      body = this.str(v, line);
      if (prec !== null) body = body.slice(0, prec);
      align ??= typeof v === "boolean" ? ">" : "<";
    } else {
      const fl = v instanceof PyFloat || (type && "eEfFgG%".includes(type)) ? this.flt(v, line) : null;
      if (fl === null) {
        const x = toBig(intOf(v as number | bigint | boolean));
        if (!"dnbcoxX".includes(type)) bad();
        if (type === "c") {
          if (x < B0 || x > BigInt(0x10ffff)) this.err(line, `the format code "c" needs a code from 0 to 1114111.`, "OverflowError", "%c arg not in range(0x110000)");
          body = String.fromCodePoint(Number(x));
        }
        else {
          const base = type === "b" ? 2 : type === "o" ? 8 : type === "x" || type === "X" ? 16 : 10;
          if (base === 10) this.digits(x, line);
          body = (x < B0 ? -x : x).toString(base);
          if (type === "X") body = body.toUpperCase();
          if (alt && base !== 10) prefix = "0" + (type === "b" ? "b" : type === "o" ? "o" : type);
        }
        if (x < B0) sign = "-";
      } else {
        if (type && "dnbcoxX".includes(type)) bad();
        if (prec !== null && prec > 100) this.err(line, "Nano shows at most 100 digits after the point.");
        const a = Math.abs(fl);
        const neg = fl < 0 || Object.is(fl, -0);
        const up = type === "F" || type === "E" || type === "G";
        const expo = (p: number) => {
          const [mt, ex] = a.toExponential(p).split("e");
          return `${mt}e${ex[0]}${ex.slice(1).padStart(2, "0")}`;
        };
        const general = (p: number, keepPoint: boolean) => {
          if (a === 0) return keepPoint ? "0.0" : "0";
          const exp = Number(a.toExponential(Math.max(0, p - 1)).split("e")[1]);
          let s = exp >= -4 && exp < p ? fixed(a, Math.max(0, p - 1 - exp)) : expo(Math.max(0, p - 1));
          if (!alt) s = s.replace(/(\.\d*?)0+(?=e|$)/, "$1").replace(/\.(?=e|$)/, "");
          if (keepPoint && !/[.e]/.test(s)) s += ".0";
          return s;
        };
        if (!Number.isFinite(fl)) body = Number.isNaN(fl) ? "nan" : "inf";
        else if (type === "f" || type === "F") body = fixed(a, prec ?? 6);
        else if (type === "%") body = fixed(a * 100, prec ?? 6) + "%";
        else if (type === "e" || type === "E") body = expo(prec ?? 6);
        else if (type === "g" || type === "G" || type === "n") body = general(prec === 0 ? 1 : (prec ?? 6), false);
        else body = prec === null ? floatRepr(a) : general(prec === 0 ? 1 : prec, true);
        if (Number.isFinite(fl) && type === "%" && !Number.isFinite(a * 100)) body = "inf%";
        if (up) body = body.toUpperCase();
        if (neg && !Number.isNaN(fl)) sign = "-";
      }
      if (!sign && signCh !== "-") sign = signCh;
      if (group) {
        const [ip, rest] = body.split(/(?=[.e%])/).length > 1 ? [body.split(/(?=[.e%])/)[0], body.slice(body.split(/(?=[.e%])/)[0].length)] : [body, ""];
        const n = /^[0-9]+$/.test(ip) && !prefix ? 3 : 4;
        if (/^[0-9a-fA-F]+$/.test(ip)) body = ip.replace(new RegExp(`\\B(?=([0-9a-fA-F]{${n}})+$)`, "g"), group) + rest;
      }
      align ??= ">";
    }
    const len = sign.length + prefix.length + [...body].length;
    const pad = Math.max(0, width - len);
    if (align === "=") return sign + prefix + fill.repeat(pad) + body;
    const s = sign + prefix + body;
    if (align === "<") return s + fill.repeat(pad);
    if (align === "^") return fill.repeat(Math.floor(pad / 2)) + s + fill.repeat(pad - Math.floor(pad / 2));
    return fill.repeat(pad) + s;
  }
  /** "{} and {name:.2f}".format(...) */
  strFormat(s: string, args: Val[], kw: Kw, line: number): string {
    let out = "";
    let auto = 0;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if ((c === "{" || c === "}") && s[i + 1] === c) {
        out += c;
        i++;
        continue;
      }
      if (c === "}") this.err(line, "a single } in a format text must be written twice: }}", "ValueError", "Single '}' encountered in format string");
      if (c !== "{") {
        out += c;
        continue;
      }
      const j = s.indexOf("}", i);
      if (j < 0) this.err(line, "a { in a format text needs its closing }.", "ValueError", "Single '{' encountered in format string");
      const [, name, conv, spec = ""] = /^([^!:]*)(?:!([rsa]))?(?::(.*))?$/.exec(s.slice(i + 1, j)) ?? [];
      let v: Val | undefined;
      if (name === undefined) this.err(line, `I can't read the format field {${s.slice(i + 1, j)}}.`, "ValueError");
      if (name === "" || /^\d+$/.test(name)) {
        const n = name === "" ? auto++ : Number(name);
        v = args[n];
        if (v === undefined) this.err(line, `.format( ) has no value number ${n}.`, "IndexError", `Replacement index ${n} out of range for positional args tuple`);
      } else {
        v = kw.find(([k]) => k === name)?.[1];
        if (v === undefined) this.err(line, `.format( ) has no value called ${name}.`, "KeyError", name);
      }
      out += this.format(conv === "r" || conv === "a" ? this.repr(v!, line) : conv === "s" ? this.str(v!, line) : v!, spec, line);
      i = j;
    }
    return out;
  }

  // ------------------------------------------------ methods of built-in values

  method(obj: Val, m: string, args: Val[], kw: Kw, line: number): Val {
    this.banned(`.${m}`, line);
    const kind = Array.isArray(obj)
      ? "list"
      : typeof obj === "string"
        ? "text"
        : obj instanceof PyDict
          ? "dict"
          : obj instanceof PyTuple
            ? "tuple"
            : obj instanceof PySet
              ? "set"
              : obj instanceof PyDeque
                ? "deque"
                : null;
    if (!kind || !METHODS[kind].includes(m)) {
      const has = (ks: string[]) => ks.filter((k) => METHODS[k].includes(m));
      let on = has(["list", "text", "dict"]);
      if (!on.length) on = has(["tuple", "set", "deque"]);
      return this.err(line, `.${m}( ) works on ${on.map((k) => KIND_NAME[k]).join(" or ")}, not on ${typeName(obj)}.`, "AttributeError", `'${pyType(obj)}' object has no attribute '${m}'`);
    }
    const allow = m === "sort" ? ["key", "reverse"] : m === "split" ? ["sep", "maxsplit"] : m === "update" || m === "format" ? null : [];
    for (const [k] of kw)
      if (allow && !allow.includes(k)) this.err(line, `.${m}( ) has no input called "${k}".`, "TypeError", `${m}() got an unexpected keyword argument '${k}'`);
    const kwv = (k: string) => kw.find(([x]) => x === k)?.[1];
    const n = (lo: number, hi = lo) => {
      if (args.length < lo || args.length > hi)
        this.err(line, `.${m}( ) takes ${lo === hi ? (lo === 0 ? "nothing" : lo === 1 ? "one value" : `${lo} values`) : `${lo} to ${hi} values`} inside the brackets.`, "TypeError");
    };
    const text = (v: Val, what: string): string => {
      if (typeof v !== "string") return this.err(line, `.${m}( ) needs text for ${what}, not ${typeName(v)}.`, "TypeError", `must be str, not ${pyType(v)}`);
      return v;
    };
    const find = (xs: Val[], v: Val) => {
      this.walk(xs, line);
      return xs.findIndex((x) => this.eq(x, v, line));
    };
    if (Array.isArray(obj)) {
      switch (m) {
        case "append":
          n(1);
          obj.push(args[0]);
          this.listCap(obj, line);
          return null;
        case "extend":
          n(1);
          obj.push(...this.items(args[0], line, ".extend( )"));
          this.listCap(obj, line);
          return null;
        case "pop": {
          n(0, 1);
          if (!obj.length) this.err(line, "pop from an empty list: there is nothing left to take out.", "IndexError", "pop from empty list");
          const i = args.length ? this.int_(args[0], line, ".pop( )") : obj.length - 1;
          const j = i < 0 ? obj.length + i : i;
          if (j < 0 || j >= obj.length) this.err(line, `pop index out of range: this list has ${obj.length} items.`, "IndexError", "pop index out of range");
          return obj.splice(j, 1)[0];
        }
        case "insert": {
          n(2);
          const i = this.int_(args[0], line, ".insert( )");
          obj.splice(Math.max(0, Math.min(obj.length, i < 0 ? obj.length + i : i)), 0, args[1]);
          this.listCap(obj, line);
          return null;
        }
        case "index": {
          n(1);
          const i = find(obj, args[0]);
          if (i < 0) this.err(line, `ValueError: ${this.repr(args[0], line)} is not in the list.`, "ValueError", "list.index(x): x not in list");
          return i;
        }
        case "count":
          n(1);
          return obj.filter((x) => this.eq(x, args[0], line)).length;
        case "remove": {
          n(1);
          const i = find(obj, args[0]);
          if (i < 0) this.err(line, `ValueError: can't remove ${this.repr(args[0], line)}, it is not in the list.`, "ValueError", "list.remove(x): x not in list");
          obj.splice(i, 1);
          return null;
        }
        case "reverse":
          n(0);
          obj.reverse();
          return null;
        case "sort": {
          n(0);
          const key = kwv("key") ?? null;
          obj.splice(0, obj.length, ...this.sortVals(obj, line, key, this.truthy(kwv("reverse") ?? false)));
          return null;
        }
        case "copy":
          n(0);
          return [...obj];
        case "clear":
          n(0);
          obj.length = 0;
          return null;
      }
    }
    if (typeof obj === "string") {
      const strip = (side: "both" | "left" | "right") => {
        n(0, 1);
        const cs = args.length && args[0] !== null ? text(args[0], "the letters to strip") : null;
        const drop = (ch: string) => (cs === null ? /\s/.test(ch) : cs.includes(ch));
        let a = 0;
        let b = obj.length;
        if (side !== "right") while (a < b && drop(obj[a])) a++;
        if (side !== "left") while (b > a && drop(obj[b - 1])) b--;
        return obj.slice(a, b);
      };
      const just = (side: "l" | "r" | "c") => {
        n(1, 2);
        const w = this.int_(args[0], line, `.${m}( )`);
        if (w > this.lim.size) this.err(line, "that text is getting far too long.");
        const f = args.length > 1 ? text(args[1], "the fill letter") : " ";
        if ([...f].length !== 1) this.err(line, `.${m}( ) fills with exactly one letter.`, "TypeError", "The fill character must be exactly one character long");
        const pad = Math.max(0, w - obj.length);
        if (side === "l") return obj + f.repeat(pad);
        if (side === "r") return f.repeat(pad) + obj;
        const left = Math.floor(pad / 2) + (pad & w & 1);
        return f.repeat(left) + obj + f.repeat(pad - left);
      };
      const ends = (start: boolean) => {
        n(1);
        const xs = args[0] instanceof PyTuple ? args[0].items : [args[0]];
        return xs.some((x) => (start ? obj.startsWith(text(x, "the start")) : obj.endsWith(text(x, "the end"))));
      };
      switch (m) {
        case "upper":
          n(0);
          return obj.toUpperCase();
        case "lower":
          n(0);
          return obj.toLowerCase();
        case "strip":
          return strip("both");
        case "lstrip":
          return strip("left");
        case "rstrip":
          return strip("right");
        case "isdigit":
          n(0);
          return /^[0-9]+$/.test(obj);
        case "isalpha":
          n(0);
          return LETTERS.test(obj);
        case "isalnum":
          n(0);
          return ALNUM.test(obj);
        case "isspace":
          n(0);
          return /^\s+$/.test(obj);
        case "isupper":
          n(0);
          return UPPER.test(obj) && !LOWER.test(obj);
        case "islower":
          n(0);
          return LOWER.test(obj) && !UPPER.test(obj);
        case "title": {
          n(0);
          let out = "";
          let prev = false;
          for (const ch of obj) {
            out += cased(ch) ? (prev ? ch.toLowerCase() : ch.toUpperCase()) : ch;
            prev = cased(ch);
          }
          return out;
        }
        case "capitalize":
          n(0);
          return obj.slice(0, 1).toUpperCase() + obj.slice(1).toLowerCase();
        case "find":
        case "rfind":
        case "index": {
          n(1, 2);
          const sub = text(args[0], "what to find");
          const from = args.length > 1 ? this.int_(args[1], line, `.${m}( )`) : 0;
          const s0 = from < 0 ? Math.max(0, obj.length + from) : from;
          let i = m === "rfind" ? obj.lastIndexOf(sub) : obj.indexOf(sub, s0);
          if (m === "rfind" && i < s0) i = -1;
          if (m === "index" && i < 0) this.err(line, `ValueError: substring not found, ${this.repr(args[0], line)} is not in the text.`, "ValueError", "substring not found");
          return i;
        }
        case "count": {
          n(1);
          const sub = text(args[0], "what to count");
          return sub ? obj.split(sub).length - 1 : obj.length + 1;
        }
        case "startswith":
          return ends(true);
        case "endswith":
          return ends(false);
        case "replace": {
          n(2, 3);
          const old = text(args[0], "the old part");
          const neu = text(args[1], "the new part");
          const max = args.length > 2 ? this.int_(args[2], line, ".replace( )") : -1;
          const parts = old ? obj.split(old) : ["", ...obj, ""];
          if (max < 0 || max >= parts.length - 1) return this.short(parts.join(neu), line);
          return this.short(parts.slice(0, max + 1).join(neu) + old + parts.slice(max + 1).join(old), line);
        }
        case "split": {
          n(0, 2);
          const sepV = args.length ? args[0] : (kwv("sep") ?? null);
          const max = args.length > 1 ? this.int_(args[1], line, ".split( )") : kwv("maxsplit") !== undefined ? this.int_(kwv("maxsplit")!, line, ".split( )") : -1;
          if (sepV === null) {
            const words = obj.trim().split(/\s+/).filter(Boolean);
            if (max < 0 || words.length <= max + 1) return this.listCap(words, line);
            const re = new RegExp(`^\\s*((?:\\S+\\s+){${max}})`);
            const head = (re.exec(obj)?.[1] ?? "").trim().split(/\s+/).filter(Boolean);
            return this.listCap([...head, obj.replace(re, "")], line);
          }
          const sep = text(sepV, "the separator");
          if (!sep) this.err(line, ".split( ) can't split on empty text.", "ValueError", "empty separator");
          const parts = obj.split(sep);
          if (max >= 0 && parts.length > max + 1) parts.splice(max, parts.length, parts.slice(max).join(sep));
          return this.listCap(parts, line);
        }
        case "join": {
          n(1);
          const xs = this.items(args[0], line, ".join( )");
          if (xs.some((x) => typeof x !== "string"))
            this.err(line, '.join( ) needs a list of texts, like "-".join(["a", "b"]).', "TypeError", `sequence item ${xs.findIndex((x) => typeof x !== "string")}: expected str instance, ${pyType(xs.find((x) => typeof x !== "string")!)} found`);
          return this.short((xs as string[]).join(obj), line);
        }
        case "zfill": {
          n(1);
          const w = this.int_(args[0], line, ".zfill( )");
          if (w > this.lim.size) this.err(line, "that text is getting far too long.");
          const sg = /^[+-]/.test(obj) ? obj[0] : "";
          return sg + "0".repeat(Math.max(0, w - obj.length)) + obj.slice(sg.length);
        }
        case "ljust":
          return just("l");
        case "rjust":
          return just("r");
        case "center":
          return just("c");
        case "format":
          return this.short(this.strFormat(obj, args, kw, line), line);
      }
    }
    if (obj instanceof PyDict) {
      const d = obj;
      switch (m) {
        case "get": {
          n(1, 2);
          const v = this.dget(d, args[0], line);
          return v === undefined ? (args.length > 1 ? args[1] : null) : v;
        }
        case "keys":
          n(0);
          return d.keys();
        case "values":
          n(0);
          return d.values();
        case "items":
          n(0);
          return [...d.m.values()].map(([k, v]) => new PyTuple([k, v]));
        case "pop": {
          n(1, 2);
          const h = this.hkey(args[0], line);
          const e = d.m.get(h);
          if (e) {
            d.m.delete(h);
            return e[1];
          }
          if (args.length > 1) return args[1];
          return this.err(line, `KeyError: the dictionary has no key ${this.repr(args[0], line)}.`, "KeyError", args[0]);
        }
        case "popitem": {
          n(0);
          const last = [...d.m.keys()].pop();
          if (last === undefined) this.err(line, "popitem( ) on an empty dictionary.", "KeyError", "popitem(): dictionary is empty");
          const [k, v] = d.m.get(last!)!;
          d.m.delete(last!);
          return new PyTuple([k, v]);
        }
        case "setdefault": {
          n(1, 2);
          const v = this.dget(d, args[0], line);
          if (v !== undefined) return v;
          this.key(args[0], line);
          this.dset(d, args[0], args.length > 1 ? args[1] : null, line);
          this.dictCap(d, line);
          return args.length > 1 ? args[1] : null;
        }
        case "update": {
          n(0, 1);
          if (args.length) this.fill(d, args[0], line);
          for (const [k, v] of kw) this.dset(d, k, v, line);
          this.dictCap(d, line);
          return null;
        }
        case "copy": {
          n(0);
          const c = new PyDict();
          for (const [h, [k, v]] of d.m) c.m.set(h, [k, v]);
          return c;
        }
        case "clear":
          n(0);
          d.m.clear();
          return null;
      }
    }
    if (obj instanceof PyTuple) {
      n(1);
      if (m === "count") return obj.items.filter((x) => this.eq(x, args[0], line)).length;
      const i = find(obj.items, args[0]);
      if (i < 0) this.err(line, `ValueError: ${this.repr(args[0], line)} is not in the tuple.`, "ValueError", "tuple.index(x): x not in tuple");
      return i;
    }
    if (obj instanceof PySet) {
      const s = obj;
      const other = (v: Val) => {
        if (v instanceof PySet) return v;
        const o = new PySet();
        for (const x of this.items(v, line, `.${m}( )`)) this.sadd(o, x, line);
        return o;
      };
      const op: Record<string, string> = { union: "|", intersection: "&", difference: "-", symmetric_difference: "^" };
      switch (m) {
        case "add":
          n(1);
          this.sadd(s, args[0], line);
          return null;
        case "remove":
        case "discard": {
          n(1);
          const h = this.hkey(args[0], line);
          if (!s.m.delete(h) && m === "remove")
            this.err(line, `KeyError: ${this.repr(args[0], line)} is not in the set. Use .discard( ) to remove only if it is there.`, "KeyError", args[0]);
          return null;
        }
        case "pop": {
          n(0);
          const first = s.m.keys().next();
          if (first.done) this.err(line, "pop from an empty set.", "KeyError", "pop from an empty set");
          const v = s.m.get(first.value!)!;
          s.m.delete(first.value!);
          return v;
        }
        case "clear":
          n(0);
          s.m.clear();
          return null;
        case "copy": {
          n(0);
          const c = new PySet();
          c.m = new Map(s.m);
          return c;
        }
        case "update":
          n(1);
          for (const x of this.items(args[0], line, ".update( )")) this.sadd(s, x, line);
          return null;
        case "issubset":
          n(1);
          return this.subset(s, other(args[0]));
        case "issuperset":
          n(1);
          return this.subset(other(args[0]), s);
        case "isdisjoint":
          n(1);
          return ![...other(args[0]).m.keys()].some((h) => s.m.has(h));
        default:
          return args.reduce<Val>((acc, x) => this.binop(op[m], acc, other(x), line), s);
      }
    }
    const q = obj as PyDeque;
    const fit = (left: boolean) => {
      if (q.maxlen !== null && q.items.length > q.maxlen) q.items.splice(left ? q.maxlen : 0, q.items.length - q.maxlen);
      this.listCap(q.items, line);
    };
    switch (m) {
      case "append":
      case "appendleft":
        n(1);
        if (m === "append") q.items.push(args[0]);
        else q.items.unshift(args[0]);
        fit(m === "appendleft");
        return null;
      case "extend":
      case "extendleft":
        n(1);
        for (const x of this.items(args[0], line, `.${m}( )`)) {
          if (m === "extend") q.items.push(x);
          else q.items.unshift(x);
          fit(m === "extendleft");
        }
        return null;
      case "pop":
      case "popleft":
        n(0);
        if (!q.items.length) this.err(line, `${m} from an empty deque: there is nothing left to take out.`, "IndexError", "pop from an empty deque");
        return m === "pop" ? q.items.pop()! : q.items.shift()!;
      case "clear":
        n(0);
        q.items.length = 0;
        return null;
      case "copy":
        n(0);
        return new PyDeque([...q.items], q.maxlen);
      case "count":
        n(1);
        return q.items.filter((x) => this.eq(x, args[0], line)).length;
      case "rotate": {
        n(0, 1);
        const len = q.items.length;
        if (!len) return null;
        const k = (((args.length ? this.int_(args[0], line, ".rotate( )") : 1) % len) + len) % len;
        q.items.unshift(...q.items.splice(len - k, k));
        return null;
      }
    }
    return this.err(line, `.${m}( ) isn't available.`);
  }

  /** add another dictionary, or (key, value) pairs, to d */
  fill(d: PyDict, src: Val, line: number) {
    if (src instanceof PyDict) {
      for (const [k, v] of src.m.values()) this.dset(d, k, v, line);
      return;
    }
    for (const p of this.items(src, line, "dict( )")) {
      const kv = Array.isArray(p) || p instanceof PyTuple ? (Array.isArray(p) ? p : p.items) : null;
      if (!kv || kv.length !== 2) this.err(line, "each item must be a pair, like (key, value).", "ValueError", "dictionary update sequence element has wrong length");
      this.key(kv![0], line);
      this.dset(d, kv![0], kv![1], line);
    }
  }

  /** sorted( ) and .sort( ): stable, Python's comparisons, optional key and reverse */
  sortVals(xs: Val[], line: number, key: Val = null, reverse = false): Val[] {
    const keys = key === null ? xs : xs.map((x) => this.callValue(key, [x], [], line, this.globals));
    if (key === null) {
      const fam = (x: Val) => (isNum(x) ? "n" : typeof x === "string" ? "s" : Array.isArray(x) ? "l" : x instanceof PyTuple ? "t" : x instanceof PyInst ? "o" : x instanceof PySet ? "e" : "?");
      if (keys.length && (new Set(keys.map(fam)).size > 1 || fam(keys[0]) === "?"))
        this.err(line, "Python can only sort a list of all numbers, all texts, or all lists.", "TypeError", `'<' not supported between instances of '${pyType(keys[1] ?? keys[0])}' and '${pyType(keys[0])}'`);
    }
    const cmp = (i: number, j: number) => (this.lt(keys[i], keys[j], line) ? -1 : this.lt(keys[j], keys[i], line) ? 1 : 0);
    const idx = xs.map((_, i) => i).sort(reverse ? (i, j) => cmp(j, i) : cmp);
    return idx.map((i) => xs[i]);
  }

  short(s: string, line: number) {
    if (s.length > this.lim.size) this.err(line, "that text is getting far too long.");
    return s;
  }
  listCap(xs: Val[], line: number) {
    if (xs.length > this.lim.size) this.err(line, `that list is getting far too long (more than ${this.lim.size} items).`);
    return xs;
  }
  dictCap(d: PyDict, line: number) {
    if (d.size > this.lim.size) this.err(line, `that dictionary is getting far too big (more than ${this.lim.size} keys).`);
    return d;
  }
  setCap(s: PySet, line: number) {
    if (s.size > this.lim.size) this.err(line, `that set is getting far too big (more than ${this.lim.size} items).`);
    return s;
  }

  // ------------------------------------------------ calls

  callable(v: Val) {
    return v instanceof PyFn || v instanceof PyBuiltin || v instanceof PyClass || v instanceof PyBound || v instanceof PyMethod;
  }
  callName(f: string, args: Val[], kw: Kw, line: number, scope: Scope): Val {
    if (f in ACT) {
      if (args.length || kw.length) this.err(line, `${f}() takes no values inside the brackets.`, "TypeError");
      this.run.act(ACT[f], `py:${line}`);
      return null;
    }
    // a function the level provides (oracle) wins over the child's own def of the same name
    if (Object.hasOwn(this.extra, f)) return this.builtin(f, args, kw, line, scope);
    const v = this.lookup(f, scope);
    if (v !== undefined && this.callable(v)) return this.callValue(v, args, kw, line, scope);
    // World 2 keeps variables and functions apart: max = 3 still leaves max( ) working
    const b = this.builtinValue(f, true);
    if (b !== undefined && this.callable(b)) return this.callValue(b, args, kw, line, scope);
    if (v !== undefined) this.err(line, `"${f}" is ${typeName(v)} ${this.repr(v, line)}, not a function, so it can't be called with ( ).`, "TypeError", `'${pyType(v)}' object is not callable`);
    const s = closest(f, [...PY2_NAMES, ...Object.keys(this.prog.fns)], true);
    return this.err(line, `I don't know "${f}()".${s ? ` Did you mean ${s}()?` : ""}`, "NameError", `name '${f}' is not defined`);
  }
  callValue(f: Val, args: Val[], kw: Kw, line: number, scope: Scope): Val {
    if (f instanceof PyFn) return this.callFn(f, args, kw, line);
    if (f instanceof PyBound) return this.callFn(f.fn, [f.self, ...args], kw, line);
    if (f instanceof PyBuiltin) return this.builtin(f.name, args, kw, line, scope);
    if (f instanceof PyClass) return this.instantiate(f, args, kw, line);
    if (f instanceof PyMethod) {
      if (f.obj instanceof PyBuiltin) {
        if (!args.length) this.err(line, `${f.obj.name}.${f.m}( ) needs a value to work on.`, "TypeError");
        return this.method(args[0], f.m, args.slice(1), kw, line);
      }
      if (f.obj instanceof PyInst) {
        // object / Exception's own __init__, __str__ and __repr__, reached through super()
        if (f.m === "__init__") return this.baseInit(f.obj, args, kw, line);
        return f.m === "__str__" && f.obj.cls.exc ? this.excStr(f.obj, line) : f.obj.cls.exc ? this.instRepr(f.obj, line) : `<${f.obj.cls.name} object>`;
      }
      return this.method(f.obj, f.m, args, kw, line);
    }
    return this.err(line, `${typeName(f)} ${this.repr(f, line)} is not a function, so it can't be called with ( ).`, "TypeError", `'${pyType(f)}' object is not callable`);
  }
  instantiate(cls: PyClass, args: Val[], kw: Kw, line: number): Val {
    const o = new PyInst(cls);
    if (cls.exc) o.attrs.set("args", new PyTuple(args));
    const init = this.clsLookup(cls, "__init__");
    if (init instanceof PyFn) {
      if (this.callFn(init, [o, ...args], kw, line) !== null) this.err(line, "__init__ must not return a value.", "TypeError", "__init__() should return None, not 'int'");
    } else this.baseInit(o, args, kw, line);
    return o;
  }
  baseInit(o: PyInst, args: Val[], kw: Kw, line: number): Val {
    if (kw.length) this.err(line, `${o.cls.name}( ) has no input called "${kw[0][0]}".`, "TypeError");
    if (o.cls.exc) o.attrs.set("args", new PyTuple(args));
    else if (args.length) this.err(line, `${o.cls.name}( ) takes no values. Give the class an __init__(self, ...) to take some.`, "TypeError", `${o.cls.name}() takes no arguments`);
    return null;
  }
  /** call a def or lambda: match the inputs, then run the body */
  callFn(fn: PyFn, args: Val[], kw: Kw, line: number): Val {
    const scope = new Scope(fn.closure, fn);
    const ps = fn.params.list;
    if (!fn.params.star && !fn.params.kwstar && !kw.length && ps.every((p) => !p.dflt)) {
      if (args.length !== ps.length)
        this.err(line, `${fn.name}() needs ${ps.length} value${ps.length === 1 ? "" : "s"} in the brackets, but got ${args.length}.`, "TypeError", `${fn.name}() takes ${ps.length} positional arguments but ${args.length} were given`);
      ps.forEach((p, i) => scope.vars.set(p.name, args[i]));
    } else this.bindArgs(fn, args, kw, scope, line);
    if (fn.cls && ps.length) scope.self = scope.vars.get(ps[0].name);
    if (++this.depth > this.lim.depth) {
      this.depth--;
      this.err(
        line,
        `RecursionError: functions are calling each other too many times (more than ${this.lim.depth} deep). Does your recursive function have a base case that stops it?`,
        "RecursionError",
        "maximum recursion depth exceeded",
      );
    }
    this.run.tick(`py:${line}`);
    try {
      if (fn.expr) return this.eval(fn.expr, fn.line, scope);
      this.block(fn.body!, scope);
    } catch (x) {
      if (x instanceof Return) return x.v;
      if (x instanceof RangeError) this.err(line, "RecursionError: functions are calling each other too many times.", "RecursionError", "maximum recursion depth exceeded");
      throw x;
    } finally {
      this.depth--;
    }
    return null;
  }
  bindArgs(fn: PyFn, args: Val[], kw: Kw, scope: Scope, line: number) {
    const ps = fn.params.list;
    const name = `${fn.name}()`;
    if (args.length > ps.length && !fn.params.star)
      this.err(line, `${name} takes at most ${ps.length} value${ps.length === 1 ? "" : "s"} in the brackets, but got ${args.length}.`, "TypeError", `${fn.name}() takes ${ps.length} positional arguments but ${args.length} were given`);
    ps.forEach((p, i) => i < args.length && scope.vars.set(p.name, args[i]));
    if (fn.params.star) scope.vars.set(fn.params.star, new PyTuple(args.slice(ps.length)));
    const extra = fn.params.kwstar ? new PyDict() : null;
    for (const [k, v] of kw) {
      if (ps.some((p) => p.name === k)) {
        if (scope.vars.has(k)) this.err(line, `${name} got two values for "${k}".`, "TypeError", `${fn.name}() got multiple values for argument '${k}'`);
        scope.vars.set(k, v);
      } else if (extra) this.dset(extra, k, v, line);
      else this.err(line, `${name} has no input called "${k}".`, "TypeError", `${fn.name}() got an unexpected keyword argument '${k}'`);
    }
    if (fn.params.kwstar) scope.vars.set(fn.params.kwstar, extra!);
    ps.forEach((p, i) => {
      if (scope.vars.has(p.name)) return;
      if (fn.defaults[i] === undefined) this.err(line, `${name} is missing the value for "${p.name}".`, "TypeError", `${fn.name}() missing 1 required positional argument: '${p.name}'`);
      scope.vars.set(p.name, fn.defaults[i]!);
    });
  }

  builtin(f: string, args: Val[], kw: Kw, line: number, scope: Scope): Val {
    const path = `py:${line}`;
    const r = this.run;
    this.banned(f, line);
    if (Object.hasOwn(this.extra, f)) {
      const ext = this.extra[f];
      r.ticks += ext.cost - 1;
      r.tick(path); // runs out of time like an endless loop
      try {
        return fromData(ext.fn(args.map((v) => (typeof v === "bigint" ? Number(v) : v))));
      } catch (e) {
        return this.err(line, (e as Error).message);
      }
    }
    if (f !== "dict")
      for (const [k] of kw)
        if (!(KW[f] ?? []).includes(k)) this.err(line, `${f}() has no input called "${k}".`, "TypeError", `${f}() got an unexpected keyword argument '${k}'`);
    const kwv = (k: string) => kw.find(([x]) => x === k)?.[1];
    const none = (n = 0) => {
      if (args.length !== n) this.err(line, `${f}() takes ${n === 0 ? "no values" : n === 1 ? "one value" : `${n} values`} inside the brackets.`, "TypeError");
    };
    const opt = (lo: number, hi: number) => {
      if (args.length < lo || args.length > hi) this.err(line, `${f}() takes ${lo} to ${hi} values inside the brackets.`, "TypeError");
    };
    const num = (v: Val): number | bigint | boolean | PyFloat => {
      if (!isNum(v)) this.err(line, `${f}( ) needs a number, but got ${typeName(v)} ${this.repr(v, line)}.`, "TypeError", `must be real number, not ${pyType(v)}`);
      return v as number;
    };
    const whole = (v: Val): Int => {
      if (!isInt(v)) this.err(line, `${f}( ) needs a whole number, but got ${typeName(v)} ${this.repr(v, line)}.`, "TypeError", `'${pyType(v)}' object cannot be interpreted as an integer`);
      return intOf(v as number);
    };
    const floatOnly = () => {
      if (!this.uni) this.err(line, FLOAT_MSG);
    };
    const F = (x: number) => new PyFloat(x);
    switch (f) {
      case "facing":
        none();
        r.tick(path);
        return "NESW"[r.s.dir];
      case "path_ahead":
      case "path_left":
      case "path_right":
      case "rock_ahead":
        none();
        r.tick(path);
        return r.sense(f === "path_ahead" ? "pathAhead" : f === "path_left" ? "pathLeft" : f === "path_right" ? "pathRight" : "rockAhead");
      case "at_flag":
        none();
        r.tick(path);
        return r.atFlag();
      case "number":
        none();
        r.tick(path);
        return r.numberHere();
      case "sign":
        none();
        r.tick(path);
        return r.signHere();
      case "on_crystal":
        none();
        r.tick(path);
        return r.onCrystal();
      case "print": {
        const sep = kwv("sep") ?? " ";
        const end = kwv("end") ?? "\n";
        if (typeof sep !== "string" || typeof end !== "string") return this.err(line, "sep and end must be texts.", "TypeError");
        this.write(this.short(args.map((a) => this.str(a, line)).join(sep), line) + end, line);
        return null;
      }
      case "input":
        return this.err(line, "Nano's programs can't ask for typed input. Use the data the map gives you.");
      case "ord":
        none(1);
        if (typeof args[0] !== "string" || [...args[0]].length !== 1)
          this.err(line, `ord( ) needs one letter, like ord("A"), not ${this.repr(args[0], line)}.`, "TypeError", "ord() expected a character");
        return (args[0] as string).codePointAt(0)!;
      case "chr": {
        none(1);
        const c = this.int_(args[0], line, "chr( )");
        if (!this.uni && (c < 32 || c > 126)) this.err(line, `chr( ) needs a letter code from 32 to 126, not ${c}.`, "ValueError");
        if (c < 0 || c > 0x10ffff) this.err(line, `chr( ) needs a code from 0 to 1114111, not ${c}.`, "ValueError", "chr() arg not in range(0x110000)");
        return String.fromCodePoint(c);
      }
      case "sorted":
        none(1);
        return this.sortVals(this.listCap(this.items(args[0], line, "sorted( )"), line), line, kwv("key") ?? null, this.truthy(kwv("reverse") ?? false));
      case "list":
        opt(0, 1);
        return this.listCap(args.length ? this.items(args[0], line, "list( )") : [], line);
      case "tuple":
        opt(0, 1);
        return new PyTuple(this.listCap(args.length ? this.items(args[0], line, "tuple( )") : [], line));
      case "set": {
        opt(0, 1);
        const s = new PySet();
        if (args.length) for (const x of this.items(args[0], line, "set( )")) this.sadd(s, x, line);
        return s;
      }
      case "dict": {
        opt(0, 1);
        const d = new PyDict();
        if (args.length) this.fill(d, args[0], line);
        for (const [k, v] of kw) this.dset(d, k, v, line);
        return this.dictCap(d, line);
      }
      case "bool":
        opt(0, 1);
        return args.length ? this.truthy(args[0]) : false;
      case "len": {
        none(1);
        const v = args[0];
        if (v instanceof PyDict || v instanceof PySet) return v.size;
        if (Array.isArray(v) || typeof v === "string") return v.length;
        if (v instanceof PyTuple || v instanceof PyDeque) return v.items.length;
        if (v instanceof PyRange) return v.size;
        if (v instanceof PyInst) {
          const g = this.clsLookup(v.cls, "__len__");
          if (g instanceof PyFn) return this.callFn(g, [v], [], line);
        }
        return this.err(line, `len( ) needs a list, text or dictionary, not ${typeName(v)}.`, "TypeError", `object of type '${pyType(v)}' has no len()`);
      }
      case "range": {
        if (args.length < 1 || args.length > 3) this.err(line, "range( ) takes one to three numbers, like range(5), range(1, 5) or range(10, 0, -1).", "TypeError");
        const [a, b] = args.length === 1 ? [0, this.int_(args[0], line, "range( )")] : [this.int_(args[0], line, "range( )"), this.int_(args[1], line, "range( )")];
        const step = args.length === 3 ? this.int_(args[2], line, "range( )") : 1;
        if (step === 0) this.err(line, "range( ) can't count in steps of 0.", "ValueError", "range() arg 3 must not be zero");
        if (!this.uni && (b - a) / step > this.lim.size) this.err(line, `that range is too big for Nano (more than ${this.lim.size}).`);
        return new PyRange(a, b, step);
      }
      case "max":
      case "min": {
        if (!args.length) this.err(line, `${f}( ) needs some values.`, "TypeError", `${f} expected at least 1 argument, got 0`);
        const xs = args.length === 1 ? this.items(args[0], line, `${f}( )`) : args;
        if (!xs.length) {
          const d = kwv("default");
          if (d !== undefined) return d;
          this.err(line, `${f}( ) of an empty list has no answer.`, "ValueError", `${f}() iterable argument is empty`);
        }
        const key = kwv("key") ?? null;
        const ks = key === null ? xs : xs.map((x) => this.callValue(key, [x], [], line, scope));
        let best = 0;
        for (let i = 1; i < xs.length; i++) if (f === "max" ? this.compare(">", ks[i], ks[best], line) : this.compare("<", ks[i], ks[best], line)) best = i;
        return xs[best];
      }
      case "sum": {
        opt(1, 2);
        const xs = this.items(args[0], line, "sum( )");
        let acc: Val = args.length > 1 ? args[1] : (kwv("start") ?? 0);
        if (typeof acc === "string") this.err(line, 'sum( ) can\'t add up texts: use "".join(texts).', "TypeError", "sum() can't sum strings [use ''.join(seq) instead]");
        let i = 0;
        // CPython adds whole numbers exactly, then decimals with Neumaier's compensated sum
        if (isInt(acc)) while (i < xs.length && isInt(xs[i])) acc = this.arith("+", acc as number, xs[i++] as number, line);
        if (isInt(acc) && xs[i] instanceof PyFloat) acc = this.arith("+", acc as number, xs[i++] as PyFloat, line);
        if (acc instanceof PyFloat) {
          let s = acc.v;
          let c = 0;
          for (; i < xs.length; i++) {
            const x = xs[i];
            if (x instanceof PyFloat) {
              const t = s + x.v;
              c += Math.abs(s) >= Math.abs(x.v) ? s - t + x.v : x.v - t + s;
              s = t;
            } else if (isInt(x)) s += Number(intOf(x));
            else break;
          }
          if (c && Number.isFinite(c)) s += c;
          acc = new PyFloat(s);
        }
        for (; i < xs.length; i++) acc = this.binop("+", acc, xs[i], line);
        return acc;
      }
      case "abs": {
        none(1);
        const v = args[0];
        if (v instanceof PyFloat) return F(Math.abs(v.v));
        if (!isInt(v)) return this.err(line, `abs( ) needs a number, but got ${typeName(v)} ${this.repr(v, line)}.`, "TypeError", `bad operand type for abs(): '${pyType(v)}'`);
        const x = intOf(v);
        return typeof x === "number" ? Math.abs(x) : normInt(x < B0 ? -x : x);
      }
      case "str":
        opt(0, 1);
        return args.length ? this.str(args[0], line) : "";
      case "repr":
        none(1);
        return this.repr(args[0], line);
      case "format":
        opt(1, 2);
        return this.format(args[0], args.length > 1 ? String(args[1]) : "", line);
      case "int": {
        opt(0, 2);
        if (!args.length) return 0;
        const v = args[0];
        const baseV = args.length > 1 ? args[1] : kwv("base");
        if (baseV !== undefined) {
          if (typeof v !== "string") return this.err(line, "int( ) with a base needs text, like int(\"ff\", 16).", "TypeError", "int() can't convert non-string with explicit base");
          let base = this.int_(baseV, line, "int( )");
          let t = v.trim().toLowerCase().replace(/_/g, "");
          const neg = t.startsWith("-");
          t = t.replace(/^[+-]/, "");
          const pre: Record<string, number> = { "0x": 16, "0o": 8, "0b": 2 };
          if (pre[t.slice(0, 2)] && (base === 0 || base === pre[t.slice(0, 2)])) {
            base = pre[t.slice(0, 2)];
            t = t.slice(2);
          }
          if (base === 0) base = 10;
          if (base < 2 || base > 36) return this.err(line, "int( ) bases go from 2 to 36.", "ValueError", "int() base must be >= 2 and <= 36, or 0");
          let x = B0;
          for (const ch of t) {
            const d = parseInt(ch, 36);
            if (!(d < base)) return this.err(line, `int( ) can't read ${this.repr(v, line)} in base ${base}.`, "ValueError", `invalid literal for int() with base ${base}: ${this.repr(v, line)}`);
            x = x * BigInt(base) + BigInt(d);
          }
          if ((base & (base - 1)) !== 0) this.digits(x, line);
          if (!t) this.err(line, `int( ) can't read ${this.repr(v, line)}.`, "ValueError", `invalid literal for int() with base ${base}: ${this.repr(v, line)}`);
          return normInt(neg ? -x : x);
        }
        if (typeof v === "boolean") return v ? 1 : 0;
        if (typeof v === "number" || typeof v === "bigint") return v;
        if (v instanceof PyFloat) {
          if (Number.isNaN(v.v)) this.err(line, "nan can't become a whole number.", "ValueError", "cannot convert float NaN to integer");
          if (!Number.isFinite(v.v)) this.err(line, "infinity can't become a whole number.", "OverflowError", "cannot convert float infinity to integer");
          return normInt(BigInt(Math.trunc(v.v)));
        }
        if (typeof v === "string" && /^\s*[+-]?\d+(_\d+)*\s*$/.test(v)) {
          const t = v.trim().replace(/_/g, "");
          if (t.length < 16) return Number(t) + 0;
          const b = BigInt(t);
          this.digits(b, line);
          return normInt(b);
        }
        return this.err(line, `int( ) can't turn ${this.repr(v, line)} into a number.`, typeof v === "string" ? "ValueError" : "TypeError", `invalid literal for int() with base 10: ${this.repr(v, line)}`);
      }
      case "float": {
        floatOnly();
        opt(0, 1);
        if (!args.length) return F(0);
        const v = args[0];
        if (isNum(v)) return F(this.flt(v, line));
        if (typeof v === "string") {
          const t = v.trim().toLowerCase().replace(/(\d)_(?=\d)/g, "$1");
          if (/^[+-]?(inf|infinity)$/.test(t)) return F(t.startsWith("-") ? -Infinity : Infinity);
          if (/^[+-]?nan$/.test(t)) return F(NaN);
          if (/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/.test(t)) return F(Number(t));
          return this.err(line, `float( ) can't turn ${this.repr(v, line)} into a number.`, "ValueError", `could not convert string to float: ${this.repr(v, line)}`);
        }
        return this.err(line, `float( ) can't turn ${typeName(v)} into a number.`, "TypeError", `float() argument must be a string or a real number, not '${pyType(v)}'`);
      }
      case "round": {
        opt(1, 2);
        const x = num(args[0]);
        const nd = args.length > 1 ? args[1] : (kwv("ndigits") ?? null);
        if (nd === null) {
          if (!(x instanceof PyFloat)) return intOf(x);
          if (Number.isNaN(x.v)) this.err(line, "nan can't be rounded to a whole number.", "ValueError", "cannot convert float NaN to integer");
          if (!Number.isFinite(x.v)) this.err(line, "infinity can't be rounded to a whole number.", "OverflowError", "cannot convert float infinity to integer");
          return normInt(BigInt(halfEven(x.v)));
        }
        const n = this.int_(nd, line, "round( )");
        if (x instanceof PyFloat) return F(roundFloat(x.v, n));
        if (n >= 0) return intOf(x);
        const m = BigInt(10) ** BigInt(-n);
        const b = toBig(intOf(x));
        let q = b / m;
        if (b % m !== B0 && b < B0) q -= B1;
        const rem = b - q * m;
        if (rem * B2 > m || (rem * B2 === m && q % B2 !== B0)) q += B1;
        return normInt(q * m);
      }
      case "divmod":
        none(2);
        return new PyTuple([this.binop("//", args[0], args[1], line), this.binop("%", args[0], args[1], line)]);
      case "pow": {
        opt(2, 3);
        if (args.length === 2 || args[2] === null) return this.binop("**", args[0], args[1], line);
        if (!args.every(isInt)) this.err(line, "pow( ) with 3 values needs whole numbers.", "TypeError", "pow() 3rd argument not allowed unless all arguments are integers");
        const m = toBig(intOf(args[2] as number));
        if (m === B0) this.err(line, "pow( ) can't work modulo 0.", "ValueError", "pow() 3rd argument cannot be 0");
        const am = m < B0 ? -m : m;
        let base = ((toBig(intOf(args[0] as number)) % am) + am) % am;
        let e = toBig(intOf(args[1] as number));
        if (e < B0) {
          const inv = modInverse(base, am);
          if (inv === null) this.err(line, "that number has no inverse for this modulus.", "ValueError", "base is not invertible for the given modulus");
          base = inv!;
          e = -e;
        }
        // about 2 multiplications (with a division each) by numbers as long as the modulus for each bit of the power
        this.heavy(2 * bitLen(e < B0 ? -e : e) * (4 + words(am) ** 2 / 200), line);
        let res = B1 % am;
        while (e > B0) {
          if (e & B1) res = (res * base) % am;
          base = (base * base) % am;
          e >>= B1;
        }
        return normInt(m < B0 && res > B0 ? res + m : res);
      }
      case "enumerate": {
        opt(1, 2);
        const start = this.int_(args.length > 1 ? args[1] : (kwv("start") ?? 0), line, "enumerate( )");
        return this.items(args[0], line, "enumerate( )").map((x, i) => new PyTuple([start + i, x]));
      }
      case "zip": {
        const lists = args.map((a) => this.items(a, line, "zip( )"));
        const n = lists.length ? Math.min(...lists.map((l) => l.length)) : 0;
        return Array.from({ length: n }, (_, i) => new PyTuple(lists.map((l) => l[i])));
      }
      case "map": {
        if (args.length < 2) this.err(line, "map( ) needs a function and a list, like map(str, xs).", "TypeError");
        const lists = args.slice(1).map((a) => this.items(a, line, "map( )"));
        const n = Math.min(...lists.map((l) => l.length));
        return Array.from({ length: n }, (_, i) => this.callValue(args[0], lists.map((l) => l[i]), [], line, scope));
      }
      case "filter": {
        none(2);
        const fn = args[0];
        return this.items(args[1], line, "filter( )").filter((x) => this.truthy(fn === null ? x : this.callValue(fn, [x], [], line, scope)));
      }
      case "any":
      case "all": {
        none(1);
        const xs = this.items(args[0], line, `${f}( )`);
        return f === "any" ? xs.some((x) => this.truthy(x)) : xs.every((x) => this.truthy(x));
      }
      case "reversed": {
        none(1);
        const v = args[0];
        if (v instanceof PySet || v instanceof PyInst) this.err(line, `reversed( ) needs a list, text or tuple, not ${typeName(v)}.`, "TypeError", `'${pyType(v)}' object is not reversible`);
        return this.items(v, line, "reversed( )").reverse();
      }
      case "isinstance":
        none(2);
        return this.isA(args[0], args[1], line);
      case "type":
        none(1);
        return this.typeOf(args[0]);
      case "getattr":
      case "hasattr": {
        if (f === "getattr") opt(2, 3);
        else none(2);
        const name = args[1];
        if (typeof name !== "string") return this.err(line, `${f}( ) needs the attribute's name as text.`, "TypeError", "attribute name must be string");
        try {
          const v = this.getAttr(args[0], name, line);
          return f === "hasattr" ? true : v;
        } catch (x) {
          if (!(x instanceof Py2Error && x.exc?.cls === EXC.AttributeError)) throw x;
          if (f === "hasattr") return false;
          if (args.length > 2) return args[2];
          throw x;
        }
      }
      case "setattr":
        none(3);
        if (typeof args[1] !== "string") return this.err(line, "setattr( ) needs the attribute's name as text.", "TypeError", "attribute name must be string");
        this.setAttr(args[0], args[1], args[2], line);
        return null;
      case "super": {
        if (args.length === 2 && args[0] instanceof PyClass) return new PySuper(args[0], args[1]);
        none();
        let s: Scope | null = scope;
        while (s && !s.fn) s = s.parent;
        if (!s?.fn?.cls || s.self === undefined) return this.err(line, "super( ) only works inside a method of a class.", "RuntimeError", "super(): no arguments");
        return new PySuper(s.fn.cls, s.self);
      }
      case "collections.deque": {
        opt(0, 2);
        const ml = args.length > 1 ? args[1] : (kwv("maxlen") ?? null);
        const q = new PyDeque([], ml === null ? null : Math.max(0, this.int_(ml, line, "deque( )")));
        if (args.length) this.method(q, "extend", [args[0]], [], line);
        return q;
      }
      case "heapq.heappush":
      case "heapq.heappop":
      case "heapq.heapify": {
        none(f === "heapq.heappush" ? 2 : 1);
        const h = args[0];
        if (!Array.isArray(h)) return this.err(line, `${f.slice(6)}( ) needs a list to keep the heap in.`, "TypeError", "heap argument must be a list");
        if (f === "heapq.heappush") {
          h.push(args[1]);
          this.listCap(h, line);
          this.siftDown(h, 0, h.length - 1, line);
          return null;
        }
        if (f === "heapq.heapify") {
          for (let i = (h.length >> 1) - 1; i >= 0; i--) this.siftUp(h, i, line);
          return null;
        }
        if (!h.length) this.err(line, "heappop( ) from an empty heap: there is nothing left to take out.", "IndexError", "index out of range");
        const last = h.pop()!;
        if (!h.length) return last;
        const top = h[0];
        h[0] = last;
        this.siftUp(h, 0, line);
        return top;
      }
    }
    if (f.startsWith("math.")) return this.math(f.slice(5), args, kw, line, num, whole);
    return this.err(line, `${f}( ) can't be called.`, "TypeError", `'${f}' object is not callable`);
  }

  /** heapq's private helpers, exactly as CPython writes them (so heaps print the same) */
  siftDown(h: Val[], start: number, pos: number, line: number) {
    const item = h[pos];
    while (pos > start) {
      const parent = (pos - 1) >> 1;
      if (!this.lt(item, h[parent], line)) break;
      h[pos] = h[parent];
      pos = parent;
    }
    h[pos] = item;
  }
  siftUp(h: Val[], pos: number, line: number) {
    const end = h.length;
    const start = pos;
    const item = h[pos];
    let child = 2 * pos + 1;
    while (child < end) {
      const right = child + 1;
      if (right < end && !this.lt(h[child], h[right], line)) child = right;
      h[pos] = h[child];
      pos = child;
      child = 2 * pos + 1;
    }
    h[pos] = item;
    this.siftDown(h, start, pos, line);
  }

  math(f: string, args: Val[], kw: Kw, line: number, num: (v: Val) => number | bigint | boolean | PyFloat, whole: (v: Val) => Int): Val {
    const F = (x: number) => new PyFloat(x);
    const arity = (lo: number, hi = lo) => {
      if (args.length < lo || args.length > hi) this.err(line, `math.${f}( ) takes ${lo === hi ? lo : `${lo} to ${hi}`} value${hi === 1 ? "" : "s"}.`, "TypeError");
    };
    const x = () => this.flt(num(args[0]), line);
    const domain = (ok: boolean, msg: string) => {
      if (!ok) this.err(line, `math.${f}( ) can't use ${this.repr(args[0], line)}.`, "ValueError", msg);
    };
    const toInt = (v: number) => {
      if (Number.isNaN(v)) this.err(line, "nan can't become a whole number.", "ValueError", "cannot convert float NaN to integer");
      if (!Number.isFinite(v)) this.err(line, "infinity can't become a whole number.", "OverflowError", "cannot convert float infinity to integer");
      return normInt(BigInt(v));
    };
    /** the guessed microseconds of Euclid's steps for gcd / lcm: about one division per bit */
    const euclid = () => {
      const ws = args.map((a) => words(whole(a)));
      return ws.length < 2 ? 0 : (ws.length - 1) * 64 * Math.min(...ws) * (1 + Math.max(...ws) / 40);
    };
    const gcd = (a: bigint, b: bigint) => {
      a = a < B0 ? -a : a;
      b = b < B0 ? -b : b;
      while (b) [a, b] = [b, a % b];
      return a;
    };
    switch (f) {
      case "sqrt":
        arity(1);
        domain(x() >= 0 || Number.isNaN(x()), `expected a nonnegative input, got ${floatRepr(x())}`);
        return F(Math.sqrt(x()));
      case "floor":
      case "ceil":
      case "trunc": {
        arity(1);
        if (isInt(args[0])) return intOf(args[0] as number);
        const v = x();
        return toInt(f === "floor" ? Math.floor(v) : f === "ceil" ? Math.ceil(v) : Math.trunc(v));
      }
      case "gcd":
        this.heavy(euclid(), line);
        return normInt(args.map((a) => toBig(whole(a))).reduce(gcd, B0));
      case "lcm":
        this.heavy(euclid(), line);
        return normInt(
          args
            .map((a) => toBig(whole(a)))
            .reduce((acc, b) => {
              if (acc === B0 || b === B0) return B0;
              const l = (acc * b) / gcd(acc, b);
              return l < B0 ? -l : l;
            }, B1),
        );
      case "log": {
        arity(1, 2);
        domain(x() > 0, "expected a positive input");
        const v = Math.log(x());
        if (args.length < 2) return F(v);
        const b = this.flt(num(args[1]), line);
        if (!(b > 0) || b === 1) this.err(line, "math.log( ) needs a base above 0 and not 1.", b === 1 ? "ZeroDivisionError" : "ValueError", b === 1 ? "division by zero" : "expected a positive input");
        return F(v / Math.log(b));
      }
      case "log2":
      case "log10":
        arity(1);
        domain(x() > 0, "expected a positive input");
        return F(f === "log2" ? Math.log2(x()) : Math.log10(x()));
      case "isqrt": {
        arity(1);
        const n = toBig(whole(args[0]));
        if (n < B0) this.err(line, "math.isqrt( ) needs a number of 0 or more.", "ValueError", "isqrt() argument must be nonnegative");
        if (n < B2) return normInt(n);
        this.heavy(5 * Math.log2(bitLen(n)) + (3 * words(n) ** 2) / 200, line);
        // Newton's method from a guess above the root: it only goes down, and stops at the whole root
        let r = B1 << BigInt((bitLen(n) >> 1) + 1);
        for (let y = (r + n / r) >> B1; y < r; y = (r + n / r) >> B1) r = y;
        return normInt(r);
      }
      case "factorial": {
        arity(1);
        const n = Number(whole(args[0]));
        if (n < 0) this.err(line, "math.factorial( ) needs a number of 0 or more.", "ValueError", "factorial() not defined for negative values");
        if (n > 3000) this.err(line, "that number is too big for Nano.");
        this.heavy(n * (0.5 + (n * Math.log2(n + 1)) / 6400), line); // n multiplications of a number up to n·log2(n) bits long
        let p = B1;
        for (let i = 2; i <= n; i++) p *= BigInt(i);
        return normInt(p);
      }
      case "fabs":
        arity(1);
        return F(Math.abs(x()));
      case "exp": {
        arity(1);
        const v = Math.exp(x());
        if (!Number.isFinite(v) && Number.isFinite(x())) this.err(line, "that number is too big.", "OverflowError", "math range error");
        return F(v);
      }
      case "sin":
      case "cos":
      case "tan":
        arity(1);
        return F(Math[f](x()));
      case "atan2":
        arity(2);
        return F(Math.atan2(x(), this.flt(num(args[1]), line)));
      case "hypot":
        return F(Math.hypot(...args.map((a) => this.flt(num(a), line))));
      case "pow": {
        arity(2);
        const v = x() ** this.flt(num(args[1]), line);
        if (Number.isNaN(v) && !Number.isNaN(x())) this.err(line, "math.pow( ) can't do that.", "ValueError", "math domain error");
        return F(v);
      }
      case "isclose": {
        arity(2);
        const a = x();
        const b = this.flt(num(args[1]), line);
        const kv = (k: string, d: number) => {
          const v = kw.find(([n]) => n === k)?.[1];
          return v === undefined ? d : this.flt(num(v), line);
        };
        const rel = kv("rel_tol", 1e-9);
        const abs = kv("abs_tol", 0);
        return a === b || Math.abs(a - b) <= Math.max(rel * Math.max(Math.abs(a), Math.abs(b)), abs);
      }
    }
    return this.err(line, `math.${f}( ) isn't available.`);
  }

  isA(x: Val, t: Val, line: number): boolean {
    if (t instanceof PyTuple) return t.items.some((u) => this.isA(x, u, line));
    if (t instanceof PyClass) return t === OBJECT || (x instanceof PyInst && x.cls.mro.includes(t));
    if (t instanceof PyBuiltin && t.name in TYPES) return TYPES[t.name](x);
    return this.err(line, "isinstance( ) needs a type (like int or str) or a class.", "TypeError", "isinstance() arg 2 must be a type, a tuple of types, or a union");
  }
  typeOf(v: Val): Val {
    if (v instanceof PyInst) return v.cls;
    return bi(pyType(v));
  }

  // ------------------------------------------------ printing

  write(text: string, line: number) {
    const parts = (this.buf + text).split("\n");
    this.buf = this.short(parts.pop()!, line);
    for (const p of parts) this.printLine(p, line);
  }
  printLine(text: string, line: number) {
    if (this.out.length >= this.lim.lines) this.err(line, `Nano printed more than ${this.lim.lines} lines. Is print( ) inside a loop by mistake?`);
    this.out.push(text);
    this.run.say(text, `py:${line}`);
  }

  // ------------------------------------------------ statements

  block(list: Stmt[], scope: Scope) {
    for (const s of list) this.stmt(s, scope);
  }

  stmt(s: Stmt, scope: Scope) {
    const path = `py:${s.line}`;
    this.line = s.line;
    if (s.k !== "def") this.run.tick(path);
    switch (s.k) {
      case "pass":
        return;
      case "break":
        throw new Break();
      case "continue":
        throw new Continue();
      case "return":
        throw new Return(s.e ? this.eval(s.e, s.line, scope) : null);
      case "expr":
        this.eval(s.e, s.line, scope);
        return;
      case "set": {
        const t = s.targets[0];
        if (s.targets.length === 1 && t.k === "index") {
          // World 2 order: the list, then the position, then the value
          this.setItem(this.eval(t.obj, s.line, scope), this.eval(t.i, s.line, scope), "=", () => this.eval(s.e, s.line, scope), s.line);
          return;
        }
        const v = this.eval(s.e, s.line, scope);
        for (const x of s.targets) this.assign(x, v, scope, s.line);
        return;
      }
      case "aug": {
        const t = s.target;
        const op = s.op.slice(0, -1);
        if (t.k === "name") {
          const v = this.eval(s.e, s.line, scope);
          const old = this.lookup(t.v, scope);
          if (old === undefined)
            this.err(s.line, `"${t.v}" has no value yet, so Python can't change it. Start with ${t.v} = 0 before this line.`, "NameError", `name '${t.v}' is not defined`);
          this.bind(t.v, this.inplace(op, old!, v, s.line), scope, s.line);
        } else if (t.k === "index") this.setItem(this.eval(t.obj, s.line, scope), this.eval(t.i, s.line, scope), s.op, () => this.eval(s.e, s.line, scope), s.line);
        else if (t.k === "attr") {
          const o = this.eval(t.obj, s.line, scope);
          const old = this.getAttr(o, t.name, s.line);
          this.setAttr(o, t.name, this.inplace(op, old, this.eval(s.e, s.line, scope), s.line), s.line);
        }
        return;
      }
      case "if": {
        for (const arm of s.arms)
          if (this.truthy(this.eval(arm.cond, s.line, scope))) {
            this.block(arm.body, scope);
            return;
          }
        if (s.else) this.block(s.else, scope);
        return;
      }
      case "while":
        for (;;) {
          this.run.tick(path);
          if (!this.truthy(this.eval(s.cond, s.line, scope))) break;
          if (this.loopBody(s.body, scope)) return;
        }
        if (s.else) this.block(s.else, scope);
        return;
      case "for": {
        const it = this.eval(s.it, s.line, scope);
        if (typeof it === "number")
          this.err(s.line, `to repeat ${it} times write  for ${s.target.k === "name" ? s.target.v : "i"} in range(${it}):`, "TypeError", "'int' object is not iterable");
        for (const v of this.iter(it, s.line, "a for loop")) {
          this.run.tick(path);
          this.assign(s.target, v, scope, s.line);
          if (this.loopBody(s.body, scope)) return;
        }
        if (s.else) this.block(s.else, scope);
        return;
      }
      case "def": {
        const fn = this.makeFn(s.fn.name, s.fn.params, s.fn.body, null, scope.isClass ? scope.parent! : scope, s.line, scope);
        if (this.prog.fns[s.fn.name] === s.fn) this.fnCache.set(s.fn, fn);
        this.bind(s.fn.name, fn, scope, s.line);
        return;
      }
      case "class": {
        const bases = s.bases.map((b) => this.eval(b, s.line, scope));
        for (const b of bases)
          if (!(b instanceof PyClass)) this.err(s.line, `a class can only build on another class, not on ${typeName(b)}.`, "TypeError", "bases must be types");
        const order = c3(bases.length ? (bases as PyClass[]) : [OBJECT]);
        if (!order) this.err(s.line, "these classes can't be combined in that order.", "TypeError", "Cannot create a consistent method resolution order (MRO)");
        const cs = new Scope(scope, null, undefined, true);
        this.block(s.body, cs);
        const cls = new PyClass(s.name, cs.vars, order);
        for (const v of cs.vars.values()) if (v instanceof PyFn && v.closure === scope && !v.cls) v.cls = cls;
        this.bind(s.name, cls, scope, s.line);
        return;
      }
      case "try": {
        let ok = false;
        try {
          try {
            this.block(s.body, scope);
            ok = true;
          } catch (x) {
            if (!(x instanceof Py2Error) || !x.exc) throw x;
            const exc = x.exc;
            const h = s.handlers.find((h) => !h.type || this.matches(exc, this.eval(h.type, s.line, scope), s.line));
            if (!h) throw x;
            if (h.as) this.bind(h.as, exc, scope, s.line);
            this.handling.push(x);
            try {
              this.block(h.body, scope);
            } finally {
              this.handling.pop();
              // as in Python, the "as e" name is gone after the except block
              if (h.as) (scope.globals?.has(h.as) ? this.globals : scope).vars.delete(h.as);
            }
          }
          if (ok && s.else) this.block(s.else, scope);
        } finally {
          if (s.fin) this.block(s.fin, scope);
        }
        return;
      }
      case "raise": {
        if (!s.e) {
          const cur = this.handling[this.handling.length - 1];
          if (!cur) this.err(s.line, "raise on its own only works inside except, to raise the same error again.", "RuntimeError", "No active exception to reraise");
          throw cur;
        }
        let v = this.eval(s.e, s.line, scope);
        if (v instanceof PyClass && v.exc) v = this.instantiate(v, [], [], s.line);
        if (!(v instanceof PyInst && v.cls.exc)) return this.err(s.line, 'raise needs an error, like  raise ValueError("bad value")', "TypeError", "exceptions must derive from BaseException");
        const text = this.str(v, s.line);
        throw new Py2Error(s.line, text ? `${v.cls.name}: ${text}` : v.cls.name, v);
      }
      case "assert": {
        if (this.truthy(this.eval(s.cond, s.line, scope))) return;
        const msg = s.msg ? this.eval(s.msg, s.line, scope) : undefined;
        const text = msg === undefined ? "" : this.str(msg, s.line);
        throw new Py2Error(s.line, text ? `AssertionError: ${text}` : "AssertionError", this.excOf("AssertionError", msg === undefined ? [] : [msg]));
      }
      case "global":
      case "nonlocal": {
        const key = s.k === "global" ? "globals" : "nonlocals";
        scope[key] ??= new Set();
        for (const n of s.names) scope[key]!.add(n);
        return;
      }
      case "import":
        for (const it of s.items) this.bind(it.as, it.name === null ? new PyModule(it.mod) : this.moduleMember(it.mod, it.name), scope, s.line);
        return;
      case "del":
        for (const t of s.targets) this.del(t, scope, s.line);
        return;
    }
  }

  matches(exc: PyInst, t: Val, line: number): boolean {
    if (t instanceof PyTuple) return t.items.some((u) => this.matches(exc, u, line));
    if (t instanceof PyClass && t.exc) return exc.cls.mro.includes(t);
    return this.err(line, "except needs an error class, like  except ValueError:", "TypeError", "catching classes that do not inherit from BaseException is not allowed");
  }

  /** run a loop body; true = break out of the loop */
  loopBody(body: Stmt[], scope: Scope): boolean {
    try {
      this.block(body, scope);
    } catch (x) {
      if (x instanceof Break) return true;
      if (x instanceof Continue) return false;
      throw x;
    }
    return false;
  }
}

/** the inverse of a modulo m, or null when there is none */
function modInverse(a: bigint, m: bigint): bigint | null {
  let [r0, r1] = [a % m, m];
  let [s0, s1] = [B1, B0];
  while (r1 !== B0) {
    const q = r0 / r1;
    [r0, r1] = [r1, r0 - q * r1];
    [s0, s1] = [s1, s0 - q * s1];
  }
  if (r0 !== B1) return null;
  return ((s0 % m) + m) % m;
}

export interface Py2Result extends SimResult {
  output: string[];
  /** a Python error while running (shown with its line) */
  error?: Py2Error;
}

/** Run a World 2+ program on one map. */
export function runPy2(
  map: MapSpec,
  prog: Py2Program,
  opts: { lineOnly?: boolean; buildHeight?: number; ban?: string[]; limits?: Py2Limits; extra?: Record<string, Py2Extra>; gearsOptional?: boolean } = {},
): Py2Result {
  const l = opts.limits ?? {};
  const lim: Required<Py2Limits> = { ticks: l.ticks ?? 20000, size: l.size ?? 200, depth: l.depth ?? 60, lines: l.lines ?? 50 };
  const lv = parseLevel({ heights: map.heights, objects: map.objects, lineOnly: opts.lineOnly, buildHeight: opts.buildHeight, gearsOptional: opts.gearsOptional });
  const run = new Run(lv, noChanges(), { haltOnFlag: false, maxSteps: 550 + lim.lines, maxTicks: lim.ticks });
  const it = new Interp(run, prog, opts.ban ?? [], lim, opts.extra);
  const done = (r: Omit<Py2Result, "steps" | "output">): Py2Result => ({ ...r, steps: run.steps, output: it.out });
  if (prog.main.length === 0) return done({ win: false, reason: "empty", message: failMessage("empty") });
  for (const [k, v] of Object.entries(map.vars ?? {})) it.globals.vars.set(k, fromData(v));
  try {
    it.block(prog.main, it.globals);
    if (it.buf) it.printLine(it.buf, it.line);
  } catch (e0) {
    const e = e0 instanceof RangeError ? new Py2Error(it.line, "RecursionError: functions are calling each other too many times.") : e0;
    if (it.buf && it.out[it.out.length - 1] !== it.buf) it.out.push(it.buf);
    if (e instanceof Halt) return done({ win: false, reason: e.reason, failPath: e.path, message: failMessage(e.reason!) });
    if (e instanceof Py2Error) return done({ win: false, reason: "error", failPath: `py:${e.line}`, message: `Python error on ${e.message}`, error: e });
    if (e instanceof Return || e instanceof Break || e instanceof Continue) throw new Error("control flow escaped");
    throw e;
  }
  const lastPath = run.steps[run.steps.length - 1]?.path;
  if (!run.atFlag()) {
    const msg =
      run.steps.some((s) => s.state.x === lv.flag.x && s.state.z === lv.flag.z)
        ? "Nano went past the flag! The program must END with Nano standing on the flag."
        : failMessage("noflag");
    return done({ win: false, reason: "noflag", failPath: lastPath, message: msg });
  }
  if (!run.hasGears(run.s)) return done({ win: false, reason: "gears", failPath: lastPath, message: failMessage("gears") });
  const want = map.out ?? [];
  const got = it.out;
  if (want.join("\n") !== got.join("\n")) {
    const show = (xs: string[]) => (xs.length ? xs.map((x) => `"${x}"`).join(", ") : "nothing");
    const message =
      want.length === 0
        ? `Nano reached the flag, but this mission doesn't need print( ). It printed ${show(got)}.`
        : `Nano reached the flag and printed ${show(got)}, but the answer here is ${show(want)}.`;
    return done({ win: false, reason: "output", failPath: lastPath, message });
  }
  run.steps.push({ path: lastPath ?? "py:0", event: "win", state: run.s });
  return done({ win: true, message: "You did it! Nano finished on the flag!" });
}

/** Every map of a World 2 level (main map first), with what it must print. */
export function py2Maps(lv: CodeLevelDef): MapSpec[] {
  return [{ heights: lv.heights, objects: lv.objects, out: lv.out, vars: lv.vars }, ...(lv.tests ?? [])];
}

export function runPy2All(lv: CodeLevelDef, prog: Py2Program): Py2Result[] {
  return py2Maps(lv).map((m) =>
    runPy2(m, prog, { lineOnly: lv.lineOnly, buildHeight: lv.buildHeight, ban: lv.py2Ban, limits: lv.py2Limits, extra: oracleExtras(m.oracle ?? lv.oracle), gearsOptional: lv.gearsOptional }),
  );
}
