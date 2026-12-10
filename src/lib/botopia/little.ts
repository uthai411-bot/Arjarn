// Botopia — Little Bots mode (Grades 1-3, ages 6-8): the rules a `little: true` level must follow,
// and the one-block diff behind the Debug glow ("this block is the wrong one").
// Pure code, no browser APIs and no path aliases: scripts/verify-botopia.mjs imports it with Node.

import type { AiCard, Cond, LevelDef, Pal } from "./levels.ts";
import { type Block, type Program, countBlocks, parsePython } from "./program.ts";
import { MY_MOVE } from "./myblocks.ts";

/** Blocks a little level may offer: actions, Repeat (dots), Repeat until flag, If, My Move. */
export const LITTLE_PALETTE: Pal[] = ["F", "L", "R", "J", "M", "rep", "until", "if", "fn"];
/** Sensors a little If may use: the rock sensor, and the flag (Bug Detective Hall swaps them). */
export const LITTLE_CONDS: Cond[] = ["rockAhead", "atFlag"];
export const LITTLE_MAX_BLOCKS = 12;
export const LITTLE_MAX_REPEAT = 10;
export const LITTLE_MAX_MISSION = 120;
export const LITTLE_MAX_HINT = 70;

const EMOJI = /^[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}‍️⃣]+/u;

/** "🍎 red apple" -> { icon: "🍎", word: "red apple" } (picture labels: an emoji, then a word or two). */
export function pic(label: string): { icon: string; word: string } {
  const m = EMOJI.exec(label.trim());
  return m ? { icon: m[0], word: label.trim().slice(m[0].length).trim() } : { icon: "", word: label.trim() };
}

/** A picture label: starts with an emoji, then 1 or 2 words. */
export function isPicLabel(label: string): boolean {
  const { icon, word } = pic(label);
  const words = word.split(/\s+/).filter(Boolean).length;
  return !!icon && words >= 1 && words <= 2;
}

// ---------------------------------------------------------------- the Debug glow

/** One token per block (and one per end of a loop / If / My Move), in reading order. */
interface Tok {
  t: string;
  path: string;
  atom: boolean;
}

function tokens(p: Program): Tok[] {
  const out: Tok[] = [];
  const end = (path: string) => out.push({ t: "end", path, atom: false });
  const walk = (list: Block[], id: string) =>
    list.forEach((b, i) => {
      const path = `${id}:${i}`;
      if (b.k === "act") out.push({ t: b.c, path, atom: true });
      else if (b.k === "call") out.push({ t: `call ${b.f}(${(b.args ?? []).join(",")})`, path, atom: true });
      else if (b.k === "count") out.push({ t: b.zero ? "counter = 0" : "counter += 1", path, atom: true });
      else if (b.k === "rep") {
        out.push({ t: `rep ${b.n}`, path, atom: false });
        walk(b.body, `${path}/b`);
        end(path);
      } else if (b.k === "while") {
        out.push({ t: `while ${b.neg ? "not " : ""}${b.cond}`, path, atom: false });
        walk(b.body, `${path}/b`);
        end(path);
      } else {
        out.push({ t: `if ${b.neg ? "not " : ""}${b.cond}`, path, atom: false });
        walk(b.then, `${path}/t`);
        if (b.else) {
          out.push({ t: "else", path, atom: false });
          walk(b.else, `${path}/e`);
        }
        end(path);
      }
    });
  // an empty My Move (made by tapping inside it) is the same as no My Move
  for (const f of Object.keys(p.fns).sort().filter((f) => p.fns[f].length)) {
    out.push({ t: `def ${f}`, path: `f:${f}`, atom: false });
    walk(p.fns[f], `f:${f}`);
    end(`f:${f}`);
  }
  walk(p.main, "m");
  return out;
}

/**
 * How a program differs from the solution when exactly ONE block is wrong:
 *   wrong   a block that should be another one (action, dot count, loop kind or sensor)
 *   extra   a block that should not be there
 *   moved   a block in the wrong place
 *   missing a block is missing: `path` is "<list>:<index>", the gap where it belongs
 * `path` is a block path in `prog` (see program.ts). Null when the programs are equal or more
 * than one block differs.
 */
export interface Bug {
  kind: "wrong" | "extra" | "moved" | "missing";
  path: string;
}

