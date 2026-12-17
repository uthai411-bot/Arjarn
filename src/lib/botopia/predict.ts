// Botopia — the "predict" level kind (PRIMM: Predict before Run). The child reads a program and
// predicts what it does; the true answer always comes from running the real simulators (sim.ts for
// block programs, py2.ts for Python and for the py2 reference of a text view), so answers can never
// drift from what the game shows. Pure code: scripts/verify-botopia.mjs imports it, so imports use ".ts".

import { type Dir, type MapSpec, type ParsedLevel, type PredictLevelDef, parseLevel } from "./levels.ts";
import { type Program, countBlocks, parsePython, pathLines } from "./program.ts";
import { parsePy2, runPy2 } from "./py2.ts";
import { type SimResult, runProgram } from "./sim.ts";

const DIR_LETTER = ["N", "E", "S", "W"] as const;

/** What can happen to Nano (choose questions on block / typed views), with a picture for Little Bots. */
export const OUTCOMES: Record<string, { text: string; th: string; icon: string }> = {
  win: { text: "Nano reaches the flag", th: "นาโนถึงธง", icon: "🏁" },
  fall: { text: "Nano falls into the water", th: "นาโนตกน้ำ", icon: "💦" },
  noflag: { text: "Nano stops before the flag", th: "นาโนหยุดก่อนถึงธง", icon: "✋" },
  tree: { text: "Nano bumps into a tree", th: "นาโนชนต้นไม้", icon: "🌳" },
  wall: { text: "Nano bumps into a wall", th: "นาโนชนกำแพง", icon: "🧱" },
  rock: { text: "Nano bumps into a rock", th: "นาโนชนหิน", icon: "🪨" },
  high: { text: "Nano is stuck below a high step", th: "นาโนติดอยู่ใต้ขั้นสูง", icon: "⛰️" },
  dark: { text: "Nano steps off the glowing path", th: "นาโนก้าวออกจากทางเรืองแสง", icon: "🌙" },
  nodig: { text: "Nano tries to mine, but no rock is there", th: "นาโนพยายามขุด แต่ไม่มีหิน", icon: "⛏️" },
  gears: { text: "Nano reaches the flag without every gear", th: "นาโนถึงธงแต่เก็บเฟืองไม่ครบ", icon: "⚙️" },
  loop: { text: "Nano never stops", th: "นาโนไม่หยุดเลย", icon: "♾️" },
};

/** The answer program of a level: what runs to find the true answer (and plays in a replay). */
export interface PredictSource {
  code: string;
  /** World 2 Python (paths "py:<line>") or a block program (block paths) */
  py2: boolean;
  /** true when this is the py2 reference rather than the program the child reads */
  isReference: boolean;
}

export function predictSource(lv: PredictLevelDef): PredictSource {
  if (lv.view === "text") return { code: lv.reference ?? "", py2: true, isReference: true };
  if (lv.view === "py2" && lv.ask === "table" && lv.reference) return { code: lv.reference, py2: true, isReference: true };
  return { code: lv.program, py2: lv.view === "py2", isReference: false };
}

/** Every map of a predict level, main map first. */
function predictSpecs(lv: PredictLevelDef): MapSpec[] {
  return [{ heights: lv.heights, objects: lv.objects, out: lv.out, vars: lv.vars }, ...(lv.tests ?? [])];
}

export function predictMaps(lv: PredictLevelDef): ParsedLevel[] {
  return predictSpecs(lv).map((m) => parseLevel({ ...m, buildHeight: lv.buildHeight, lineOnly: lv.lineOnly }));
}

/** A run on one map; World 2 Python may also stop with an error. */
export type PredictResult = SimResult & { error?: { message: string } };

/** Run code (the answer program, or a fixed copy for tap_lines) on every map. Throws on a parse error. */
export function runPredict(lv: PredictLevelDef, code: string, py2: boolean): PredictResult[] {
  if (py2) {
    const prog = parsePy2(code);
    return predictSpecs(lv).map((m) => runPy2(m, prog, { lineOnly: lv.lineOnly, buildHeight: lv.buildHeight }));
  }
  const prog = parsePython(code);
  return predictMaps(lv).map((m) => runProgram(m, prog));
}

