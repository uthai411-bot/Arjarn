"use client";

// Block editor for Nano's programs: actions, Repeat, Repeat until / while, If / else and functions:
// "My Move" plus the child's own named blocks (with number inputs), which can be saved to and
// copied from the My Blocks library. Tap a block to put the orange cursor after it; tap "+ inside"
// to add blocks into a loop or an If. New loops and Ifs put the cursor inside them straight away.

import { useState } from "react";
import { CMD_LABEL, COND_LABEL, type Cmd, type CodeLevel, type Cond, type Pal } from "@/lib/botopia/levels";
import {
  type Block,
  type Program,
  countBlocks,
  emptyProgram,
  getList,
  insertBlock,
  parsePython,
  removeBlock,
  removeFn,
  toPython,
  updateBlock,
} from "@/lib/botopia/program";
import { type Chip, TIER_STYLE, chipById, energyOf, withChips } from "@/lib/botopia/chips";
import { type MyBlock, MY_MOVE, addMyBlock, blockLabel, fitsLevel, loadMyBlock, lookOf } from "@/lib/botopia/myblocks";
import { ChipButton, ChipCard } from "./Chips";
import { NewBlockForm } from "./MyBlocks";
import { type Lang, tx, useGameLang } from "@/lib/botopia/lang";

export const FN_NAME = MY_MOVE;

const CMD_PAIR: Record<Cmd, { th: string; en: string }> = {
  F: { th: "เดินหน้า", en: CMD_LABEL.F },
  L: { th: "เลี้ยวซ้าย", en: CMD_LABEL.L },
  R: { th: "เลี้ยวขวา", en: CMD_LABEL.R },
  J: { th: "กระโดด", en: CMD_LABEL.J },
  M: { th: "ขุด", en: CMD_LABEL.M },
  Z: { th: "รอ", en: CMD_LABEL.Z },
};
const COND_PAIR: Record<Cond, { th: string; en: string }> = {
  pathAhead: { th: "มีทางข้างหน้า", en: COND_LABEL.pathAhead },
  pathLeft: { th: "มีทางทางซ้าย", en: COND_LABEL.pathLeft },
  pathRight: { th: "มีทางทางขวา", en: COND_LABEL.pathRight },
  rockAhead: { th: "มีหินข้างหน้า", en: COND_LABEL.rockAhead },
  atFlag: { th: "ถึงธงแล้ว", en: COND_LABEL.atFlag },
};
/** a command's label in the child's language */
export const cmdLabel = (lang: Lang, c: Cmd) => CMD_PAIR[c][lang === "th" ? "th" : "en"];
/** a sensor's label in the child's language */
export const condLabel = (lang: Lang, c: Cond) => COND_PAIR[c][lang === "th" ? "th" : "en"];

export const ACT_STYLE: Record<Cmd, { bg: string; icon: string }> = {
  F: { bg: "#3d6fe0", icon: "↑" },
  L: { bg: "#7c4dff", icon: "↺" },
  R: { bg: "#7c4dff", icon: "↻" },
  J: { bg: "#ef7d14", icon: "⤴" },
  M: { bg: "#8d6e63", icon: "⛏" },
  Z: { bg: "#5b6b7a", icon: "⏸" },
};
export const LOOP_BG = "#f0a020";
export const IF_BG = "#16a2b8";
const FN_BG = "#d6457a";
const COUNT_BG = "#2f9e8f";

interface Props {
  level: CodeLevel;
  running: boolean;
  active: string | null;
  failPath: string | null;
  onRun: (p: Program) => void;
  onStop: () => void;
  onEdit: () => void;
  fast: boolean;
  setFast: (f: boolean) => void;
  /** Arena mode: Power Chips to equip, the battery limit and the rival's energy. */
  arena?: { chips: Chip[]; battery: number; rival: number };
  /** Creator Mode: there is no par yet (the creator's own block count becomes the par). */
  noPar?: boolean;
  /** Team Island: told about every change (to share it with a teammate), and the Run button's text */
  onChange?: (p: Program) => void;
  runLabel?: string;
  /** Team Island: the program to start with (kept when switching robots) */
  initial?: Program;
  /** Team Island: which robot this program drives (default Nano) */
  bot?: string;
  /** the child's saved blocks: a drawer offers them on levels with functions */
  myBlocks?: MyBlock[];
  /** Step: run one block at a time (island levels) */
  onStep?: (p: Program) => void;
  /** Family levels with a backpack rule: the most blocks a winning program may have */
  backpack?: number | null;
}

