// Botopia — "project" levels: a small codebase of several files (a living codebase like Nano's Town).
// Pure code (no browser APIs), so scripts/verify-botopia.mjs can import it with Node; imports use ".ts".
//
// How a project runs (see ProjectSpec in levels.ts):
//   1. the files must read as Python (errors name the file and its line);
//   2. every def test_...() in the test files runs on its own, with all modules and test files loaded
//      (the entry file is not loaded), on the main map: it passes when it finishes without an error;
//   3. the child's own tests (spec.own) must exist, and with `catch` one must fail on the buggy code;
//   4. only when every test is green: modules + entry run on every map like a py2 program.
// Files are joined in load order into one program, so a later file sees every name of an earlier one
// (as if it did `from earlier import *`). Lines are mapped back to "file line" in every message.

import type { CodeLevelDef, ProjectFile, ProjectSpec } from "./levels.ts";
import { parsePy2, py2Options, runPy2, type Py2Program, type Py2Result } from "./py2.ts";
import { extraRules, py2Features } from "./rules.ts";
import { levelPy2 } from "./rules-py2.ts";
import { oracleExtras } from "./oracle.ts";

type Lang = "th" | "en";
/** Thai or English words for the messages below (English by default). */
const w = (lang: Lang | undefined, th: string, en: string) => (lang === "th" ? th : en);

export type ProjectLevel = CodeLevelDef & { project: ProjectSpec };

export const isProject = (lv: { project?: ProjectSpec }): lv is { project: ProjectSpec } => !!lv.project;

// ---------------------------------------------------------------- the editable files as one text

const MARK = /^# ==== (\S+) ====$/;
/** "# ==== stall.py ====" */
export const fileMark = (name: string) => `# ==== ${name} ====`;

/** The editable files as one text (level solutions, mustFail programs and drafts use this). */
export function joinFiles(files: Record<string, string>): string {
  return Object.entries(files)
    .map(([name, code]) => `${fileMark(name)}\n${code.replace(/\s+$/, "")}`)
    .join("\n\n");
}

/** Read a joined text back into files. Text before the first mark is ignored. */
export function splitFiles(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  let cur: string | null = null;
  let buf: string[] = [];
  const flush = () => {
    if (cur !== null) out[cur] = buf.join("\n").replace(/\s+$/, "");
  };
  for (const line of text.split(/\r?\n/)) {
    const m = MARK.exec(line);
    if (m) {
      flush();
      cur = m[1];
      buf = [];
    } else buf.push(line);
  }
  flush();
  return out;
}

/** Every file of the project, with the editable ones taken from `text` (files it leaves out keep their start). */
export function projectFiles(spec: ProjectSpec, text: string | null): ProjectFile[] {
  const edits = text === null ? {} : splitFiles(text);
  return spec.files.map((f) => (f.editable && edits[f.name] !== undefined ? { ...f, code: edits[f.name] } : f));
}

/** The starting editable files as one joined text. */
export const starterText = (spec: ProjectSpec) => joinFiles(Object.fromEntries(spec.files.filter((f) => f.editable).map((f) => [f.name, f.code])));

export const isTestFile = (name: string) => name.startsWith("test");

/** The test functions a file defines: top-level `def test_name():` */
export function testNames(code: string): string[] {
  return [...code.matchAll(/^def (test_[A-Za-z0-9_]*)\s*\(\s*\)\s*:/gm)].map((m) => m[1]);
}

// ---------------------------------------------------------------- one program, lines mapped back

export interface Part {
  name: string;
  /** first line of the file in the joined program (from 1) */
  start: number;
  count: number;
}
export interface Bundle {
  src: string;
  parts: Part[];
}

export function bundle(files: Array<{ name: string; code: string }>): Bundle {
  const parts: Part[] = [];
  const chunks: string[] = [];
  let line = 1;
  for (const f of files) {
    const code = f.code.replace(/\s+$/, "");
    const count = code.split("\n").length;
    parts.push({ name: f.name, start: line, count });
    chunks.push(code);
    line += count + 1; // one blank line between files
  }
  return { src: chunks.join("\n\n"), parts };
}

