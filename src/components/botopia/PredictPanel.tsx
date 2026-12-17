"use client";

// Predict levels (PRIMM: Predict before Run). The program is read-only; the child answers first and
// Run stays locked until then. Right: celebrate, then Nano runs it. Wrong: a friendly note and a
// step-by-step replay with the running block / line lit up, then another try (choices re-shuffled).
// The true answer always comes from the simulators (lib/botopia/predict.ts), never from level data.

import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import type { BotopiaEngine } from "./engine";
import { ACT_STYLE, IF_BG, LOOP_BG } from "./CodePanel";
import { showVar } from "./Py2Panel";
import type { TestState } from "./playback";
import { getSoundPrefs, sfx } from "@/lib/botopia/sound";
import { speakEnglish, stopSpeaking } from "@/lib/game/narrate";
import { sayAloud } from "@/lib/botopia/voice";
import { type Lang, tx, useGameLang } from "@/lib/botopia/lang";
import { CMD_LABEL, COND_LABEL, type Cmd, type Cond, type PredictLevelDef } from "@/lib/botopia/levels";
import { type Block, type Program, parsePython } from "@/lib/botopia/program";
import { MY_MOVE, lookOf } from "@/lib/botopia/myblocks";
import { COUNT_MAX, OUTCOMES, type PredictResult, blockLines, fixedProgram, predictMaps, predictRight, predictTruth, runPredict } from "@/lib/botopia/predict";

interface Props {
  level: PredictLevelDef;
  engRef: RefObject<BotopiaEngine | null>;
  /** which map the 3D scene shows, and show another one (count "fails" levels have several) */
  shownRef: RefObject<number>;
  showMap: (i: number) => void;
  running: boolean;
  setRunning: (r: boolean) => void;
  active: string | null;
  setActive: (p: string | null) => void;
  fast: boolean;
  setFast: (f: boolean) => void;
  /** false while the mission card is still open (Little Bots hear the question once it closes) */
  ready: boolean;
  /** the child predicted right after this many tries */
  onWin: (tries: number) => void;
}

type Phase = "ask" | "replay" | "done";

const MARK_COLORS = ["#e5383b", "#2f6fe0", "#2c9c4a", "#e8790c"];
const LETTERS = ["A", "B", "C", "D"];
const DIR_NAME: Record<string, { th: string; en: string }> = { N: { th: "เหนือ", en: "North" }, E: { th: "ตะวันออก", en: "East" }, S: { th: "ใต้", en: "South" }, W: { th: "ตะวันตก", en: "West" } };
const DIR_ARROW: Record<string, string> = { N: "⬆", E: "➡", S: "⬇", W: "⬅" };
/** a long stuck loop only shows its first steps */
const CAP = 40;

/** Little Bots: words read aloud (the browser's English voice), unless sounds are off */
const speak = (lang: Lang, text: string) => (lang === "th" ? sayAloud(text) : speakEnglish(text, !getSoundPrefs().sfx));

const CMD_TH: Record<Cmd, string> = { F: "เดินหน้า", L: "เลี้ยวซ้าย", R: "เลี้ยวขวา", J: "กระโดด", M: "ขุด", Z: "รอ" };
const COND_TH: Record<Cond, string> = { pathAhead: "มีทางข้างหน้า", pathLeft: "มีทางทางซ้าย", pathRight: "มีทางทางขวา", rockAhead: "มีหินข้างหน้า", atFlag: "อยู่ที่ธง" };