/** The function a block path belongs to ("f:hop:0/b:1" -> "hop"), or null in the main program. */
const fnOf = (path: string) => (path.startsWith("f:") ? path.slice(2).split(/[:/]/)[0] : null);

function starterProgram(level: CodeLevel): Program {
  if (!level.starter) return emptyProgram();
  try {
    return parsePython(level.starter);
  } catch {
    return emptyProgram();
  }
}

export default function CodePanel({ level, running, active, failPath, onRun, onStop, onEdit, fast, setFast, arena, noPar, onChange, runLabel, initial, bot = "Nano", myBlocks = [], onStep, backpack = null }: Props) {
  const lang = useGameLang();
  const [prog, setProg] = useState<Program>(() => initial ?? starterProgram(level));
  const [cursor, setCursor] = useState<{ list: string; i: number }>(() => ({ list: "m", i: (initial ?? starterProgram(level)).main.length }));
  const [showPy, setShowPy] = useState(false);
  const conds = level.conds ?? [];
  const hasFn = level.palette.includes("fn");
  const blocks = countBlocks(prog);
  const parOk = blocks > 0 && blocks <= level.par;
  const energy = arena ? energyOf(prog) : 0;
  const overload = !!arena && energy > arena.battery;
  const [peek, setPeek] = useState<Chip | null>(null);
  // the child's own blocks: My Move first (on "fn" levels), then the ones they made
  const fnNames = [...(hasFn ? [FN_NAME] : []), ...Object.keys(prog.fns).filter((f) => f !== FN_NAME)];
  const [making, setMaking] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [note, setNote] = useState("");
  const [confirmDel, setConfirmDel] = useState<string | null>(null);

  const edit = (p: Program, c: { list: string; i: number }) => {
    setProg(p);
    setCursor(c);
    setNote("");
    setConfirmDel(null);
    onEdit();
    onChange?.(p);
  };

  const make = (p: Pal): Block | null => {
    const firstCond: Cond = conds.find((c) => c !== "atFlag") ?? "pathAhead";
    switch (p) {
      case "rep":
        return { k: "rep", n: 3, body: [] };
      case "until":
        return { k: "while", cond: "atFlag", neg: true, body: [] };
      case "while":
        return { k: "while", cond: firstCond, neg: false, body: [] };
      case "if":
        return { k: "if", cond: firstCond, neg: false, then: [], else: null };
      case "ifelse":
        return { k: "if", cond: firstCond, neg: false, then: [], else: [] };
      case "fn":
        return callTo(FN_NAME);
      case "count":
        return { k: "count" };
      default:
        return { k: "act", c: p };
    }
  };

  /** a call to one of the child's blocks, with a starting number for each input */
  const callTo = (f: string): Block => {
    const params = prog.params?.[f] ?? [];
    return params.length ? { k: "call", f, args: params.map(() => 2) } : { k: "call", f };
  };

  const add = (p: Pal | Chip | { fn: string }) => {
    if (running) return;
    const b: Block | null = typeof p !== "object" ? make(p) : "fn" in p ? callTo(p.fn) : { k: "call", f: p.id };
    if (!b) return;
    let base = prog;
    // My Move exists as soon as it is used or something is added inside it
    if (((b.k === "call" && b.f === FN_NAME) || cursor.list === `f:${FN_NAME}`) && hasFn && !base.fns[FN_NAME])
      base = { ...base, fns: { ...base.fns, [FN_NAME]: [] } };
    // a cursor inside a list that no longer exists falls back to the end of main
    const list = getList(base, cursor.list) ? cursor : { list: "m", i: base.main.length };
    const next = insertBlock(base, list.list, list.i, b);
    const path = `${list.list}:${list.i}`;
    if (b.k === "rep" || b.k === "while") edit(next, { list: `${path}/b`, i: 0 });
    else if (b.k === "if") edit(next, { list: `${path}/t`, i: 0 });
    else edit(next, { list: list.list, i: list.i + 1 });
  };

  const del = (path: string) => {
    if (running) return;
    const cut = path.lastIndexOf(":");
    edit(removeBlock(prog, path), { list: path.slice(0, cut), i: Number(path.slice(cut + 1)) });
  };

  const change = (path: string, fn: (b: Block) => void) => !running && edit(updateBlock(prog, path, fn), cursor);

  const clear = () => {
    const p = starterProgram(level);
    edit(p, { list: "m", i: p.main.length });
  };

  const makeBlock = (name: string, params: string[], look: { icon: string; color: string }) => {
    const next: Program = {
      ...prog,
      fns: { ...prog.fns, [name]: [] },
      params: params.length ? { ...prog.params, [name]: params } : prog.params,
      look: { ...prog.look, [name]: look },
    };
    setMaking(false);
    edit(next, { list: `f:${name}`, i: 0 });
  };

  const deleteBlock = (name: string) => {
    if (running) return;
    if (confirmDel !== name) return setConfirmDel(name);
    const next = removeFn(prog, name);
    edit(next, { list: "m", i: next.main.length });
  };

  const dropSaved = (b: MyBlock) => {
    if (running) return;
    const r = addMyBlock(prog, b, lang);
    if ("error" in r) return setNote(r.error);
    setDrawer(false);
    edit(r.prog, cursor);
    setNote(tx(lang, `${b.icon} ${blockLabel(b.name, lang)} พร้อมแล้ว แตะปุ่มของมันด้านบนเพื่อใช้ได้เลย`, `${b.icon} ${blockLabel(b.name)} is ready. Tap its button above to use it.`));
  };

  /** − number + stepper (stops taps from moving the cursor) */
  const stepper = (v: number, min: number, max: number, set: (n: number) => void, what: string) => (
    <>
      <button
        type="button"
        disabled={running || v <= min}
        onClick={(e) => {
          e.stopPropagation();
          set(Math.max(min, v - 1));
        }}
        className="h-11 w-11 rounded-md bg-white/30 text-lg font-extrabold disabled:opacity-40"
        aria-label={tx(lang, `ลด${what}`, `Fewer ${what}`)}
      >
        −
      </button>
      <span className="min-w-6 rounded-md bg-white px-1.5 text-center text-[#1d2a36]">{v}</span>
      <button
        type="button"
        disabled={running || v >= max}
        onClick={(e) => {
          e.stopPropagation();
          set(Math.min(max, v + 1));
        }}
        className="h-11 w-11 rounded-md bg-white/30 text-lg font-extrabold disabled:opacity-40"
        aria-label={tx(lang, `เพิ่ม${what}`, `More ${what}`)}
      >
        +
      </button>
    </>
  );

  /**
   * A number or, inside a block with inputs, one of its inputs. Tapping an input's name uses it;
   * tapping it again goes back to a number.
   */
  const valuePicker = (path: string, v: number | string, min: number, set: (x: Block, v: number | string) => void, what: string) => {
    const inputs = prog.params?.[fnOf(path) ?? ""] ?? [];
    const put = (val: number | string) => change(path, (x) => set(x, val));
    return (
      <>
        {typeof v === "number" && stepper(v, min, 12, put, what)}
        {inputs.map((p) => (
          <button
            key={p}
            type="button"
            disabled={running}
            onClick={(e) => {
              e.stopPropagation();
              put(v === p ? 3 : p);
            }}
            className={`min-h-11 rounded-md px-2 text-sm font-extrabold ${v === p ? "bg-white text-[#5530c4]" : "bg-white/25 text-white"}`}
            aria-pressed={v === p}
            aria-label={v === p ? tx(lang, `ใช้ตัวเลขแทน ${p}`, `Use a number instead of ${p}`) : tx(lang, `ใช้ช่องรับค่า ${p}`, `Use the input ${p}`)}
          >
            🔢 {p}
          </button>
        ))}
      </>
    );
  };

  const paletteLabel = (p: Pal): { text: string; icon: string; bg: string } => {
    if (p === "rep") return { text: tx(lang, "ทำซ้ำ", "Repeat"), icon: "🔁", bg: LOOP_BG };
    if (p === "until") return { text: tx(lang, "ทำซ้ำจนถึงธง", "Repeat until flag"), icon: "🔁", bg: LOOP_BG };
    if (p === "while") return { text: tx(lang, "ทำซ้ำขณะที่", "Repeat while"), icon: "🔁", bg: LOOP_BG };
    if (p === "if") return { text: tx(lang, "ถ้า", "If"), icon: "❓", bg: IF_BG };
    if (p === "ifelse") return { text: tx(lang, "ถ้า / ไม่งั้น", "If / else"), icon: "❓", bg: IF_BG };
    if (p === "fn") return { text: tx(lang, "ทำท่าของฉัน", "Do My Move"), icon: lookOf(prog, FN_NAME).icon, bg: lookOf(prog, FN_NAME).color };
    if (p === "count") return { text: tx(lang, "เพิ่มตัวนับ 1", "Add 1 to counter"), icon: "🔢", bg: COUNT_BG };
    return { text: cmdLabel(lang, p), icon: ACT_STYLE[p].icon, bg: ACT_STYLE[p].bg };
  };

  const cursorBar = (key?: string) => <div key={key} className="mx-2 my-0.5 h-1 rounded-full bg-[#ff8a1f]" aria-hidden />;

  const condPicker = (path: string, b: Extract<Block, { k: "while" | "if" }>) => (
    <span className="flex flex-wrap items-center gap-1">
      <button
        type="button"
        disabled={running}
        onClick={(e) => {
          e.stopPropagation();
          change(path, (x) => {
            if (x.k === "while" || x.k === "if") x.neg = !x.neg;
          });
        }}
        className={`rounded-md px-1.5 py-0.5 text-xs font-extrabold ${b.neg ? "bg-white text-[#e5383b]" : "bg-white/25 text-white/80"}`}
        aria-label={b.neg ? tx(lang, "เอา not ออก", "Remove not") : tx(lang, "ใส่ not", "Add not")}
      >
        not
      </button>
      <select
        value={b.cond}
        disabled={running}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) =>
          change(path, (x) => {
            if (x.k === "while" || x.k === "if") x.cond = e.target.value as Cond;
          })
        }
        className="rounded-md bg-white px-1 py-0.5 text-sm font-extrabold text-[#1d2a36]"
        aria-label={tx(lang, "เซนเซอร์", "Sensor")}
      >
        {conds.map((c) => (
          <option key={c} value={c}>
            {condLabel(lang, c)}
          </option>
        ))}
      </select>
    </span>
  );

  const renderList = (list: Block[], id: string) => (
    <div>
      {list.map((b, i) => {
        const path = `${id}:${i}`;
        return (
          <div key={path}>
            {cursor.list === id && cursor.i === i && cursorBar()}
            {row(b, path, id, i)}
          </div>
        );
      })}
      {cursor.list === id && cursor.i === list.length && cursorBar()}
    </div>
  );

  const inside = (id: string, list: Block[], label?: string) => (
    <div className="ml-3 border-l-4 pl-2" style={{ borderColor: "#e3e9ef" }}>
      {label && <div className="text-xs font-extrabold uppercase text-[#6b7a88]">{label}</div>}
      {renderList(list, id)}
      <button
        type="button"
        disabled={running}
        onClick={() => setCursor({ list: id, i: list.length })}
        className={`my-0.5 w-full rounded-lg border-2 border-dashed px-2 py-1 text-left text-xs font-extrabold ${
          cursor.list === id ? "border-[#ff8a1f] text-[#c0620c]" : "border-[#d5dde5] text-[#8a97a4]"
        }`}
      >
        {tx(lang, "+ เพิ่มข้างใน", "+ add inside")}
      </button>
    </div>
  );

  const row = (b: Block, path: string, listId: string, i: number) => {
    const state = active === path ? "ring-4 ring-[#ffd23f]" : failPath === path ? "ring-4 ring-[#e5383b]" : "";
    let bg = FN_BG;
    let label: React.ReactNode = "";
    if (b.k === "act") {
      bg = ACT_STYLE[b.c].bg;
      label = (
        <>
          <span className="text-lg leading-none">{ACT_STYLE[b.c].icon}</span> {cmdLabel(lang, b.c)}
        </>
      );
    } else if (b.k === "call" && chipById(b.f)) {
      const c = chipById(b.f)!;
      bg = TIER_STYLE[c.tier].color;
      label = (
        <span className="flex items-center gap-1.5">
          <span className="text-lg leading-none">{c.icon}</span> {c.name}
          <span className="rounded-md bg-white/25 px-1 text-xs">⚡{c.energy}</span>
        </span>
      );
    } else if (b.k === "call") {
      const look = lookOf(prog, b.f);
      bg = look.color;
      label = (
        <span className="flex flex-wrap items-center gap-1">
          <span className="text-lg leading-none">{look.icon}</span> {b.f === FN_NAME ? tx(lang, "ทำท่าของฉัน", "Do My Move") : b.f}
          {(b.args ?? []).map((a, k) => (
            <span key={k} className="flex items-center gap-1">
              {valuePicker(path, a, 1, (x, v) => x.k === "call" && x.args && (x.args[k] = v), (prog.params?.[b.f] ?? [])[k] ?? "")}
            </span>
          ))}
        </span>
      );
    } else if (b.k === "rep") {
      bg = LOOP_BG;
      label = (
        <span className="flex flex-wrap items-center gap-1">
          🔁 {tx(lang, "ทำซ้ำ", "Repeat")}
          {valuePicker(path, b.n, 2, (x, v) => x.k === "rep" && (x.n = v), tx(lang, "จำนวนรอบ", "times"))}
          {tx(lang, "รอบ", "times")}
        </span>
      );
    } else if (b.k === "count") {
      bg = COUNT_BG;
      label = (
        <span className="flex flex-wrap items-center gap-1">
          🔢 {b.zero ? tx(lang, "ตั้งตัวนับเป็น 0", "Set counter to 0") : tx(lang, "เพิ่มตัวนับ 1", "Add 1 to counter")}
          <button
            type="button"
            disabled={running}
            onClick={(e) => {
              e.stopPropagation();
              change(path, (x) => {
                if (x.k === "count") x.zero = !x.zero || undefined;
              });
            }}
            className="min-h-11 rounded-md bg-white/25 px-2 text-sm font-extrabold"
            aria-label={b.zero ? tx(lang, "เปลี่ยนเป็นเพิ่มตัวนับ 1", "Change to add 1 to counter") : tx(lang, "เปลี่ยนเป็นตั้งตัวนับเป็น 0", "Change to set counter to 0")}
          >
            {b.zero ? "→ +1" : "→ 0"}
          </button>
        </span>
      );
    } else if (b.k === "while") {
      bg = LOOP_BG;
      label =
        b.cond === "atFlag" && b.neg ? (
          tx(lang, "🔁 ทำซ้ำจนถึงธง", "🔁 Repeat until at the flag")
        ) : (
          <span className="flex flex-wrap items-center gap-1">
            🔁 {tx(lang, "ทำซ้ำขณะที่", "Repeat while")} {condPicker(path, b)}
          </span>
        );
    } else {
      bg = IF_BG;
      label = (
        <span className="flex flex-wrap items-center gap-1">
          ❓ {tx(lang, "ถ้า", "If")} {condPicker(path, b)}
        </span>
      );
    }
    return (
      <div className={`rounded-xl ${state}`}>
        <div className="flex items-center gap-1.5 py-0.5">
          <div
            role="button"
            tabIndex={0}
            onClick={() => setCursor({ list: listId, i: i + 1 })}
            onKeyDown={(e) => e.key === "Enter" && setCursor({ list: listId, i: i + 1 })}
            className="flex min-h-10 flex-1 cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-left font-extrabold text-white shadow-[0_2px_0_rgba(0,0,0,.2)]"
            style={{ background: bg }}
            aria-label={tx(lang, "แตะเพื่อเพิ่มบล็อกใหม่ต่อจากบล็อกนี้", "Tap to add new blocks after this one")}
          >
            {label}
          </div>
          <button
            type="button"
            disabled={running}
            onClick={() => del(path)}
            aria-label={tx(lang, "ลบบล็อก", "Remove block")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#eef2f6] text-lg font-extrabold text-[#6b7a88] disabled:opacity-40"
          >
            ×
          </button>
        </div>
        {(b.k === "rep" || b.k === "while") && inside(`${path}/b`, b.body)}
        {b.k === "if" && (
          <>
            {inside(`${path}/t`, b.then, b.else ? tx(lang, "แล้ว", "then") : undefined)}
            {b.else && inside(`${path}/e`, b.else, tx(lang, "ไม่งั้น", "else"))}
          </>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-1 shrink-0 flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-[#1d2a36]">{arena ? tx(lang, "ชุดพลังของนาโน", "Nano's loadout") : tx(lang, `โปรแกรมของ${bot === "Nano" ? "นาโน" : bot}`, `${bot}'s program`)}</h2>
        {!arena && (
          <span
            className={`rounded-xl px-2.5 py-1 text-sm font-extrabold ${
              parOk ? "bg-[#fff1c7] text-[#9a6b00]" : level.parRequired && blocks > level.par ? "bg-[#fff0f0] text-[#b04345]" : "bg-white text-[#1d2a36]"
            }`}
          >
            {noPar ? `${blocks} ${tx(lang, "บล็อก", "blocks")}` : <>{blocks} {tx(lang, "บล็อก", "blocks")} · {level.parRequired ? tx(lang, "🎒 ใส่ได้", "🎒 holds") : tx(lang, "เป้าหมาย", "par")} {level.par} {parOk && "★"}</>}
          </span>
        )}
        {!arena && backpack !== null && (
          <span
            className={`rounded-xl px-2.5 py-1 text-sm font-extrabold ${blocks > backpack ? "bg-[#fff0f0] text-[#b04345]" : "bg-[#e6fafa] text-[#007a7a]"}`}
            aria-label={tx(lang, `กระเป๋า: ${blocks} จาก ${backpack} บล็อก`, `Backpack: ${blocks} of ${backpack} blocks`)}
          >
            🎒 {blocks}/{backpack}
          </span>
        )}
      </div>

      {arena && (
        <div className="rounded-2xl bg-white p-2 shadow" aria-label={tx(lang, "แบตเตอรี่", "Battery")}>
          <div className="flex items-center justify-between text-sm font-extrabold">
            <span className={overload ? "text-[#e5383b]" : "text-[#1d2a36]"}>
              🔋 {energy} / {arena.battery} {tx(lang, "พลังงาน", "energy")} {overload && tx(lang, "· เกินพลัง!", "· Overload!")}
            </span>
            <span className={energy > 0 && energy < arena.rival ? "text-[#2c8c45]" : "text-[#6b7a88]"}>
              {tx(lang, "คู่แข่ง", "Rival")}: ⚡{arena.rival} {energy > 0 && energy < arena.rival && "★"}
            </span>
          </div>
          <div className="mt-1 h-3 overflow-hidden rounded-full bg-[#e3e9ef]">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${Math.min(100, (energy / arena.battery) * 100)}%`, background: overload ? "#e5383b" : energy < arena.rival ? "#43c463" : "#ffb020" }}
            />
          </div>
        </div>
      )}

      {arena && (
        <div>
          <div className="mb-1 text-xs font-extrabold uppercase text-[#6b7a88]">{tx(lang, "ชิปพลัง · แตะ ⓘ เพื่อดูข้างใน", "Power chips · tap ⓘ to look inside")}</div>
          <div className="flex flex-wrap gap-2">
            {arena.chips.map((c) => (
              <ChipButton key={c.id} chip={c} disabled={running} onAdd={() => add(c)} onInfo={() => setPeek(peek?.id === c.id ? null : c)} />
            ))}
          </div>
          {peek && (
            <div className="mt-2">
              <ChipCard chip={peek} onClose={() => setPeek(null)} />
            </div>
          )}
          <div className="mt-2 mb-1 text-xs font-extrabold uppercase text-[#6b7a88]">{tx(lang, "บล็อกธรรมดา · ชิ้นละ ⚡1 บล็อกเซนเซอร์ ⚡2", "Plain blocks · ⚡1 each, sensor blocks ⚡2")}</div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {level.palette.map((p) => {
          const l = paletteLabel(p);
          return (
            <button
              key={p}
              type="button"
              disabled={running}
              onClick={() => add(p)}
              className="flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-extrabold text-white shadow-[0_3px_0_rgba(0,0,0,.25)] active:translate-y-0.5 disabled:opacity-50"
              style={{ background: l.bg }}
            >
              <span className="text-lg leading-none">{l.icon}</span>
              {l.text}
            </button>
          );
        })}
        {fnNames
          .filter((f) => f !== FN_NAME)
          .map((f) => {
            const look = lookOf(prog, f);
            return (
              <button
                key={f}
                type="button"
                disabled={running}
                onClick={() => add({ fn: f })}
                className="flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-extrabold text-white shadow-[0_3px_0_rgba(0,0,0,.25)] active:translate-y-0.5 disabled:opacity-50"
                style={{ background: look.color }}
              >
                <span className="text-lg leading-none">{look.icon}</span>
                {f}
                {(prog.params?.[f] ?? []).length > 0 && <span className="rounded-md bg-white/25 px-1 text-xs">( {prog.params![f].join(", ")} )</span>}
              </button>
            );
          })}
      </div>

      {hasFn && !arena && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={running}
            onClick={() => setMaking(!making)}
            aria-expanded={making}
            className="min-h-11 rounded-xl border-2 border-dashed border-[#d6457a] bg-white px-3 text-sm font-extrabold text-[#a3285a] disabled:opacity-50"
          >
            {tx(lang, "+ บล็อกใหม่", "+ New block")}
          </button>
          {myBlocks.length > 0 && (
            <button
              type="button"
              disabled={running}
              onClick={() => setDrawer(!drawer)}
              aria-expanded={drawer}
              className="min-h-11 rounded-xl bg-white px-3 text-sm font-extrabold text-[#1d2a36] shadow disabled:opacity-50"
            >
              🧰 {tx(lang, "บล็อกของฉัน", "My Blocks")} ({myBlocks.length})
            </button>
          )}
        </div>
      )}
      {making && <NewBlockForm taken={fnNames} onMake={makeBlock} onCancel={() => setMaking(false)} />}
      {drawer && (
        <div className="rounded-2xl bg-white p-2 shadow" aria-label={tx(lang, "บล็อกของฉัน", "My Blocks")}>
          <div className="mb-1 text-xs font-extrabold uppercase text-[#6b7a88]">{tx(lang, "บล็อกของฉัน · แตะเพื่อคัดลอกเข้าโปรแกรมนี้", "My Blocks · tap one to copy it into this program")}</div>
          <div className="flex flex-wrap gap-2">
            {myBlocks.map((b) => {
              const p = loadMyBlock(b);
              const fits = !!p && fitsLevel(p, level.palette, conds);
              return (
                <button
                  key={b.id}
                  type="button"
                  disabled={running || !fits}
                  onClick={() => dropSaved(b)}
                  className="flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-1.5 text-left text-sm font-extrabold text-white shadow-[0_3px_0_rgba(0,0,0,.25)] disabled:opacity-40 disabled:shadow-none"
                  style={{ background: b.color }}
                >
                  <span className="text-lg leading-none">{b.icon}</span>
                  {blockLabel(b.name, lang)}
                  {b.params.length > 0 && <span className="text-xs">( {b.params.join(", ")} )</span>}
                  {!fits && <span className="text-xs font-bold">{tx(lang, "· ด่านนี้ไม่มีบล็อกที่ต้องใช้", "· needs blocks this level doesn't have")}</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
      {note && (
        <p className="rounded-xl bg-[#fde8f0] px-3 py-2 text-sm font-bold text-[#a3285a]" role="status">
          {note}
        </p>
      )}

      <div className="min-h-24 flex-1 overflow-y-auto rounded-2xl bg-white p-2 shadow-inner" aria-label={tx(lang, "บล็อกของโปรแกรม", "Program blocks")}>
        {fnNames.map((f) => {
          const look = lookOf(prog, f);
          const params = prog.params?.[f] ?? [];
          return (
            <div key={f} className="mb-2 rounded-xl p-2" style={{ background: `${look.color}22` }}>
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-extrabold" style={{ color: look.color }}>
                  {look.icon} {tx(lang, "สร้าง", "Define")} {blockLabel(f, lang)}
                  {params.length > 0 && <span className="ml-1 rounded-md bg-white px-1.5 text-[#5530c4]">🔢 {params.join(", ")}</span>}
                </div>
                {f !== FN_NAME && (
                  <button
                    type="button"
                    disabled={running}
                    onClick={() => deleteBlock(f)}
                    className="min-h-11 shrink-0 rounded-lg bg-white px-2 text-xs font-extrabold text-[#8c1d1f] disabled:opacity-40"
                  >
                    {confirmDel === f ? tx(lang, "แตะอีกครั้งเพื่อลบ", "Tap again to delete") : tx(lang, "🗑 ลบ", "🗑 Delete")}
                  </button>
                )}
              </div>
              {params.length > 0 && <p className="text-xs font-bold text-[#6b7a88]">{tx(lang, `แตะ 🔢 ${params[0]} บนบล็อกทำซ้ำข้างใน เพื่อใช้ตัวเลขที่เธอส่งให้บล็อกนี้`, `Tap 🔢 ${params[0]} on a Repeat inside to use the number you give this block.`)}</p>}
              {inside(`f:${f}`, prog.fns[f] ?? [])}
            </div>
          );
        })}
        {fnNames.length > 0 && <div className="mb-1 text-sm font-extrabold text-[#1d2a36]">{tx(lang, "โปรแกรมหลัก", "Main program")}</div>}
        {prog.main.length === 0 && !(cursor.list === "m") && <p className="p-2 text-center text-sm font-bold text-[#8a97a4]">{tx(lang, "แตะตรงนี้เพื่อเพิ่มบล็อกในโปรแกรมหลัก", "Tap here to add blocks to the main program.")}</p>}
        {prog.main.length === 0 && cursor.list === "m" && <p className="p-2 text-center text-sm font-bold text-[#8a97a4]">{tx(lang, `แตะบล็อกสีๆ ด้านบนเพื่อสร้างโปรแกรมของ${bot === "Nano" ? "นาโน" : bot}`, `Tap the coloured blocks above to build ${bot}'s program.`)}</p>}
        {renderList(prog.main, "m")}
        {cursor.list !== "m" && (
          <button
            type="button"
            onClick={() => setCursor({ list: "m", i: prog.main.length })}
            className="mt-1 w-full rounded-lg border-2 border-dashed border-[#d5dde5] px-2 py-1 text-left text-xs font-extrabold text-[#8a97a4]"
          >
            {tx(lang, "+ เพิ่มท้ายโปรแกรมหลัก", "+ add at the end of the main program")}
          </button>
        )}
      </div>

      {showPy && (
        <pre className="max-h-40 overflow-auto rounded-2xl bg-[#1d2a36] p-3 text-xs font-bold leading-relaxed text-[#bde8ff]" aria-label={tx(lang, "โปรแกรมของเธอในภาษา Python", "Your program in Python")}>
          {toPython(arena ? withChips(prog) : prog)}
        </pre>
      )}

      <div className="flex flex-wrap gap-2">
        {running ? (
          <button type="button" onClick={onStop} className="min-h-12 flex-1 rounded-2xl bg-[#e5383b] px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#a52628]">
            {tx(lang, "■ หยุด", "■ Stop")}
          </button>
        ) : (
          <button
            type="button"
            disabled={overload}
            onClick={() => onRun(prog)}
            className="min-h-12 flex-1 rounded-2xl bg-[#43c463] px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45] active:translate-y-0.5 disabled:bg-[#b9c4cf] disabled:shadow-none"
          >
            {overload ? tx(lang, "🔋 พลังงานมากไป", "🔋 Too much energy") : (runLabel ?? tx(lang, "▶ เริ่ม", "▶ Run"))}
          </button>
        )}
        {onStep && !running && (
          <button type="button" onClick={() => onStep(prog)} className="min-h-12 rounded-2xl bg-[#2f6fe0] px-3 text-sm font-extrabold text-white shadow" aria-label={tx(lang, "ทีละก้าว: รันทีละบล็อก", "Step: run one block at a time")}>
            👣 {tx(lang, "ทีละก้าว", "Step")}
          </button>
        )}
        <button type="button" onClick={() => setFast(!fast)} className="min-h-12 rounded-2xl bg-white px-3 text-sm font-extrabold text-[#1d2a36] shadow">
          {fast ? tx(lang, "เร็ว", "Fast") : tx(lang, "ปกติ", "Normal")}
        </button>
        <button type="button" onClick={() => setShowPy(!showPy)} className="min-h-12 rounded-2xl bg-white px-3 text-sm font-extrabold text-[#3776ab] shadow" aria-pressed={showPy}>
          {"</>"} Python
        </button>
        <button
          type="button"
          disabled={running}
          onClick={clear}
          className="min-h-12 rounded-2xl bg-white px-3 text-sm font-extrabold text-[#6b7a88] shadow disabled:opacity-40"
        >
          {level.starter ? tx(lang, "รีเซ็ตโค้ด", "Reset code") : tx(lang, "ล้าง", "Clear")}
        </button>
      </div>
    </div>
  );
}
