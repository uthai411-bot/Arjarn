// Botopia — extra win rules for code levels, shared by LevelScreen and scripts/verify-botopia.mjs
// (pure code, ".ts" imports):
//   parRequired  the par is a rule, not only a star: "Nano's backpack holds N blocks"
//   check        open checker for showcase / free-build levels: reach the flag and use the listed
//                features; printed lines are not compared
// Rules that run the Python interpreter (levelPy2, py2Wins) are in rules-py2.ts, so block levels can
// check their rules without loading it.

import type { CodeLevelDef } from "./levels.ts";
import { countBlocks, type Block, type Program } from "./program.ts";
import type { Py2Program } from "./py2.ts";
import { runAll, type WorldChanges } from "./sim.ts";
import type { Lang } from "./world.ts";

/** Feature names an open checker may ask for, with how the child reads them. A feature only counts
 *  when it really does something: an empty Repeat / If / My Move (or one that is never used) does
 *  not count. */
export const BLOCK_FEATURES: Record<string, string> = {
  rep: "a Repeat block",
  until: "a Repeat until block",
  while: "a Repeat while block",
  if: "an If block",
  ifelse: "an If / else block",
  fn: "your own block (My Move)",
  count: "the counter",
};
export const PY2_FEATURES: Record<string, string> = {
  for: "a for loop",
  while: "a while loop",
  if: "an if",
  elif: "an elif",
  else: "an else",
  ifexpr: "an if inside a line (a if test else b)",
  def: "a def function",
  return: "return",
  print: "print( )",
  list: "a list [ ]",
  dict: "a dictionary { }",
  set: "a set { }",
  tuple: "a tuple ( , )",
  slice: "a slice [a:b]",
  fstring: 'an f-string f"..."',
  recursion: "a function that calls itself",
  and: "and",
  or: "or",
  not: "not",
  break: "break",
  continue: "continue",
  class: "a class",
  inherit: "a class built on another class",
  try: "try / except",
  raise: "raise",
  assert: "assert",
  lambda: "a lambda",
  comprehension: "a comprehension [x for x in ...]",
  import: "import",
};

/** The same feature names for Thai screens (code words stay English). */
export const BLOCK_FEATURES_TH: Record<string, string> = {
  rep: "บล็อกทำซ้ำ",
  until: "บล็อกทำซ้ำจนถึงธง",
  while: "บล็อกทำซ้ำขณะที่",
  if: "บล็อกถ้า",
  ifelse: "บล็อกถ้า / ไม่งั้น",
  fn: "บล็อกของเธอเอง (ท่าของฉัน)",
  count: "ตัวนับ",
};
export const PY2_FEATURES_TH: Record<string, string> = {
  for: "ลูป for",
  while: "ลูป while",
  if: "if",
  elif: "elif",
  else: "else",
  ifexpr: "if ในบรรทัดเดียว (a if test else b)",
  def: "ฟังก์ชัน def",
  return: "return",
  print: "print( )",
  list: "ลิสต์ [ ]",
  dict: "ดิกชันนารี { }",
  set: "เซต { }",
  tuple: "ทูเพิล ( , )",
  slice: "การหั่น [a:b]",
  fstring: 'f-string f"..."',
  recursion: "ฟังก์ชันที่เรียกตัวเอง",
  and: "and",
  or: "or",
  not: "not",
  break: "break",
  continue: "continue",
  class: "คลาส class",
  inherit: "คลาสที่สร้างต่อจากอีกคลาส",
  try: "try / except",
  raise: "raise",
  assert: "assert",
  lambda: "lambda",
  comprehension: "comprehension [x for x in ...]",
  import: "import",
};

/** Which block features a program uses (names as in BLOCK_FEATURES). Only code Nano can reach counts:
 *  main, and the My Moves it calls; empty bodies don't count. */
export function blockFeatures(p: Program): Set<string> {
  const out = new Set<string>();
  const seen = new Set<string>();
  const walk = (list: Block[]) =>
    list.forEach((b) => {
      if (b.k === "count") out.add("count");
      else if (b.k === "call") {
        const body = p.fns[b.f];
        if (!body || seen.has(b.f)) return;
        seen.add(b.f);
        if (body.length) out.add("fn");
        walk(body);
      } else if (b.k === "rep") {
        if (b.body.length) out.add("rep");
        walk(b.body);
      } else if (b.k === "while") {
        if (b.body.length) out.add(b.cond === "atFlag" && b.neg ? "until" : "while");
        walk(b.body);
      } else if (b.k === "if") {
        const els = b.else ?? [];
        if (b.then.length && els.length) out.add("ifelse");
        else if (b.then.length || els.length) out.add("if");
        walk(b.then);
        walk(els);
      }
    });
  walk(p.main);
  return out;
}

type Node = { k?: unknown; [key: string]: unknown };
const isNode = (x: unknown): x is Node => !!x && typeof x === "object" && !Array.isArray(x);
/** a line that does nothing: pass, or a lone value such as a docstring */
const filler = (s: unknown) =>
  isNode(s) && (s.k === "pass" || (s.k === "expr" && isNode(s.e) && ["str", "num", "const", "float"].includes(s.e.k as string)));
/** a body with at least one line that does something */
const full = (body: unknown) => Array.isArray(body) && body.some((s) => !filler(s));
const nameOf = (e: unknown) => (isNode(e) && e.k === "name" ? (e.v as string) : null);

