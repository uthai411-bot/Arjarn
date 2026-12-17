"use client";

// Little Bots block editor (ages 6-8): big picture blocks, almost no words. Tap a block in the
// palette to add it where the orange gap is, or drag it to any gap (drag program blocks to move
// them, or onto the bin to remove them). Repeat counts are dots. Tap a program block to pick it:
// then remove it, nudge it, change its dots or sensor. Step runs one block at a time, and on a
// Debug level the wrong block glows after one failed run (little.ts finds it).

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { CodeLevel, Cond, Pal } from "@/lib/botopia/levels";
import { type Block, type Program, countBlocks, emptyProgram, getBlock, getList, insertBlock, parsePython, removeBlock, updateBlock } from "@/lib/botopia/program";
import { type Bug, oneBlockBug } from "@/lib/botopia/little";
import { MY_MOVE } from "@/lib/botopia/myblocks";
import { sayAloud } from "@/lib/botopia/voice";
import { tx, useGameLang } from "@/lib/botopia/lang";
import { Dots, HearButton } from "./Little";

interface Props {
  level: CodeLevel;
  running: boolean;
  active: string | null;
  failPath: string | null;
  /** the last run failed (the Debug glow appears after one miss) */
  failed: boolean;
  onRun: (p: Program) => void;
  /** run one block at a time (not on swarm levels) */
  onStep?: (p: Program) => void;
  onStop: () => void;
  onEdit: () => void;
}

type PalBlock = Exclude<Pal, "while" | "ifelse" | "Z" | "count">;

/** Picture, colour, a short word, and what the voice says when the block is tapped. */
type Pair = { th: string; en: string };
const LOOK: Record<PalBlock, { bg: string; word: Pair; say: Pair }> = {
  F: { bg: "#3d6fe0", word: { th: "เดินหน้า", en: "Go" }, say: { th: "เดินหน้า", en: "Move forward" } },
  L: { bg: "#8e44ec", word: { th: "เลี้ยวซ้าย", en: "Left" }, say: { th: "เลี้ยวซ้าย", en: "Turn left" } },
  R: { bg: "#10a37f", word: { th: "เลี้ยวขวา", en: "Right" }, say: { th: "เลี้ยวขวา", en: "Turn right" } },
  J: { bg: "#ef7d14", word: { th: "กระโดด", en: "Jump" }, say: { th: "กระโดด", en: "Jump" } },
  M: { bg: "#8d6e63", word: { th: "ขุด", en: "Mine" }, say: { th: "ขุด", en: "Mine" } },
  rep: { bg: "#f0a020", word: { th: "ทำซ้ำ", en: "Repeat" }, say: { th: "ทำซ้ำ", en: "Repeat" } },
  until: { bg: "#e08a00", word: { th: "ถึงธง 🚩", en: "Till 🚩" }, say: { th: "ทำซ้ำจนถึงธง", en: "Repeat until the flag" } },
  if: { bg: "#16a2b8", word: { th: "ถ้า", en: "If" }, say: { th: "ถ้า", en: "If" } },
  fn: { bg: "#d6457a", word: { th: "ท่าของฉัน", en: "My Move" }, say: { th: "ท่าของฉัน", en: "My Move" } },
};

const COND_PIC: Record<string, string> = { rockAhead: "🪨", atFlag: "🚩" };
const COND_SAY: Record<string, Pair> = {
  rockAhead: { th: "ถ้ามีหิน", en: "If there is a rock" },
  atFlag: { th: "ถ้านาโนอยู่ที่ธง", en: "If Nano is at the flag" },
};

