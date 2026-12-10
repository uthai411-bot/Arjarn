// Botopia — Nano's programs. One tree format serves both the block editor and typed Python, and
// level data stores every solution / starter program as Python text.
//
// Python subset (indentation = any consistent number of spaces):
//   forward()  left()  right()  jump()  mine()  wait()  actions
//   for i in range(4):                                  repeat a fixed number of times
//   while not at_flag():   while path_ahead():          repeat while / until a sensor
//   if path_ahead():  ...  else:  ...                   choose (also "if not ...:")
//   def climb():  ...   then  climb()                   define and call a function (top level only)
//   def hop(n):  for i in range(n): ...  then  hop(3)   a function with up to 2 number inputs
//   sensors: path_ahead() path_left() path_right() rock_ahead() at_flag()
//   counter += 1   counter = 0                         Nano's counter (levels with a counter goal)

import type { Cmd, Cond } from "./levels.ts";

export type Block =
  | { k: "act"; c: Cmd; line?: number }
  /** n is a number, or (inside a function) the name of one of its inputs */
  | { k: "rep"; n: number | string; body: Block[]; line?: number }
  | { k: "while"; cond: Cond; neg: boolean; body: Block[]; line?: number }
  | { k: "if"; cond: Cond; neg: boolean; then: Block[]; else: Block[] | null; line?: number }
  /** args: numbers, or (inside a function) names of its own inputs passed along */
  | { k: "call"; f: string; args?: Array<number | string>; line?: number }
  /** Nano's counter: add 1, or (zero) set it back to 0 */
  | { k: "count"; zero?: boolean; line?: number };

export interface Program {
  main: Block[];
  /** function name -> body, in definition order */
  fns: Record<string, Block[]>;
  /** function name -> its input names (missing = no inputs) */
  params?: Record<string, string[]>;
  /** Block editor only: each function's emoji and colour (Python ignores it) */
  look?: Record<string, { icon: string; color: string }>;
  /** Power chips: ready-made functions the child can call but not edit (see chips.ts). Their steps
   *  are reported as the calling block, so the chip block lights up while it runs. */
  lib?: Record<string, Block[]>;
}

export const emptyProgram = (): Program => ({ main: [], fns: {} });

/** Names a child may not give a function or an input. */
export const ACTION_NAMES = ["forward", "left", "right", "jump", "mine", "wait"];
export const PY_RESERVED = ["def", "for", "in", "range", "while", "if", "else", "elif", "not", "and", "or", "pass", "return", "print", "true", "false", "none", "len", "int", "str", "i"];
/** Names the game itself uses inside (like constructor): a function or input with one would break lookups. */
export const isInnerName = (name: string) => name in Object.prototype;

const ACT_PY: Record<Cmd, string> = { F: "forward", L: "left", R: "right", J: "jump", M: "mine", Z: "wait" };
const PY_ACT: Record<string, Cmd> = { forward: "F", left: "L", right: "R", jump: "J", mine: "M", wait: "Z" };
export const COND_PY: Record<Cond, string> = {
  pathAhead: "path_ahead",
  pathLeft: "path_left",
  pathRight: "path_right",
  rockAhead: "rock_ahead",
  atFlag: "at_flag",
};
const PY_COND: Record<string, Cond> = Object.fromEntries(Object.entries(COND_PY).map(([k, v]) => [v, k as Cond]));
const SENSOR_NAMES = Object.values(COND_PY);

/** Every block counts as one, including Repeat, While, If and Call. */
export function countBlocks(p: Program): number {
  const count = (list: Block[]): number =>
    list.reduce((t, b) => {
      if (b.k === "rep" || b.k === "while") return t + 1 + count(b.body);
      if (b.k === "if") return t + 1 + count(b.then) + (b.else ? count(b.else) : 0);
      return t + 1;
    }, 0);
  return count(p.main) + Object.values(p.fns).reduce((t, body) => t + count(body), 0);
}

// ---------------------------------------------------------------- block paths
// Each list has an id: "m" for main, "f:<name>" for a function body, and a block's child lists are
// "<blockPath>/b" (loop body), "<blockPath>/t" (if) and "<blockPath>/e" (else).
// A block's path is "<listId>:<index>", for example "m:2/b:0".