export function oneBlockBug(prog: Program, solution: Program): Bug | null {
  const S = tokens(prog);
  const T = tokens(solution);
  const same = (a: Tok[], b: Tok[]) => a.length === b.length && a.every((x, i) => x.t === b[i].t);
  if (same(S, T)) return null;
  let p = 0;
  while (p < S.length && p < T.length && S[p].t === T[p].t) p++;
  let s = 0;
  while (s < S.length - p && s < T.length - p && S[S.length - 1 - s].t === T[T.length - 1 - s].t) s++;
  const mS = S.slice(p, S.length - s);
  const mT = T.slice(p, T.length - s);
  const head = (x: Tok) => !["end", "else"].includes(x.t) && !x.t.startsWith("def ");
  if (mS.length === 1 && mT.length === 1 && head(mS[0]) && head(mT[0]) && mS[0].atom === mT[0].atom) return { kind: "wrong", path: mS[0].path };
  if (mS.length === 1 && mT.length === 0 && mS[0].atom) return { kind: "extra", path: mS[0].path };
  // a missing block sits where the solution has it: everything before it is the same, so the
  // solution's path is also the gap's place in the child's program
  if (mS.length === 0 && mT.length === 1 && mT[0].atom) return { kind: "missing", path: mT[0].path };
  if (S.length === T.length)
    for (let i = 0; i < S.length; i++) {
      if (!S[i].atom) continue;
      const rest = S.filter((_, k) => k !== i);
      for (let j = 0; j < T.length; j++)
        if (T[j].t === S[i].t && same(rest, T.filter((_, k) => k !== j))) return { kind: "moved", path: S[i].path };
    }
  return null;
}

// ---------------------------------------------------------------- the rules

const BLOCK_PAL = (b: Block): Pal => (b.k === "act" ? b.c : b.k === "rep" ? "rep" : b.k === "call" ? "fn" : b.k === "while" ? "until" : "if");

/** Problems with one little program (solution or starter): size, dots, palette, sensors. */
function programProblems(src: string, what: string, palette: Pal[], conds: Cond[]): string[] {
  let prog: Program;
  try {
    prog = parsePython(src);
  } catch (e) {
    return [`${what} does not parse: ${(e as Error).message}`];
  }
  const out: string[] = [];
  const n = countBlocks(prog);
  if (n > LITTLE_MAX_BLOCKS) out.push(`${what} has ${n} blocks; little programs have at most ${LITTLE_MAX_BLOCKS}`);
  for (const f of Object.keys(prog.fns)) if (f !== MY_MOVE) out.push(`${what} defines ${f}(); little levels only have My Move (${MY_MOVE})`);
  if (Object.values(prog.params ?? {}).some((ps) => ps.length)) out.push(`${what} gives My Move inputs; little blocks take no inputs`);
  const walk = (list: Block[]) =>
    list.forEach((b) => {
      const p = BLOCK_PAL(b);
      if (!palette.includes(p)) out.push(`${what} uses "${p}" but the palette doesn't offer it`);
      if (b.k === "rep") {
        if (typeof b.n !== "number" || b.n < 2 || b.n > LITTLE_MAX_REPEAT) out.push(`${what} repeats ${b.n} times; little repeats show 2 to ${LITTLE_MAX_REPEAT} dots`);
        walk(b.body);
      } else if (b.k === "while") {
        if (b.cond !== "atFlag" || !b.neg) out.push(`${what} uses a "while" loop; little levels only have "repeat until flag"`);
        walk(b.body);
      } else if (b.k === "if") {
        if (b.else) out.push(`${what} uses If / else; little levels only have If`);
        if (b.neg) out.push(`${what} uses "if not"; little Ifs can't say not`);
        if (!conds.includes(b.cond)) out.push(`${what} senses "${b.cond}" but conds doesn't offer it`);
        walk(b.then);
        if (b.else) walk(b.else);
      }
    });
  walk(prog.main);
  Object.values(prog.fns).forEach(walk);
  return out;
}

function aiProblems(ai: AiCard): string[] {
  const out: string[] = [];
  if (ai.options.length < 2 || ai.options.length > 3) out.push(`the AI card has ${ai.options.length} options; little cards show 2 or 3 pictures`);
  ai.options.forEach((o, i) => !isPicLabel(o) && out.push(`AI option ${i + 1} "${o}" must be an emoji and one or two words`));
  if (ai.question.length > 90) out.push(`the AI question is ${ai.question.length} characters; keep it to 90 (it is read aloud)`);
  if (ai.body.length > 160) out.push(`the AI card body is ${ai.body.length} characters; keep it to 160`);
  for (const w of [ai.why, ...(ai.whyEach ?? [])]) if (w.length > 140) out.push(`an AI "why" is ${w.length} characters; keep it to 140`);
  return out;
}

/**
 * Everything that makes a level fit for 6-8 year olds who can't read much yet. Returns plain
 * messages (empty = fine). Kinds other than code / sort / train only get the text checks.
 */