/** Which file (and which line in it) a line of the joined program came from. */
export function whereIs(parts: Part[], line: number): { file: string; line: number } | null {
  for (const p of parts) if (line >= p.start && line < p.start + p.count) return { file: p.name, line: line - p.start + 1 };
  return null;
}

/** "Line 14: ..." becomes "stall.py line 3: ..." */
export function fixLines(parts: Part[], msg: string): string {
  return msg.replace(/\bLine (\d+)/g, (all, n: string) => {
    const w = whereIs(parts, Number(n));
    return w ? `${w.file} line ${w.line}` : all;
  });
}

// ---------------------------------------------------------------- checking a project

export interface TestResult {
  name: string;
  file: string;
  pass: boolean;
  message: string;
  /** a test the child wrote */
  own?: boolean;
}

export interface ProjectReport {
  /** a file that doesn't read as Python */
  error?: { file: string; line: number; message: string };
  tests: TestResult[];
  /** tests that must be there but were deleted */
  missing: string[];
  /** what is still wrong with the child's own tests (null = fine or not needed) */
  ownProblem: string | null;
  /** map results (null when the tests are not all green yet, or there is a file error) */
  maps: Py2Result[] | null;
  /** the joined modules + entry the maps run (its parts map failPath lines to files) */
  run: Bundle | null;
  prog: Py2Program | null;
  /** lines of code in the editable non-test files (the par measure) */
  lines: number;
  /** an extra rule (backpack, open check) that still stops the win */
  why: string | null;
  win: boolean;
}

const runOpts = (lv: CodeLevelDef) => ({
  lineOnly: lv.lineOnly,
  buildHeight: lv.buildHeight,
  ban: lv.py2Ban,
  limits: lv.py2Limits,
  extra: oracleExtras(lv.oracle),
  gearsOptional: lv.gearsOptional,
});

/** Run one test function: it passes when the program finishes with no Python error and no safety stop. */
function runTest(lv: CodeLevelDef, files: ProjectFile[], name: string, lang?: Lang): { pass: boolean; message: string } {
  const b = bundle([...files, { name: "(test runner)", code: `${name}()` }]);
  let prog: Py2Program;
  try {
    prog = parsePy2(b.src, py2Options(lv));
  } catch (e) {
    return { pass: false, message: fixLines(b.parts, (e as Error).message) };
  }
  const r = runPy2({ heights: lv.heights, objects: lv.objects, vars: lv.vars }, prog, runOpts(lv));
  if (r.error) {
    const m = /^Line (\d+): ([\s\S]*)$/.exec(r.error.message);
    const w = m ? whereIs(b.parts, Number(m[1])) : null;
    const what = m ? m[2] : r.error.message;
    if (w?.file === "(test runner)") return { pass: false, message: what };
    return { pass: false, message: w ? `${what} (${w.file} line ${w.line})` : what };
  }
  if (r.reason === "loop") return { pass: false, message: w(lang, "ยังไม่จบสักที: อาจเป็นลูปที่ไม่มีวันจบ หรือมีงานมากเกินเวลาของนาโน", "It never finished: a loop that never ends, or too much work for Nano's time limit.") };
  if ((r.reason && !["noflag", "output", "gears"].includes(r.reason)) || r.steps.some((s) => s.event !== "print"))
    return { pass: false, message: w(lang, "เทสต์และโมดูลห้ามสั่งนาโนเดิน มีแค่ไฟล์เริ่มต้นที่ควบคุมนาโน", "Tests and modules must not move Nano: only the entry file drives Nano.") };
  return { pass: true, message: w(lang, "ผ่านแล้ว", "passed") };
}