export function getList(p: Program, listId: string): Block[] | null {
  if (listId === "m") return p.main;
  if (listId.startsWith("f:") && !listId.includes("/")) return p.fns[listId.slice(2)] ?? null;
  const cut = listId.lastIndexOf("/");
  const parent = getBlock(p, listId.slice(0, cut));
  const which = listId.slice(cut + 1);
  if (!parent) return null;
  if ((parent.k === "rep" || parent.k === "while") && which === "b") return parent.body;
  if (parent.k === "if" && which === "t") return parent.then;
  if (parent.k === "if" && which === "e") return parent.else;
  return null;
}

export function getBlock(p: Program, path: string): Block | null {
  const cut = path.lastIndexOf(":");
  const list = getList(p, path.slice(0, cut));
  return list?.[Number(path.slice(cut + 1))] ?? null;
}

const clone = (p: Program): Program => JSON.parse(JSON.stringify(p));

/** Insert a block; returns the new program. */
export function insertBlock(p: Program, listId: string, index: number, b: Block): Program {
  const q = clone(p);
  getList(q, listId)?.splice(index, 0, b);
  return q;
}

export function removeBlock(p: Program, path: string): Program {
  const q = clone(p);
  const cut = path.lastIndexOf(":");
  getList(q, path.slice(0, cut))?.splice(Number(path.slice(cut + 1)), 1);
  return q;
}

export function updateBlock(p: Program, path: string, fn: (b: Block) => void): Program {
  const q = clone(p);
  const b = getBlock(q, path);
  if (b) fn(b);
  return q;
}

// ---------------------------------------------------------------- Python text

export function toPython(p: Program): string {
  const out: string[] = [];
  const emit = (list: Block[], ind: string) => {
    if (list.length === 0) out.push(`${ind}pass`);
    for (const b of list) {
      if (b.k === "act") out.push(`${ind}${ACT_PY[b.c]}()`);
      else if (b.k === "count") out.push(`${ind}counter ${b.zero ? "= 0" : "+= 1"}`);
      else if (b.k === "call") out.push(`${ind}${b.f}(${(b.args ?? []).join(", ")})`);
      else if (b.k === "rep") {
        out.push(`${ind}for i in range(${b.n}):`);
        emit(b.body, ind + "    ");
      } else if (b.k === "while") {
        out.push(`${ind}while ${b.neg ? "not " : ""}${COND_PY[b.cond]}():`);
        emit(b.body, ind + "    ");
      } else if (b.k === "if") {
        out.push(`${ind}if ${b.neg ? "not " : ""}${COND_PY[b.cond]}():`);
        emit(b.then, ind + "    ");
        if (b.else) {
          out.push(`${ind}else:`);
          emit(b.else, ind + "    ");
        }
      }
    }
  };
  const used = new Set<string>();
  const findCalls = (list: Block[]) =>
    list.forEach((b) => {
      if (b.k === "call") used.add(b.f);
      if (b.k === "rep" || b.k === "while") findCalls(b.body);
      if (b.k === "if") {
        findCalls(b.then);
        if (b.else) findCalls(b.else);
      }
    });
  findCalls(p.main);
  Object.values(p.fns).forEach(findCalls);
  for (const [name, body] of Object.entries(p.lib ?? {})) {
    if (!used.has(name)) continue;
    out.push(`def ${name}():  # power chip`);
    emit(body, "    ");
    out.push("");
  }
  for (const [name, body] of Object.entries(p.fns)) {
    out.push(`def ${name}(${(p.params?.[name] ?? []).join(", ")}):`);
    emit(body, "    ");
    out.push("");
  }
  emit(p.main, "");
  return out.join("\n");
}

/** Python for some of the program's functions only (no main program): used by My Blocks. */
export function defsPython(p: Program, names: string[]): string {
  const keep = new Set(names);
  const fns = Object.fromEntries(Object.entries(p.fns).filter(([f]) => keep.has(f)));
  // toPython always ends with the main program, which is just "pass" here
  return toPython({ main: [], fns, params: p.params }).replace(/\n*pass$/, "");
}

