// Botopia — Test Lab: the child writes tests and the game measures how good they are.
//   kill mode   tests (inputs + expected answers) must catch every broken version of the function
//               (mutation testing: a mutant is caught when a test's answer differs or it crashes)
//   break mode  find one input that makes the function break its claim (a counterexample)
// Inputs and answers are Python literals typed as text. Functions run in py2.ts. Pure code with
// ".ts" imports, so scripts/verify-botopia.mjs uses the same logic.

import type { TestArg, TestCase, TestLabLevelDef } from "./levels.ts";
import { parsePy2, runPy2 } from "./py2.ts";

// ---------------------------------------------------------------- Python literals

/** A literal value: numbers, texts, True / False / None, lists and dictionaries ({ d: entries }). */
export type Lit = number | string | boolean | null | Lit[] | { d: Array<[Lit, Lit]> };

/** Read one Python literal. Errors are written for a child. */
export function parseLit(text: string): { v: Lit } | { error: string } {
  // an iPad keyboard may type curly quotes: read them as straight ones
  const s = text.trim().replace(/[\u201c\u201d]/g, '"').replace(/[\u2018\u2019]/g, "'");
  let i = 0;
  const fail = (msg: string): never => {
    throw new Error(msg);
  };
  const space = () => {
    while (s[i] === " ") i++;
  };
  const value = (): Lit => {
    space();
    const c = s[i];
    if (c === undefined) return fail("Type a value here.");
    if (c === '"' || c === "'") {
      const j = s.indexOf(c, i + 1);
      if (j < 0) return fail(`This text needs a closing ${c} quote.`);
      const v = s.slice(i + 1, j);
      if (v.includes("\\")) fail("Nano's Python can't read \\ inside text.");
      i = j + 1;
      return v;
    }
    if (c === "[") {
      i++;
      const out: Lit[] = [];
      space();
      if (s[i] === "]") return i++, out;
      for (;;) {
        out.push(value());
        space();
        if (s[i] === "]") return i++, out;
        if (s[i] !== ",") fail("Put commas between list items, and close the list with ].");
        i++;
      }
    }
    if (c === "{") {
      i++;
      const d: Array<[Lit, Lit]> = [];
      space();
      if (s[i] === "}") return i++, { d };
      for (;;) {
        const k = value();
        if (typeof k === "object" && k !== null) fail("A dictionary key must be a number or text.");
        space();
        if (s[i] !== ":") fail('A dictionary item is  key: value, like {"a": 1}.');
        i++;
        const v = value();
        const at = d.findIndex(([x]) => litRepr(x) === litRepr(k));
        if (at >= 0) d[at][1] = v;
        else d.push([k, v]);
        space();
        if (s[i] === "}") return i++, { d };
        if (s[i] !== ",") fail("Put commas between dictionary items, and close it with }.");
        i++;
      }
    }
    const m = /^-?\d+/.exec(s.slice(i));
    if (m) {
      i += m[0].length;
      if (s[i] === ".") fail("Use whole numbers here, like 3 (not 3.5).");
      const n = Number(m[0]);
      if (!Number.isSafeInteger(n)) fail("That number is too big for Nano.");
      return n;
    }
    const w = /^[A-Za-z_]+/.exec(s.slice(i))?.[0] ?? "";
    i += w.length;
    if (w === "True" || w === "False") return w === "True";
    if (w === "None") return null;
    if (w === "true" || w === "false") fail(`Python writes ${w === "true" ? "True" : "False"} with a capital letter.`);
    if (w === "none") fail("Python writes None with a capital N.");
    if (w) fail(`Put text in quotes, like "${w}".`);
    return fail(`I can't read "${s}". Try a number, "text", True, False or a [list].`);
  };
  try {
    const v = value();
    space();
    if (i < s.length) fail(`I can't read "${s}". Is something extra at the end?`);
    return { v };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

/** How Python shows a value (the same text py2.ts prints inside a list). */
export function litRepr(v: Lit): string {
  if (v === null) return "None";
  if (v === true) return "True";
  if (v === false) return "False";
  if (typeof v === "string") return `'${v}'`;
  if (typeof v === "number") return String(v);
  if (Array.isArray(v)) return `[${v.map(litRepr).join(", ")}]`;
  return `{${v.d.map(([k, x]) => `${litRepr(k)}: ${litRepr(x)}`).join(", ")}}`;
}

/** Like litRepr, but dictionary items in a fixed order: Python's == ignores their order. */
function canonRepr(v: Lit): string {
  if (Array.isArray(v)) return `[${v.map(canonRepr).join(", ")}]`;
  if (v !== null && typeof v === "object") return `{${v.d.map(([k, x]) => `${litRepr(k)}: ${canonRepr(x)}`).sort().join(", ")}}`;
  return litRepr(v);
}

/** A printed value in the form used to compare answers (falls back to the text itself). */
function outKey(out: string): string {
  const p = parseLit(out);
  return "v" in p ? canonRepr(p.v) : out;
}

/** The literal as Python source (a text with a ' inside is written with " quotes). */
function litSource(v: Lit): string {
  if (typeof v === "string") return v.includes("'") ? `"${v}"` : `'${v}'`;
  if (Array.isArray(v)) return `[${v.map(litSource).join(", ")}]`;
  if (v !== null && typeof v === "object") return `{${v.d.map(([k, x]) => `${litSource(k)}: ${litSource(x)}`).join(", ")}}`;
  return litRepr(v);
}

// ---------------------------------------------------------------- signature and domain

export interface Sig {
  name: string;
  params: string[];
  returns: string;
}

/** "is_leap(year) -> bool" -> { name, params, returns }; null if it can't be read. */
export function parseSignature(s: string): Sig | null {
  const m = /^\s*([A-Za-z_]\w*)\s*\(([^()]*)\)\s*(?:->\s*(.+?))?\s*$/.exec(s);
  if (!m) return null;
  const params = m[2].trim() ? m[2].split(",").map((p) => p.trim()) : [];
  if (params.some((p) => !/^[A-Za-z_]\w*$/.test(p))) return null;
  return { name: m[1], params, returns: m[3] ?? "" };
}

const DEFAULT_LEN = 8;
const DEFAULT_CHARS = "abcdefghijklmnopqrstuvwxyz";

/** Is this value allowed for this input? Returns a message for the child, or null. */
export function checkArg(v: Lit, a: TestArg, name: string): string | null {
  const lo = a.min ?? -1000000;
  const hi = a.max ?? 1000000;
  const range = a.min !== undefined || a.max !== undefined ? ` from ${lo} to ${hi}` : "";
  const len = a.maxLen ?? DEFAULT_LEN;
  const least = a.minLen ?? 0;
  const sized = (x: { length: number }) => x.length >= least && x.length <= len;
  const lens = least ? `${least} to ${len}` : `up to ${len}`;
  const chars = a.chars ?? DEFAULT_CHARS;
  const intOk = (x: Lit) => typeof x === "number" && x >= lo && x <= hi;
  const textOk = (x: Lit) => typeof x === "string" && x.length <= len && [...x].every((ch) => chars.includes(ch));
  switch (a.type) {
    case "int":
      return intOk(v) ? null : `${name} must be a whole number${range}.`;
    case "bool":
      return typeof v === "boolean" ? null : `${name} must be True or False.`;
    case "str":
      return textOk(v) && sized(v as string) ? null : `${name} must be text in quotes, ${lens} letters from "${chars}".`;
    case "list":
      return Array.isArray(v) && sized(v) && v.every(intOk) ? null : `${name} must be a list of ${lens} whole numbers${range}, like [3, 1, 2].`;
    case "strlist":
      return Array.isArray(v) && sized(v) && v.every(textOk) ? null : `${name} must be a list of ${lens} texts, like ["a", "b"].`;
  }
}

// ---------------------------------------------------------------- running functions

/** What one call gave: its value (as Python shows it) or why it crashed. */
export type Outcome = { out: string } | { crash: string };

export const sameOutcome = (a: Outcome, b: Outcome) => ("out" in a && "out" in b ? outKey(a.out) === outKey(b.out) : "crash" in a && "crash" in b);

/** Kill mode: does the function give this expected answer (Python ==, so dictionary order doesn't matter)? */
export const gives = (got: Outcome, want: Lit) => "out" in got && outKey(got.out) === canonRepr(want);

/** a 1-tile island: the function runs here, Nano never moves */
const NOWHERE = { heights: ["1"], objects: ["E"] };

/** Run code, then print([expr]) and read the value back. */
function runExpr(code: string, expr: string): Outcome {
  let prog;
  try {
    prog = parsePy2(`${code}\nprint([${expr}])`);
  } catch (e) {
    return { crash: (e as Error).message };
  }
  const r = runPy2(NOWHERE, prog);
  if (r.error) return { crash: r.error.message.replace(/^Line \d+: /, "") };
  if (r.reason === "loop") return { crash: "it never finished (stuck in a loop)." };
  const last = r.output[r.output.length - 1] ?? "";
  return { out: last.slice(1, -1) };
}

const callText = (name: string, args: Lit[]) => `${name}(${args.map(litSource).join(", ")})`;

/** Call the function that `code` defines with these inputs. */
export function callFn(code: string, sig: Sig, args: Lit[]): Outcome {
  return runExpr(code, callText(sig.name, args));
}

/** Break mode: does this outcome break the claim? (A crash always does.) null = the checker itself failed. */
export function breaksClaim(lv: TestLabLevelDef, sig: Sig, args: Lit[], got: Outcome): boolean | null {
  if ("crash" in got) return true;
  const r = runExpr(`${lv.reference}\n${lv.violates ?? ""}\n__out = ${callText(sig.name, args)}`, `violates(${[...args.map(litSource), "__out"].join(", ")})`);
  return "out" in r && (r.out === "True" || r.out === "False") ? r.out === "True" : null;
}

// ---------------------------------------------------------------- one test case

export interface CaseRow {
  /** the inputs as values (null while a field can't be read) */
  args: Lit[] | null;
  want: Lit | undefined;
  /** what to fix before this test can run */
  error?: string;
}

/** Read one test case the child typed. */
export function readCase(lv: TestLabLevelDef, sig: Sig, c: TestCase): CaseRow {
  const args: Lit[] = [];
  for (let i = 0; i < sig.params.length; i++) {
    const p = parseLit(c.args[i] ?? "");
    if ("error" in p) return { args: null, want: undefined, error: `${sig.params[i]}: ${p.error}` };
    const bad = checkArg(p.v, lv.domain.args[i], sig.params[i]);
    if (bad) return { args: null, want: undefined, error: bad };
    args.push(p.v);
  }
  if (lv.mode === "break") return { args, want: undefined };
  const w = parseLit(c.want ?? "");
  if ("error" in w) return { args, want: undefined, error: `Expected answer: ${w.error}` };
  return { args, want: w.v };
}

export interface CaseResult {
  /** what the real function gives for this input */
  real: Outcome;
  /** kill mode: the expected answer is not what the real function gives (a yellow row) */
  wrong: boolean;
  /** break mode: this input breaks the claim */
  breaks: boolean;
}

export interface LabRun {
  rows: Array<CaseRow & { res?: CaseResult }>;
  /** kill mode: for each mutant, the test (row index) that caught it, or -1 */
  caughtBy: number[];
  win: boolean;
  /** how many tests count (every row, once they can all run) */
  used: number;
}

/** Run every test on the real function, then (kill mode) every mutant against the right tests. */
export function runLab(lv: TestLabLevelDef, cases: TestCase[]): LabRun {
  const sig = parseSignature(lv.signature)!;
  const rows: LabRun["rows"] = cases.map((c) => readCase(lv, sig, c));
  for (const r of rows) {
    if (r.error || !r.args) continue;
    const real = callFn(lv.reference, sig, r.args);
    const wrong = lv.mode === "kill" && !gives(real, r.want ?? null);
    const breaks = lv.mode === "break" && breaksClaim(lv, sig, r.args, real) === true;
    r.res = { real, wrong, breaks };
  }
  const ready = rows.length > 0 && rows.every((r) => r.res);
  if (lv.mode === "break") return { rows, caughtBy: [], win: ready && rows.some((r) => r.res!.breaks), used: rows.length };
  // a test only counts when its expected answer is right (a wrong one would fail the real function too)
  const good = rows.map((r, i) => ({ r, i })).filter((x) => x.r.res && !x.r.res.wrong);
  const caughtBy = (lv.mutants ?? []).map((m) => good.find((x) => !sameOutcome(callFn(m.code, sig, x.r.args!), x.r.res!.real))?.i ?? -1);
  const win = ready && rows.every((r) => !r.res!.wrong) && rows.length <= lv.maxCases && caughtBy.every((i) => i >= 0);
  return { rows, caughtBy, win, used: rows.length };
}

// ---------------------------------------------------------------- hints

/** The kinds of input a good test set covers, in the order they are suggested. */
export const PARTITIONS = ["empty", "one", "many", "boundary", "negative"] as const;
export type Partition = (typeof PARTITIONS)[number];

/** Which partitions one input value covers. */
function partsOf(v: Lit, a: TestArg): Partition[] {
  const out: Partition[] = [];
  if (Array.isArray(v) || typeof v === "string") out.push(v.length === 0 ? "empty" : v.length === 1 ? "one" : "many");
  const nums = typeof v === "number" ? [v] : Array.isArray(v) ? v.filter((x): x is number => typeof x === "number") : [];
  if (nums.some((x) => x < 0)) out.push("negative");
  if (typeof v === "number" && (v === a.min || v === a.max || (a.edges ?? []).includes(v))) out.push("boundary");
  return out;
}

/** Which partitions this input can reach at all. */
function partsPossible(a: TestArg): Partition[] {
  if (a.type === "bool") return [];
  if (a.type === "int") return [...(a.min !== undefined || a.max !== undefined || a.edges?.length ? ["boundary" as const] : []), ...((a.min ?? -1) < 0 ? ["negative" as const] : [])];
  const len = a.maxLen ?? DEFAULT_LEN;
  const least = a.minLen ?? 0;
  const sizes: Partition[] = [...(least === 0 ? ["empty" as const] : []), ...(least <= 1 ? ["one" as const] : []), ...(len >= 2 ? ["many" as const] : [])];
  return [...sizes, ...(a.type === "list" && (a.min ?? -1) < 0 ? ["negative" as const] : [])];
}

/** A tip about the first kind of input no test tries yet, or null when every kind is covered. */
export function missingPartition(lv: TestLabLevelDef, rows: CaseRow[]): string | null {
  const sig = parseSignature(lv.signature)!;
  for (const part of PARTITIONS)
    for (let i = 0; i < sig.params.length; i++) {
      const a = lv.domain.args[i];
      const name = sig.params[i];
      if (!partsPossible(a).includes(part)) continue;
      if (rows.some((r) => r.args && partsOf(r.args[i], a).includes(part))) continue;
      const thing = a.type === "str" ? "text" : "list";
      const edge = [a.min, a.max, ...(a.edges ?? [])].filter((x) => x !== undefined).slice(0, 3).join(" or ");
      if (part === "empty") return `Try a test where ${name} is empty: ${a.type === "str" ? '""' : "[]"}. Empty inputs break a lot of code!`;
      if (part === "one") return `Try a test where ${name} is a ${thing} with just one ${a.type === "str" ? "letter" : "item"}.`;
      if (part === "many") return `Try a test where ${name} is a longer ${thing}, with several ${a.type === "str" ? "letters" : "items"}.`;
      if (part === "boundary") return `Try a test right on an edge: ${name} = ${edge}. Bugs love edges!`;
      return `Try a test with a negative number in ${name}, like -3.`;
    }
  return null;
}

// ---------------------------------------------------------------- domain sample (verifier)

/** A small deterministic sample of each input's domain: edges first, then spread-out values. */
function sampleArg(a: TestArg): Lit[] {
  const lo = a.min ?? -20;
  const hi = a.max ?? 20;
  const ints = new Set<number>([lo, hi, lo + 1, hi - 1, 0, 1, -1, 2, ...(a.edges ?? []).flatMap((e) => [e - 1, e, e + 1])]);
  const span = hi - lo;
  if (span <= 60) for (let x = lo; x <= hi; x++) ints.add(x);
  else for (let k = 0; k <= 24; k++) ints.add(lo + Math.round((span * k) / 24));
  const nums = [...ints].filter((x) => x >= lo && x <= hi);
  const len = a.maxLen ?? DEFAULT_LEN;
  const chars = a.chars ?? DEFAULT_CHARS;
  const texts = ["", chars[0], chars[chars.length - 1], chars.slice(0, 2), chars.slice(0, len), [...chars.slice(0, len)].reverse().join(""), chars[0].repeat(Math.min(3, len)), chars.slice(1, 4)];
  const pick = (k: number) => nums[(k * 7) % nums.length];
  const lists: Lit[][] = [[], [lo], [hi], [0], [pick(1), pick(2), pick(3)], [pick(3), pick(2), pick(1)], [pick(4), pick(4)], [lo, hi], [hi, lo, 0], nums.slice(0, len), nums.slice(-len).reverse()];
  const ok = (v: Lit) => checkArg(v, a, "x") === null;
  const uniq = (vs: Lit[]) => [...new Map(vs.filter(ok).map((v) => [litRepr(v), v])).values()];
  switch (a.type) {
    case "int":
      return uniq(nums);
    case "bool":
      return [true, false];
    case "str":
      return uniq(texts);
    case "list":
      return uniq(lists);
    case "strlist":
      return uniq([[], ...texts.filter(Boolean).map((t) => [t]), texts.filter(Boolean).slice(0, 3), [chars[0], chars[0]], texts.filter(Boolean).slice(0, len)]);
  }
}

/** Up to `cap` input tuples from the domain (every combination when there are few). */
export function domainSample(lv: TestLabLevelDef, cap = 300): Lit[][] {
  const per = lv.domain.args.map(sampleArg);
  let out: Lit[][] = [[]];
  for (const vs of per) out = out.flatMap((t) => vs.map((v) => [...t, v]));
  if (out.length <= cap) return out;
  const step = out.length / cap;
  return Array.from({ length: cap }, (_, k) => out[Math.floor(k * step)]);
}
