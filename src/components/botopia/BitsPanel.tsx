"use client";

// The bits lab (data representation): lamps, pixels, run-length, letters, parity and colour rounds.
// Rounds are played in order; after the last one it calls onWin(bonus, score), where score is the
// % of rounds right on the first check. Every tap edits plain data that bits.ts judges.

import { useState } from "react";
import type { BitsLevelDef } from "@/lib/botopia/levels";
import {
  type BitsAnswer,
  type BitsRound,
  type ColourName,
  type LampsDecode,
  type LampsEncode,
  type LettersRound,
  type ParityRound,
  type PixelsRound,
  type Rgb,
  type RgbRound,
  type RleRound,
  type Run,
  COLOURS,
  TABLE_RANGE,
  bitsValue,
  cardValues,
  codeLetter,
  colourName,
  expandRow,
  feedback,
  initialAnswer,
  isEmpty,
  isParityCell,
  isSolved,
  letterChoices,
  letterCode,
  oddLines,
  readout,
  toBits,
  wrongItems,
} from "@/lib/botopia/bits";
import { nanoSay, sfx } from "@/lib/botopia/sound";
import { tx, useGameLang } from "@/lib/botopia/lang";
import type { LabProps } from "./Labs";

const btn = "min-h-11 min-w-11 rounded-2xl px-3 text-sm font-extrabold shadow disabled:opacity-40";
const goBtn = "min-h-12 flex-1 rounded-2xl bg-[#43c463] px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45] active:translate-y-0.5 disabled:opacity-50";
const glowRing = "ring-4 ring-[#ff8a1f] animate-pulse";
const TITLE: Record<BitsRound["mode"], { th: string; en: string }> = {
  lamps: { th: "ไฟเลขฐานสอง", en: "Binary lamps" },
  pixels: { th: "ภาพพิกเซล", en: "Pixel picture" },
  rle: { th: "รหัสบีบอัด", en: "Squeeze code" },
  letters: { th: "ตัวอักษรลับ", en: "Secret letters" },
  parity: { th: "ตรวจพาริตี", en: "Parity check" },
  rgb: { th: "เครื่องผสมสี", en: "Colour mixer" },
};

interface ViewProps<R> {
  r: R;
  a: BitsAnswer;
  set: (a: BitsAnswer) => void;
  glow: Set<string>;
  dots: boolean;
}