/** Every function a function calls, directly or through others (itself included, callees first). */
export function fnDeps(p: Program, name: string): string[] {
  const out: string[] = [];
  const visit = (f: string) => {
    if (out.includes(f) || !p.fns[f]) return;
    out.push(f);
    const walk = (list: Block[]) =>
      list.forEach((b) => {
        if (b.k === "call") visit(b.f);
        if (b.k === "rep" || b.k === "while") walk(b.body);
        if (b.k === "if") {
          walk(b.then);
          if (b.else) walk(b.else);
        }
      });
    walk(p.fns[f]);
  };
  visit(name);
  return out.reverse();
}

/** Rename a function: its definition, inputs, look and every call to it. */
export function renameFn(p: Program, from: string, to: string): Program {
  const q = clone(p);
  const swap = <T,>(rec: Record<string, T> | undefined) =>
    rec && Object.fromEntries(Object.entries(rec).map(([k, v]) => [k === from ? to : k, v]));
  q.fns = swap(q.fns)!;
  q.params = swap(q.params);
  q.look = swap(q.look);
  const walk = (list: Block[]) =>
    list.forEach((b) => {
      if (b.k === "call" && b.f === from) b.f = to;
      if (b.k === "rep" || b.k === "while") walk(b.body);
      if (b.k === "if") {
        walk(b.then);
        if (b.else) walk(b.else);
      }
    });
  walk(q.main);
  Object.values(q.fns).forEach(walk);
  return q;
}

/** Remove a function and every call to it. */
export function removeFn(p: Program, name: string): Program {
  const q = clone(p);
  delete q.fns[name];
  if (q.params) delete q.params[name];
  if (q.look) delete q.look[name];
  const strip = (list: Block[]): Block[] =>
    list
      .filter((b) => !(b.k === "call" && b.f === name))
      .map((b) => {
        if (b.k === "rep" || b.k === "while") return { ...b, body: strip(b.body) };
        if (b.k === "if") return { ...b, then: strip(b.then), else: b.else && strip(b.else) };
        return b;
      });
  q.main = strip(q.main);
  for (const f of Object.keys(q.fns)) q.fns[f] = strip(q.fns[f]);
  return q;
}

export class PyError extends Error {
  line: number;
  constructor(line: number, msg: string) {
    super(`Line ${line}: ${msg}`);
    this.line = line;
  }
}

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
    const d = dist(word, o);
    if (d < bd) {
      bd = d;
      best = o;
    }
  }
  return best;
}

const MAX_ARG = 20;
const NAME_RE = /^[a-z_][a-z0-9_]*$/i;

/** Parse the Python subset. Throws PyError with a kid-friendly message.
 *  `known` lists extra function names that may be called without a def (power chips). */