/** White line icons for the moves (arrows read better than letters for non-readers). */
function Icon({ p, size = 30 }: { p: PalBlock; size?: number }) {
  const line = { fill: "none", stroke: "white", strokeWidth: 3.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  const svg = (d: ReactNode) => (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      {d}
    </svg>
  );
  if (p === "F") return svg(<path {...line} d="M12 20V5M6 11l6-6 6 6" />);
  if (p === "L") return svg(<path {...line} d="M16 20v-7a5 5 0 0 0-5-5H5M9 4 5 8l4 4" />);
  if (p === "R") return svg(<path {...line} d="M8 20v-7a5 5 0 0 1 5-5h6M15 4l4 4-4 4" />);
  if (p === "J")
    return svg(
      <>
        <path {...line} d="M3 17c3-11 11-11 14-4M13 12l4 1 1-4" />
        <path {...line} d="M15 21h6v-4" />
      </>,
    );
  const emoji = p === "M" ? "⛏️" : p === "fn" ? "⭐" : p === "if" ? "❓" : "🔁";
  return (
    <span style={{ fontSize: size * 0.85 }} className="leading-none" aria-hidden>
      {emoji}
    </span>
  );
}

const palOf = (b: Block): PalBlock => (b.k === "act" ? (b.c as PalBlock) : b.k === "rep" ? "rep" : b.k === "while" ? "until" : b.k === "if" ? "if" : "fn");
const listOf = (path: string) => path.slice(0, path.lastIndexOf(":"));
const indexOf = (path: string) => Number(path.slice(path.lastIndexOf(":") + 1));

/** After removing the block at `from`, a list id that came after it in the same list shifts by one. */
function shiftList(list: string, from: string): string {
  const pre = `${listOf(from)}:`;
  if (!list.startsWith(pre)) return list;
  const m = /^(\d+)(.*)$/.exec(list.slice(pre.length));
  return m && Number(m[1]) > indexOf(from) ? `${pre}${Number(m[1]) - 1}${m[2]}` : list;
}

function starterProgram(level: CodeLevel): Program {
  try {
    return level.starter ? parsePython(level.starter) : emptyProgram();
  } catch {
    return emptyProgram();
  }
}

type Spot = { list: string; i: number };
type DragSrc = { pal: PalBlock } | { path: string };

export default function LittlePanel({ level, running, active, failPath, failed, onRun, onStep, onStop, onEdit }: Props) {
  const lang = useGameLang();
  const say = (p: PalBlock) => tx(lang, LOOK[p].say.th, LOOK[p].say.en);
  const [prog, setProg] = useState<Program>(() => starterProgram(level));
  const [cursor, setCursor] = useState<Spot>(() => ({ list: "m", i: starterProgram(level).main.length }));
  const [sel, setSel] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ src: DragSrc; x: number; y: number } | null>(null);
  const press = useRef<{ src: DragSrc; x: number; y: number; moved: boolean } | null>(null);
  // the click that ends a drag is not a tap
  const dragged = useRef(false);
  const conds: Cond[] = (level.conds ?? []).filter((c) => c === "rockAhead" || c === "atFlag");
  const hasFn = level.palette.includes("fn");
  const pal = level.palette.filter((p): p is PalBlock => p in LOOK);
  const blocks = countBlocks(prog);

  // the Debug glow: after one miss, the block that differs from the solution (if only one does)
  const [missed, setMissed] = useState(false);
  if (failed && !missed) setMissed(true);
  const solution = useMemo(() => {
    try {
      return parsePython(level.solution);
    } catch {
      return null;
    }
  }, [level.solution]);
  // memoised: a drag re-renders on every pointer move, and the diff grows with the program
  const bug: Bug | null = useMemo(() => (missed && level.tag === "Debug" && solution ? oneBlockBug(prog, solution) : null), [missed, level.tag, solution, prog]);

  const edit = (p: Program, c: Spot, pick: string | null = null) => {
    setProg(p);
    setCursor(c);
    setSel(pick);
    onEdit();
  };

  const make = (p: PalBlock): Block => {
    if (p === "rep") return { k: "rep", n: 3, body: [] };
    if (p === "until") return { k: "while", cond: "atFlag", neg: true, body: [] };
    if (p === "if") return { k: "if", cond: conds[0] ?? "rockAhead", neg: false, then: [], else: null };
    if (p === "fn") return { k: "call", f: MY_MOVE };
    return { k: "act", c: p };
  };

  /** My Move's definition exists as soon as it is used or something goes inside it. */
  const withFn = (p: Program, list: string, call = false) =>
    hasFn && !p.fns[MY_MOVE] && (call || list.startsWith(`f:${MY_MOVE}`)) ? { ...p, fns: { ...p.fns, [MY_MOVE]: [] } } : p;

  const addAt = (p: PalBlock, at: Spot) => {
    if (running) return;
    sayAloud(say(p));
    const base = withFn(prog, at.list, p === "fn");
    const spot = getList(base, at.list) ? at : { list: "m", i: base.main.length };
    const b = make(p);
    const next = insertBlock(base, spot.list, spot.i, b);
    const path = `${spot.list}:${spot.i}`;
    // a new loop or If puts the gap inside it, ready for the blocks that go in it
    if (b.k === "rep" || b.k === "while") edit(next, { list: `${path}/b`, i: 0 });
    else if (b.k === "if") edit(next, { list: `${path}/t`, i: 0 });
    else edit(next, { list: spot.list, i: spot.i + 1 });
  };

  const moveTo = (from: string, at: Spot) => {
    if (running || at.list === from || at.list.startsWith(`${from}/`)) return;
    const b = getBlock(prog, from);
    if (!b) return;
    let i = at.i;
    if (at.list === listOf(from) && indexOf(from) < at.i) i -= 1;
    const list = shiftList(at.list, from);
    const next = insertBlock(withFn(removeBlock(prog, from), list), list, i, b);
    edit(next, { list, i: i + 1 }, `${list}:${i}`);
  };

  const remove = (path: string) => !running && edit(removeBlock(prog, path), { list: listOf(path), i: indexOf(path) });
  const change = (path: string, fn: (b: Block) => void) => !running && edit(updateBlock(prog, path, fn), cursor, path);

  const reset = () => {
    const p = starterProgram(level);
    edit(p, { list: "m", i: p.main.length });
  };

  // ---------------------------------------------------------------- drag (mouse, pen and touch)

  const spotAt = (x: number, y: number): Spot | "bin" | null => {
    const el = document.elementFromPoint(x, y)?.closest("[data-drop]");
    const v = el?.getAttribute("data-drop");
    if (!v) return null;
    if (v === "bin") return "bin";
    const cut = v.lastIndexOf("|");
    return { list: v.slice(0, cut), i: Number(v.slice(cut + 1)) };
  };

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const p = press.current;
      if (!p) return;
      if (!p.moved && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 12) return;
      p.moved = true;
      setDrag({ src: p.src, x: e.clientX, y: e.clientY });
    };
    const up = (e: PointerEvent) => {
      const p = press.current;
      press.current = null;
      dragged.current = !!p?.moved;
      if (!p?.moved) return;
      setDrag(null);
      const to = spotAt(e.clientX, e.clientY);
      if (!to) return;
      if ("pal" in p.src) {
        if (to !== "bin") addAt(p.src.pal, to);
      } else if (to === "bin") remove(p.src.path);
      else moveTo(p.src.path, to);
    };
    const cancel = () => {
      press.current = null;
      setDrag(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
    };
  });

  const grab = (src: DragSrc) => (e: React.PointerEvent) => {
    if (running) return;
    dragged.current = false;
    press.current = { src, x: e.clientX, y: e.clientY, moved: false };
  };
  const tapped = () => !dragged.current;

  // ---------------------------------------------------------------- drawing

  const tile = (p: PalBlock, extra: ReactNode = null, small = false) => (
    <span className={`flex flex-col items-center justify-center gap-0.5 ${small ? "min-w-14" : "min-w-16"}`}>
      <Icon p={p} size={small ? 26 : 30} />
      {extra ?? <span className="text-[11px] font-extrabold leading-none text-white">{tx(lang, LOOK[p].word.th, LOOK[p].word.en)}</span>}
    </span>
  );

  const condFace = (c: Cond) => (
    <span className="flex items-center gap-0.5 text-xl leading-none" aria-hidden>
      ❓{COND_PIC[c]}
    </span>
  );

  /** a gap blocks can be dropped into; the orange one is where a tapped block goes */
  const gap = (list: string, i: number) => {
    const here = cursor.list === list && cursor.i === i;
    const missing = bug?.kind === "missing" && bug.path === `${list}:${i}`;
    return (
      <span
        key={`g${list}|${i}`}
        data-drop={`${list}|${i}`}
        className={`flex shrink-0 items-center justify-center self-stretch rounded-lg transition-all ${drag ? "min-h-14 w-10 border-2 border-dashed border-[#ff8a1f] bg-[#fff3e6]" : missing ? "w-12 animate-pulse border-4 border-dashed border-[#ffb020] bg-[#fff3c4]" : "w-2"}`}
        aria-hidden={!missing}
        aria-label={missing ? tx(lang, "ตรงนี้ขาดบล็อกอยู่", "A block is missing here") : undefined}
      >
        {missing && <span className="text-xl font-extrabold text-[#c07a00]">?</span>}
        {here && !drag && !missing && <span className="h-12 w-1.5 rounded-full bg-[#ff8a1f] shadow-[0_0_8px_#ff8a1f]" />}
      </span>
    );
  };

  const list = (items: Block[], id: string, hint: string) => (
    <div className="flex flex-wrap items-stretch gap-y-1.5">
      {items.map((b, i) => (
        <span key={`${id}:${i}`} className={`flex items-stretch ${b.k === "act" || b.k === "call" ? "" : "basis-full"}`}>
          {gap(id, i)}
          {block(b, `${id}:${i}`, id, i)}
        </span>
      ))}
      {gap(id, items.length)}
      <button
        type="button"
        data-drop={`${id}|${items.length}`}
        disabled={running}
        onClick={() => setCursor({ list: id, i: items.length })}
        className={`flex min-h-14 min-w-14 items-center justify-center rounded-xl border-4 border-dashed px-2 text-2xl font-extrabold ${
          cursor.list === id && cursor.i === items.length ? "border-[#ff8a1f] text-[#ff8a1f]" : "border-[#d5dde5] text-[#a7b3bf]"
        }`}
        aria-label={hint}
      >
        +
      </button>
    </div>
  );

  const block = (b: Block, path: string, listId: string, i: number) => {
    const p = palOf(b);
    const ring =
      active === path
        ? "ring-4 ring-[#ffd23f] scale-105"
        : bug && bug.kind !== "missing" && bug.path === path
          ? "ring-4 ring-[#ffb020] animate-pulse shadow-[0_0_18px_#ffb020]"
          : failPath === path
            ? "ring-4 ring-[#e5383b]"
            : sel === path
              ? "ring-4 ring-[#1d2a36]"
              : "";
    const face =
      b.k === "rep" ? (
        tile("rep", <Dots n={typeof b.n === "number" ? b.n : 3} size={7} />, true)
      ) : b.k === "while" ? (
        tile("until", null, true)
      ) : b.k === "if" ? (
        <span className="flex min-w-14 flex-col items-center justify-center">{condFace(b.cond)}</span>
      ) : (
        tile(p)
      );
    const head = (
      <button
        type="button"
        data-drop={`${listId}|${i}`}
        onPointerDown={grab({ path })}
        onClick={() => {
          if (!tapped()) return;
          setSel(sel === path ? null : path);
          setCursor({ list: listId, i: i + 1 });
          sayAloud(b.k === "if" ? tx(lang, COND_SAY[b.cond].th, COND_SAY[b.cond].en) : say(p));
        }}
        className={`flex min-h-14 touch-none items-center justify-center rounded-xl px-1.5 shadow-[0_3px_0_rgba(0,0,0,.25)] transition-transform ${ring}`}
        style={{ background: LOOK[p].bg }}
        aria-label={tx(lang, `บล็อก${say(p)}${bug?.path === path ? " (อันนี้ดูไม่ถูกนะ!)" : ""}`, `${say(p)} block${bug?.path === path ? " (this one looks wrong!)" : ""}`)}
        aria-pressed={sel === path}
      >
        {face}
      </button>
    );
    if (b.k === "act" || b.k === "call" || b.k === "count") return head;
    const inner = b.k === "if" ? b.then : b.body;
    return (
      <div className="flex flex-1 flex-col gap-1 rounded-2xl p-1.5" style={{ background: `${LOOK[p].bg}26`, border: `3px solid ${LOOK[p].bg}` }}>
        <div className="flex">{head}</div>
        <div className="pl-3">{list(inner, `${path}/${b.k === "if" ? "t" : "b"}`, tx(lang, "ใส่บล็อกข้างใน", "Put blocks inside"))}</div>
      </div>
    );
  };

  const selBlock = sel ? getBlock(prog, sel) : null;
  const tool = "flex h-12 min-w-12 items-center justify-center rounded-2xl bg-white px-3 text-xl font-extrabold text-[#1d2a36] shadow disabled:opacity-40";

  return (
    <div className="flex flex-1 shrink-0 flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <HearButton text={level.mission} label={tx(lang, "ภารกิจ", "Mission")} />
        <span className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 ${blocks > 0 && blocks <= level.par ? "bg-[#fff1c7]" : "bg-white"}`} aria-label={tx(lang, `${blocks} บล็อก ได้ดาวถ้าใช้ ${level.par} บล็อกหรือน้อยกว่า`, `${blocks} blocks, star with ${level.par} or fewer`)}>
          <span className="text-lg" aria-hidden>
            🧩
          </span>
          <Dots n={Math.min(blocks, 12)} max={level.par} color={blocks <= level.par ? "#ffb020" : "#e5383b"} empty="#e3e9ef" size={8} />
          {blocks > 0 && blocks <= level.par && <span className="text-lg text-[#ffb020]">★</span>}
        </span>
      </div>

      <div className="flex flex-wrap gap-2" aria-label={tx(lang, "บล็อก", "Blocks")}>
        {pal.map((p) => (
          <button
            key={p}
            type="button"
            disabled={running}
            onPointerDown={grab({ pal: p })}
            onClick={() => tapped() && addAt(p, cursor)}
            className="flex h-16 min-w-16 touch-none items-center justify-center rounded-2xl px-1 shadow-[0_4px_0_rgba(0,0,0,.25)] active:translate-y-0.5 disabled:opacity-50"
            style={{ background: LOOK[p].bg }}
            aria-label={say(p)}
          >
            {p === "if" ? (
              <span className="flex flex-col items-center gap-0.5">
                {condFace(conds[0] ?? "rockAhead")}
                <span className="text-[11px] font-extrabold leading-none text-white">{tx(lang, "ถ้า", "If")}</span>
              </span>
            ) : (
              tile(p)
            )}
          </button>
        ))}
      </div>

      <div className="min-h-28 flex-1 overflow-y-auto rounded-2xl bg-white p-2 shadow-inner" aria-label={tx(lang, "โปรแกรมของนาโน", "Nano's program")}>
        {hasFn && (
          <div className="mb-2 rounded-2xl p-1.5" style={{ background: "#d6457a1f", border: "3px dashed #d6457a" }}>
            <div className="mb-1 flex items-center gap-1 text-sm font-extrabold text-[#a3285a]">
              <span aria-hidden>⭐</span> {tx(lang, "ท่าของฉัน", "My Move")} =
            </div>
            {list(prog.fns[MY_MOVE] ?? [], `f:${MY_MOVE}`, tx(lang, "ใส่บล็อกในท่าของฉัน", "Put blocks in My Move"))}
          </div>
        )}
        {list(prog.main, "m", tx(lang, "เพิ่มบล็อกตรงนี้", "Add blocks here"))}
        {prog.main.length === 0 && <p className="mt-1 text-center text-sm font-bold text-[#8a97a4]">👆 {tx(lang, "แตะบล็อก หรือลากมาวางตรงนี้", "Tap a block or drag it here")}</p>}
      </div>

      {drag && (
        <div
          data-drop="bin"
          className={`flex min-h-14 items-center justify-center gap-2 rounded-2xl border-4 border-dashed text-2xl ${"path" in drag.src ? "border-[#e5383b] bg-[#fff0f0]" : "hidden"}`}
          aria-label={tx(lang, "วางตรงนี้เพื่อลบ", "Drop here to remove")}
        >
          🗑️
        </div>
      )}

      {selBlock && sel && !drag && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#eef2f6] p-2" aria-label={tx(lang, "เปลี่ยนบล็อกนี้", "Change this block")}>
          <button type="button" disabled={running || indexOf(sel) === 0} onClick={() => moveTo(sel, { list: listOf(sel), i: indexOf(sel) - 1 })} className={tool} aria-label={tx(lang, "ย้ายไปก่อนหน้า", "Move it earlier")}>
            ◀
          </button>
          <button
            type="button"
            disabled={running || indexOf(sel) >= (getList(prog, listOf(sel))?.length ?? 0) - 1}
            onClick={() => moveTo(sel, { list: listOf(sel), i: indexOf(sel) + 2 })}
            className={tool}
            aria-label={tx(lang, "ย้ายไปหลังจากนี้", "Move it later")}
          >
            ▶
          </button>
          {selBlock.k === "rep" && typeof selBlock.n === "number" && (
            <span className="flex items-center gap-1.5 rounded-2xl bg-[#f0a020] px-1.5 py-1">
              <button type="button" disabled={running || selBlock.n <= 2} onClick={() => change(sel, (x) => x.k === "rep" && typeof x.n === "number" && (x.n -= 1))} className={tool} aria-label={tx(lang, "ลดหนึ่งจุด", "One dot less")}>
                −
              </button>
              <Dots n={selBlock.n} max={10} size={10} />
              <button type="button" disabled={running || selBlock.n >= 10} onClick={() => change(sel, (x) => x.k === "rep" && typeof x.n === "number" && (x.n += 1))} className={tool} aria-label={tx(lang, "เพิ่มหนึ่งจุด", "One dot more")}>
                +
              </button>
            </span>
          )}
          {selBlock.k === "if" && conds.length > 1 && (
            <button
              type="button"
              disabled={running}
              onClick={() => change(sel, (x) => x.k === "if" && (x.cond = conds[(conds.indexOf(x.cond) + 1) % conds.length]))}
              className={tool}
              aria-label={tx(lang, "ตรวจอย่างอื่น", "Check something else")}
            >
              🔄 {COND_PIC[selBlock.cond]}
            </button>
          )}
          <button type="button" disabled={running} onClick={() => remove(sel)} className={`${tool} ml-auto text-[#8c1d1f]`} aria-label={tx(lang, "ลบบล็อกนี้", "Remove this block")}>
            🗑️
          </button>
        </div>
      )}

      <div className="flex gap-2">
        {running ? (
          <button type="button" onClick={onStop} className="min-h-14 flex-1 rounded-2xl bg-[#e5383b] px-4 text-xl font-extrabold text-white shadow-[0_4px_0_#a52628]">
            ■ {tx(lang, "หยุด", "Stop")}
          </button>
        ) : (
          <>
            <button type="button" onClick={() => onRun(prog)} className="min-h-14 flex-1 rounded-2xl bg-[#43c463] px-4 text-xl font-extrabold text-white shadow-[0_4px_0_#2c8c45] active:translate-y-0.5">
              ▶ {tx(lang, "เริ่ม", "Go")}
            </button>
            {onStep && (
              <button type="button" onClick={() => onStep(prog)} className="min-h-14 rounded-2xl bg-[#2f6fe0] px-4 text-xl font-extrabold text-white shadow-[0_4px_0_#1d4fb0] active:translate-y-0.5" aria-label={tx(lang, "ทีละก้าว: ทีละบล็อก", "Step: one block at a time")}>
              👣 {tx(lang, "ทีละก้าว", "Step")}
              </button>
            )}
          </>
        )}
        <button type="button" disabled={running} onClick={reset} className="min-h-14 min-w-14 rounded-2xl bg-white px-3 text-2xl font-extrabold text-[#6b7a88] shadow disabled:opacity-40" aria-label={level.starter ? tx(lang, "เริ่มใหม่", "Start again") : tx(lang, "ล้างทั้งหมด", "Clear")}>
          ↺
        </button>
      </div>

      {drag && (
        <div className="pointer-events-none fixed z-[70] -translate-x-1/2 -translate-y-1/2 rounded-2xl p-2 opacity-90 shadow-2xl" style={{ left: drag.x, top: drag.y, background: LOOK["pal" in drag.src ? drag.src.pal : palOf(getBlock(prog, drag.src.path) ?? make("F"))].bg }}>
          <Icon p={"pal" in drag.src ? drag.src.pal : palOf(getBlock(prog, drag.src.path) ?? make("F"))} />
        </div>
      )}
    </div>
  );
}