/** Where Nano ends up after a run: the last step's tile, or the start if it never moved. */
function endOf(map: ParsedLevel, r: SimResult): { x: number; z: number; dir: Dir } {
  const last = r.steps[r.steps.length - 1]?.state;
  return last ? { x: last.x, z: last.z, dir: last.dir } : { x: map.nano.x, z: map.nano.z, dir: map.nano.dir };
}

const outcomeOf = (r: SimResult) => (r.win ? "win" : (r.reason ?? "noflag"));
const MOVING = ["move", "drop", "jump", "gear"];
/** Steps that are actions (every forward / turn / jump / mine / wait counts once; win and print don't). */
const actions = (r: SimResult) => r.steps.filter((s) => s.event !== "win" && s.event !== "print").length;
const tileKey = (x: number, z: number) => `${x},${z}`;

/** Candidate tiles for end_tile: the author's, or the end tile plus believable mistakes from Nano's path. */
function tileChoices(lv: PredictLevelDef, map: ParsedLevel, r: SimResult): string[] {
  if (lv.choices?.length) return lv.choices;
  const end = endOf(map, r);
  const DX = [0, 1, 0, -1];
  const DZ = [-1, 0, 1, 0];
  const far = { x: end.x + DX[end.dir], z: end.z + DZ[end.dir] };
  const path = r.steps.filter((s) => MOVING.includes(s.event)).map((s) => tileKey(s.state.x, s.state.z));
  const pool = [
    tileKey(end.x, end.z),
    // one step too far, stopping one step early, further back along the path, the start
    ...(far.x >= 0 && far.z >= 0 && far.x < map.w && far.z < map.d && map.h[far.z][far.x] > 0 ? [tileKey(far.x, far.z)] : []),
    ...path.reverse(),
    tileKey(map.nano.x, map.nano.z),
  ];
  const picked = [...new Set(pool)].slice(0, lv.little ? 3 : 4);
  // reading order (row by row), so the answer's letter says nothing
  return picked.sort((a, b) => {
    const [ax, az] = a.split(",").map(Number);
    const [bx, bz] = b.split(",").map(Number);
    return az - bz || ax - bx;
  });
}

export interface PredictTruth {
  /** the true answer in a canonical form (compare with predictRight) */
  value: string;
  /** answers to pick from (end_tile tiles, facing letters, choose choices), or null for typed answers */
  choices: string[] | null;
  /** table: every row of the trace (cells as printed) */
  rows: string[][];
  /** the answer program's run on every map (main map first) */
  results: PredictResult[];
  source: PredictSource;
}

/** Work out the true answer by running the level's answer program. Throws if the code doesn't parse. */
export function predictTruth(lv: PredictLevelDef): PredictTruth {
  const source = predictSource(lv);
  const results = runPredict(lv, source.code, source.py2);
  const r = results[0];
  const map = predictMaps(lv)[0];
  const end = endOf(map, r);
  const out = r.output ?? [];
  const base = { results, source, rows: [] as string[][], choices: null as string[] | null };
  switch (lv.ask) {
    case "end_tile":
      return { ...base, value: tileKey(end.x, end.z), choices: tileChoices(lv, map, r) };
    case "facing":
      return { ...base, value: DIR_LETTER[end.dir], choices: [...DIR_LETTER] };
    case "count": {
      const m = lv.metric ?? "moves";
      const n =
        m === "fails"
          ? results.filter((x) => !x.win).length
          : m === "gears"
            ? [...(r.steps[r.steps.length - 1]?.state.gears ?? 0).toString(2)].filter((b) => b === "1").length
            : m === "blocks"
              ? actions(r)
              : r.steps.filter((s) => MOVING.includes(s.event)).length;
      return { ...base, value: String(n) };
    }
    case "output":
      return { ...base, value: normOutput(out.join("\n")) };
    case "choose":
      return { ...base, value: source.py2 ? normOutput(out.join("\n")) : outcomeOf(r), choices: lv.choices ?? [] };
    case "table": {
      const rows = out.map((l) => l.trim().split(/\s+/));
      return { ...base, rows, value: rows.map((x) => x.join(" ")).join("\n") };
    }
    case "tap_lines":
      return { ...base, value: [...(lv.bugLines ?? [])].sort((a, b) => a - b).join(",") };
  }
}

/** Printed text compared fairly: no spaces at line ends, no blank lines before or after. */
export function normOutput(text: string): string {
  return text
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.trimEnd())
    .join("\n")
    .replace(/^\n+|\n+$/g, "");
}