export function parsePython(src: string, known: string[] = []): Program {
  type Line = { n: number; ind: number; text: string };
  const lines: Line[] = [];
  src.split(/\r?\n/).forEach((raw, i) => {
    const noComment = raw.replace(/#.*$/, "");
    if (!noComment.trim()) return;
    if (/\t/.test(noComment)) throw new PyError(i + 1, "please use spaces, not tabs, to indent.");
    lines.push({ n: i + 1, ind: noComment.length - noComment.trimStart().length, text: noComment.trim() });
  });
  const prog: Program = { main: [], fns: {} };
  const DEF = /^def\s+([a-z_][a-z0-9_]*)\s*\(([^()]*)\)\s*:$/i;
  /** every def's inputs (found in a first pass, so calls before the def still work) */
  const defs = new Map<string, string[]>();
  for (const l of lines) {
    const m = DEF.exec(l.text);
    if (!m) continue;
    const name = m[1];
    if (ACTION_NAMES.includes(name) || SENSOR_NAMES.includes(name)) throw new PyError(l.n, `"${name}" is already a Nano command. Pick another name.`);
    if (known.includes(name)) throw new PyError(l.n, `"${name}" is already a power chip. Pick another name.`);
    if (PY_RESERVED.includes(name.toLowerCase())) throw new PyError(l.n, `"${name}" is a Python word, so it can't be a function name.`);
    if (isInnerName(name)) throw new PyError(l.n, `"${name}" is a special word here. Pick another name.`);
    if (defs.has(name)) throw new PyError(l.n, `you already made ${name}() above. Give this one another name.`);
    const params = m[2].trim() ? m[2].split(",").map((x) => x.trim()) : [];
    if (params.length > 2) throw new PyError(l.n, "a function can have at most 2 inputs.");
    for (const p of params) {
      if (!NAME_RE.test(p)) throw new PyError(l.n, `"${p}" can't be an input name. Use letters, like  def ${name}(steps):`);
      if (ACTION_NAMES.includes(p) || SENSOR_NAMES.includes(p) || PY_RESERVED.includes(p.toLowerCase()) || isInnerName(p) || p === name)
        throw new PyError(l.n, `"${p}" is already used for something else. Pick another input name, like steps.`);
    }
    if (new Set(params).size < params.length) throw new PyError(l.n, "two inputs can't have the same name.");
    defs.set(name, params);
  }
  const callable = [...known, ...defs.keys()];
  let pos = 0;

  const cond = (txt: string, n: number): { cond: Cond; neg: boolean } => {
    const m = /^(not\s+)?([a-z_]+)\s*\(\s*\)$/i.exec(txt.trim());
    if (!m) throw new PyError(n, `I can't read the condition "${txt.trim()}". Try something like path_ahead().`);
    const c = SENSOR_NAMES.includes(m[2]) ? PY_COND[m[2]] : undefined;
    if (!c) {
      const s = closest(m[2], Object.keys(PY_COND));
      throw new PyError(n, `"${m[2]}" is not a sensor.${s ? ` Did you mean ${s}()?` : ""}`);
    }
    return { cond: c, neg: !!m[1] };
  };

  /** A number, or the name of an input of the function we are inside. */
  const value = (txt: string, n: number, fn: string | null, what: string): number | string => {
    if (!txt) throw new PyError(n, `put a number inside ${what}, like 3.`);
    if (/^\d+$/.test(txt)) {
      const v = Number(txt);
      if (v < 1 || v > MAX_ARG) throw new PyError(n, `use a number from 1 to ${MAX_ARG} in ${what}.`);
      return v;
    }
    const mine = fn ? (defs.get(fn) ?? []) : [];
    if (mine.includes(txt)) return txt;
    if (!NAME_RE.test(txt)) throw new PyError(n, `I can't read "${txt}". Use a number in ${what}, like 3.`);
    if (!fn) throw new PyError(n, `"${txt}" only works inside a function that has ${txt} as an input. Here, use a number like 3.`);
    throw new PyError(n, `I don't know "${txt}". ${mine.length ? `Inside ${fn}() you can use ${mine.join(" or ")}, or a number.` : `${fn}() has no inputs, so use a number like 3.`}`);
  };

  const block = (ind: number, fn: string | null): Block[] => {
    const out: Block[] = [];
    while (pos < lines.length) {
      const l = lines[pos];
      if (l.ind < ind) break;
      if (l.ind > ind) throw new PyError(l.n, "this line is indented more than it should be.");
      pos++;
      const t = l.text;
      const header = (): Block[] => {
        if (!t.endsWith(":")) throw new PyError(l.n, "this line needs a colon ( : ) at the end.");
        const next = lines[pos];
        if (!next || next.ind <= ind) throw new PyError(l.n, "the lines inside need to be indented (add spaces in front).");
        return block(next.ind, fn);
      };
      let m: RegExpExecArray | null;
      if (t === "pass") continue;
      if ((m = DEF.exec(t))) {
        if (ind !== 0 || fn) throw new PyError(l.n, "define functions at the top level, not inside other code.");
        const name = m[1];
        const params = defs.get(name)!;
        if (params.length) (prog.params ??= {})[name] = params;
        const next = lines[pos];
        if (!next || next.ind <= ind) throw new PyError(l.n, "the lines inside need to be indented (add spaces in front).");
        prog.fns[name] = block(next.ind, name);
        continue;
      }
      if (/^def\b/.test(t)) throw new PyError(l.n, "write a function like this:  def hop():  or  def hop(n):");
      if ((m = /^for\s+[a-z_][a-z0-9_]*\s+in\s+range\s*\(\s*([^()]*?)\s*\)\s*:?$/i.exec(t))) {
        const n = value(m[1], l.n, fn, "range( )");
        out.push({ k: "rep", n, body: header(), line: l.n });
        continue;
      }
      if ((m = /^while\s+(.+?):?$/i.exec(t))) {
        const c = cond(m[1], l.n);
        out.push({ k: "while", ...c, body: header(), line: l.n });
        continue;
      }
      if ((m = /^if\s+(.+?):?$/i.exec(t))) {
        const c = cond(m[1], l.n);
        const b: Block = { k: "if", ...c, then: header(), else: null, line: l.n };
        const nx = lines[pos];
        if (nx && nx.ind === ind && /^else\s*:?$/.test(nx.text)) {
          pos++;
          if (!nx.text.endsWith(":")) throw new PyError(nx.n, "else needs a colon: else:");
          const after = lines[pos];
          if (!after || after.ind <= ind) throw new PyError(nx.n, "the lines inside else need to be indented.");
          b.else = block(after.ind, fn);
        }
        out.push(b);
        continue;
      }
      if (/^(else|elif)\b/.test(t)) throw new PyError(l.n, `"${t.split(/[\s:]/)[0]}" needs an if just above it.`);
      if ((m = /^counter\s*(\+=|=)\s*(.*)$/.exec(t))) {
        const zero = m[1] === "=";
        if (m[2] !== (zero ? "0" : "1")) throw new PyError(l.n, "Nano's counter goes up by 1 or back to 0: write  counter += 1  or  counter = 0");
        out.push({ k: "count", ...(zero ? { zero } : {}), line: l.n });
        continue;
      }
      if ((m = /^([a-z_][a-z0-9_]*)\s*\(([^()]*)\)$/i.exec(t))) {
        const name = m[1];
        const args = m[2].trim() ? m[2].split(",").map((x) => x.trim()) : [];
        if (ACTION_NAMES.includes(name)) {
          if (args.length) throw new PyError(l.n, `${name}() doesn't take a number. To do it 3 times, put it in  for i in range(3):`);
          out.push({ k: "act", c: PY_ACT[name], line: l.n });
        } else if (defs.has(name)) {
          const want = defs.get(name)!;
          if (args.length !== want.length) {
            const like = `${name}(${want.map((_, i) => i + 2).join(", ")})`;
            throw new PyError(
              l.n,
              want.length === 0 ? `${name}() has no inputs, so write ${name}() with nothing inside the brackets.` : `${name}() needs ${want.length} number${want.length > 1 ? "s" : ""}, like ${like}.`,
            );
          }
          const call: Block = { k: "call", f: name, line: l.n };
          if (args.length) call.args = args.map((a) => value(a, l.n, fn, `${name}( )`));
          out.push(call);
        } else if (known.includes(name)) {
          if (args.length) throw new PyError(l.n, `${name}() doesn't take a number. Write ${name}()`);
          out.push({ k: "call", f: name, line: l.n });
        } else if (SENSOR_NAMES.includes(name)) throw new PyError(l.n, `${name}() is a sensor. Use it in an if or while.`);
        else {
          const s = closest(name, [...Object.keys(PY_ACT), ...callable]);
          throw new PyError(l.n, `I don't know "${name}()".${s ? ` Did you mean ${s}()?` : ""}`);
        }
        continue;
      }
      if (/^[a-z_]+$/i.test(t)) throw new PyError(l.n, `add brackets to call it: ${t}()`);
      throw new PyError(l.n, `I can't read "${t}".`);
    }
    return out;
  };

  prog.main = block(0, null);
  if (pos < lines.length) throw new PyError(lines[pos].n, "this line is indented more than it should be.");
  return prog;
}

/** Map every block path to its Python line (for highlighting typed programs while they run). */
export function pathLines(p: Program): Map<string, number> {
  const out = new Map<string, number>();
  const walk = (list: Block[], id: string) =>
    list.forEach((b, i) => {
      const path = `${id}:${i}`;
      if (b.line) out.set(path, b.line);
      if (b.k === "rep" || b.k === "while") walk(b.body, `${path}/b`);
      if (b.k === "if") {
        walk(b.then, `${path}/t`);
        if (b.else) walk(b.else, `${path}/e`);
      }
    });
  walk(p.main, "m");
  for (const [f, body] of Object.entries(p.fns)) walk(body, `f:${f}`);
  return out;
}
