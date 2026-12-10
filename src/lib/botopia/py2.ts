// Botopia World 2 — a small, safe Python interpreter for Nano. Pure code (no browser APIs), so
// scripts/verify-botopia.mjs can prove every level with it; imports use ".ts".
//
// What it understands (a real subset of Python 3, so the code a child writes here runs in real
// Python too, apart from Nano's own functions):
//   values      whole numbers, "strings", True / False, None, [lists]
//   variables   x = 1   x += 1   x -= 1   xs[i] = v
//   maths       + - * // %   comparisons == != < > <= >=   and  or  not   ( )
//   statements  if / elif / else   while   for v in range(...) / for v in a_list   break  continue  pass
//               def name(a, b): ... return value      print(...)
//   built-ins   print len range max min sum abs str int   xs.append(v)
//   Nano        forward() left() right() jump() mine()
//               path_ahead() path_left() path_right() rock_ahead() at_flag()
//               number()  sign()  on_crystal()
// A program runs to the end. It wins if Nano FINISHES on the flag (with every gear) and printed
// exactly the lines the map asks for.

import { parseLevel, type CodeLevelDef, type Cmd, type MapSpec } from "./levels.ts";
import { Halt, Run, failMessage, noChanges, type SimResult } from "./sim.ts";

// ---------------------------------------------------------------- errors

export class Py2Error extends Error {
  line: number;
  constructor(line: number, msg: string) {
    super(`Line ${line}: ${msg}`);
    this.line = line;
  }
}

// ---------------------------------------------------------------- tokens

type Tok = { t: "num" | "str" | "name" | "op"; v: string };

const OPS = ["//=", "==", "!=", "<=", ">=", "+=", "-=", "*=", "//", "+", "-", "*", "/", "%", "<", ">", "=", "(", ")", "[", "]", ",", ":", "."];

function tokenize(text: string, line: number): Tok[] {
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
      while (j < text.length && /[0-9]/.test(text[j])) j++;
      if (text[j] === ".") throw new Py2Error(line, "Nano only uses whole numbers here, like 3 (not 3.5).");
      out.push({ t: "num", v: text.slice(i, j) });
      i = j;
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i;
      while (j < text.length && /[A-Za-z0-9_]/.test(text[j])) j++;
      out.push({ t: "name", v: text.slice(i, j) });
      i = j;
      continue;
    }
    if (c === '"' || c === "'") {
      const j = text.indexOf(c, i + 1);
      if (j < 0) throw new Py2Error(line, `this text needs a closing ${c} quote.`);
      out.push({ t: "str", v: text.slice(i + 1, j) });
      i = j + 1;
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

type Expr =
  | { k: "num"; v: number }
  | { k: "str"; v: string }
  | { k: "const"; v: boolean | null }
  | { k: "name"; v: string }
  | { k: "list"; items: Expr[] }
  | { k: "bin"; op: string; a: Expr; b: Expr }
  | { k: "not"; a: Expr }
  | { k: "neg"; a: Expr }
  | { k: "call"; f: string; args: Expr[] }
  | { k: "method"; obj: Expr; m: string; args: Expr[] }
  | { k: "index"; obj: Expr; i: Expr };

type Stmt =
  | { k: "expr"; e: Expr; line: number }
  | { k: "set"; name: string; op: string; e: Expr; line: number }
  | { k: "setIndex"; obj: Expr; i: Expr; e: Expr; line: number }
  | { k: "if"; arms: Array<{ cond: Expr; body: Stmt[] }>; else: Stmt[] | null; line: number }
  | { k: "while"; cond: Expr; body: Stmt[]; line: number }
  | { k: "for"; v: string; it: Expr; body: Stmt[]; line: number }
  | { k: "return"; e: Expr | null; line: number }
  | { k: "break" | "continue" | "pass"; line: number };

interface Fn {
  params: string[];
  body: Stmt[];
  line: number;
}

export interface Py2Program {
  main: Stmt[];
  fns: Record<string, Fn>;
  /** lines of code (not blank, not only a comment): World 2's "par" measure */
  lines: number;
}

const ACT: Record<string, Cmd> = { forward: "F", left: "L", right: "R", jump: "J", mine: "M" };
const SENSORS = ["path_ahead", "path_left", "path_right", "rock_ahead", "at_flag", "number", "sign", "on_crystal"];
const BUILTINS = ["print", "len", "range", "max", "min", "sum", "abs", "str", "int"];
const KEYWORDS = ["if", "elif", "else", "while", "for", "in", "def", "return", "and", "or", "not", "True", "False", "None", "break", "continue", "pass"];

/** Every name the editor's "Did you mean" can suggest. */
export const PY2_NAMES = [...Object.keys(ACT), ...SENSORS, ...BUILTINS, "append"];

function closest(word: string, options: string[]): string | null {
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
    if (d < bd) {
      bd = d;
      best = o;
    }
  }
  return best;
}