export function littleProblems(lv: LevelDef): string[] {
  const out: string[] = [];
  if (lv.mission.length > LITTLE_MAX_MISSION) out.push(`mission is ${lv.mission.length} characters; little missions have at most ${LITTLE_MAX_MISSION}`);
  lv.hints.forEach((h, i) => h.length > LITTLE_MAX_HINT && out.push(`hint ${i + 1} is ${h.length} characters; little hints have at most ${LITTLE_MAX_HINT}`));
  if (lv.learn.length > 90) out.push(`"learn" is ${lv.learn.length} characters; keep it to 90`);
  out.push(...aiProblems(lv.ai));

  if (lv.kind === "code") {
    if (lv.python || lv.py2) out.push("little levels use picture blocks, not typed Python");
    for (const p of lv.palette) if (!LITTLE_PALETTE.includes(p)) out.push(`palette offers "${p}"; little palettes only have ${LITTLE_PALETTE.join(" ")}`);
    const conds = lv.conds ?? [];
    for (const c of conds) if (!LITTLE_CONDS.includes(c)) out.push(`conds offers "${c}"; little Ifs only sense ${LITTLE_CONDS.join(", ")}`);
    if (lv.palette.includes("if") && !conds.length) out.push("offers If but no sensor (conds)");
    if (lv.par > LITTLE_MAX_BLOCKS) out.push(`par is ${lv.par}; little programs have at most ${LITTLE_MAX_BLOCKS} blocks`);
    out.push(...programProblems(lv.solution, "solution", lv.palette, conds));
    if (lv.starter) out.push(...programProblems(lv.starter, "starter", lv.palette, conds));
    if (lv.tag === "Debug") {
      if (!lv.starter) out.push("Debug level without a starter program");
      else {
        try {
          if (!oneBlockBug(parsePython(lv.starter), parsePython(lv.solution))) out.push("Debug starter must have exactly ONE wrong block compared with the solution (wrong, extra, missing or moved)");
        } catch {
          // parse errors are reported above
        }
      }
    }
  } else if (lv.kind === "sort") {
    for (const f of lv.features) {
      if (f.min !== 0 || f.max !== 1 || f.step !== 1) out.push(`feature ${f.id} must be a 0/1 picture feature (min 0, max 1, step 1)`);
      if (!isPicLabel(f.label)) out.push(`feature ${f.id} label "${f.label}" must be an emoji and one or two words`);
    }
    for (const b of lv.baskets) if (!b.emoji) out.push(`basket ${b.id} needs an emoji`);
    if (lv.baskets.length > 3) out.push(`${lv.baskets.length} baskets; little sort labs have at most 3`);
    if (lv.items.length > 12) out.push(`${lv.items.length} items; little sort labs have at most 12`);
    if (lv.maxRules > 2) out.push(`maxRules is ${lv.maxRules}; little sort labs need at most 2 rules`);
    for (const it of lv.items) {
      if (!it.emoji) out.push(`item ${it.name} needs an emoji`);
      for (const [k, v] of Object.entries(it.f)) if (v !== 0 && v !== 1) out.push(`item ${it.name} has ${k}=${v}; picture features are 0 or 1`);
    }
    const yesNo = (r: { op: string; val: number }) => (r.op === ">" && r.val === 0) || (r.op === "<" && r.val === 1);
    for (const r of [...lv.solution.rules, ...(lv.starter?.rules ?? [])])
      if (!yesNo(r)) out.push(`rule "${r.feat} ${r.op} ${r.val}" can't be shown as a picture: use "> 0" (has it) or "< 1" (doesn't have it)`);
  } else if (lv.kind === "train") {
    if (!isPicLabel(lv.axes.x) || !isPicLabel(lv.axes.y)) out.push("axes must be picture labels (an emoji and one or two words)");
    if (lv.classes.length > 3) out.push(`${lv.classes.length} groups; little train labs have at most 3`);
    for (const c of lv.classes) if (!isPicLabel(c.label)) out.push(`group ${c.id} label "${c.label}" must be an emoji and one or two words`);
    if (lv.k > 3) out.push(`k is ${lv.k}; little train labs use k of 1 to 3`);
    if (lv.test.length > 8) out.push(`${lv.test.length} test items; little train labs have at most 8`);
    if (lv.maxAdd > 6) out.push(`maxAdd is ${lv.maxAdd}; little train labs need at most 6 new examples`);
    for (const p of [...lv.start, ...lv.test, ...(lv.exam ?? []), ...lv.solution.add])
      if (!Number.isInteger(p.x) || !Number.isInteger(p.y)) out.push(`point ${p.x},${p.y} must sit on whole numbers (the picture chart snaps to them)`);
  }
  return out;
}