/** Is the child's answer right? (choose: the picked choice's text; tap_lines: line numbers "2,5") */
export function predictRight(lv: PredictLevelDef, t: PredictTruth, given: string): boolean {
  if (lv.ask === "count") return given.trim() !== "" && Number(given) === Number(t.value);
  if (lv.ask === "output" || (lv.ask === "choose" && t.source.py2)) return normOutput(given) === t.value;
  return given === t.value;
}

/** Program text with the given lines (from 1) replaced by fixes, keeping each line's indentation. */
export function applyFixes(code: string, lines: number[], fixes: string[]): string {
  const out = code.split("\n");
  lines.forEach((n, i) => {
    const indent = /^\s*/.exec(out[n - 1] ?? "")?.[0] ?? "";
    out[n - 1] = indent + (fixes[i] ?? "").trim();
  });
  return out.join("\n");
}

/** Does a tap_lines program do the job? It must win every map and, with a reference, print the same. */
function passes(lv: PredictLevelDef, code: string, py2: boolean, refOut: string | null): boolean {
  try {
    const rs = runPredict(lv, code, py2);
    if (refOut !== null) return rs.every((r) => !r.error) && normOutput((rs[0].output ?? []).join("\n")) === refOut;
    return rs.every((r) => r.win);
  } catch {
    return false;
  }
}

/** The fixed program of a tap_lines level (shown and run once the child finds every wrong line). */
export const fixedProgram = (lv: PredictLevelDef) => applyFixes(lv.program, lv.bugLines ?? [], lv.fixes ?? []);

/** Block programs: which block path sits on which line (tap a block = tap its line). */
export function blockLines(code: string): Map<string, number> {
  return pathLines(parsePython(code));
}

/** The count stepper's top number (a count answer must fit it). */
export const COUNT_MAX = 99;

