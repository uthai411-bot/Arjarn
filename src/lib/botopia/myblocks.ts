// Botopia — My Blocks: functions children make themselves (a name, up to 2 number inputs, an icon and
// a colour), kept in a personal library to reuse in later levels and in Creator Mode.
// Pure code (Node-importable for scripts/verify-botopia.mjs), so imports use ".ts".
//
// Fair play: dropping a saved block into a level copies its definition into the program, so its
// blocks count toward par like any other block. A saved block only fits levels whose palette offers
// every block and sensor it uses.

import type { Cond, Pal } from "./levels.ts";
import { ACTION_NAMES, COND_PY, PY_RESERVED, type Block, type Program, defsPython, fnDeps, isInnerName, parsePython, renameFn } from "./program.ts";
import { CHIP_IDS } from "./chips.ts";
import type { Lang } from "./world.ts";
import { RUDE_EN } from "../together/protocol.ts";

export interface MyBlock {
  id: string;
  /** the Python function name */
  name: string;
  icon: string;
  color: string;
  /** input names, e.g. ["times"] */
  params: string[];
  /** Python defs: the block itself plus any of the child's blocks it calls */
  code: string;
}

export type BlockLook = { icon: string; color: string };

export const MAX_MY_BLOCKS = 20;
/** The block every "fn" level starts with. Tutorials and hints call it "My Move". */
export const MY_MOVE = "my_move";
export const MY_MOVE_LOOK: BlockLook = { icon: "⭐", color: "#d6457a" };
export const BLOCK_ICONS = ["⭐", "🚀", "🦘", "🌀", "🔨", "🐢", "🐇", "🎯", "💎", "🌈", "🔥", "🍀"];
export const BLOCK_COLORS = ["#d6457a", "#e0662b", "#12a37f", "#2f6fe0", "#8e44ec", "#c99a00"];
/** Ready-made input names, so nobody has to type one on a tablet. */
export const PARAM_CHOICES = ["times", "steps", "size", "n"];

export const blockLabel = (name: string, lang: Lang = "en") => (name === MY_MOVE ? (lang === "th" ? "ท่าของฉัน" : "My Move") : name);
export const lookOf = (p: Program, name: string): BlockLook => p.look?.[name] ?? (name === MY_MOVE ? MY_MOVE_LOOK : { icon: "🧩", color: BLOCK_COLORS[0] });

/** What a child typed, as a function name: small letters, spaces become _. */
export const normName = (raw: string) => raw.trim().toLowerCase().replace(/\s+/g, "_");

// strong words are refused even inside a longer name; the rest only as a whole part of it
const RUDE_INSIDE = ["fuck", "shit", "bitch", "cunt", "asshole", "pussy"];

/** Why a block name can't be used (kid-friendly), or null when it is fine. */
export function checkBlockName(name: string, taken: string[] = [], lang: Lang = "en"): string | null {
  const th = lang === "th";
  if (name.length < 2 || name.length > 16) return th ? "ใช้ตัวอักษร 2 ถึง 16 ตัวนะ" : "Use 2 to 16 letters.";
  if (!/^[a-z]/.test(name)) return th ? "ขึ้นต้นชื่อด้วยตัวอักษรภาษาอังกฤษนะ" : "Start the name with a letter.";
  if (!/^[a-z][a-z0-9_]*$/.test(name)) return th ? "ใช้ได้แค่ตัวพิมพ์เล็ก ตัวเลข และ _ นะ" : "Use only small letters, numbers and _ .";
  const parts = name.split(/[_\d]+/);
  if (parts.some((w) => RUDE_EN.includes(w)) || RUDE_INSIDE.some((w) => name.includes(w))) return th ? "ลองตั้งชื่อที่น่ารักกว่านี้นะ 🙂" : "Let's pick a kinder name. 🙂";
  if (ACTION_NAMES.includes(name) || Object.values(COND_PY).includes(name)) return th ? `${name} เป็นคำสั่งของนาโนอยู่แล้ว` : `${name} is already one of Nano's commands.`;
  if (CHIP_IDS.includes(name)) return th ? `${name} เป็นชิปพลังอยู่แล้ว` : `${name} is already a power chip.`;
  if (PY_RESERVED.includes(name)) return th ? `${name} เป็นคำของ Python ลองเลือกชื่ออื่นนะ` : `${name} is a Python word. Pick another name.`;
  if (isInnerName(name)) return th ? `${name} เป็นคำพิเศษของ Botopia ลองเลือกชื่ออื่นนะ` : `${name} is a special word in Botopia. Pick another name.`;
  if (name === MY_MOVE || taken.includes(name)) return th ? `เธอมีบล็อกชื่อ ${name} อยู่แล้ว` : `You already have a block called ${name}.`;
  return null;
}