/** Expression parser for one line's tokens (precedence climbing). */
class ExprParser {
  toks: Tok[];
  pos = 0;
  line: number;
  constructor(toks: Tok[], line: number) {
    this.toks = toks;
    this.line = line;
  }
  peek(v?: string) {
    const t = this.toks[this.pos];
    return v === undefined ? t : t && (t.t === "op" || t.t === "name") && t.v === v ? t : undefined;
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
  expr(): Expr {
    return this.or();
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
    let a = this.sum();
    for (;;) {
      const t = this.peek();
      if (t?.t === "op" && ["==", "!=", "<", ">", "<=", ">="].includes(t.v)) {
        this.pos++;
        a = { k: "bin", op: t.v, a, b: this.sum() };
      } else if (t?.t === "op" && t.v === "=") throw new Py2Error(this.line, "to compare two values use == (two equals signs). One = stores a value.");
      else return a;
    }
  }
  sum(): Expr {
    let a = this.term();
    for (;;) {
      const t = this.peek();
      if (t?.t === "op" && (t.v === "+" || t.v === "-")) {
        this.pos++;
        a = { k: "bin", op: t.v, a, b: this.term() };
      } else return a;
    }
  }
  term(): Expr {
    let a = this.unary();
    for (;;) {
      const t = this.peek();
      if (t?.t === "op" && t.v === "/") throw new Py2Error(this.line, "Nano uses whole numbers: divide with // (for example 7 // 2 is 3).");
      if (t?.t === "op" && (t.v === "*" || t.v === "//" || t.v === "%")) {
        this.pos++;
        a = { k: "bin", op: t.v, a, b: this.unary() };
      } else return a;
    }
  }
  unary(): Expr {
    if (this.eat("-")) return { k: "neg", a: this.unary() };
    return this.post();
  }
  args(): Expr[] {
    const out: Expr[] = [];
    if (this.eat(")")) return out;
    for (;;) {
      out.push(this.expr());
      if (this.eat(")")) return out;
      this.need(",", "put a comma between values, and close the brackets with ).");
    }
  }
  post(): Expr {
    let e = this.atom();
    for (;;) {
      if (this.eat("[")) {
        const i = this.expr();
        this.need("]", "close the square bracket with ].");
        e = { k: "index", obj: e, i };
      } else if (this.eat(".")) {
        const t = this.toks[this.pos++];
        if (t?.t !== "name") throw new Py2Error(this.line, "write a name after the dot, like scores.append(3).");
        if (t.v !== "append") throw new Py2Error(this.line, `Nano's lists only know .append( ). "${t.v}" isn't available here.`);
        this.need("(", "add brackets: .append(value)");
        e = { k: "method", obj: e, m: t.v, args: this.args() };
      } else return e;
    }
  }
  atom(): Expr {
    const t = this.toks[this.pos++];
    if (!t) throw new Py2Error(this.line, "this line ends too early. Something is missing at the end.");
    if (t.t === "num") return { k: "num", v: Number(t.v) };
    if (t.t === "str") return { k: "str", v: t.v };
    if (t.t === "op" && t.v === "(") {
      const e = this.expr();
      this.need(")", "close the bracket with ).");
      return e;
    }
    if (t.t === "op" && t.v === "[") {
      const items: Expr[] = [];
      if (!this.eat("]"))
        for (;;) {
          items.push(this.expr());
          if (this.eat("]")) break;
          this.need(",", "put commas between list items, and close the list with ].");
        }
      return { k: "list", items };
    }
    if (t.t === "name") {
      if (t.v === "True" || t.v === "False") return { k: "const", v: t.v === "True" };
      if (t.v === "None") return { k: "const", v: null };
      if (KEYWORDS.includes(t.v)) throw new Py2Error(this.line, `"${t.v}" can't be used here.`);
      if (this.eat("(")) return { k: "call", f: t.v, args: this.args() };
      return { k: "name", v: t.v };
    }
    throw new Py2Error(this.line, `I didn't expect "${t.v}" here.`);
  }
}

/** Parse World 2 Python. Throws Py2Error with a child-friendly message. */
export function parsePy2(src: string): Py2Program {
  type Line = { n: number; ind: number; toks: Tok[]; text: string };
  const lines: Line[] = [];
  src.split(/\r?\n/).forEach((raw, i) => {
    // strip a comment that is not inside a string
    let cut = raw.length;
    let q: string | null = null;
    for (let j = 0; j < raw.length; j++) {
      const c = raw[j];
      if (q) {
        if (c === q) q = null;
      } else if (c === '"' || c === "'") q = c;
      else if (c === "#") {
        cut = j;
        break;
      }
    }
    const code = raw.slice(0, cut).replace(/\s+$/, "");
    if (!code.trim()) return;
    if (/\t/.test(code)) throw new Py2Error(i + 1, "please use spaces, not tabs, to indent.");
    const text = code.trim();
    lines.push({ n: i + 1, ind: code.length - code.trimStart().length, toks: tokenize(text, i + 1), text });
  });
  const prog: Py2Program = { main: [], fns: {}, lines: lines.length };
  let pos = 0;

  const block = (ind: number, inFn: boolean, inLoop: boolean): Stmt[] => {
    const out: Stmt[] = [];
    while (pos < lines.length) {
      const l = lines[pos];
      if (l.ind < ind) break;
      if (l.ind > ind) throw new Py2Error(l.n, "this line is indented more than it should be.");
      pos++;
      const tk = l.toks;
      const first = tk[0];
      const kw = first.t === "name" ? first.v : "";
      const header = (): Stmt[] => {
        const next = lines[pos];
        if (!next || next.ind <= ind) throw new Py2Error(l.n, "the lines inside need to be indented (add 4 spaces in front).");
        return block(next.ind, inFn, inLoop || kw === "while" || kw === "for");
      };
      /** parse tokens [from, end) as one expression; the line must end with ':' when colon is set */
      const exprOf = (from: number, colon: boolean): Expr => {
        let toks = tk.slice(from);
        if (colon) {
          const last = toks[toks.length - 1];
          if (!(last?.t === "op" && last.v === ":")) throw new Py2Error(l.n, "this line needs a colon ( : ) at the end.");
          toks = toks.slice(0, -1);
        }
        if (!toks.length) throw new Py2Error(l.n, "something is missing after the keyword.");
        const p = new ExprParser(toks, l.n);
        const e = p.expr();
        if (!p.done()) throw new Py2Error(l.n, `I can't read "${l.text}". Check the brackets and symbols.`);
        return e;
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
        out.push({ k: "return", e: tk.length > 1 ? exprOf(1, false) : null, line: l.n });
        continue;
      }
      if (kw === "def") {
        if (ind !== 0 || inFn) throw new Py2Error(l.n, "define functions at the top level, not inside other code.");
        const name = tk[1];
        if (name?.t !== "name" || !(tk[2]?.t === "op" && tk[2].v === "("))
          throw new Py2Error(l.n, "write a function like this:  def walk(steps):");
        if (name.v in ACT || SENSORS.includes(name.v) || BUILTINS.includes(name.v))
          throw new Py2Error(l.n, `"${name.v}" is already a Python or Nano name. Pick another name.`);
        const params: string[] = [];
        let i = 3;
        if (!(tk[i]?.t === "op" && tk[i].v === ")"))
          for (;;) {
            const p = tk[i++];
            if (p?.t !== "name" || KEYWORDS.includes(p.v)) throw new Py2Error(l.n, "the inputs of a function are names, like  def walk(steps):");
            params.push(p.v);
            if (tk[i]?.t === "op" && tk[i].v === ")") break;
            if (!(tk[i]?.t === "op" && tk[i].v === ",")) throw new Py2Error(l.n, "put commas between the function's inputs.");
            i++;
          }
        i++;
        if (!(tk[i]?.t === "op" && tk[i].v === ":") || i !== tk.length - 1) throw new Py2Error(l.n, "this line needs a colon ( : ) at the end.");
        const next = lines[pos];
        if (!next || next.ind <= ind) throw new Py2Error(l.n, "the lines inside the function need to be indented.");
        prog.fns[name.v] = { params, body: block(next.ind, true, false), line: l.n };
        continue;
      }
      if (kw === "if") {
        const s: Stmt = { k: "if", arms: [{ cond: exprOf(1, true), body: header() }], else: null, line: l.n };
        while (pos < lines.length && lines[pos].ind === ind && lines[pos].toks[0].v === "elif") {
          const el = lines[pos++];
          const p = new ExprParser(el.toks.slice(1, -1), el.n);
          const last = el.toks[el.toks.length - 1];
          if (!(last.t === "op" && last.v === ":")) throw new Py2Error(el.n, "elif needs a colon ( : ) at the end.");
          if (el.toks.length < 3) throw new Py2Error(el.n, "write a condition after elif.");
          const cond = p.expr();
          if (!p.done()) throw new Py2Error(el.n, `I can't read "${el.text}".`);
          const next = lines[pos];
          if (!next || next.ind <= ind) throw new Py2Error(el.n, "the lines inside elif need to be indented.");
          s.arms.push({ cond, body: block(next.ind, inFn, inLoop) });
        }
        if (pos < lines.length && lines[pos].ind === ind && lines[pos].toks[0].v === "else") {
          const el = lines[pos++];
          if (el.text.replace(/\s/g, "") !== "else:") throw new Py2Error(el.n, "write else like this:  else:");
          const next = lines[pos];
          if (!next || next.ind <= ind) throw new Py2Error(el.n, "the lines inside else need to be indented.");
          s.else = block(next.ind, inFn, inLoop);
        }
        out.push(s);
        continue;
      }
      if (kw === "elif" || kw === "else") throw new Py2Error(l.n, `"${kw}" needs an if just above it, at the same indent.`);
      if (kw === "while") {
        out.push({ k: "while", cond: exprOf(1, true), body: header(), line: l.n });
        continue;
      }
      if (kw === "for") {
        const v = tk[1];
        if (v?.t !== "name" || tk[2]?.v !== "in") throw new Py2Error(l.n, "write a for loop like this:  for i in range(3):");
        out.push({ k: "for", v: v.v, it: exprOf(3, true), body: header(), line: l.n });
        continue;
      }
      // assignment:  name = e   name += e   xs[i] = e
      const eq = tk.findIndex((t) => t.t === "op" && ["=", "+=", "-=", "*=", "//="].includes(t.v));
      if (eq > 0) {
        if (tk[tk.length - 1].t === "op" && tk[tk.length - 1].v === ":") throw new Py2Error(l.n, "a line that stores a value doesn't end with a colon.");
        const op = tk[eq].v;
        const e = exprOf(eq + 1, false);
        if (eq === 1 && first.t === "name") {
          if (KEYWORDS.includes(first.v)) throw new Py2Error(l.n, `"${first.v}" is a Python keyword, so it can't be a variable name.`);
          if (first.v in ACT || SENSORS.includes(first.v)) throw new Py2Error(l.n, `"${first.v}" is one of Nano's commands. Pick another variable name.`);
          out.push({ k: "set", name: first.v, op, e, line: l.n });
          continue;
        }
        const p = new ExprParser(tk.slice(0, eq), l.n);
        const target = p.expr();
        if (!p.done() || target.k !== "index" || op !== "=") throw new Py2Error(l.n, "the left side of = must be a variable name, like count = 0.");
        out.push({ k: "setIndex", obj: target.obj, i: target.i, e, line: l.n });
        continue;
      }
      if (tk[tk.length - 1].t === "op" && tk[tk.length - 1].v === ":") throw new Py2Error(l.n, `I can't read "${l.text}". Lines ending in : start with if, elif, else, while, for or def.`);
      const e = exprOf(0, false);
      if (e.k === "name") {
        if (e.v in ACT || SENSORS.includes(e.v) || BUILTINS.includes(e.v)) throw new Py2Error(l.n, `add brackets to call it: ${e.v}()`);
      }
      out.push({ k: "expr", e, line: l.n });
    }
    return out;
  };

  prog.main = block(0, false, false);
  if (pos < lines.length) throw new Py2Error(lines[pos].n, "this line is indented more than it should be.");
  return prog;
}

// ---------------------------------------------------------------- running

type Val = number | string | boolean | null | Val[];

/** Python's way of showing a value. */
export function pyRepr(v: Val, inner = false): string {
  if (v === null) return "None";
  if (v === true) return "True";
  if (v === false) return "False";
  if (typeof v === "string") return inner ? `'${v}'` : v;
  if (Array.isArray(v)) return `[${v.map((x) => pyRepr(x, true)).join(", ")}]`;
  return String(v);
}

const typeName = (v: Val) =>
  v === null ? "None" : typeof v === "boolean" ? "True/False" : typeof v === "number" ? "number" : typeof v === "string" ? "text" : "list";

class Return {
  v: Val;
  constructor(v: Val) {
    this.v = v;
  }
}
class Break {}
class Continue {}

class Interp {
  run: Run;
  prog: Py2Program;
  out: string[] = [];
  depth = 0;
  constructor(run: Run, prog: Py2Program) {
    this.run = run;
    this.prog = prog;
  }
  err(line: number, msg: string): never {
    throw new Py2Error(line, msg);
  }
  num(v: Val, line: number, what: string): number {
    if (typeof v === "boolean") return v ? 1 : 0; // Python: True + 1 == 2
    if (typeof v !== "number") this.err(line, `${what} needs a number, but got ${typeName(v)} ${pyRepr(v, true)}.`);
    return v;
  }
  truthy(v: Val): boolean {
    if (Array.isArray(v)) return v.length > 0;
    return !!v;
  }