/** Code without its print lines and blank lines (a py2 tracing copy = the program plus prints). */
const withoutPrints = (code: string) =>
  code
    .split("\n")
    .map((l) => l.trimEnd())
    .filter((l) => l.trim() && !/^print\(/.test(l.trim()))
    .join("\n");

const ASKS = ["end_tile", "facing", "count", "output", "choose", "table", "tap_lines"];
const VIEWS = ["blocks", "typed", "py2", "text"];
const LANGS = ["pseudocode", "sql", "asm", "c", "js", "lambda", "shell", "java"];

/**
 * Every problem with a predict level, in words a level author can act on (empty = fine).
 * Map shape checks (one Nano, one flag, rows the same width) are done by the verifier's own checkMap.
 */
export function checkPredict(lv: PredictLevelDef): string[] {
  const bad: string[] = [];
  if (!VIEWS.includes(lv.view)) return [`unknown view "${lv.view}" (use ${VIEWS.join(", ")})`];
  if (!ASKS.includes(lv.ask)) return [`unknown ask "${lv.ask}" (use ${ASKS.join(", ")})`];
  if (!lv.program.trim()) return ["program is empty: there is nothing to predict"];
  const robot = lv.view === "blocks" || lv.view === "typed";
  // the program the child reads must be real code (text views are only read, so they can't be parsed)
  let prog: Program | null = null;
  try {
    if (robot) prog = parsePython(lv.program);
    else if (lv.view === "py2") parsePy2(lv.program);
  } catch (e) {
    return [`program does not parse: ${(e as Error).message}`];
  }
  if (prog && countBlocks(prog) === 0) return ["program has no blocks: there is nothing to predict"];
  if (lv.view === "text") {
    if (!lv.lang || !LANGS.includes(lv.lang)) bad.push(`text views need lang (one of ${LANGS.join(", ")})`);
    if (!lv.reference?.trim()) return [...bad, "text views need a py2 reference that computes the same thing"];
  } else if (lv.lang) bad.push("lang is only for text views");
  if (lv.reference !== undefined) {
    if (robot) bad.push("block / typed views run the program itself, so they don't take a reference");
    try {
      parsePy2(lv.reference);
    } catch (e) {
      return [...bad, `reference does not parse: ${(e as Error).message}`];
    }
  }
  if ((lv.tests?.length ?? 0) > 0 && !(lv.ask === "count" && lv.metric === "fails")) bad.push('extra test maps are only used by count questions with metric "fails"');

  let t: PredictTruth;
  try {
    t = predictTruth(lv);
  } catch (e) {
    return [...bad, `the answer program crashed: ${(e as Error).message}`];
  }
  const r = t.results[0];
  if (r.error) return [...bad, `the answer program stops with a Python error (${r.error.message}): a predict level needs a program that runs`];
  if (r.reason === "empty") return [...bad, "the answer program does nothing"];
  const out = r.output ?? [];
  const nChoices = lv.little ? 3 : 4;

  // a py2 program and its reference must agree (except a table, where the reference prints the trace)
  if (lv.view === "py2" && lv.reference && lv.ask !== "table") {
    const prog2 = runPredict(lv, lv.program, true)[0];
    if (normOutput((prog2.output ?? []).join("\n")) !== normOutput(out.join("\n"))) bad.push("program and reference print different things");
  }
  // a py2 tracing copy may only add print lines, so the table really traces the program the child reads
  if (lv.view === "py2" && lv.reference && lv.ask === "table" && withoutPrints(lv.reference) !== withoutPrints(lv.program))
    bad.push("a py2 table reference must be the program plus print lines (one print per table row)");
  if (lv.little && !["end_tile", "facing", "choose"].includes(lv.ask)) bad.push("Little Bots levels only ask end_tile, facing or choose (picture answers)");
  if (lv.little && lv.ask === "choose" && !robot) bad.push("Little Bots choose questions need a blocks or typed view (picture outcomes)");
  if (lv.choices && !["end_tile", "choose"].includes(lv.ask)) bad.push(`choices are not used by ${lv.ask} questions`);
  if (lv.metric && lv.ask !== "count") bad.push("metric is only for count questions");
  if (lv.table && lv.ask !== "table") bad.push("table is only for table questions");
  if ((lv.bugLines || lv.fixes) && lv.ask !== "tap_lines") bad.push("bugLines / fixes are only for tap_lines questions");
  const looping = r.reason === "loop";

  switch (lv.ask) {
    case "end_tile":
    case "facing": {
      if (looping) bad.push("Nano never stops, so there is no end to predict");
      if (!r.steps.some((s) => s.event !== "print" && s.event !== "win")) bad.push("Nano never moves: the answer is just the start");
      if (lv.ask === "facing" && !r.steps.some((s) => s.event === "turn")) bad.push("Nano never turns, so the answer is the way it starts");
      if (lv.ask === "end_tile") {
        const map = predictMaps(lv)[0];
        const cs = t.choices ?? [];
        if (cs.length < 2 || cs.length > nChoices) bad.push(`end_tile needs 2-${nChoices} tile choices, has ${cs.length}`);
        if (new Set(cs).size !== cs.length) bad.push("two tile choices are the same tile");
        for (const c of cs) {
          const m = /^(\d+),(\d+)$/.exec(c);
          if (!m || Number(m[1]) >= map.w || Number(m[2]) >= map.d) bad.push(`tile choice "${c}" is not "x,z" inside the map`);
        }
        const right = cs.filter((c) => c === t.value).length;
        if (right !== 1) bad.push(`tile choices must contain the end tile ${t.value} exactly once (found ${right})`);
        if (t.value === tileKey(map.nano.x, map.nano.z)) bad.push("Nano ends where it starts, so the question is a trick");
      }
      break;
    }
    case "count": {
      const m = lv.metric ?? "moves";
      if (!["moves", "blocks", "fails", "gears"].includes(m)) bad.push(`unknown metric "${m}"`);
      if (m === "fails") {
        if (!lv.tests?.length) bad.push('metric "fails" needs extra test maps (tests)');
      } else {
        if (looping) bad.push("Nano never stops, so the count never ends");
        if (Number(t.value) < 1) bad.push(`the answer is ${t.value}: count something that happens at least once`);
        if (m === "moves" && r.reason === "fall") bad.push('Nano falls into the water, so "how many squares" is unclear: use a run that stays on land');
      }
      if (Number(t.value) > COUNT_MAX) bad.push(`the answer is ${t.value}: the number stepper only goes up to ${COUNT_MAX}`);
      if (m === "blocks" && prog && Number(t.value) === countBlocks(prog) && /\b(for|while)\b/.test(lv.program))
        bad.push("with loops, the number of blocks that run should differ from the number of blocks shown");
      break;
    }
    case "output":
    case "table":
      if (robot) bad.push(`${lv.ask} questions need printed output: use a py2 or text view`);
      else if (!out.length) bad.push("the answer program prints nothing");
      if (looping) bad.push("the answer program never stops");
      if (lv.ask === "table") {
        const cols = lv.table?.cols ?? [];
        const fill = lv.table?.fill ?? [];
        if (!cols.length) bad.push("table questions need table.cols (one name per printed value)");
        t.rows.forEach((row, i) => row.length !== cols.length && bad.push(`printed row ${i} has ${row.length} values but the table has ${cols.length} columns`));
        if (!fill.length) bad.push("table.fill is empty: give the rows (from 0) the child fills in");
        for (const f of fill) if (!(f >= 0 && f < t.rows.length)) bad.push(`table.fill row ${f} is not one of the ${t.rows.length} printed rows`);
        if (new Set(fill).size !== fill.length) bad.push("table.fill lists a row twice");
      }
      break;
    case "choose": {
      const cs = lv.choices ?? [];
      if (cs.length < 2 || cs.length > nChoices) bad.push(`choose needs 2-${nChoices} choices, has ${cs.length}`);
      if (looping && t.source.py2) bad.push("the answer program never stops");
      if (!t.source.py2) for (const c of cs) if (!OUTCOMES[c]) bad.push(`choice "${c}" is not an outcome (use ${Object.keys(OUTCOMES).join(", ")})`);
      const norm = cs.map((c) => (t.source.py2 ? normOutput(c) : c));
      if (new Set(norm).size !== norm.length) bad.push("two choices are the same");
      const right = norm.filter((c) => c === t.value).length;
      if (right !== 1) bad.push(`choices must contain the true answer exactly once (found ${right}); it is ${JSON.stringify(t.value)}`);
      break;
    }
    case "tap_lines": {
      const lines = lv.bugLines ?? [];
      const fixes = lv.fixes ?? [];
      const src = lv.program.split("\n");
      if (lv.view === "text") {
        bad.push("tap_lines needs code that runs (blocks, typed or py2 view), so the fixes can be checked");
        break;
      }
      if (!lines.length) bad.push("tap_lines needs bugLines");
      if (fixes.length !== lines.length) bad.push(`bugLines has ${lines.length} lines but fixes has ${fixes.length}`);
      if (new Set(lines).size !== lines.length) bad.push("bugLines lists a line twice");
      for (const n of lines) if (!(n >= 1 && n <= src.length) || !src[n - 1].trim()) bad.push(`bug line ${n} is not a line of code`);
      if (prog) {
        const tappable = new Set(blockLines(lv.program).values());
        for (const n of lines) if (!tappable.has(n)) bad.push(`bug line ${n} is not a block the child can tap`);
      }
      if (bad.length) break;
      const py2 = lv.view === "py2";
      let refOut: string | null = null;
      if (lv.reference) refOut = normOutput((runPredict(lv, lv.reference, true)[0].output ?? []).join("\n"));
      fixes.forEach((f, i) => f.trim() === src[lines[i] - 1].trim() && bad.push(`the fix for line ${lines[i]} is the same as the line`));
      if (passes(lv, lv.program, py2, refOut)) bad.push("the program already works: there is no bug to find");
      if (!passes(lv, fixedProgram(lv), py2, refOut)) bad.push(`the fixed program still doesn't ${refOut !== null ? "print what the reference prints" : "win every map"}`);
      // every listed line must really be a bug: leaving any one of them unfixed still fails
      if (lines.length > 1)
        lines.forEach((n, i) => {
          const others = lines.filter((_, j) => j !== i);
          if (passes(lv, applyFixes(lv.program, others, fixes.filter((_, j) => j !== i)), py2, refOut)) bad.push(`line ${n} is not really a bug: the program works without fixing it`);
        });
      break;
    }
  }
  return bad;
}

/** A short summary of the true answer, for the verifier's report. */
export function describeTruth(lv: PredictLevelDef): string {
  const t = predictTruth(lv);
  const shown = t.value.length > 30 ? `${t.value.slice(0, 29)}…` : t.value;
  return `${lv.view} view, ${lv.ask}${lv.ask === "count" ? ` ${lv.metric ?? "moves"}` : ""} = ${JSON.stringify(shown)}${t.choices ? ` (${t.choices.length} choices)` : ""}${lv.little ? ", Little Bots" : ""}`;
}