/** Check a project: `text` holds the editable files joined (null = the starting code). */
export function checkProject(lv: ProjectLevel, text: string | null, opts: { maps?: boolean; lang?: Lang } = {}): ProjectReport {
  const spec = lv.project;
  const files = projectFiles(spec, text);
  const base: ProjectReport = { tests: [], missing: [], ownProblem: null, maps: null, run: null, prog: null, lines: 0, why: null, win: false };
  // 1. the files read as Python (all together, so a test may use a teammate's class); errors name the file
  const all = bundle(files);
  try {
    parsePy2(all.src, py2Options(lv));
  } catch (e) {
    const m = /^Line (\d+): ([\s\S]*)$/.exec((e as Error).message);
    const w = m ? whereIs(all.parts, Number(m[1])) : null;
    const file = w?.file ?? files[0].name;
    const line = w?.line ?? 1;
    return { ...base, error: { file, line, message: `${file} line ${line}: ${m ? m[2] : (e as Error).message}` } };
  }
  // the par measure: lines of code in the editable modules (counted the same way as py2 levels)
  let lines = 0;
  for (const f of files)
    if (f.editable && !isTestFile(f.name))
      try {
        lines += parsePy2(f.code, { uni: true }).lines;
      } catch {
        lines += f.code.split("\n").filter((l) => l.trim() && !l.trim().startsWith("#")).length;
      }
  base.lines = lines;
  // 2. the tests
  const modules = files.filter((f) => f.name !== spec.entry && !isTestFile(f.name));
  const testFiles = files.filter((f) => isTestFile(f.name));
  const loaded = [...modules, ...testFiles];
  const startNames = new Set(spec.files.filter((f) => isTestFile(f.name)).flatMap((f) => testNames(f.code)));
  const ownFile = spec.own?.file;
  const tests: TestResult[] = [];
  for (const f of testFiles)
    for (const name of testNames(f.code)) {
      const r = runTest(lv, loaded, name, opts.lang);
      tests.push({ name, file: f.name, ...r, ...(f.name === ownFile && !startNames.has(name) ? { own: true } : {}) });
    }
  const have = new Set(tests.map((t) => t.name));
  const missing = [...startNames].filter((n) => !have.has(n));
  // 3. the child's own tests
  let ownProblem: string | null = null;
  if (spec.own) {
    const own = tests.filter((t) => t.own);
    const need = spec.own.min - own.length;
    if (need > 0) ownProblem = w(opts.lang, `เขียนเทสต์ของเธอเองเพิ่มอีก ${need} อันใน ${spec.own.file}: def test_something(): พร้อม assert ข้างใน`, `Write ${need} more test${need > 1 ? "s" : ""} of your own in ${spec.own.file}: def test_something(): with an assert inside.`);
    else if (spec.own.catch && own.every((t) => t.pass)) {
      const buggy = loaded.map((f) => (spec.own!.catch![f.name] !== undefined ? { ...f, code: spec.own!.catch![f.name] } : f));
      const caught = own.some((t) => !runTest(lv, buggy, t.name, opts.lang).pass);
      if (!caught) ownProblem = w(opts.lang, "เทสต์ใหม่ของเธอผ่านบนเวอร์ชันที่มีบั๊กด้วย เลยจับบั๊กที่แจ้งมาไม่ได้ ลองเขียนเทสต์ที่ไม่ผ่านบนโค้ดเก่าดู", "Your new tests also pass on the buggy version, so they would not catch the reported bug. Write a test that fails on the old code.");
    }
  }
  const green = tests.length > 0 && tests.every((t) => t.pass) && !missing.length && !ownProblem;
  const out: ProjectReport = { ...base, tests, missing, ownProblem };
  if (!green || opts.maps === false) return out;
  // 4. the maps
  const entry = files.find((f) => f.name === spec.entry);
  const run = bundle([...modules, ...(entry ? [entry] : [])]);
  let prog: Py2Program;
  try {
    prog = parsePy2(run.src, py2Options(lv));
  } catch (e) {
    return { ...out, error: { file: spec.entry, line: 1, message: fixLines(run.parts, (e as Error).message) } };
  }
  const maps = levelPy2(lv, prog).map((r) => ({ ...r, message: fixLines(run.parts, r.message) }));
  const why = maps.every((r) => r.win) ? extraRules(lv, lines, py2Features(prog)) : null;
  return { ...out, maps, run, prog, why, win: maps.every((r) => r.win) && why === null };
}

/** Does this joined text win the project level? */
export const projectWins = (lv: ProjectLevel, text: string | null) => checkProject(lv, text).win;