export default function BitsPanel({ level, onWin }: LabProps<BitsLevelDef>) {
  const lang = useGameLang();
  const [ri, setRi] = useState(0);
  const r = level.rounds[ri];
  const [a, setA] = useState<BitsAnswer>(() => initialAnswer(level.rounds[0]));
  const [moves, setMoves] = useState(0);
  const [slips, setSlips] = useState(0);
  const [misses, setMisses] = useState(0);
  const [clean, setClean] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const last = ri === level.rounds.length - 1;
  const dots = level.labels === "dots";
  const glow = new Set(misses >= (level.little ? 1 : 2) && !solved ? wrongItems(r, a) : []);

  const set = (next: BitsAnswer) => {
    if (solved) return;
    sfx("tap");
    setA(next);
    setMoves((m) => m + 1);
    setMsg(null);
  };
  const begin = (i: number) => {
    const nr = level.rounds[i];
    setRi(i);
    setA(initialAnswer(nr));
    setMisses(0);
    setSolved(false);
    setMsg(null);
    if (nr.say) nanoSay(nr.say);
  };
  const check = () => {
    if (solved) return;
    // nothing answered yet: explain, but it is not a slip
    if (isEmpty(a)) return setMsg(feedback(r, a, dots, lang));
    if (!isSolved(r, a)) {
      sfx("oops");
      setMisses((m) => m + 1);
      setSlips((s) => s + 1);
      setMsg(feedback(r, a, dots, lang));
      return;
    }
    sfx("correct");
    setSolved(true);
    const cleanNow = clean + (misses === 0 ? 1 : 0);
    setClean(cleanNow);
    if (last) onWin(level.par !== undefined ? moves <= level.par : slips === 0, Math.round((cleanNow / level.rounds.length) * 100));
  };
  const playAgain = () => {
    setMoves(0);
    setSlips(0);
    setClean(0);
    begin(0);
  };

  const view = { a, set, glow, dots };
  return (
    <div className="flex touch-manipulation flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-[#1d2a36]">{tx(lang, TITLE[r.mode].th, TITLE[r.mode].en)}</h2>
        <span className="rounded-xl bg-white px-2.5 py-1 text-xs font-extrabold text-[#1d2a36]">
          {tx(lang, `รอบที่ ${ri + 1} จาก ${level.rounds.length}`, `Round ${ri + 1} of ${level.rounds.length}`)} · ★{" "}
          {level.par !== undefined
            ? tx(lang, `แตะ ${moves} จาก ${level.par} ครั้ง`, `${moves} of ${level.par} taps`)
            : slips
              ? tx(lang, "ครั้งหน้า: ไม่พลาดเลย", "next time: no slips")
              : tx(lang, "ยังไม่พลาดเลย", "no slips so far")}
        </span>
      </div>
      <div className="flex gap-1" aria-hidden>
        {level.rounds.map((_, i) => (
          <span key={i} className={`h-2 flex-1 rounded-full ${i < ri || (i === ri && solved) ? "bg-[#43c463]" : i === ri ? "bg-[#ffb020]" : "bg-[#d5dde5]"}`} />
        ))}
      </div>
      {r.say && (
        <div className="flex items-center gap-2 rounded-2xl bg-[#eef9ff] p-2 text-base font-extrabold text-[#0b5f86]">
          <p className="flex-1">{r.say}</p>
          <button type="button" onClick={() => nanoSay(r.say!)} className={`${btn} bg-white`} aria-label={tx(lang, "ฟังอีกครั้ง", "Hear it again")}>
            🔊
          </button>
        </div>
      )}

      {r.mode === "lamps" && r.task === "encode" && <LampsMake key={ri} r={r} {...view} />}
      {r.mode === "lamps" && r.task === "decode" && <LampsRead key={ri} r={r} {...view} />}
      {r.mode === "pixels" && <Pixels key={ri} r={r} {...view} />}
      {r.mode === "rle" && <RunLength key={ri} r={r} {...view} />}
      {r.mode === "letters" && <Letters key={ri} r={r} {...view} />}
      {r.mode === "parity" && <Parity key={ri} r={r} {...view} />}
      {r.mode === "rgb" && <Mixer key={ri} r={r} {...view} />}

      <p className="text-center text-lg font-extrabold text-[#1d2a36]" role="status">
        {readout(r, a, lang)}
      </p>
      {msg && <div className="rounded-2xl border-2 border-[#ffb020] bg-[#fff8e6] p-3 text-sm font-bold text-[#7a5200]">{msg}{glow.size > 0 && tx(lang, " ดูตรงที่เรืองแสงอีกทีนะ", " The glowing parts need a look.")}</div>}
      {solved && (
        <div className="botopia-pop rounded-2xl bg-[#e7f7ea] p-3 text-center text-lg font-extrabold text-[#2c8c45]">
          🎉 {tx(lang, "ใช่เลย!", "Yes!")} {misses === 0 ? tx(lang, "ถูกตั้งแต่ครั้งแรก!", "Right on the first try!") : tx(lang, "เธอคิดออกแล้ว!", "You worked it out!")}
        </div>
      )}
      <div className="flex gap-2">
        {!solved && (
          <>
            <button type="button" onClick={check} className={goBtn}>
              ✓ {tx(lang, "ตรวจ", "Check")}
            </button>
            <button type="button" onClick={() => set(initialAnswer(r))} className={`${btn} bg-white text-[#6b7a88]`}>
              ↺ {tx(lang, "เริ่มใหม่", "Start again")}
            </button>
          </>
        )}
        {solved && !last && (
          <button type="button" onClick={() => begin(ri + 1)} className={goBtn}>
            {tx(lang, "รอบต่อไป", "Next round")} →
          </button>
        )}
        {solved && last && (
          <button type="button" onClick={playAgain} className={`${btn} flex-1 bg-white text-[#1d2a36]`}>
            ↺ {tx(lang, "เล่นทุกรอบอีกครั้ง", "Play all rounds again")}
          </button>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- shared pieces

/** A number as dots (for children who count, not read, numbers). */
function Dots({ n, color = "#1d2a36" }: { n: number; color?: string }) {
  return (
    <span className="inline-flex max-w-[4.5rem] flex-wrap justify-center gap-1" aria-label={`${n}`}>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
      ))}
    </span>
  );
}

function Lamp({ on, value, dots, ghost, onTap, glow }: { on: boolean; value: number; dots: boolean; ghost?: boolean; onTap?: () => void; glow?: boolean }) {
  const lang = useGameLang();
  const body = (
    <>
      <span
        className={`flex h-12 w-12 items-center justify-center rounded-full border-4 text-xl transition-colors ${
          on ? "border-[#e0a800] bg-[#ffd23f] shadow-[0_0_18px_#ffd23f]" : ghost ? "border-dashed border-[#e0a800] bg-[#fff8e0]" : "border-[#b8c4cf] bg-[#e3e9ef]"
        }`}
        aria-hidden
      >
        {on ? "💡" : ""}
      </span>
      <span className="flex min-h-6 items-center text-lg font-extrabold tabular-nums">{dots ? <Dots n={value} /> : value}</span>
    </>
  );
  const lampLabel = tx(lang, `ไฟค่า ${value} ${on ? "ติด" : "ดับ"}`, `Lamp worth ${value}, ${on ? "on" : "off"}`);
  const cls = `flex min-h-28 flex-col items-center justify-center gap-1 rounded-2xl bg-white p-1 text-[#1d2a36] shadow ${glow ? glowRing : ""}`;
  return onTap ? (
    <button type="button" onClick={onTap} aria-pressed={on} aria-label={lampLabel} className={cls}>
      {body}
    </button>
  ) : (
    <div className={cls} aria-label={lampLabel}>
      {body}
    </div>
  );
}

function LampRow({ cards, children }: { cards: number; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${cards}, minmax(0, 1fr))` }}>
      {children}
    </div>
  );
}

/** A grid of coloured squares; tappable when onTap is given. */
function Grid({ rows, palette, onTap, glow, ghost, label, small }: { rows: string[]; palette: ColourName[]; onTap?: (x: number, y: number) => void; glow?: Set<string>; ghost?: string[]; label: string; small?: boolean }) {
  const lang = useGameLang();
  const w = Math.max(...rows.map((r) => r.length), 1);
  return (
    <div
      className="mx-auto grid w-full gap-0.5 rounded-xl bg-[#1d2a36] p-1"
      style={{ gridTemplateColumns: `repeat(${w}, minmax(0, 1fr))`, maxWidth: `${w * (small ? 1.6 : 3)}rem` }}
      role="group"
      aria-label={label}
    >
      {rows.flatMap((row, y) =>
        Array.from({ length: w }, (_, x) => {
          const c = row[x];
          const style = c === undefined ? { background: "transparent", border: "2px dashed #6b7a88" } : { background: COLOURS[palette[Number(c)]] };
          const ghostC = ghost?.[y]?.[x];
          const cls = `relative aspect-square rounded-sm ${glow?.has(`${x},${y}`) ? glowRing : ""}`;
          const mark = ghostC !== undefined && ghostC !== "0" && ghostC !== c && (
            <span className="absolute inset-[30%] rounded-full opacity-50" style={{ background: COLOURS[palette[Number(ghostC)]], outline: "2px dashed #1d2a36" }} />
          );
          return onTap ? (
            <button key={`${x},${y}`} type="button" onClick={() => onTap(x, y)} className={cls} style={style} aria-label={tx(lang, `แถว ${y + 1} ช่อง ${x + 1}: ${colourName(palette, Number(c), lang)}`, `Row ${y + 1}, square ${x + 1}: ${colourName(palette, Number(c))}`)}>
              {mark}
            </button>
          ) : (
            <span key={`${x},${y}`} className={cls} style={style} />
          );
        }),
      )}
    </div>
  );
}

/** Pick a paint colour (only when there are more than 2: with 2 colours a tap just flips). */
function Brushes({ palette, brush, setBrush, dots }: { palette: ColourName[]; brush: number; setBrush: (i: number) => void; dots: boolean }) {
  const lang = useGameLang();
  if (palette.length <= 2) return <p className="text-center text-xs font-bold text-[#6b7a88]">{tx(lang, "แตะช่องเพื่อพลิก", "Tap a square to flip it.")}</p>;
  return (
    <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={tx(lang, "สีที่ใช้ระบาย", "Paint colour")}>
      {palette.map((c, i) => (
        <button
          key={c}
          type="button"
          onClick={() => setBrush(i)}
          aria-pressed={brush === i}
          className={`flex min-h-11 items-center gap-2 rounded-2xl px-3 text-sm font-extrabold shadow ${brush === i ? "bg-[#1d2a36] text-white" : "bg-white text-[#1d2a36]"}`}
        >
          <span className="h-5 w-5 rounded-full border-2 border-[#1d2a36]" style={{ background: COLOURS[c] }} />
          {dots ? colourName(palette, i, lang) : `${i} ${colourName(palette, i, lang)}`}
        </button>
      ))}
    </div>
  );
}

/** Tap a square: flip it (2 colours) or paint it with the brush. */
const paint = (rows: string[], x: number, y: number, k: number, brush: number) =>
  rows.map((row, yy) => (yy !== y ? row : row.slice(0, x) + (k <= 2 ? String(1 - Number(row[x])) : String(brush)) + row.slice(x + 1)));

/** One code symbol: a digit, or a colour dot for little ones. */
function Sym({ c, palette, dots }: { c: number; palette: ColourName[]; dots: boolean }) {
  const lang = useGameLang();
  return dots ? (
    <span className="inline-block h-5 w-5 rounded-full border-2 border-[#1d2a36] align-middle" style={{ background: COLOURS[palette[c]] }} aria-label={colourName(palette, c, lang)} />
  ) : (
    <span className="font-mono">{c}</span>
  );
}

// ---------------------------------------------------------------- lamps

function LampsMake({ r, a, set, glow, dots }: ViewProps<LampsEncode>) {
  const lang = useGameLang();
  const lamps = a as string;
  const vals = cardValues(r.cards);
  const lit = vals.filter((_, i) => lamps[i] === "1");
  return (
    <>
      <p className="text-center text-2xl font-extrabold text-[#1d2a36]">
        {tx(lang, "ทำเลข", "Make")} {dots ? <Dots n={r.target} color="#e0a800" /> : r.target}
        {dots && ` (${r.target})`}
      </p>
      <LampRow cards={r.cards}>
        {vals.map((v, i) => (
          <Lamp
            key={i}
            value={v}
            dots={dots}
            on={lamps[i] === "1"}
            ghost={r.ghost && r.solution[i] === "1"}
            glow={glow.has(String(i))}
            onTap={() => set(lamps.slice(0, i) + (lamps[i] === "1" ? "0" : "1") + lamps.slice(i + 1))}
          />
        ))}
      </LampRow>
      {!dots && <p className="text-center text-sm font-bold text-[#6b7a88]">{lit.length ? `${lit.join(" + ")} = ${bitsValue(lamps)}` : tx(lang, "ไม่มีไฟติด = 0", "No lamps on = 0")}</p>}
    </>
  );
}

function LampsRead({ r, a, set, glow, dots }: ViewProps<LampsDecode>) {
  const lang = useGameLang();
  const typed = a as string;
  const max = 2 ** r.cards - 1;
  return (
    <>
      <p className="text-center text-base font-extrabold text-[#1d2a36]">{tx(lang, "ไฟเหล่านี้ได้เลขอะไร?", "Which number do these lamps make?")}</p>
      <LampRow cards={r.cards}>
        {cardValues(r.cards).map((v, i) => (
          <Lamp key={i} value={v} dots={dots} on={r.lit[i] === "1"} glow={glow.has("answer") && r.lit[i] === "1"} />
        ))}
      </LampRow>
      {max <= 15 ? (
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={tx(lang, "คำตอบของเธอ", "Your answer")}>
          {Array.from({ length: max + 1 }, (_, n) => (
            <button key={n} type="button" onClick={() => set(String(n))} aria-pressed={typed === String(n)} className={`${btn} flex flex-col items-center justify-center gap-1 py-1 text-lg ${dots ? "w-16 px-1" : "w-12"} ${typed === String(n) ? "bg-[#1d2a36] text-white" : "bg-white text-[#1d2a36]"}`}>
              {n}
              {dots && n > 0 && <Dots n={n} color="#e0a800" />}
            </button>
          ))}
        </div>
      ) : (
        <div className="mx-auto grid w-full max-w-xs grid-cols-3 gap-2" role="group" aria-label={tx(lang, "แป้นตัวเลข", "Number pad")}>
          <div className="col-span-3 rounded-2xl bg-white p-2 text-center text-3xl font-extrabold tabular-nums text-[#1d2a36] shadow-inner">{typed || "?"}</div>
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0"].map((k) => (
            <button
              key={k}
              type="button"
              disabled={k === "⌫" ? !typed : typed.length >= String(max).length}
              onClick={() => set(k === "⌫" ? typed.slice(0, -1) : typed === "0" ? k : typed + k)}
              className={`${btn} min-h-12 bg-white text-xl text-[#1d2a36]`}
              aria-label={k === "⌫" ? tx(lang, "ลบ", "Delete") : k}
            >
              {k}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

// ---------------------------------------------------------------- pixels

function Pixels({ r, a, set, glow, dots }: ViewProps<PixelsRound>) {
  const lang = useGameLang();
  const rows = a as string[];
  const [brush, setBrush] = useState(1);
  const k = r.palette.length;
  const tap = (x: number, y: number) => set(paint(rows, x, y, k, brush));
  if (r.task === "decode")
    return (
      <>
        <CodeRows rows={r.picture} palette={r.palette} dots={dots} title={tx(lang, "รหัส", "The code")} />
        <Brushes palette={r.palette} brush={brush} setBrush={setBrush} dots={dots} />
        <Grid rows={rows} palette={r.palette} onTap={tap} glow={glow} ghost={r.ghost ? r.picture : undefined} label={tx(lang, "ภาพของเธอ: แตะเพื่อระบาย", "Your picture: tap to paint")} />
      </>
    );
  return (
    <>
      <div className="grid grid-cols-2 items-start gap-2">
        <div>
          <p className="text-center text-xs font-extrabold uppercase text-[#6b7a88]">{tx(lang, "ภาพ", "The picture")}</p>
          <Grid rows={r.picture} palette={r.palette} label={tx(lang, "ภาพ", "The picture")} small />
        </div>
        <div>
          <p className="text-center text-xs font-extrabold uppercase text-[#6b7a88]">{tx(lang, "รหัสของเธอวาด", "Your code draws")}</p>
          <Grid rows={rows} palette={r.palette} label={tx(lang, "สิ่งที่รหัสของเธอวาด", "What your code draws")} small />
        </div>
      </div>
      <Brushes palette={r.palette} brush={brush} setBrush={setBrush} dots={dots} />
      <div className="mx-auto space-y-1" role="group" aria-label={tx(lang, "รหัสของเธอ: แตะสัญลักษณ์เพื่อเปลี่ยน", "Your code: tap a symbol to change it")}>
        {rows.map((row, y) => (
          <div key={y} className="flex items-center gap-1">
            <span className="w-6 text-right text-xs font-bold text-[#6b7a88]">{y + 1}</span>
            {[...row].map((c, x) => (
              <button
                key={x}
                type="button"
                onClick={() => tap(x, y)}
                className={`flex h-11 w-11 items-center justify-center rounded-lg bg-white text-lg font-extrabold text-[#1d2a36] shadow ${glow.has(`${x},${y}`) ? glowRing : ""}`}
                aria-label={tx(lang, `แถวรหัส ${y + 1} ตำแหน่ง ${x + 1}: ${c}`, `Code row ${y + 1}, place ${x + 1}: ${c}`)}
              >
                <Sym c={Number(c)} palette={r.palette} dots={dots} />
              </button>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

function CodeRows({ rows, palette, dots, title }: { rows: string[]; palette: ColourName[]; dots: boolean; title: string }) {
  return (
    <div className="rounded-2xl bg-white p-2 shadow-sm">
      <p className="text-xs font-extrabold uppercase text-[#6b7a88]">{title}</p>
      {rows.map((row, y) => (
        <div key={y} className="flex items-center gap-1 text-lg font-extrabold text-[#1d2a36]">
          <span className="w-6 text-right text-xs font-bold text-[#6b7a88]">{y + 1}</span>
          {[...row].map((c, x) => (
            <Sym key={x} c={Number(c)} palette={palette} dots={dots} />
          ))}
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- run-length

function RunChip({ run, palette, dots }: { run: Run; palette: ColourName[]; dots: boolean }) {
  const lang = useGameLang();
  return (
    <span className="inline-flex items-center gap-1 rounded-xl bg-[#eef2f6] px-2 py-1">
      <span className="h-5 w-5 rounded-full border-2 border-[#1d2a36]" style={{ background: COLOURS[palette[run[0]]] }} aria-label={colourName(palette, run[0], lang)} />
      {dots ? <Dots n={run[1]} /> : <span className="tabular-nums">{run[1]}</span>}
    </span>
  );
}

function RunLength({ r, a, set, glow, dots }: ViewProps<RleRound>) {
  const lang = useGameLang();
  const [brush, setBrush] = useState(1);
  const k = r.palette.length;
  if (r.task === "decode") {
    const rows = a as string[];
    return (
      <>
        <div className="rounded-2xl bg-white p-2 shadow-sm">
          <p className="text-xs font-extrabold uppercase text-[#6b7a88]">{tx(lang, "รหัสบีบอัด (สี, กี่ช่อง)", "The squeezed code (colour, how many)")}</p>
          {r.runs.map((row, y) => (
            <div key={y} className="flex flex-wrap items-center gap-1 py-0.5 text-sm font-extrabold text-[#1d2a36]">
              <span className="w-6 text-right text-xs font-bold text-[#6b7a88]">{y + 1}</span>
              {row.map((run, i) => (
                <RunChip key={i} run={run} palette={r.palette} dots={dots} />
              ))}
            </div>
          ))}
        </div>
        <Brushes palette={r.palette} brush={brush} setBrush={setBrush} dots={dots} />
        <Grid rows={rows} palette={r.palette} onTap={(x, y) => set(paint(rows, x, y, k, brush))} glow={glow} label={tx(lang, "ภาพของเธอ: แตะเพื่อระบาย", "Your picture: tap to paint")} />
      </>
    );
  }
  const rows = a as Run[][];
  const w = r.picture[0].length;
  const edit = (y: number, fn: (row: Run[]) => Run[]) => set(rows.map((row, yy) => (yy === y ? fn(row.map(([c, n]) => [c, n] as Run)) : row)));
  return (
    <>
      <div className="grid grid-cols-2 items-start gap-2">
        <div>
          <p className="text-center text-xs font-extrabold uppercase text-[#6b7a88]">{tx(lang, "ภาพ", "The picture")}</p>
          <Grid rows={r.picture} palette={r.palette} label={tx(lang, "ภาพ", "The picture")} small />
        </div>
        <div>
          <p className="text-center text-xs font-extrabold uppercase text-[#6b7a88]">{tx(lang, "รหัสของเธอวาด", "Your code draws")}</p>
          <Grid rows={rows.map((row) => expandRow(row).slice(0, w))} palette={r.palette} label={tx(lang, "สิ่งที่รหัสของเธอวาด", "What your code draws")} small />
        </div>
      </div>
      <div className="space-y-2" role="group" aria-label={tx(lang, "รหัสบีบอัดของเธอ", "Your squeezed code")}>
        {rows.map((row, y) => {
          const len = expandRow(row).length;
          return (
            <div key={y} className={`rounded-2xl bg-white p-1.5 shadow-sm ${glow.has(`row ${y}`) ? glowRing : ""}`}>
              <div className="flex flex-wrap items-center gap-1">
                <span className="w-6 text-right text-xs font-bold text-[#6b7a88]">{y + 1}</span>
                {row.map(([c, n], i) => (
                  <span key={i} className="inline-flex items-center gap-0.5 rounded-xl bg-[#eef2f6] p-0.5">
                    <button
                      type="button"
                      onClick={() => edit(y, (rr) => ((rr[i][0] = (c + 1) % k), rr))}
                      className="flex h-11 w-11 items-center justify-center rounded-lg"
                      aria-label={tx(lang, `ช่วงที่ ${i + 1} สี${colourName(r.palette, c, lang)}: แตะเพื่อเปลี่ยน`, `Run ${i + 1} colour ${colourName(r.palette, c)}: tap to change`)}
                    >
                      <span className="h-7 w-7 rounded-full border-2 border-[#1d2a36]" style={{ background: COLOURS[r.palette[c]] }} />
                    </button>
                    <button type="button" disabled={n <= 1} onClick={() => edit(y, (rr) => ((rr[i][1] = n - 1), rr))} className="h-11 w-11 rounded-lg bg-white font-extrabold disabled:opacity-40" aria-label={tx(lang, "ลดหนึ่ง", "One fewer")}>
                      −
                    </button>
                    <span className="min-w-7 text-center text-lg font-extrabold tabular-nums">{dots ? <Dots n={n} /> : n}</span>
                    <button type="button" disabled={n >= w} onClick={() => edit(y, (rr) => ((rr[i][1] = n + 1), rr))} className="h-11 w-11 rounded-lg bg-white font-extrabold disabled:opacity-40" aria-label={tx(lang, "เพิ่มหนึ่ง", "One more")}>
                      +
                    </button>
                    <button type="button" onClick={() => edit(y, (rr) => rr.filter((_, j) => j !== i))} className="h-11 w-11 rounded-lg font-extrabold text-[#6b7a88]" aria-label={tx(lang, "ลบช่วงนี้", "Remove this run")}>
                      ×
                    </button>
                  </span>
                ))}
                <button
                  type="button"
                  disabled={len >= w}
                  onClick={() => edit(y, (rr) => [...rr, [rr.length && rr[rr.length - 1][0] === 0 ? 1 : 0, 1]])}
                  className="h-11 rounded-xl border-2 border-dashed border-[#16a2b8] px-2 text-sm font-extrabold text-[#0b7285] disabled:opacity-40"
                >
                  + {tx(lang, "ช่วง", "run")}
                </button>
                <span className={`ml-auto text-xs font-extrabold ${len === w ? "text-[#2c8c45]" : "text-[#9a6b00]"}`}>
                  {len}/{w}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

// ---------------------------------------------------------------- letters

function CodeTable({ table }: { table: "A1" | "ascii" }) {
  const lang = useGameLang();
  const base = table === "A1" ? 1 : 65;
  return (
    <details className="rounded-2xl bg-white p-2 text-sm shadow-sm">
      <summary className="min-h-11 cursor-pointer content-center font-extrabold text-[#0b5f86]">{tx(lang, "ตารางรหัส", "Code table")} ({table === "A1" ? "A = 1" : "ASCII: A = 65"})</summary>
      <div className="mt-1 flex flex-wrap gap-1">
        {Array.from({ length: 26 }, (_, i) => (
          <span key={i} className="rounded-lg bg-[#eef2f6] px-1.5 py-0.5 font-bold tabular-nums text-[#1d2a36]">
            {String.fromCharCode(65 + i)}={base + i}
          </span>
        ))}
        {table === "ascii" && <span className="rounded-lg bg-[#eef2f6] px-1.5 py-0.5 font-bold text-[#1d2a36]">a=97 … z=122 · 0=48 · {tx(lang, "เว้นวรรค", "space")}=32</span>}
      </div>
    </details>
  );
}

function Letters({ r, a, set, glow }: ViewProps<LettersRound>) {
  const lang = useGameLang();
  // decode: start on the first empty slot, so a letter that is already given is not overwritten
  const [sel, setSel] = useState(() => (r.task === "decode" ? Math.max(0, (a as string[]).indexOf("")) : 0));
  const [lo, hi] = TABLE_RANGE[r.codeTable];
  if (r.task === "encode") {
    const codes = a as number[];
    return (
      <>
        <CodeTable table={r.codeTable} />
        <div className="space-y-2" role="group" aria-label={tx(lang, "รหัสของเธอ", "Your codes")}>
          {[...r.word].map((ch, i) => (
            <div key={i} className={`flex flex-wrap items-center gap-1.5 rounded-2xl bg-white p-1.5 shadow-sm ${glow.has(String(i)) ? glowRing : ""}`}>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1d2a36] text-2xl font-extrabold text-white">{ch === " " ? "␣" : ch}</span>
              {[-10, -1].map((d) => (
                <button key={d} type="button" disabled={codes[i] + d < lo} onClick={() => set(codes.map((c, j) => (j === i ? c + d : c)))} className={`${btn} bg-[#eef2f6] text-[#1d2a36]`}>
                  {d}
                </button>
              ))}
              <span className="min-w-12 text-center text-2xl font-extrabold tabular-nums text-[#1d2a36]">{codes[i]}</span>
              {[1, 10].map((d) => (
                <button key={d} type="button" disabled={codes[i] + d > hi} onClick={() => set(codes.map((c, j) => (j === i ? c + d : c)))} className={`${btn} bg-[#eef2f6] text-[#1d2a36]`}>
                  +{d}
                </button>
              ))}
              <span className="ml-auto text-right text-xs font-bold text-[#6b7a88]">
                {tx(lang, "ได้", "makes")} <span className="text-base font-extrabold text-[#1d2a36]">{codeLetter(codes[i], r.codeTable)}</span>
                {r.codeTable === "ascii" && <span className="block font-mono">{toBits(codes[i], 8)}</span>}
              </span>
            </div>
          ))}
        </div>
      </>
    );
  }
  const letters = a as string[];
  const pick = (ch: string) => {
    set(letters.map((c, j) => (j === sel ? ch : c)));
    const empty = letters.map((c, j) => (!c && j !== sel ? j : -1)).filter((j) => j >= 0);
    const next = empty.find((j) => j > sel) ?? empty[0];
    if (next !== undefined) setSel(next);
  };
  return (
    <>
      <CodeTable table={r.codeTable} />
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={tx(lang, "ข้อความ", "The message")}>
        {r.codes.map((code, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setSel(i)}
            aria-pressed={sel === i}
            className={`flex min-h-20 min-w-14 flex-col items-center justify-center rounded-2xl bg-white p-1 shadow ${sel === i ? "ring-4 ring-[#7c4dff]" : ""} ${glow.has(String(i)) ? glowRing : ""}`}
            aria-label={tx(lang, `รหัส ${code} ตัวอักษรของเธอ ${letters[i] || tx(lang, "ว่าง", "empty")}`, `Code ${code}, your letter ${letters[i] || "empty"}`)}
          >
            <span className="text-sm font-extrabold tabular-nums text-[#6b7a88]">{code}</span>
            <span className="text-3xl font-extrabold text-[#1d2a36]">{letters[i] === " " ? "␣" : letters[i] || "?"}</span>
            {letters[i] && <span className="text-[10px] font-bold text-[#8a97a4]">= {letterCode(letters[i], r.codeTable)}</span>}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-1" role="group" aria-label={tx(lang, "เลือกตัวอักษร", "Pick a letter")}>
        {letterChoices(r).map((ch) => (
          <button key={ch} type="button" onClick={() => pick(ch)} className="h-11 w-11 rounded-xl bg-white text-lg font-extrabold text-[#1d2a36] shadow">
            {ch === " " ? "␣" : ch}
          </button>
        ))}
      </div>
    </>
  );
}

// ---------------------------------------------------------------- parity

function Parity({ r, a, set, glow }: ViewProps<ParityRound>) {
  const lang = useGameLang();
  const grid = a as string[];
  const odd = oddLines(grid);
  const showCols = r.task === "fix" || r.solution.length > r.bits.length;
  const w = grid[0].length;
  const ones = (s: string) => [...s].filter((c) => c === "1").length;
  const badge = (n: number, key: string) => (
    <span key={key} className={`flex h-9 w-9 items-center justify-center self-center justify-self-center rounded-full text-sm font-extrabold ${n % 2 ? "bg-[#ff8a1f] text-white" : "bg-[#e7f7ea] text-[#2c8c45]"}`}>{n}</span>
  );
  return (
    <>
      <p className="text-center text-sm font-bold text-[#6b7a88]">
        {r.task === "add"
          ? tx(lang, "ตั้งบิตพาริตีที่เป็นเส้นประ ให้ทุกแถวมีเลข 1 เป็นจำนวนคู่", "Set the dashed parity bits so every line has an even number of ones.")
          : tx(lang, "มีหนึ่งบิตพลิกระหว่างทาง! หาให้เจอ แล้วแตะพลิกกลับ", "One bit flipped on the way! Find it and tap it to flip it back.")}
      </p>
      <div className="mx-auto grid w-full gap-1" style={{ gridTemplateColumns: `repeat(${w + 1}, minmax(0, 1fr))`, maxWidth: `${(w + 1) * 3.2}rem` }} role="group" aria-label={tx(lang, "บิต", "Bits")}>
        {grid.map((row, y) => [
          ...[...row].map((c, x) => {
            const parity = r.task === "add" && isParityCell(r, x, y);
            const canTap = r.task === "fix" || parity;
            const hot = odd.rows.includes(y) || (showCols && odd.cols.includes(x));
            return (
              <button
                key={`${x},${y}`}
                type="button"
                disabled={!canTap}
                onClick={() => set(grid.map((rr, yy) => (yy === y ? rr.slice(0, x) + (c === "1" ? "0" : "1") + rr.slice(x + 1) : rr)))}
                className={`aspect-square rounded-lg text-xl font-extrabold ${c === "1" ? "bg-[#1d2a36] text-white" : "bg-white text-[#1d2a36]"} ${parity ? "border-4 border-dashed border-[#7c4dff]" : hot ? "border-2 border-[#ffb020]" : ""} ${glow.has(`${x},${y}`) ? glowRing : ""}`}
                aria-label={tx(lang, `แถว ${y + 1} คอลัมน์ ${x + 1}: ${c}${parity ? " (บิตพาริตี)" : ""}`, `Row ${y + 1}, column ${x + 1}: ${c}${parity ? " (parity bit)" : ""}`)}
              >
                {c}
              </button>
            );
          }),
          badge(ones(row), `r${y}`),
        ])}
        {showCols && [...grid[0]].map((_, x) => badge(ones(grid.map((rr) => rr[x]).join("")), `c${x}`))}
      </div>
      <p className="text-center text-xs font-bold text-[#6b7a88]">{tx(lang, "วงกลมนับเลข 1: เขียว = คู่ ส้ม = คี่", "Circles count the ones: green = even, orange = odd.")}</p>
    </>
  );
}

// ---------------------------------------------------------------- rgb

const CHANNELS = [
  { name: "Red", th: "แดง", color: "#e5383b" },
  { name: "Green", th: "เขียว", color: "#43c463" },
  { name: "Blue", th: "น้ำเงิน", color: "#2f80ed" },
];

function Mixer({ r, a, set, glow }: ViewProps<RgbRound>) {
  const lang = useGameLang();
  const rgb = a as Rgb;
  const css = (c: Rgb) => `rgb(${c.join(",")})`;
  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <div className="text-center">
          <div className="h-20 rounded-2xl border-4 border-white shadow" style={{ background: css(r.target) }} />
          <p className="mt-1 text-xs font-extrabold uppercase text-[#6b7a88]">{tx(lang, "ทำให้เหมือนนี้", "Match this")}</p>
          {r.showNumbers && <p className="text-sm font-extrabold tabular-nums text-[#1d2a36]">({r.target.join(", ")})</p>}
        </div>
        <div className="text-center">
          <div className="h-20 rounded-2xl border-4 border-white shadow" style={{ background: css(rgb) }} />
          <p className="mt-1 text-xs font-extrabold uppercase text-[#6b7a88]">{tx(lang, "สีของเธอ", "Your colour")}</p>
        </div>
      </div>
      <div className="space-y-2" role="group" aria-label={tx(lang, "ค่าสี", "Colour bytes")}>
        {CHANNELS.map((ch, i) => (
          <div key={ch.name} className={`flex items-center gap-2 rounded-2xl bg-white p-1.5 shadow-sm ${glow.has(String(i)) ? glowRing : ""}`}>
            <span className="w-14 text-sm font-extrabold" style={{ color: ch.color }}>
              {tx(lang, ch.th, ch.name)}
            </span>
            <button type="button" disabled={rgb[i] - r.step < 0} onClick={() => set(rgb.map((v, j) => (j === i ? v - r.step : v)) as Rgb)} className={`${btn} bg-[#eef2f6] text-lg text-[#1d2a36]`} aria-label={tx(lang, `ลด${ch.th}`, `Less ${ch.name.toLowerCase()}`)}>
              −
            </button>
            <div className="flex-1">
              <div className="h-3 rounded-full bg-[#eef2f6]">
                <div className="h-3 rounded-full" style={{ width: `${(rgb[i] / 255) * 100}%`, background: ch.color }} />
              </div>
              <div className="mt-0.5 flex justify-between text-xs font-bold text-[#6b7a88]">
                <span className="text-base font-extrabold tabular-nums text-[#1d2a36]">{rgb[i]}</span>
                <span className="font-mono">{toBits(rgb[i], 8)}</span>
              </div>
            </div>
            <button type="button" disabled={rgb[i] + r.step > 255} onClick={() => set(rgb.map((v, j) => (j === i ? v + r.step : v)) as Rgb)} className={`${btn} bg-[#eef2f6] text-lg text-[#1d2a36]`} aria-label={tx(lang, `เพิ่ม${ch.th}`, `More ${ch.name.toLowerCase()}`)}>
              +
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
