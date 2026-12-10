"use client";

// Block editor for Nano's programs: actions, Repeat, Repeat until / while, If / else and one
// function ("My Move"). Tap a block to put the orange cursor after it; tap "+ inside" to add
// blocks into a loop or an If. New loops and Ifs put the cursor inside them straight away.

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
  toPython,
  updateBlock,
} from "@/lib/botopia/program";
import { type Chip, TIER_STYLE, chipById, energyOf, withChips } from "@/lib/botopia/chips";
import { ChipButton, ChipCard } from "./Chips";

export const FN_NAME = "my_move";

const ACT_STYLE: Record<Cmd, { bg: string; icon: string }> = {
  F: { bg: "#3d6fe0", icon: "↑" },
  L: { bg: "#7c4dff", icon: "↺" },
  R: { bg: "#7c4dff", icon: "↻" },
  J: { bg: "#ef7d14", icon: "⤴" },
  M: { bg: "#8d6e63", icon: "⛏" },
  Z: { bg: "#5b6b7a", icon: "⏸" },
};
const LOOP_BG = "#f0a020";
const IF_BG = "#16a2b8";
const FN_BG = "#d6457a";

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
}

function starterProgram(level: CodeLevel): Program {
  if (!level.starter) return emptyProgram();
  try {
    return parsePython(level.starter);
  } catch {
    return emptyProgram();
  }
}