/** The library entry for one of the program's functions (with the blocks it calls). */
export function makeMyBlock(p: Program, name: string): Omit<MyBlock, "id"> {
  const look = lookOf(p, name);
  return { name, icon: look.icon, color: look.color, params: p.params?.[name] ?? [], code: defsPython(p, fnDeps(p, name)) };
}

/** A saved block as a program with only its functions (null if the saved code is broken). */
export function loadMyBlock(b: MyBlock): Program | null {
  try {
    const p = parsePython(b.code);
    if (!p.fns[b.name]) return null;
    p.look = { [b.name]: { icon: b.icon, color: b.color } };
    return p;
  } catch {
    return null;
  }
}

/** Which palette entries and sensors a program uses. */
export function needsOf(p: Program): { pal: Set<Pal>; conds: Set<Cond> } {
  const pal = new Set<Pal>();
  const conds = new Set<Cond>();
  const walk = (list: Block[]) =>
    list.forEach((b) => {
      if (b.k === "act") pal.add(b.c);
      else if (b.k === "count") pal.add("count");
      else if (b.k === "call") pal.add("fn");
      else if (b.k === "rep") {
        pal.add("rep");
        walk(b.body);
      } else if (b.k === "while") {
        const until = b.cond === "atFlag" && b.neg;
        pal.add(until ? "until" : "while");
        if (!until) conds.add(b.cond);
        walk(b.body);
      } else {
        pal.add(b.else ? "ifelse" : "if");
        conds.add(b.cond);
        walk(b.then);
        if (b.else) walk(b.else);
      }
    });
  walk(p.main);
  for (const body of Object.values(p.fns)) {
    pal.add("fn");
    walk(body);
  }
  return { pal, conds };
}

/** Can this level build the program? (an If fits an If / else palette, Repeat until fits Repeat while) */
export function fitsLevel(p: Program, palette: Pal[], conds: Cond[]): boolean {
  const need = needsOf(p);
  const ok = (x: Pal) => palette.includes(x) || (x === "if" && palette.includes("ifelse")) || (x === "until" && palette.includes("while"));
  return [...need.pal].every(ok) && [...need.conds].every((c) => conds.includes(c));
}

/**
 * Copy a saved block (and the blocks it calls) into a program. A function already there with the
 * same name is kept if it is the same or replaced if it is still empty; otherwise it is an error.
 */
export function addMyBlock(p: Program, b: MyBlock, lang: Lang = "en"): { prog: Program } | { error: string } {
  const lib = loadMyBlock(b);
  if (!lib) return { error: lang === "th" ? `อ่าน ${b.name} ไม่ได้แล้ว ลบออกจากบล็อกของฉันได้เลย` : `${b.name} can't be read any more. Delete it from My Blocks.` };
  const q: Program = JSON.parse(JSON.stringify(p));
  const py = (prog: Program, f: string) => defsPython(prog, [f]);
  for (const f of Object.keys(lib.fns)) {
    const have = q.fns[f];
    if (have && have.length && py(q, f) !== py(lib, f)) return { error: lang === "th" ? `โปรแกรมนี้มีบล็อกชื่อ ${blockLabel(f, lang)} ที่ไม่เหมือนกันอยู่แล้ว` : `This program already has a different block called ${blockLabel(f)}.` };
  }
  for (const [f, body] of Object.entries(lib.fns)) {
    if (q.fns[f]?.length) continue;
    q.fns[f] = body;
    const params = lib.params?.[f] ?? [];
    if (params.length) (q.params ??= {})[f] = params;
    else if (q.params) delete q.params[f];
    // calls already placed for an empty block of this name get one number per input
    const fit = (list: Block[]) =>
      list.forEach((b) => {
        if (b.k === "call" && b.f === f) {
          const args = params.map((_, k) => b.args?.[k] ?? 2);
          if (args.length) b.args = args;
          else delete b.args;
        }
        if (b.k === "rep" || b.k === "while") fit(b.body);
        if (b.k === "if") {
          fit(b.then);
          if (b.else) fit(b.else);
        }
      });
    fit(q.main);
    Object.values(q.fns).forEach(fit);
  }
  q.look = { ...q.look, ...lib.look };
  return { prog: q };
}

/** Is this block in the library already, exactly as it is? */
export const sameAsSaved = (lib: MyBlock[], b: Omit<MyBlock, "id">) =>
  lib.some((x) => x.name === b.name && x.code === b.code && x.icon === b.icon && x.color === b.color);

/** A saved block's code with one of its functions renamed (calls included). */
export function renameInCode(code: string, from: string, to: string): string {
  const p = renameFn(parsePython(code), from, to);
  return defsPython(p, Object.keys(p.fns));
}