/** Which Python features a World 2+ program uses (names as in PY2_FEATURES). Empty bodies (only
 *  pass) don't count, and a def counts only when the program uses it somewhere outside itself. */
export function py2Features(p: Py2Program): Set<string> {
  const out = new Set<string>();
  // every name the program reads, and where: a function counts as used when its name appears
  // outside its own body (a call, or passing it along)
  const refs: Array<{ name: string; inFn: string | null }> = [];
  const defs: Array<{ name: string; body: unknown; method: boolean }> = [];
  // the syntax tree is plain objects tagged with k: walk every one of them
  const walk = (x: unknown, fn: string | null, inClass: boolean): void => {
    if (Array.isArray(x)) return x.forEach((y) => walk(y, fn, inClass));
    if (!isNode(x)) return;
    const n = x;
    switch (n.k) {
      case "for":
      case "while":
        if (full(n.body)) out.add(n.k);
        break;
      case "if":
        if (Array.isArray(n.arms)) {
          const arms = n.arms as Array<{ body: unknown }>;
          if (arms.some((a) => full(a.body)) || full(n.else)) out.add("if");
          if (arms.slice(1).some((a) => full(a.body))) out.add("elif");
          if (full(n.else)) out.add("else");
        } else out.add("ifexpr");
        break;
      case "def": {
        const f = n.fn as { name: string; body: unknown };
        defs.push({ name: f.name, body: f.body, method: inClass });
        walk(f.body, f.name, false);
        return;
      }
      case "class":
        if (full(n.body)) out.add("class");
        if (Array.isArray(n.bases) && n.bases.length) out.add("inherit");
        walk(n.bases, fn, false);
        walk(n.body, fn, true);
        return;
      case "try":
        if (full(n.body)) out.add("try");
        break;
      case "return":
      case "break":
      case "continue":
      case "not":
      case "raise":
      case "assert":
      case "lambda":
      case "import":
        out.add(n.k);
        break;
      case "comp":
        out.add("comprehension");
        if (n.kind === "list" || n.kind === "dict" || n.kind === "set") out.add(n.kind);
        break;
      case "list":
      case "dict":
      case "tuple":
        out.add(n.k);
        break;
      case "set":
        // a set literal {1, 2} (an assignment line is a "set" too, but it has targets, not items)
        if (Array.isArray(n.items)) out.add("set");
        break;
      case "slice":
        out.add("slice");
        break;
      case "fstr":
        out.add("fstring");
        break;
      case "bin":
        if (n.op === "and" || n.op === "or") out.add(n.op);
        break;
      case "call": {
        const f = nameOf(n.f);
        if (f === "print") out.add("print");
        if (f !== null && fn !== null && f === fn) out.add("recursion");
        break;
      }
      case "name":
        refs.push({ name: n.v as string, inFn: fn });
        break;
      case "method":
      case "attr":
        // obj.name( ): a method of the program's own class counts as using that def, and
        // self.name( ) inside method name is recursion too
        refs.push({ name: (n.m ?? n.name) as string, inFn: fn });
        if (n.k === "method" && fn !== null && n.m === fn) out.add("recursion");
        break;
    }
    for (const v of Object.values(n)) walk(v, fn, inClass);
  };
  walk(p.main, null, false);
  // functions the parser lifted out of main (top-level defs are kept there too, so skip repeats)
  for (const f of Object.values(p.fns)) if (!defs.some((d) => d.name === f.name)) walk({ k: "def", fn: f }, null, false);
  // a def counts when it does something and is used outside its own body (a class's methods count
  // when they do something: Python calls __init__ and friends for you)
  if (defs.some((d) => full(d.body) && (d.method || refs.some((r) => r.name === d.name && r.inFn !== d.name)))) out.add("def");
  return out;
}

/**
 * After every map passes: the rules that can still stop the win. size = blocks (or lines for py2),
 * used = the program's features. Returns a message for the child, or null when the program wins.
 */
export function extraRules(lv: CodeLevelDef, size: number, used: Set<string>, lang: Lang = "en"): string | null {
  const th = lang === "th";
  const unit = lv.py2 ? (th ? "บรรทัด" : "lines") : th ? "บล็อก" : "blocks";
  if (lv.parRequired && size > lv.par)
    return th
      ? `นาโนไปถึงแล้ว แต่กระเป๋าใส่ได้แค่ ${lv.par} ${unit} และโปรแกรมของเธอมี ${size} ลองทำให้สั้นลงอีกนิดนะ`
      : `Nano made it, but its backpack only holds ${lv.par} ${unit} and your program has ${size}. Can you make it shorter?`;
  const missing = (lv.check?.uses ?? []).filter((f) => !used.has(f));
  if (missing.length) {
    const names = lv.py2 ? (th ? PY2_FEATURES_TH : PY2_FEATURES) : th ? BLOCK_FEATURES_TH : BLOCK_FEATURES;
    const list = missing.map((f) => names[f] ?? f).join(th ? " และ " : " and ");
    return th ? `นาโนไปถึงแล้ว! ด่านนี้ต้องใช้ ${list} ในโปรแกรมด้วยนะ` : `Nano made it! To finish this level, use ${list} in your program.`;
  }
  return null;
}

/** Does a block program win the whole level (every map plus the extra rules)? */
export function blocksWin(lv: CodeLevelDef, prog: Program, ch?: WorldChanges): boolean {
  return runAll(lv, prog, ch).every((r) => r.win) && extraRules(lv, countBlocks(prog), blockFeatures(prog)) === null;
}