  eval(e: Expr, line: number, scope: Map<string, Val>): Val {
    switch (e.k) {
      case "num":
      case "str":
      case "const":
        return e.v;
      case "list":
        return e.items.map((x) => this.eval(x, line, scope));
      case "name": {
        if (scope.has(e.v)) return scope.get(e.v)!;
        if (this.globals !== scope && this.globals.has(e.v)) return this.globals.get(e.v)!;
        if (e.v in ACT || SENSORS.includes(e.v)) this.err(line, `add brackets to use it: ${e.v}()`);
        const s = closest(e.v, [...scope.keys(), ...this.globals.keys()]);
        return this.err(line, `"${e.v}" has no value yet. Give it one first, like ${e.v} = 0.${s ? ` Or did you mean ${s}?` : ""}`);
      }
      case "not":
        return !this.truthy(this.eval(e.a, line, scope));
      case "neg":
        return -this.num(this.eval(e.a, line, scope), line, "-");
      case "bin": {
        if (e.op === "and") {
          const a = this.eval(e.a, line, scope);
          return this.truthy(a) ? this.eval(e.b, line, scope) : a;
        }
        if (e.op === "or") {
          const a = this.eval(e.a, line, scope);
          return this.truthy(a) ? a : this.eval(e.b, line, scope);
        }
        const a = this.eval(e.a, line, scope);
        const b = this.eval(e.b, line, scope);
        if (e.op === "==") return pyRepr(a, true) === pyRepr(b, true);
        if (e.op === "!=") return pyRepr(a, true) !== pyRepr(b, true);
        if (e.op === "+") {
          if (typeof a === "string" && typeof b === "string") return this.short(a + b, line);
          if (Array.isArray(a) && Array.isArray(b)) return this.listCap([...a, ...b], line);
          const isN = (v: Val) => typeof v === "number" || typeof v === "boolean";
          if (isN(a) && isN(b)) return this.num(a, line, "+") + this.num(b, line, "+");
          this.err(line, `can't add ${typeName(a)} and ${typeName(b)}. Tip: str(5) turns a number into text.`);
        }
        if (["<", ">", "<=", ">="].includes(e.op)) {
          if (!((typeof a === "number" && typeof b === "number") || (typeof a === "string" && typeof b === "string")))
            this.err(line, `can't compare ${typeName(a)} with ${typeName(b)}.`);
          const x = a as number | string,
            y = b as number | string;
          return e.op === "<" ? x < y : e.op === ">" ? x > y : e.op === "<=" ? x <= y : x >= y;
        }
        if (e.op === "*" && typeof a === "string" && typeof b === "number") return this.short(a.repeat(Math.max(0, Math.min(b, 50))), line);
        const x = this.num(a, line, e.op),
          y = this.num(b, line, e.op);
        if (e.op === "-") return x - y;
        if (e.op === "*") return x * y;
        if (y === 0) this.err(line, "you can't divide by zero.");
        if (e.op === "//") return Math.floor(x / y);
        return ((x % y) + y) % y;
      }
      case "index": {
        const obj = this.eval(e.obj, line, scope);
        const i = this.num(this.eval(e.i, line, scope), line, "a list position");
        if (!Array.isArray(obj) && typeof obj !== "string") this.err(line, `only lists and text have positions [ ], not ${typeName(obj)}.`);
        const n = obj.length;
        const j = i < 0 ? n + i : i;
        if (j < 0 || j >= n) this.err(line, `list index out of range: position ${i} doesn't exist. This list has ${n} item${n === 1 ? "" : "s"}, at positions 0 to ${n - 1}.`);
        return obj[j];
      }
      case "method": {
        const obj = this.eval(e.obj, line, scope);
        if (!Array.isArray(obj)) this.err(line, `.append( ) only works on a list, not ${typeName(obj)}.`);
        if (e.args.length !== 1) this.err(line, ".append( ) adds exactly one value.");
        obj.push(this.eval(e.args[0], line, scope));
        this.listCap(obj, line);
        return null;
      }
      case "call":
        return this.call(e.f, e.args.map((a) => this.eval(a, line, scope)), line);
    }
  }