export default function CodePanel({ level, running, active, failPath, onRun, onStop, onEdit, fast, setFast, arena, noPar, onChange, runLabel, initial, bot = "Nano" }: Props) {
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

  const edit = (p: Program, c: { list: string; i: number }) => {
    setProg(p);
    setCursor(c);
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
        return { k: "call", f: FN_NAME };
      default:
        return { k: "act", c: p };
    }
  };

  const add = (p: Pal | Chip) => {
    if (running) return;
    const b: Block | null = typeof p === "object" ? { k: "call", f: p.id } : make(p);
    if (!b) return;
    let base = prog;
    if (b.k === "call" && b.f === FN_NAME && !base.fns[FN_NAME]) base = { ...base, fns: { ...base.fns, [FN_NAME]: [] } };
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

  const paletteLabel = (p: Pal): { text: string; icon: string; bg: string } => {
    if (p === "rep") return { text: "Repeat", icon: "🔁", bg: LOOP_BG };
    if (p === "until") return { text: "Repeat until flag", icon: "🔁", bg: LOOP_BG };
    if (p === "while") return { text: "Repeat while", icon: "🔁", bg: LOOP_BG };
    if (p === "if") return { text: "If", icon: "❓", bg: IF_BG };
    if (p === "ifelse") return { text: "If / else", icon: "❓", bg: IF_BG };
    if (p === "fn") return { text: "Do My Move", icon: "⭐", bg: FN_BG };
    return { text: CMD_LABEL[p], icon: ACT_STYLE[p].icon, bg: ACT_STYLE[p].bg };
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
        aria-label={b.neg ? "Remove not" : "Add not"}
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
        aria-label="Sensor"
      >
        {conds.map((c) => (
          <option key={c} value={c}>
            {COND_LABEL[c]}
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
        + add inside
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
          <span className="text-lg leading-none">{ACT_STYLE[b.c].icon}</span> {CMD_LABEL[b.c]}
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
    } else if (b.k === "call") label = "⭐ Do My Move";
    else if (b.k === "rep") {
      bg = LOOP_BG;
      label = (
        <span className="flex items-center gap-1">
          🔁 Repeat
          <button
            type="button"
            disabled={running || b.n <= 2}
            onClick={(e) => {
              e.stopPropagation();
              change(path, (x) => x.k === "rep" && (x.n = Math.max(2, x.n - 1)));
            }}
            className="h-7 w-7 rounded-md bg-white/30 font-extrabold disabled:opacity-40"
            aria-label="Fewer times"
          >
            −
          </button>
          <span className="min-w-6 rounded-md bg-white px-1.5 text-center text-[#1d2a36]">{b.n}</span>
          <button
            type="button"
            disabled={running || b.n >= 12}
            onClick={(e) => {
              e.stopPropagation();
              change(path, (x) => x.k === "rep" && (x.n = Math.min(12, x.n + 1)));
            }}
            className="h-7 w-7 rounded-md bg-white/30 font-extrabold disabled:opacity-40"
            aria-label="More times"
          >
            +
          </button>
          times
        </span>
      );
    } else if (b.k === "while") {
      bg = LOOP_BG;
      label =
        b.cond === "atFlag" && b.neg ? (
          "🔁 Repeat until at the flag"
        ) : (
          <span className="flex flex-wrap items-center gap-1">
            🔁 Repeat while {condPicker(path, b)}
          </span>
        );
    } else {
      bg = IF_BG;
      label = (
        <span className="flex flex-wrap items-center gap-1">
          ❓ If {condPicker(path, b)}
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
            aria-label="Tap to add new blocks after this one"
          >
            {label}
          </div>
          <button
            type="button"
            disabled={running}
            onClick={() => del(path)}
            aria-label="Remove block"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#eef2f6] text-lg font-extrabold text-[#6b7a88] disabled:opacity-40"
          >
            ×
          </button>
        </div>
        {(b.k === "rep" || b.k === "while") && inside(`${path}/b`, b.body)}
        {b.k === "if" && (
          <>
            {inside(`${path}/t`, b.then, b.else ? "then" : undefined)}
            {b.else && inside(`${path}/e`, b.else, "else")}
          </>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-1 shrink-0 flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-[#1d2a36]">{arena ? "Nano's loadout" : `${bot}'s program`}</h2>
        {!arena && (
          <span className={`rounded-xl px-2.5 py-1 text-sm font-extrabold ${parOk ? "bg-[#fff1c7] text-[#9a6b00]" : "bg-white text-[#1d2a36]"}`}>
            {noPar ? `${blocks} blocks` : <>{blocks} blocks · par {level.par} {parOk && "★"}</>}
          </span>
        )}
      </div>

      {arena && (
        <div className="rounded-2xl bg-white p-2 shadow" aria-label="Battery">
          <div className="flex items-center justify-between text-sm font-extrabold">
            <span className={overload ? "text-[#e5383b]" : "text-[#1d2a36]"}>
              🔋 {energy} / {arena.battery} energy {overload && "· Overload!"}
            </span>
            <span className={energy > 0 && energy < arena.rival ? "text-[#2c8c45]" : "text-[#6b7a88]"}>
              Rival: ⚡{arena.rival} {energy > 0 && energy < arena.rival && "★"}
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
          <div className="mb-1 text-xs font-extrabold uppercase text-[#6b7a88]">Power chips · tap ⓘ to look inside</div>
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
          <div className="mt-2 mb-1 text-xs font-extrabold uppercase text-[#6b7a88]">Plain blocks · ⚡1 each, sensor blocks ⚡2</div>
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
      </div>

      <div className="min-h-24 flex-1 overflow-y-auto rounded-2xl bg-white p-2 shadow-inner" aria-label="Program blocks">
        {hasFn && (
          <div className="mb-2 rounded-xl bg-[#fde8f0] p-2">
            <div className="text-sm font-extrabold text-[#a3285a]">⭐ Define My Move</div>
            {inside(`f:${FN_NAME}`, prog.fns[FN_NAME] ?? [])}
          </div>
        )}
        {hasFn && <div className="mb-1 text-sm font-extrabold text-[#1d2a36]">Main program</div>}
        {prog.main.length === 0 && !(cursor.list === "m") && <p className="p-2 text-center text-sm font-bold text-[#8a97a4]">Tap here to add blocks to the main program.</p>}
        {prog.main.length === 0 && cursor.list === "m" && <p className="p-2 text-center text-sm font-bold text-[#8a97a4]">Tap the coloured blocks above to build {bot}&apos;s program.</p>}
        {renderList(prog.main, "m")}
        {cursor.list !== "m" && (
          <button
            type="button"
            onClick={() => setCursor({ list: "m", i: prog.main.length })}
            className="mt-1 w-full rounded-lg border-2 border-dashed border-[#d5dde5] px-2 py-1 text-left text-xs font-extrabold text-[#8a97a4]"
          >
            + add at the end of the main program
          </button>
        )}
      </div>

      {showPy && (
        <pre className="max-h-40 overflow-auto rounded-2xl bg-[#1d2a36] p-3 text-xs font-bold leading-relaxed text-[#bde8ff]" aria-label="Your program in Python">
          {toPython(arena ? withChips(prog) : prog)}
        </pre>
      )}

      <div className="flex flex-wrap gap-2">
        {running ? (
          <button type="button" onClick={onStop} className="min-h-12 flex-1 rounded-2xl bg-[#e5383b] px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#a52628]">
            ■ Stop
          </button>
        ) : (
          <button
            type="button"
            disabled={overload}
            onClick={() => onRun(prog)}
            className="min-h-12 flex-1 rounded-2xl bg-[#43c463] px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45] active:translate-y-0.5 disabled:bg-[#b9c4cf] disabled:shadow-none"
          >
            {overload ? "🔋 Too much energy" : (runLabel ?? "▶ Run")}
          </button>
        )}
        <button type="button" onClick={() => setFast(!fast)} className="min-h-12 rounded-2xl bg-white px-3 text-sm font-extrabold text-[#1d2a36] shadow">
          {fast ? "Fast" : "Normal"}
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
          {level.starter ? "Reset code" : "Clear"}
        </button>
      </div>
    </div>
  );
}
