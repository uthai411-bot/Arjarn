// Botopia — Nano's programs. One tree format serves both the block editor and typed Python, and
// level data stores every solution / starter program as Python text.
//
// Python subset (indentation = any consistent number of spaces):
//   forward()  left()  right()  jump()  mine()  wait()  actions
//   for i in range(4):                                  repeat a fixed number of times
//   while not at_flag():   while path_ahead():          repeat while / until a sensor
//   if path_ahead():  ...  else:  ...                   choose (also "if not ...:")
//   def climb():  ...   then  climb()                   define and call a function (top level only)
//   sensors: path_ahead() path_left() path_right() rock_ahead() at_flag()

import type { Cmd, Cond } from "./levels.ts";

export type Block =
  | { k: "act"; c: Cmd; line?: number }
  | { k: "rep"; n: number; body: Block[]; line?: number }
  | { k: "while"; cond: Cond; neg: boolean; body: Block[]; line?: number }
  | { k: "if"; cond: Cond; neg: boolean; then: Block[]; else: Block[] | null; line?: number }
  | { k: "call"; f: string; line?: number };

export interface Program {
  main: Block[];
  /** function name -> body, in definition order */
  fns: Record<string, Block[]>;
  /** Power chips: ready-made functions the child can call but not edit (see chips.ts). Their steps
   *  are reported as the calling block, so the chip block lights up while it runs. */
  lib?: Record<string, Block[]>;
}

export const emptyProgram = (): Program => ({ main: [], fns: {} });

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
      else if (b.k === "call") out.push(`${ind}${b.f}()`);
      else if (b.k === "rep") {
        out.push(`${ind}for i in range(${b.n}):`);
        emit(b.body, ind + "    ");
      } else if (b.k === "while") {
        out.push(`${ind}while ${b.neg ? "not " : ""}${COND_PY[b.cond]}():`);
        emit(b.body, ind + "    ");
      } else {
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
    out.push(`def ${name}():`);
    emit(body, "    ");
    out.push("");
  }
  emit(p.main, "");
  return out.join("\n");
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
  const defined = new Set<string>(known);
  // first pass: function names, so calls before the def still work
  for (const l of lines) {
    const m = /^def\s+([a-z_][a-z0-9_]*)\s*\(\s*\)\s*:$/i.exec(l.text);
    if (m) defined.add(m[1]);
  }
  let pos = 0;

  const cond = (txt: string, n: number): { cond: Cond; neg: boolean } => {
    const m = /^(not\s+)?([a-z_]+)\s*\(\s*\)$/i.exec(txt.trim());
    if (!m) throw new PyError(n, `I can't read the condition "${txt.trim()}". Try something like path_ahead().`);
    const c = PY_COND[m[2]];
    if (!c) {
      const s = closest(m[2], Object.keys(PY_COND));
      throw new PyError(n, `"${m[2]}" is not a sensor.${s ? ` Did you mean ${s}()?` : ""}`);
    }
    return { cond: c, neg: !!m[1] };
  };

  const block = (ind: number, inFn: boolean): Block[] => {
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
        return block(next.ind, inFn);
      };
      let m: RegExpExecArray | null;
      if (t === "pass") continue;
      if ((m = /^def\s+([a-z_][a-z0-9_]*)\s*\(\s*\)\s*:$/i.exec(t))) {
        if (ind !== 0 || inFn) throw new PyError(l.n, "define functions at the top level, not inside other code.");
        if (m[1] in PY_ACT || m[1] in PY_COND) throw new PyError(l.n, `"${m[1]}" is already a Nano command. Pick another name.`);
        prog.fns[m[1]] = header();
        continue;
      }
      if ((m = /^for\s+[a-z_][a-z0-9_]*\s+in\s+range\s*\(\s*(\d+)\s*\)\s*:?$/i.exec(t))) {
        const n = Number(m[1]);
        if (n < 1 || n > 20) throw new PyError(l.n, "use a number from 1 to 20 in range( ).");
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
          b.else = block(after.ind, inFn);
        }
        out.push(b);
        continue;
      }
      if (/^(else|elif)\b/.test(t)) throw new PyError(l.n, `"${t.split(/[\s:]/)[0]}" needs an if just above it.`);
      if ((m = /^([a-z_][a-z0-9_]*)\s*\(\s*\)$/i.exec(t))) {
        const name = m[1];
        if (PY_ACT[name]) out.push({ k: "act", c: PY_ACT[name], line: l.n });
        else if (defined.has(name)) out.push({ k: "call", f: name, line: l.n });
        else if (PY_COND[name]) throw new PyError(l.n, `${name}() is a sensor. Use it in an if or while.`);
        else {
          const s = closest(name, [...Object.keys(PY_ACT), ...defined]);
          throw new PyError(l.n, `I don't know "${name}()".${s ? ` Did you mean ${s}()?` : ""}`);
        }
        continue;
      }
      if (/^[a-z_]+$/i.test(t)) throw new PyError(l.n, `add brackets to call it: ${t}()`);
      throw new PyError(l.n, `I can't read "${t}".`);
    }
    return out;
  };

  prog.main = block(0, false);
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