  short(s: string, line: number) {
    if (s.length > 200) this.err(line, "that text is getting far too long.");
    return s;
  }
  listCap(xs: Val[], line: number) {
    if (xs.length > 200) this.err(line, "that list is getting far too long (more than 200 items).");
    return xs;
  }

  globals = new Map<string, Val>();

  call(f: string, args: Val[], line: number): Val {
    const path = `py:${line}`;
    const r = this.run;
    const none = (n = 0) => {
      if (args.length !== n) this.err(line, `${f}() takes ${n === 0 ? "no values" : n === 1 ? "one value" : `${n} values`} inside the brackets.`);
    };
    if (f in ACT) {
      none();
      r.act(ACT[f], path);
      return null;
    }
    switch (f) {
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
        const text = this.short(args.map((a) => pyRepr(a)).join(" "), line);
        if (this.out.length >= 50) this.err(line, "Nano printed more than 50 lines. Is print( ) inside a loop by mistake?");
        this.out.push(text);
        r.say(text, path);
        return null;
      }
      case "len":
        none(1);
        if (!Array.isArray(args[0]) && typeof args[0] !== "string") this.err(line, `len( ) needs a list or text, not ${typeName(args[0])}.`);
        return (args[0] as Val[] | string).length;
      case "range": {
        if (args.length < 1 || args.length > 2) this.err(line, "range( ) takes one or two numbers, like range(5) or range(1, 5).");
        const [a, b] = args.length === 1 ? [0, this.num(args[0], line, "range( )")] : [this.num(args[0], line, "range( )"), this.num(args[1], line, "range( )")];
        if (b - a > 200) this.err(line, "that range is too big for Nano (more than 200).");
        const out: Val[] = [];
        for (let i = a; i < b; i++) out.push(i);
        return out;
      }
      case "max":
      case "min":
      case "sum": {
        const xs = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
        if (!xs.length) this.err(line, `${f}( ) of an empty list has no answer.`);
        const ns = xs.map((x) => this.num(x, line, `${f}( )`));
        return f === "sum" ? ns.reduce((t, x) => t + x, 0) : f === "max" ? Math.max(...ns) : Math.min(...ns);
      }
      case "abs":
        none(1);
        return Math.abs(this.num(args[0], line, "abs( )"));
      case "str":
        none(1);
        return pyRepr(args[0]);
      case "int": {
        none(1);
        const v = args[0];
        if (typeof v === "number") return v;
        if (typeof v === "string" && /^-?\d+$/.test(v.trim())) return Number(v);
        return this.err(line, `int( ) can't turn ${pyRepr(v, true)} into a number.`);
      }
    }
    const fn = this.prog.fns[f];
    if (!fn) {
      const s = closest(f, [...PY2_NAMES, ...Object.keys(this.prog.fns)]);
      this.err(line, `I don't know "${f}()".${s ? ` Did you mean ${s}()?` : ""}`);
    }
    if (args.length !== fn.params.length)
      this.err(line, `${f}() needs ${fn.params.length} value${fn.params.length === 1 ? "" : "s"} in the brackets, but got ${args.length}.`);
    if (++this.depth > 30) this.err(line, "functions are calling each other too many times (more than 30 deep).");
    r.tick(path);
    const scope = new Map<string, Val>(fn.params.map((p, i) => [p, args[i]]));
    try {
      this.block(fn.body, scope);
    } catch (x) {
      if (x instanceof Return) return x.v;
      throw x;
    } finally {
      this.depth--;
    }
    return null;
  }

