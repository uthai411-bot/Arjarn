// Botopia — extra win rules for code levels, shared by LevelScreen and scripts/verify-botopia.mjs
// (pure code, ".ts" imports):
//   parRequired  the par is a rule, not only a star: "Nano's backpack holds N blocks"
//   check        open checker for showcase / free-build levels: reach the flag and use the listed
//                features; printed lines are not compared

import type { CodeLevelDef } from "./levels.ts";
import { countBlocks, type Block, type Program } from "./program.ts";
import { runPy2All, type Py2Program, type Py2Result } from "./py2.ts";
import { runAll, type WorldChanges } from "./sim.ts";

/** Feature names an open checker may ask for, with how the child reads them. */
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
  def: "a def function",
  return: "return",
  print: "print( )",
  list: "a list [ ]",
  dict: "a dictionary { }",
  recursion: "a function that calls itself",
  and: "and",
  or: "or",
  not: "not",
  break: "break",
  continue: "continue",
};

/** Which block features a program uses (names as in BLOCK_FEATURES). */
export function blockFeatures(p: Program): Set<string> {
  const out = new Set<string>();
  const walk = (list: Block[]) =>
    list.forEach((b) => {
      if (b.k === "count") out.add("count");
      else if (b.k === "call") out.add("fn");
      else if (b.k === "rep") {
        out.add("rep");
        walk(b.body);
      } else if (b.k === "while") {
        out.add(b.cond === "atFlag" && b.neg ? "until" : "while");
        walk(b.body);
      } else if (b.k === "if") {
        out.add(b.else ? "ifelse" : "if");
        walk(b.then);
        if (b.else) walk(b.else);
      }
    });
  walk(p.main);
  Object.values(p.fns).forEach(walk);
  return out;
}

/** Which Python features a World 2+ program uses (names as in PY2_FEATURES). */
export function py2Features(p: Py2Program): Set<string> {
  const out = new Set<string>();
  // the syntax tree is plain objects tagged with k: walk every one of them
  const walk = (x: unknown, fn: string | null) => {
    if (Array.isArray(x)) return x.forEach((y) => walk(y, fn));
    if (!x || typeof x !== "object") return;
    const n = x as { k?: unknown; f?: unknown; op?: unknown; arms?: unknown[]; else?: unknown };
    if (n.k === "for" || n.k === "while" || n.k === "return" || n.k === "break" || n.k === "continue" || n.k === "list" || n.k === "dict" || n.k === "not")
      out.add(n.k);
    if (n.k === "if") {
      out.add("if");
      if ((n.arms?.length ?? 0) > 1) out.add("elif");
      if (n.else) out.add("else");
    }
    if (n.k === "call" && n.f === "print") out.add("print");
    if (n.k === "call" && fn !== null && n.f === fn) out.add("recursion");
    if (n.k === "bin" && (n.op === "and" || n.op === "or")) out.add(n.op);
    for (const v of Object.values(n)) walk(v, fn);
  };
  walk(p.main, null);
  for (const [name, f] of Object.entries(p.fns)) {
    out.add("def");
    walk(f.body, name);
  }
  return out;
}

/**
 * After every map passes: the rules that can still stop the win. size = blocks (or lines for py2),
 * used = the program's features. Returns a message for the child, or null when the program wins.
 */
export function extraRules(lv: CodeLevelDef, size: number, used: Set<string>): string | null {
  const unit = lv.py2 ? "lines" : "blocks";
  if (lv.parRequired && size > lv.par)
    return `Nano made it, but its backpack only holds ${lv.par} ${unit} and your program has ${size}. Can you make it shorter?`;
  const missing = (lv.check?.uses ?? []).filter((f) => !used.has(f));
  if (missing.length) {
    const names = lv.py2 ? PY2_FEATURES : BLOCK_FEATURES;
    return `Nano made it! Now show off: this showcase needs ${missing.map((f) => names[f] ?? f).join(" and ")} in your program.`;
  }
  return null;
}

/**
 * World 2+ results for a level. With an open checker, finishing on the flag is enough (printing is
 * free). With an oracle, running out of ticks is explained as running out of time.
 */
export function levelPy2(lv: CodeLevelDef, prog: Py2Program): Py2Result[] {
  const o = lv.oracle;
  return runPy2All(lv, prog).map((r) => {
    if (lv.check && r.reason === "output") return { ...r, win: true, reason: undefined, message: "You did it! Nano finished on the flag!" };
    if (o && r.reason === "loop")
      return { ...r, message: `Nano ran out of time! Each ${o.name}( ) costs ${o.cost} steps of time, so a slow search (or a loop that never ends) can't finish. Can you ask fewer times?` };
    return r;
  });
}

/** Does a block program win the whole level (every map plus the extra rules)? */
export function blocksWin(lv: CodeLevelDef, prog: Program, ch?: WorldChanges): boolean {
  return runAll(lv, prog, ch).every((r) => r.win) && extraRules(lv, countBlocks(prog), blockFeatures(prog)) === null;
}

/** Does a World 2+ program win the whole level? */
export function py2Wins(lv: CodeLevelDef, prog: Py2Program): boolean {
  return levelPy2(lv, prog).every((r) => r.win) && extraRules(lv, prog.lines, py2Features(prog)) === null;
}