const shuffled = (n: number) => {
  const a = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function defaultQuestion(lang: Lang, lv: PredictLevelDef, maps: number, bugs: number): string {
  const blocks = lv.view === "blocks";
  switch (lv.ask) {
    case "end_tile":
      return tx(lang, "นาโนจะไปหยุดที่ไหน? แตะตัวอักษร", "Where will Nano stop? Tap a letter.");
    case "facing":
      return tx(lang, "ตอนจบนาโนจะหันไปทางไหน?", "Which way will Nano face at the end?");
    case "count":
      return lv.metric === "fails"
        ? tx(lang, `โปรแกรมนี้จะล้มเหลวกี่แผนที่ จากทั้งหมด ${maps} แผนที่?`, `On how many of the ${maps} maps will this program FAIL?`)
        : lv.metric === "gears"
          ? tx(lang, "นาโนจะเก็บเฟืองได้กี่อัน?", "How many gears will Nano collect?")
          : lv.metric === "blocks"
            ? tx(lang, "จะมีบล็อกคำสั่งทำงานกี่บล็อก? นับทุกรอบที่ทำซ้ำด้วยนะ", "How many action blocks will run? Count each time a loop goes round.")
            : tx(lang, "นาโนจะเดินกี่ช่อง?", "How many squares will Nano move?");
    case "output":
      return tx(lang, "โปรแกรมนี้จะพิมพ์อะไร? พิมพ์หนึ่งบรรทัดต่อหนึ่งคำสั่งพิมพ์", "What will this program print? Type one line for each line it prints.");
    case "choose":
      return lv.view === "blocks" || lv.view === "typed"
        ? tx(lang, "พอนาโนรันโปรแกรมนี้ จะเกิดอะไรขึ้น?", "What will happen when Nano runs this program?")
        : tx(lang, "โปรแกรมนี้จะพิมพ์อะไร?", "What will this program print?");
    case "table":
      return tx(lang, "ไล่ดูโปรแกรม: เติมช่องว่างในตาราง", "Trace the program: fill in the empty cells of the table.");
    case "tap_lines":
      return tx(
        lang,
        `มี${blocks ? "บล็อก" : "บรรทัด"}ที่ผิด ${bugs} ${blocks ? "บล็อก" : "บรรทัด"} แตะเลย!`,
        `${bugs} ${blocks ? (bugs > 1 ? "blocks are" : "block is") : bugs > 1 ? "lines are" : "line is"} wrong. Tap ${bugs > 1 ? "them" : "it"}!`,
      );
  }
}

// ---------------------------------------------------------------- code with colours

const PY_WORDS = "def for in range while if elif else not and or return print True False None break continue pass len".split(" ");
const LANG_WORDS: Record<string, string[]> = {
  pseudocode: "FOR TO STEP NEXT ENDFOR WHILE ENDWHILE DO REPEAT UNTIL IF THEN ELSE ELSEIF ENDIF OUTPUT PRINT INPUT FUNCTION ENDFUNCTION PROCEDURE ENDPROCEDURE RETURN AND OR NOT MOD DIV TRUE FALSE".split(" "),
  sql: "SELECT FROM WHERE ORDER BY GROUP HAVING JOIN INNER LEFT ON AS AND OR NOT IN INSERT INTO VALUES UPDATE SET DELETE COUNT SUM AVG MIN MAX ASC DESC LIMIT DISTINCT NULL IS".split(" "),
  c: "int char long float double void struct return if else for while do break continue const sizeof printf NULL".split(" "),
  java: "class public private protected static void int boolean String new return if else for while this extends super true false null System".split(" "),
  js: "const let var function return if else for while of in new class this true false null undefined await async fetch console".split(" "),
  shell: "echo cd ls cat grep for do done if then else fi in mkdir rm cp mv chmod wc sort head tail".split(" "),
  lambda: [],
  asm: [],
};
const CASELESS = ["pseudocode", "sql", "asm"];
/** where a comment starts in each language (C's "i--" and SQL's ";" are not comments) */
const COMMENT: Record<string, string> = {
  python: "#.*",
  shell: "#.*",
  pseudocode: "\\/\\/.*",
  c: "\\/\\/.*",
  java: "\\/\\/.*",
  js: "\\/\\/.*",
  sql: "--.*",
  lambda: "--.*",
  asm: ";.*",
};

/** One line of code as coloured spans: keywords, strings, numbers and comments. */
function Colored({ line, lang }: { line: string; lang: string }) {
  const words = lang === "python" ? PY_WORDS : (LANG_WORDS[lang] ?? []);
  const caseless = CASELESS.includes(lang);
  const comment = COMMENT[lang] ?? "#.*";
  const parts = line.match(new RegExp(`(${comment})|("[^"]*"?|'[^']*'?)|(\\b\\d+\\b)|([A-Za-z_]\\w*)|(λ|\\\\)|(\\s+|.)`, "g")) ?? [];
  const isComment = (p: string) => new RegExp(`^(${comment})$`).test(p);
  // assembly: the first word on a line is the instruction
  const firstWord = lang === "asm" ? parts.findIndex((p) => /^[A-Za-z_]/.test(p)) : -1;
  return (
    <>
      {parts.map((p, i) => {
        let color: string | undefined;
        if (isComment(p)) color = "#7f97ad";
        else if (/^["']/.test(p)) color = "#ffd08a";
        else if (/^\d/.test(p)) color = "#b9f18c";
        else if (p === "λ" || p === "\\") color = "#ff9ad5";
        else if (/^[A-Za-z_]/.test(p)) {
          const kw = caseless ? words.includes(p.toUpperCase()) : words.includes(p);
          if (kw || i === firstWord) color = "#ff9ad5";
        }
        return (
          <span key={i} style={color ? { color } : undefined}>
            {p}
          </span>
        );
      })}
    </>
  );
}

function CodeView(p: { code: string; lang: string; activeLine?: number; failLine?: number; taps?: Set<number>; onTap?: (n: number) => void; fixed?: Set<number>; label: string }) {
  return (
    <div className="overflow-x-auto rounded-2xl bg-[#1d2a36] py-2 font-mono text-sm leading-relaxed text-[#d7ecff]" aria-label={p.label}>
      {p.code.split("\n").map((l, i) => {
        const n = i + 1;
        const tapped = p.taps?.has(n);
        const bg =
          p.activeLine === n ? "bg-[#ffd23f] text-[#1d2a36]" : tapped ? "bg-[#e5383b]/35" : p.fixed?.has(n) ? "bg-[#43c463]/35" : p.failLine === n ? "bg-[#e5383b]/60" : "";
        const body = (
          <>
            <span className="mr-3 inline-block w-6 shrink-0 text-right text-[#6b8aa8]">{n}</span>
            <span className="whitespace-pre">{l ? <Colored line={l} lang={p.lang} /> : " "}</span>
            {tapped && <span className="ml-auto pl-2">🐞</span>}
          </>
        );
        return p.onTap && l.trim() ? (
          <button key={i} type="button" onClick={() => p.onTap!(n)} aria-pressed={tapped} className={`flex min-h-11 w-full items-center px-2 text-left ${bg}`}>
            {body}
          </button>
        ) : (
          <div key={i} className={`flex px-2 ${bg}`}>
            {body}
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------- read-only blocks

function BlockView(p: { prog: Program; active: string | null; failPath: string | null; tapLines?: Map<string, number>; taps?: Set<number>; onTap?: (n: number) => void; big: boolean }) {
  const lang = useGameLang();
  const { prog } = p;
  const row = (b: Block, path: string) => {
    let bg: string;
    let label: string;
    if (b.k === "act") {
      bg = ACT_STYLE[b.c].bg;
      label = `${ACT_STYLE[b.c].icon} ${tx(lang, CMD_TH[b.c], CMD_LABEL[b.c])}`;
    } else if (b.k === "call") {
      bg = lookOf(prog, b.f).color;
      label = `${lookOf(prog, b.f).icon} ${b.f === MY_MOVE ? tx(lang, "ทำท่าของฉัน", "Do My Move") : b.f}${b.args?.length ? ` (${b.args.join(", ")})` : ""}`;
    } else if (b.k === "count") {
      bg = LOOP_BG;
      label = b.zero ? tx(lang, "🔢 ตัวนับ = 0", "🔢 Counter = 0") : tx(lang, "🔢 ตัวนับ + 1", "🔢 Counter + 1");
    } else if (b.k === "rep") {
      bg = LOOP_BG;
      label = tx(lang, `🔁 ทำซ้ำ ${b.n} ครั้ง`, `🔁 Repeat ${b.n} times`);
    } else if (b.k === "while") {
      bg = LOOP_BG;
      label =
        b.cond === "atFlag" && b.neg
          ? tx(lang, "🔁 ทำซ้ำจนถึงธง", "🔁 Repeat until at the flag")
          : tx(lang, `🔁 ทำซ้ำขณะที่ ${b.neg ? "ไม่" : ""}${COND_TH[b.cond]}`, `🔁 Repeat while ${b.neg ? "not " : ""}${COND_LABEL[b.cond]}`);
    } else {
      bg = IF_BG;
      label = tx(lang, `❓ ถ้า ${b.neg ? "ไม่" : ""}${COND_TH[b.cond]}`, `❓ If ${b.neg ? "not " : ""}${COND_LABEL[b.cond]}`);
    }
    const line = p.tapLines?.get(path);
    const tapped = line !== undefined && !!p.taps?.has(line);
    const ring = p.active === path ? "ring-4 ring-[#ffd23f]" : tapped ? "ring-4 ring-[#e5383b]" : p.failPath === path ? "ring-4 ring-[#e5383b]/60" : "";
    const cls = `flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left font-extrabold text-white shadow-[0_2px_0_rgba(0,0,0,.2)] ${p.big ? "min-h-14 text-xl" : "min-h-11"}`;
    return (
      <div key={path} className={`my-0.5 rounded-xl ${ring}`}>
        {p.onTap && line !== undefined ? (
          <button type="button" onClick={() => p.onTap!(line)} aria-pressed={tapped} className={cls} style={{ background: bg }}>
            {label}
            {tapped && <span className="ml-auto">🐞</span>}
          </button>
        ) : (
          <div className={cls} style={{ background: bg }}>
            {label}
          </div>
        )}
        {(b.k === "rep" || b.k === "while") && list(b.body, `${path}/b`)}
        {b.k === "if" && list(b.then, `${path}/t`)}
        {b.k === "if" && b.else && (
          <>
            <div className="ml-3 text-xs font-extrabold uppercase text-[#6b7a88]">{tx(lang, "ไม่งั้น", "else")}</div>
            {list(b.else, `${path}/e`)}
          </>
        )}
      </div>
    );
  };
  const list = (bs: Block[], id: string) => <div className={id.includes("/") ? "ml-3 border-l-4 border-[#e3e9ef] pl-2" : ""}>{bs.map((b, i) => row(b, `${id}:${i}`))}</div>;
  return (
    <div className="rounded-2xl bg-white p-2 shadow-inner" aria-label={tx(lang, "โปรแกรมของนาโน (อ่านอย่างเดียว)", "Nano's program (read only)")}>
      {Object.entries(prog.fns).map(([f, body]) => (
        <div key={f} className="mb-2 rounded-xl p-2" style={{ background: `${lookOf(prog, f).color}22` }}>
          <div className="text-sm font-extrabold" style={{ color: lookOf(prog, f).color }}>
            {lookOf(prog, f).icon} {tx(lang, "สร้าง", "Define")} {f === MY_MOVE ? tx(lang, "ท่าของฉัน", "My Move") : f}
          </div>
          {list(body, `f:${f}`)}
        </div>
      ))}
      {Object.keys(prog.fns).length > 0 && <div className="mb-1 text-sm font-extrabold text-[#1d2a36]">{tx(lang, "โปรแกรมหลัก", "Main program")}</div>}
      {list(prog.main, "m")}
    </div>
  );
}

// ---------------------------------------------------------------- the panel

export default function PredictPanel({ level, engRef, shownRef, showMap, running, setRunning, active, setActive, fast, setFast, ready, onWin }: Props) {
  const lang = useGameLang();
  const truth = useMemo(() => predictTruth(level), [level]);
  const maps = useMemo(() => predictMaps(level), [level]);
  const little = !!level.little;
  const bugs = level.bugLines ?? [];
  const question = level.question ?? defaultQuestion(lang, level, maps.length, bugs.length);
  const robot = level.view === "blocks" || level.view === "typed";
  const fails = level.ask === "count" && level.metric === "fails";

  const [phase, setPhase] = useState<Phase>("ask");
  const [tries, setTries] = useState(0);
  // answer order: shuffled, so the right answer's place says nothing (the compass stays N, E, S, W)
  const shuffleChoices = () => (level.ask === "facing" ? [0, 1, 2, 3] : shuffled(truth.choices?.length ?? 0));
  const [order, setOrder] = useState(shuffleChoices);
  const [picked, setPicked] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [count, setCount] = useState(0);
  const [cells, setCells] = useState<Record<string, string>>({});
  /** table: the cells as they were at the last check (only those show right / not yet) */
  const [checked, setChecked] = useState<Record<string, string> | null>(null);
  const [taps, setTaps] = useState<Set<number>>(new Set());
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [step, setStep] = useState(0);
  const [mapStates, setMapStates] = useState<TestState[]>(() => maps.map(() => "wait"));
  /** the run being replayed or shown (the fixed program once every bug is found) */
  const [shownRun, setShownRun] = useState<{ code: string; py2: boolean } | null>(null);
  const busy = useRef(false);

  const tapLevel = level.ask === "tap_lines";
  const code = phase === "done" && tapLevel ? fixedProgram(level) : level.program;
  const prog = useMemo(() => (robot ? parsePython(code) : null), [robot, code]);
  const linesOf = useMemo(() => (robot ? blockLines(code) : null), [robot, code]);
  // during a replay the answer program runs (for a text view: its Python twin)
  const runSrc = shownRun ?? { code: truth.source.code, py2: truth.source.py2 };
  const results = useMemo(() => runPredict(level, runSrc.code, runSrc.py2), [level, runSrc.code, runSrc.py2]);
  const main = results[0];
  const steps = main.reason === "loop" ? main.steps.slice(0, CAP) : main.steps;
  const printed = steps.slice(0, step).flatMap((s) => (s.event === "print" && s.text !== undefined ? [s.text] : []));
  const activeLine = active?.startsWith("py:") ? Number(active.slice(3)) : active && linesOf ? linesOf.get(active) : undefined;
  const failPath = phase === "replay" && step >= steps.length ? (main.failPath ?? null) : null;
  const failLine = failPath?.startsWith("py:") ? Number(failPath.slice(3)) : failPath && linesOf ? linesOf.get(failPath) : undefined;

  // Little Bots: the question is read aloud (once the mission card is closed)
  useEffect(() => {
    if (little && ready && phase === "ask") speak(lang, question);
  }, [little, ready, phase, question, lang]);
  useEffect(() => () => stopSpeaking(), []);

  // answer labels over the map: letters on candidate tiles, compass letters around the map
  useEffect(() => {
    // after the parent's effect has built the 3D scene
    const id = window.requestAnimationFrame(() => {
      const e = engRef.current;
      if (!e) return;
      const m = maps[0];
      if (level.ask === "end_tile" && truth.choices)
        e.setMarks(
          order.map((ci, i) => {
            const [x, z] = truth.choices![ci].split(",").map(Number);
            return { x, z, text: LETTERS[i], color: MARK_COLORS[i], big: little };
          }),
        );
      else if (level.ask === "facing")
        e.setMarks([
          { x: (m.w - 1) / 2, z: -1.5, text: "N", color: MARK_COLORS[0], big: little },
          { x: m.w + 0.5, z: (m.d - 1) / 2, text: "E", color: MARK_COLORS[1], big: little },
          { x: (m.w - 1) / 2, z: m.d + 0.5, text: "S", color: MARK_COLORS[2], big: little },
          { x: -1.5, z: (m.d - 1) / 2, text: "W", color: MARK_COLORS[3], big: little },
        ]);
    });
    return () => window.cancelAnimationFrame(id);
  }, [engRef, level.ask, little, maps, order, truth.choices]);

  const ms = fast ? 260 : 520;

  /** count "fails": play EVERY map (unlike playMaps, which stops at the first failure), so the child can count them */
  const playEveryMap = async (e: BotopiaEngine, rs: PredictResult[]) => {
    const states = rs.map((): TestState => "wait");
    for (let i = 0; i < rs.length; i++) {
      if (shownRef.current !== i) showMap(i);
      else e.resetNano();
      states[i] = "run";
      setMapStates([...states]);
      const r = rs[i];
      if (!(await e.play([r.reason === "loop" ? r.steps.slice(0, CAP) : r.steps], ms, setActive))) return false;
      states[i] = r.win ? "ok" : "bad";
      setMapStates([...states]);
      if (i < rs.length - 1) await new Promise((res) => window.setTimeout(res, 700));
    }
    return true;
  };

  /** play the whole run in 3D (every map for a "fails" question); false if stopped */
  const playAll = async (rs = results) => {
    const e = engRef.current;
    if (!e) return false;
    setRunning(true);
    let ok: boolean;
    if (fails) ok = await playEveryMap(e, rs);
    else {
      if (shownRef.current !== 0) showMap(0);
      else e.resetNano();
      const r = rs[0];
      ok = await e.play([r.reason === "loop" ? r.steps.slice(0, CAP) : r.steps], ms, setActive);
    }
    setActive(null);
    setRunning(false);
    return ok;
  };

  const submit = async (given: string) => {
    if (busy.current || running || phase !== "ask") return;
    busy.current = true;
    const t = tries + 1;
    setTries(t);
    setPicked(given);
    if (level.ask === "table") setChecked(cells);
    if (predictRight(level, truth, given)) {
      sfx("correct");
      setNote({
        ok: true,
        text: little ? tx(lang, "ใช่เลย! เธอทำได้! มาดูนาโนทำกัน!", "Yes! You got it! Watch Nano do it!") : tx(lang, "ใช่เลย! เธอทายถูก! ลองดูตอนมันรันกัน", "Yes! You predicted it! Now watch it run."),
      });
      if (little) speak(lang, tx(lang, "ใช่เลย! เธอทำได้! มาดูนาโนทำกัน!", "Yes! You got it! Watch Nano do it!"));
      setPhase("done");
      // a code review level runs the FIXED program, so the child sees the fixes work
      const run = tapLevel ? { code: fixedProgram(level), py2: level.view === "py2" } : null;
      setShownRun(run);
      const rs = run ? runPredict(level, run.code, run.py2) : results;
      if (await playAll(rs)) engRef.current?.celebrate();
      busy.current = false;
      onWin(t);
      return;
    }
    sfx("wrong");
    setNote({ ok: false, text: wrongText(given) });
    if (little) speak(lang, tx(lang, "เกือบแล้ว! มาดูนาโนทีละก้าวกัน", "Good try! Let's watch Nano, one step at a time."));
    setShownRun(null);
    setPhase("replay");
    setStep(0);
    engRef.current?.resetNano();
    if (shownRef.current !== 0) showMap(0);
    busy.current = false;
  };

  const wrongText = (given: string): string => {
    const watch = fails
      ? tx(lang, "มาดูทุกแผนที่กัน", "Let's watch every map.")
      : tx(lang, "มาดูว่าจริงๆ เกิดอะไรขึ้น ทีละก้าว", "Let's watch what really happens, one step at a time.");
    if (tapLevel) {
      const found = [...taps].filter((n) => bugs.includes(n)).length;
      const extra = taps.size - found;
      const thing = tx(lang, robot && level.view === "blocks" ? "บล็อก" : "บรรทัด", robot && level.view === "blocks" ? "blocks" : "lines");
      return tx(
        lang,
        `เธอเจอ${thing}ที่ผิด ${found} จาก ${bugs.length}${extra ? ` และอีก ${extra} ที่แตะนั้นไม่ผิด` : ""} ${watch}`,
        `You found ${found} of ${bugs.length} wrong ${robot && level.view === "blocks" ? "blocks" : "lines"}${extra ? `, and ${extra} you tapped ${extra > 1 ? "are" : "is"} fine` : ""}. ${watch}`,
      );
    }
    if (level.ask === "table") {
      const right = (level.table?.fill ?? []).flatMap((r) => truth.rows[r].map((v, c) => (cells[`${r}:${c}`] ?? "").trim() === v)).filter(Boolean).length;
      return tx(lang, `ถูกแล้ว ${right} ช่อง ${watch}`, `${right} cell${right === 1 ? " is" : "s are"} right already. ${watch}`);
    }
    if (level.ask === "count") return tx(lang, `เธอตอบ ${given} ${watch}`, `You said ${given}. ${watch}`);
    return tx(lang, `เกือบแล้ว! ${watch}`, `Good try! ${watch}`);
  };

  /** step-by-step replay: one simulator step per tap, with its block / line lit up */
  const nextStep = async () => {
    const e = engRef.current;
    if (!e || running || step >= steps.length) return;
    setRunning(true);
    const st = steps[step];
    setStep(step + 1);
    await e.play([[st]], fast ? 260 : 420, setActive);
    setRunning(false);
  };
  const playRest = async () => {
    const e = engRef.current;
    if (!e || running) return;
    if (fails) {
      await playAll();
      setStep(steps.length);
      return;
    }
    setRunning(true);
    const rest = steps.slice(step);
    setStep(steps.length);
    await e.play([rest], ms, setActive);
    setActive(null);
    setRunning(false);
  };
  const tryAgain = () => {
    engRef.current?.resetNano();
    if (shownRef.current !== 0) showMap(0);
    setActive(null);
    setRunning(false);
    setOrder(shuffleChoices());
    setPicked(null);
    setNote(null);
    setStep(0);
    setMapStates(maps.map(() => "wait"));
    setPhase("ask");
  };

  const toggleTap = (n: number) => {
    if (phase !== "ask") return;
    sfx("tap");
    setTaps((s) => {
      const x = new Set(s);
      if (x.has(n)) x.delete(n);
      else x.add(n);
      return x;
    });
  };

  // ------------------------------------------------------------ answer controls

  const answerButtons = () => {
    if (!truth.choices) return null;
    const big = little ? "min-h-20 text-3xl" : "min-h-14 text-lg";
    return (
      <div className={`grid gap-2 ${level.ask === "choose" && !robot ? "" : "grid-cols-2"}`}>
        {order.map((ci, i) => {
          const c = truth.choices![ci];
          const wasPicked = picked === c && phase !== "ask";
          let label: React.ReactNode;
          let bg = "#ffffff";
          let fg = "#1d2a36";
          if (level.ask === "end_tile") {
            label = <span className="text-4xl">{LETTERS[i]}</span>;
            bg = MARK_COLORS[i];
            fg = "#ffffff";
          } else if (level.ask === "facing") {
            label = (
              <span className="flex items-center gap-2">
                <span className="text-3xl">{DIR_ARROW[c]}</span>
                {c} {!little && <span className="text-sm">{tx(lang, DIR_NAME[c].th, DIR_NAME[c].en)}</span>}
              </span>
            );
            bg = MARK_COLORS[ci];
            fg = "#ffffff";
          } else if (robot) {
            const o = OUTCOMES[c];
            label = (
              <span className="flex items-center gap-2 text-left">
                <span className={little ? "text-5xl" : "text-3xl"}>{o.icon}</span>
                {!little && <span className="text-base">{tx(lang, o.th, o.text)}</span>}
              </span>
            );
          } else label = <pre className="whitespace-pre-wrap text-left font-mono text-base">{c}</pre>;
          return (
            <button
              key={c}
              type="button"
              disabled={running || phase !== "ask"}
              onClick={() => submit(c)}
              aria-label={level.ask === "end_tile" ? tx(lang, `ช่อง ${LETTERS[i]}`, `Tile ${LETTERS[i]}`) : robot && level.ask === "choose" ? tx(lang, OUTCOMES[c].th, OUTCOMES[c].text) : undefined}
              className={`flex items-center justify-center rounded-2xl border-4 px-3 py-2 font-extrabold shadow-[0_4px_0_rgba(0,0,0,.2)] active:translate-y-0.5 disabled:opacity-60 ${big} ${
                wasPicked ? "border-[#1d2a36]" : "border-transparent"
              } ${level.ask === "choose" && !robot ? "justify-start" : ""}`}
              style={{ background: bg, color: fg }}
            >
              {label}
            </button>
          );
        })}
      </div>
    );
  };

  const checkButton = (given: string, ready: boolean) => (
    <button
      type="button"
      disabled={!ready || running || phase !== "ask"}
      onClick={() => submit(given)}
      className="min-h-12 w-full rounded-2xl bg-[#7c4dff] px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#5530c4] active:translate-y-0.5 disabled:bg-[#b9c4cf] disabled:shadow-none"
    >
      🔮 {tx(lang, "ตรวจคำทำนาย", "Check my prediction")}
    </button>
  );

  const answerControls = () => {
    switch (level.ask) {
      case "end_tile":
      case "facing":
      case "choose":
        return answerButtons();
      case "count":
        return (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-center gap-3">
              <button type="button" disabled={phase !== "ask" || count <= 0} onClick={() => setCount(count - 1)} className="h-14 w-14 rounded-2xl bg-white text-3xl font-extrabold text-[#1d2a36] shadow disabled:opacity-40" aria-label={tx(lang, "ลดหนึ่ง", "One less")}>
                −
              </button>
              <span className="min-w-16 text-center text-4xl font-extrabold text-[#1d2a36]" aria-live="polite">
                {count}
              </span>
              <button type="button" disabled={phase !== "ask" || count >= COUNT_MAX} onClick={() => setCount(count + 1)} className="h-14 w-14 rounded-2xl bg-white text-3xl font-extrabold text-[#1d2a36] shadow disabled:opacity-40" aria-label={tx(lang, "เพิ่มหนึ่ง", "One more")}>
                +
              </button>
            </div>
            {checkButton(String(count), true)}
          </div>
        );
      case "output":
        return (
          <div className="flex flex-col gap-2">
            <textarea
              value={text}
              disabled={phase !== "ask"}
              onChange={(e) => setText(e.target.value)}
              rows={Math.max(3, text.split("\n").length)}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              placeholder={tx(lang, "พิมพ์สิ่งที่มันพิมพ์ หนึ่งบรรทัดต่อหนึ่งคำสั่งพิมพ์", "Type what it prints, one line for each print")}
              className="w-full rounded-2xl bg-[#0f1720] p-3 font-mono text-base text-[#9ff2b0] outline-none ring-[#7c4dff] focus:ring-4"
              aria-label={tx(lang, "คำทำนายผลลัพธ์ของเธอ", "Your prediction of the output")}
            />
            {checkButton(text, text.trim() !== "")}
          </div>
        );
      case "table": {
        const cols = level.table?.cols ?? [];
        const fill = new Set(level.table?.fill ?? []);
        return (
          <div className="flex flex-col gap-2">
            <div className="overflow-x-auto">
              <table className="w-full border-separate border-spacing-1 text-center font-mono text-base font-bold">
                <thead>
                  <tr>
                    {cols.map((c) => (
                      <th key={c} className="rounded-lg bg-[#1d2a36] px-2 py-1 text-[#bde8ff]">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {truth.rows.map((row, r) => (
                    <tr key={r}>
                      {row.map((v, c) => {
                        const k = `${r}:${c}`;
                        if (!fill.has(r) || phase === "done")
                          return (
                            <td key={k} className={`rounded-lg px-2 py-2 ${fill.has(r) ? "bg-[#e7f7ea] text-[#2c8c45]" : "bg-[#eef2f6] text-[#1d2a36]"}`}>
                              {v}
                            </td>
                          );
                        const ok = (cells[k] ?? "").trim() === v;
                        const was = checked !== null && (checked[k] ?? "") === (cells[k] ?? "");
                        return (
                          <td key={k} className="p-0">
                            <input
                              value={cells[k] ?? ""}
                              disabled={phase !== "ask"}
                              onChange={(e) => setCells({ ...cells, [k]: e.target.value })}
                              inputMode={truth.rows.every((x) => /^\d+$/.test(x[c])) ? "numeric" : "text"}
                              autoCapitalize="off"
                              autoCorrect="off"
                              aria-label={tx(lang, `${cols[c]} แถว ${r + 1}`, `${cols[c]}, row ${r + 1}`)}
                              className={`h-11 w-full min-w-14 rounded-lg border-4 text-center outline-none ${was ? (ok ? "border-[#43c463] bg-[#e7f7ea]" : "border-[#ffb020] bg-[#fff8e6]") : "border-[#d5dde5] bg-white"}`}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {checkButton(
              truth.rows.map((row, r) => (fill.has(r) ? row.map((_, c) => (cells[`${r}:${c}`] ?? "").trim()) : row).join(" ")).join("\n"),
              [...fill].every((r) => truth.rows[r].every((_, c) => (cells[`${r}:${c}`] ?? "").trim() !== "")),
            )}
          </div>
        );
      }
      case "tap_lines":
        return (
          <div className="flex flex-col gap-2">
            <p className="text-center text-sm font-extrabold text-[#6b7a88]">
              🐞 {tx(lang, `แตะแล้ว ${taps.size} · ต้องหา ${bugs.length}`, `Tapped ${taps.size} · looking for ${bugs.length}`)}
            </p>
            {checkButton(
              [...taps].sort((a, b) => a - b).join(","),
              taps.size > 0,
            )}
          </div>
        );
    }
  };

  // ------------------------------------------------------------ layout

  const vars = Object.entries(level.vars ?? {});
  const langName = level.view === "text" ? (level.lang ?? "code") : level.view === "blocks" ? "blocks" : "python";
  // a replay runs the Python twin of a text view (or a py2 tracing copy): show it with its running line
  const showRef = truth.source.isReference && phase !== "ask";
  const refLabel =
    level.view === "text" ? tx(lang, "โปรแกรมเดียวกันใน Python", "The same program in Python") : tx(lang, "สำเนาสำหรับไล่ดูของนาโน (พิมพ์ทีละแถว)", "Nano's tracing copy (prints each row)");
  const tapHere = tapLevel && phase === "ask";

  return (
    <div className="flex flex-1 shrink-0 flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-[#1d2a36]">🔮 {tx(lang, "ทำนาย", "Predict")}</h2>
        <span className="rounded-xl bg-white px-2.5 py-1 text-sm font-extrabold uppercase text-[#5530c4]">
          {level.view === "text" ? langName : level.view === "py2" ? "Python" : level.view === "typed" ? tx(lang, "บล็อกพิมพ์", "Typed blocks") : tx(lang, "บล็อก", "Blocks")}
        </span>
      </div>

      {level.view === "blocks" && prog ? (
        <BlockView prog={prog} active={active} failPath={failPath} tapLines={tapHere ? (linesOf ?? undefined) : undefined} taps={taps} onTap={tapHere ? toggleTap : undefined} big={little} />
      ) : (
        <CodeView
          code={code}
          lang={langName}
          label={tx(lang, `โปรแกรม (${langName}, อ่านอย่างเดียว)`, `The program (${langName}, read only)`)}
          activeLine={truth.source.isReference ? undefined : activeLine}
          failLine={truth.source.isReference ? undefined : failLine}
          taps={tapHere ? taps : undefined}
          onTap={tapHere ? toggleTap : undefined}
          fixed={phase === "done" && tapLevel ? new Set(bugs) : undefined}
        />
      )}
      {showRef && (
        <div>
          <div className="mb-1 text-xs font-extrabold uppercase text-[#6b7a88]">{refLabel}</div>
          <CodeView code={truth.source.code} lang="python" label={refLabel} activeLine={activeLine} failLine={failLine} />
        </div>
      )}

      {vars.length > 0 && (
        <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-all rounded-2xl bg-[#fff8e6] p-2.5 font-mono text-xs font-bold text-[#7a5200]" aria-label={tx(lang, "ข้อมูลแผนที่", "Map data")}>
          {vars.map(([k, v]) => showVar(k, v)).join("\n")}
        </pre>
      )}

      {fails && (
        <div className="flex flex-wrap gap-2" aria-label={tx(lang, "แผนที่", "Maps")}>
          {maps.map((_, i) => {
            const st = mapStates[i];
            const bg = st === "ok" ? "#43c463" : st === "bad" ? "#e5383b" : st === "run" ? "#ffb020" : "#ffffff";
            return (
              <button
                key={i}
                type="button"
                disabled={running}
                onClick={() => showMap(i)}
                className="min-h-11 rounded-xl px-3 text-sm font-extrabold shadow"
                style={{ background: bg, color: st === "wait" ? "#1d2a36" : "white" }}
              >
                {tx(lang, "แผนที่", "Map")} {i + 1} {st === "ok" ? "✓" : st === "bad" ? "✗" : ""}
              </button>
            );
          })}
        </div>
      )}

      <div className="rounded-2xl bg-[#f0ebff] p-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className={`font-extrabold text-[#1d2a36] ${little ? "text-2xl" : "text-lg"}`}>{question}</h3>
          {little && (
            <button type="button" onClick={() => speak(lang, question)} className="h-12 w-12 shrink-0 rounded-2xl bg-white text-2xl shadow" aria-label={tx(lang, "ฟังคำถาม", "Hear the question")}>
              🔊
            </button>
          )}
        </div>
        <div className="mt-2">{answerControls()}</div>
      </div>

      {note && (
        <div className={`rounded-2xl border-2 p-3 font-bold ${note.ok ? "border-[#43c463] bg-[#e7f7ea] text-[#1f6b33]" : "border-[#ffb020] bg-[#fff8e6] text-[#7a5200]"} ${little ? "text-xl" : "text-sm"}`} role="status">
          {note.text}
        </div>
      )}

      {(printed.length > 0 || (phase === "done" && (main.output?.length ?? 0) > 0)) && (
        <div className="rounded-2xl bg-[#0f1720] p-2.5 font-mono text-sm text-[#9ff2b0]" aria-label={tx(lang, "สิ่งที่โปรแกรมพิมพ์ออกมา", "What the program printed")}>
          <div className="mb-1 font-sans text-xs font-extrabold text-[#8fa3b8]">{tx(lang, "ผลลัพธ์", "Output")}</div>
          {(phase === "done" ? (main.output ?? []) : printed).map((l, i) => (
            <div key={i}>{l || " "}</div>
          ))}
        </div>
      )}

      {phase === "replay" && (
        <div className="flex flex-col gap-2 rounded-2xl bg-white p-3 shadow">
          {!fails && (
            <p className="text-center text-sm font-extrabold text-[#6b7a88]">
              {tx(lang, `ก้าวที่ ${Math.min(step, steps.length)} จาก ${steps.length}`, `Step ${Math.min(step, steps.length)} of ${steps.length}`)}
              {main.reason === "loop" && tx(lang, " (ทำซ้ำไม่จบ เลยหยุดตรงนี้)", " (this loop never ends, so we stop here)")}
            </p>
          )}
          <div className="grid grid-cols-2 gap-2">
            {!fails && (
              <button
                type="button"
                disabled={running || step >= steps.length}
                onClick={nextStep}
                className={`rounded-2xl bg-[#ff8a1f] px-3 font-extrabold text-white shadow-[0_4px_0_#c0620c] active:translate-y-0.5 disabled:bg-[#b9c4cf] disabled:shadow-none ${little ? "min-h-16 text-2xl" : "min-h-12 text-lg"}`}
              >
                👣 {tx(lang, "ก้าวต่อไป", "Next step")}
              </button>
            )}
            <button
              type="button"
              disabled={running || step >= steps.length}
              onClick={playRest}
              className={`min-h-12 rounded-2xl bg-white px-3 text-base font-extrabold text-[#1d2a36] shadow ring-2 ring-[#e3e9ef] disabled:opacity-40 ${fails ? "col-span-2" : ""}`}
            >
              {fails ? tx(lang, "▶ ดูทุกแผนที่", "▶ Watch every map") : tx(lang, "⏩ เล่นที่เหลือ", "⏩ Play the rest")}
            </button>
          </div>
          <button
            type="button"
            disabled={running}
            onClick={tryAgain}
            className={`rounded-2xl bg-[#7c4dff] px-4 font-extrabold text-white shadow-[0_4px_0_#5530c4] active:translate-y-0.5 disabled:opacity-50 ${little ? "min-h-16 text-2xl" : "min-h-12 text-lg"}`}
          >
            🔁 {tx(lang, "ตอบอีกครั้ง", "Answer again")}
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {running && phase === "done" ? (
          <button
            type="button"
            onClick={() => {
              engRef.current?.resetNano();
              setRunning(false);
              setActive(null);
            }}
            className="min-h-12 flex-1 rounded-2xl bg-[#e5383b] px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#a52628]"
          >
            ■ {tx(lang, "หยุด", "Stop")}
          </button>
        ) : (
          <button
            type="button"
            disabled={phase !== "done" || running}
            onClick={() => playAll()}
            className="min-h-12 flex-1 rounded-2xl bg-[#43c463] px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45] active:translate-y-0.5 disabled:bg-[#b9c4cf] disabled:shadow-none"
          >
            {phase === "done" ? tx(lang, "▶ รันอีกครั้ง", "▶ Run again") : tx(lang, "🔒 รัน (ทำนายก่อนนะ!)", "🔒 Run (predict first!)")}
          </button>
        )}
        <button type="button" onClick={() => setFast(!fast)} className="min-h-12 rounded-2xl bg-white px-3 text-sm font-extrabold text-[#1d2a36] shadow">
          {fast ? tx(lang, "เร็ว", "Fast") : tx(lang, "ปกติ", "Normal")}
        </button>
      </div>
    </div>
  );
}