  block(list: Stmt[], scope: Map<string, Val>) {
    for (const s of list) this.stmt(s, scope);
  }

  stmt(s: Stmt, scope: Map<string, Val>) {
    const path = `py:${s.line}`;
    this.run.tick(path);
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
        const v = this.eval(s.e, s.line, scope);
        if (s.op === "=") {
          scope.set(s.name, v);
          return;
        }
        const old = scope.has(s.name) ? scope.get(s.name)! : this.globals !== scope && this.globals.has(s.name) ? this.globals.get(s.name)! : undefined;
        if (old === undefined) this.err(s.line, `"${s.name}" has no value yet, so Python can't change it. Start with ${s.name} = 0 before this line.`);
        scope.set(s.name, this.evalBin(s.op.slice(0, -1), old, v, s.line));
        return;
      }
      case "setIndex": {
        const obj = this.eval(s.obj, s.line, scope);
        const i = this.num(this.eval(s.i, s.line, scope), s.line, "a list position");
        if (!Array.isArray(obj)) this.err(s.line, `only a list's items can be changed with [ ], not ${typeName(obj)}.`);
        const j = i < 0 ? obj.length + i : i;
        if (j < 0 || j >= obj.length) this.err(s.line, `list index out of range: this list has ${obj.length} items, at positions 0 to ${obj.length - 1}.`);
        obj[j] = this.eval(s.e, s.line, scope);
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
          if (!this.truthy(this.eval(s.cond, s.line, scope))) return;
          if (this.loopBody(s.body, scope)) return;
        }
      case "for": {
        const it = this.eval(s.it, s.line, scope);
        if (!Array.isArray(it) && typeof it !== "string")
          this.err(s.line, typeof it === "number" ? `to repeat ${it} times write  for ${s.v} in range(${it}):` : `a for loop needs a list or range( ), not ${typeName(it)}.`);
        for (const v of [...it]) {
          this.run.tick(path);
          scope.set(s.v, v);
          if (this.loopBody(s.body, scope)) return;
        }
        return;
      }
    }
  }

  /** a op b on two values that are already worked out (for += and friends) */
  evalBin(op: string, a: Val, b: Val, line: number): Val {
    const sc = new Map<string, Val>([
      ["__a", a],
      ["__b", b],
    ]);
    return this.eval({ k: "bin", op, a: { k: "name", v: "__a" }, b: { k: "name", v: "__b" } }, line, sc);
  }

  /** run a loop body; true = break out of the loop */
  loopBody(body: Stmt[], scope: Map<string, Val>): boolean {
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

export interface Py2Result extends SimResult {
  output: string[];
  /** a Python error while running (shown with its line) */
  error?: Py2Error;
}

/** Run a World 2 program on one map. `expect` = the lines it must print (if any). */
export function runPy2(map: MapSpec, prog: Py2Program, opts: { lineOnly?: boolean; buildHeight?: number } = {}): Py2Result {
  const lv = parseLevel({ heights: map.heights, objects: map.objects, lineOnly: opts.lineOnly, buildHeight: opts.buildHeight });
  const run = new Run(lv, noChanges(), { haltOnFlag: false, maxSteps: 600, maxTicks: 20000 });
  const it = new Interp(run, prog);
  const done = (r: Omit<Py2Result, "steps" | "output">): Py2Result => ({ ...r, steps: run.steps, output: it.out });
  if (prog.main.length === 0) return done({ win: false, reason: "empty", message: failMessage("empty") });
  it.globals = new Map<string, Val>(Object.entries(map.vars ?? {}).map(([k, v]) => [k, Array.isArray(v) ? [...v] : v]));
  try {
    it.block(prog.main, it.globals);
  } catch (e) {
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
  if (run.s.gears !== run.need) return done({ win: false, reason: "gears", failPath: lastPath, message: failMessage("gears") });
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
  return py2Maps(lv).map((m) => runPy2(m, prog, { lineOnly: lv.lineOnly, buildHeight: lv.buildHeight }));
}
