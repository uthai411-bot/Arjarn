"use client";

// Creator Mode: build a level, set its rules (goal, blocks, backpack, look, Python), prove it can be
// solved under those rules with your own program, then put it on Family Island for your brothers
// and sisters. Your block count becomes the score to beat.
// Names are picked from word lists (no free typing), so nothing personal ends up in a level.

import Link from "next/link";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { BotopiaEngine } from "./engine";
import CodePanel from "./CodePanel";
import Py2Panel from "./Py2Panel";
import { SaveBlocksRow } from "./MyBlocks";
import { Hud, Modal, Recap, RewardToasts, StopHere, TouchControls, nextClass, playedEnough, useBotopiaSave, usePlayClock, useSoundScene } from "./ui";
import { type Program, countBlocks, toPython } from "@/lib/botopia/program";
import { runProgram } from "@/lib/botopia/sim";
import { duck, sfx } from "@/lib/botopia/sound";
import type { Py2Program } from "@/lib/botopia/py2";
import type { MapSpec, Pal } from "@/lib/botopia/levels";
import { customPyWins, runCustomPy } from "@/lib/botopia/custom-py";
import {
  type CellObj,
  type Grid,
  type LevelRules,
  GOALS,
  GRID,
  MAX_BACKPACK,
  MIN_BACKPACK,
  THEMES,
  checkBackpack,
  checkRuleSetup,
  checkRules,
  customWins,
  defaultRules,
  knowsPython,
  sortBlocks,
  withPlayerIsland,
  MAX_GEARS,
  MAX_HEIGHT,
  MAX_MADE,
  NAME_A,
  NAME_A_TH,
  NAME_B,
  NAME_B_TH,
  GOAL_TH,
  THEME_TH,
  palName,
  NAME_ICON,
  checkGrid,
  customCodeLevel,
  gridToSpec,
  knownPalette,
  parseCustom,
  starterGrid,
} from "@/lib/botopia/custom";
import { type Reward, islandsCleared, publishLevel } from "@/lib/botopia/save";
import { tx, useGameLang } from "@/lib/botopia/lang";

type Tool = "up" | "down" | "water" | "nano" | "flag" | "rock" | "tree" | "gear" | "erase";
const TOOLS: Array<{ id: Tool; icon: string; label: string; labelTh: string }> = [
  { id: "up", icon: "⬆️", label: "Raise", labelTh: "ยกสูง" },
  { id: "down", icon: "⬇️", label: "Lower", labelTh: "ลดต่ำ" },
  { id: "water", icon: "🌊", label: "Water", labelTh: "น้ำ" },
  { id: "nano", icon: "🤖", label: "Nano", labelTh: "นาโน" },
  { id: "flag", icon: "🚩", label: "Flag", labelTh: "ธง" },
  { id: "rock", icon: "🪨", label: "Rock", labelTh: "หิน" },
  { id: "tree", icon: "🌳", label: "Tree", labelTh: "ต้นไม้" },
  { id: "gear", icon: "⚙️", label: "Gear", labelTh: "เฟือง" },
  { id: "erase", icon: "🧽", label: "Erase", labelTh: "ลบ" },
];
const OBJ_ICON: Record<string, string> = { R: "🪨", T: "🌳", G: "⚙️", F: "🚩", N: "🤖↑", E: "🤖→", S: "🤖↓", W: "🤖←" };
const OBJ_NAME: Record<string, string> = {
  R: "rock",
  T: "tree",
  G: "gear",
  F: "flag",
  N: "Nano facing up",
  E: "Nano facing right",
  S: "Nano facing down",
  W: "Nano facing left",
};
const OBJ_NAME_TH: Record<string, string> = {
  R: "หิน",
  T: "ต้นไม้",
  G: "เฟือง",
  F: "ธง",
  N: "นาโนหันขึ้น",
  E: "นาโนหันขวา",
  S: "นาโนหันลง",
  W: "นาโนหันซ้าย",
};
const LAND = ["#5ab4f0", "#8ad66f", "#62b24f", "#3f8a35"];
const TURN: Record<string, CellObj> = { N: "E", E: "S", S: "W", W: "N" };
const isNano = (o: CellObj) => o === "N" || o === "E" || o === "S" || o === "W";

function applyTool(g: Grid, x: number, z: number, tool: Tool): Grid {
  const next = g.map((row) => row.map((c) => ({ ...c })));
  const c = next[z][x];
  const put = (o: CellObj) => {
    if (c.o === o) return void (c.o = "");
    if (o === "F" || isNano(o)) for (const row of next) for (const k of row) if (k.o === o || (isNano(o) && isNano(k.o))) k.o = "";
    if (o === "G" && next.flat().filter((k) => k.o === "G").length >= MAX_GEARS) return;
    c.o = o;
    c.h ||= 1;
  };
  switch (tool) {
    case "up":
      c.h = Math.min(MAX_HEIGHT, c.h + 1);
      break;
    case "down":
      c.h = Math.max(0, c.h - 1);
      if (c.h === 0) c.o = "";
      break;
    case "water":
      c.h = 0;
      c.o = "";
      break;
    case "nano":
      if (isNano(c.o)) c.o = TURN[c.o];
      else put("E");
      break;
    case "erase":
      c.o = "";
      break;
    default:
      put({ flag: "F", rock: "R", tree: "T", gear: "G" }[tool] as CellObj);
  }
  return next;
}

const STEPS = [
  { id: "build", label: "Build", labelTh: "สร้าง" },
  { id: "rules", label: "Rules", labelTh: "กติกา" },
  { id: "test", label: "Test", labelTh: "ทดสอบ" },
] as const;
type Step = (typeof STEPS)[number]["id"];

/** One rule card in the Rules step. */
function RuleCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl bg-white p-3 shadow">
      <h3 className="mb-2 font-extrabold text-[#1d2a36]">{title}</h3>
      {children}
    </div>
  );
}

const chip = (on: boolean) =>
  `flex min-h-11 items-center gap-1 rounded-xl px-3 text-sm font-extrabold disabled:opacity-50 ${on ? "bg-[#ff7a45] text-white shadow-[0_3px_0_#c0501f]" : "bg-[#eef2f6] text-[#1d2a36]"}`;

export default function CreatorScreen() {
  const lang = useGameLang();
  const { save, update } = useBotopiaSave();
  usePlayClock(update);
  const hostRef = useRef<HTMLDivElement>(null);
  const engRef = useRef<BotopiaEngine | null>(null);
  const loaded = save !== null;

  const [grid, setGrid] = useState<Grid>(starterGrid);
  const [tool, setTool] = useState<Tool>("up");
  const [mode, setMode] = useState<Step>("build");
  // null until the maker changes a rule: the defaults follow the map (gears on it = the gear goal)
  const [ruleEdit, setRuleEdit] = useState<LevelRules | null>(null);
  const [output, setOutput] = useState<string[][] | null>(null);
  const [intro, setIntro] = useState(true);
  const [running, setRunning] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [fail, setFail] = useState<{ msg: string; path: string | null } | null>(null);
  const [fast, setFast] = useState(false);
  // the map and rules the maker's program won on: those (and only those) are saved
  const [win, setWin] = useState<{ blocks: number; py: string; prog: Program | null; spec: MapSpec; rules: LevelRules } | null>(null);
  const [name, setName] = useState({ icon: 0, a: 0, b: 0 });
  const [saved, setSaved] = useState<string | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [recap, setRecap] = useState(false);

  const spec = useMemo(() => gridToSpec(grid), [grid]);
  const specKey = JSON.stringify(spec);
  const problem = checkGrid(grid, lang);
  const palette = useMemo(() => (save ? knownPalette(save.levels) : knownPalette({})), [save]);
  const canPy = save ? knowsPython(save.levels) : false;
  const hasGears = spec.objects.join("").includes("G");
  const rules = useMemo(() => ruleEdit ?? defaultRules(palette, hasGears), [ruleEdit, palette, hasGears]);
  const ruleProblem = problem ? null : checkRuleSetup(rules, grid, lang);
  const level = useMemo(() => customCodeLevel({ name: "My level", ...spec, par: 0, solution: "", rules }, palette), [spec, palette, rules]);
  const pyMaps = useMemo(() => [withPlayerIsland(spec)], [spec]);
  const made = save?.made?.length ?? 0;
  useSoundScene("hub", rules.theme, rules.night, save);
  // Same cues as a normal level: Nano powers up and the music ducks while a program runs, a failed test says "oops", a win cheers
  const wasRunning = useRef(false);
  useEffect(() => {
    if (running && !wasRunning.current) sfx("run");
    else if (!running && wasRunning.current && !fail && win === null) sfx("stop");
    wasRunning.current = running;
    duck(running);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);
  useEffect(() => {
    if (fail) sfx("oops");
  }, [fail]);
  useEffect(() => {
    if (win !== null) sfx("win");
  }, [win]);
  useEffect(() => () => duck(false), []);
  const setRules = (r: Partial<LevelRules>) => {
    setFail(null);
    setRuleEdit({ ...rules, ...r });
  };
  const toggleBlock = (p: Pal) => {
    if (p === "F") return;
    setRules({ blocks: sortBlocks(rules.blocks.includes(p) ? rules.blocks.filter((x) => x !== p) : [...rules.blocks, p]) });
  };

  const showMap = (keepAvatar = true) => {
    const e = engRef.current;
    if (!e || !save || checkGrid(grid)) return;
    e.loadLevel(parseCustom({ ...spec, rules }), save.look, { placed: new Set(), mined: new Set(), lostTaken: true, theme: rules.theme, night: rules.night, keepAvatar });
  };

  useEffect(() => {
    if (!save || !hostRef.current) return;
    const low = (navigator.hardwareConcurrency ?? 8) <= 4;
    const e = new BotopiaEngine(hostRef.current, {}, low);
    engRef.current = e;
    e.setParts(islandsCleared(save));
    showMap(false);
    return () => {
      e.dispose();
      engRef.current = null;
    };
    // the engine is created once the save has loaded
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  // redraw the 3D preview whenever the map or its look changes (an invalid map keeps the last good preview)
  useEffect(() => {
    showMap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [specKey, rules.theme, rules.night]);

  useEffect(() => {
    if (engRef.current) engRef.current.paused = intro || win !== null;
  }, [intro, win]);

  const paint = (x: number, z: number) => {
    if (running) return;
    setFail(null);
    setGrid((g) => applyTool(g, x, z, tool));
  };

  /** a rule broken by the maker's own program: say how to fix it either way */
  const ruleFail = (msg: string) => setFail({ msg: `${msg} ${tx(lang, "หรือเปลี่ยนกติกาของเธอก็ได้", "Or change your rules.")}`, path: null });

  const runCode = async (prog: Program) => {
    const e = engRef.current;
    if (!e || running || problem || ruleProblem) return;
    setFail(null);
    const why = checkRules({ rules }, prog, lang);
    if (why) return ruleFail(why);
    const r = runProgram(parseCustom({ ...spec, rules }), prog);
    if (!r.steps.length) return setFail({ msg: r.message, path: null });
    setRunning(true);
    e.resetNano();
    const finished = await e.play([r.reason === "loop" ? r.steps.slice(0, 40) : r.steps], fast ? 240 : 480, setActive);
    setActive(null);
    setRunning(false);
    if (!finished) return;
    if (!r.win) return setFail({ msg: r.message, path: r.failPath ?? null });
    // spec and rules are the ones this run started with (the map can't change while Nano runs)
    window.setTimeout(() => setWin({ blocks: countBlocks(prog), py: toPython(prog), prog, spec, rules }), 600);
  };

  /** Python rules: the maker solves the level in Python; the line count becomes the par. */
  const runPy = async (prog: Py2Program, src: string) => {
    const e = engRef.current;
    if (!e || running || problem || ruleProblem) return;
    setFail(null);
    const why = checkBackpack({ rules }, prog.lines, lang);
    if (why) return ruleFail(why);
    const r = runCustomPy({ ...spec, rules }, prog);
    if (r.reason === "empty") return setFail({ msg: r.message, path: null });
    setOutput(null);
    setRunning(true);
    e.resetNano();
    const finished = r.steps.length ? await e.play([r.reason === "loop" ? r.steps.slice(0, 60) : r.steps], fast ? 240 : 480, setActive) : true;
    setActive(null);
    setRunning(false);
    setOutput([r.output]);
    if (!finished) return;
    if (!r.win) return setFail({ msg: r.message, path: r.failPath ?? null });
    window.setTimeout(() => setWin({ blocks: prog.lines, py: src, prog: null, spec, rules }), 600);
  };

  const stop = () => {
    engRef.current?.resetNano();
    setRunning(false);
    setActive(null);
  };

  const levelName = lang === "th" ? `${NAME_ICON[name.icon]} ${NAME_B_TH[name.b]}${NAME_A_TH[name.a]}` : `${NAME_ICON[name.icon]} ${NAME_A[name.a]} ${NAME_B[name.b]}`;

  const publish = () => {
    if (!win) return;
    // only a level whose map and rules are exactly the ones the maker's program just won on is saved
    const proven = { ...win.spec, rules: { ...win.rules, blocks: sortBlocks(win.rules.blocks) } };
    const same = JSON.stringify(win.spec) === specKey && JSON.stringify(win.rules) === JSON.stringify(rules);
    const wins = win.prog ? customWins(proven, win.prog) : customPyWins(proven, win.py);
    if (!same || !wins) {
      setWin(null);
      setFail({ msg: tx(lang, "ด่านของเธอเปลี่ยนไปหลังทดสอบ ลองรันโปรแกรมอีกครั้งเพื่อพิสูจน์ว่ายังใช้ได้นะ!", "Your level changed after the test. Run your program again to prove it still works!"), path: null });
      return;
    }
    const r = update((s) => publishLevel(s, { name: levelName, heights: proven.heights, objects: proven.objects, par: win.blocks, solution: win.py, rules: proven.rules }));
    if (!r) return;
    setRewards((x) => [...x, ...r]);
    setSaved(levelName);
  };

  const buildAnother = () => {
    setGrid(starterGrid());
    setRuleEdit(null);
    setOutput(null);
    setMode("build");
    setWin(null);
    setSaved(null);
    setFail(null);
  };

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-[#8fd3ff] select-none lg:flex-row" lang={lang}>
      <div className="relative min-h-0 flex-1">
        <div ref={hostRef} className="absolute inset-0" />
        {save && (
          <>
            <Hud save={save}>
              <div className="pointer-events-auto order-last flex w-full justify-center gap-2 sm:order-none sm:w-auto">
                <Link href="/botopia" className="rounded-2xl bg-white/92 px-4 py-2 text-sm font-extrabold text-[#1d2a36] shadow-lg">
                  ← {tx(lang, "ลานกลาง", "Plaza")}
                </Link>
                <button type="button" onClick={() => setIntro(true)} className="rounded-2xl bg-[#ff7a45]/95 px-4 py-2 text-sm font-extrabold text-white shadow-lg">
                  🛠 {tx(lang, "โหมดสร้างสรรค์", "Creator Mode")}
                </button>
              </div>
            </Hud>
            {problem && (
              <div className="pointer-events-none absolute inset-x-0 bottom-14 z-30 flex justify-center px-3 sm:bottom-10">
                <div className="rounded-2xl bg-white px-4 py-2 text-center text-sm font-extrabold text-[#b04345] shadow-xl">{problem}</div>
              </div>
            )}
            <TouchControls
              onMove={(x, y) => {
                if (engRef.current) Object.assign(engRef.current.input, { x, y });
              }}
              onJump={(d) => {
                if (engRef.current) engRef.current.input.jump = d;
              }}
              onDash={(d) => {
                if (engRef.current) engRef.current.input.dash = d;
              }}
            />
            <RewardToasts rewards={rewards} />
          </>
        )}
      </div>

      <section
        aria-label={mode === "build" ? tx(lang, "สร้างแผนที่ของเธอ", "Build your map") : tx(lang, "ทดสอบด่านของเธอ", "Test your level")}
        className="flex h-[55%] w-full shrink-0 flex-col gap-3 overflow-y-auto border-t-4 border-[#1d2a36] bg-[#f4f7fb] p-3 lg:h-full lg:w-[420px] lg:border-l-4 lg:border-t-0 lg:p-4"
      >
        <div className="grid grid-cols-3 gap-2" role="tablist">
          {STEPS.map((m, i) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={mode === m.id}
              disabled={running || (m.id !== "build" && !!problem) || (m.id === "test" && !!ruleProblem)}
              onClick={() => {
                setMode(m.id);
                setFail(null);
                engRef.current?.resetNano();
              }}
              className={`min-h-11 rounded-2xl font-extrabold disabled:opacity-40 ${mode === m.id ? "bg-[#1d2a36] text-white" : "bg-white text-[#1d2a36] shadow"}`}
            >
              {i + 1}. {tx(lang, m.labelTh, m.label)}
            </button>
          ))}
        </div>

        {mode === "build" ? (
          <>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={tx(lang, "เครื่องมือสร้าง", "Building tool")}>
              {TOOLS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={tool === t.id}
                  onClick={() => setTool(t.id)}
                  className={`flex min-h-11 items-center gap-1 rounded-xl px-2.5 text-sm font-extrabold ${tool === t.id ? "bg-[#ff7a45] text-white" : "bg-white text-[#1d2a36] shadow"}`}
                >
                  <span aria-hidden>{t.icon}</span>
                  {tx(lang, t.labelTh, t.label)}
                </button>
              ))}
            </div>
            <div className="mx-auto grid w-full max-w-[360px] gap-1" style={{ gridTemplateColumns: `repeat(${GRID}, minmax(0, 1fr))` }}>
              {grid.map((row, z) =>
                row.map((c, x) => (
                  <button
                    key={`${x},${z}`}
                    type="button"
                    onClick={() => paint(x, z)}
                    aria-label={tx(lang, `แถว ${z + 1} คอลัมน์ ${x + 1}: ${c.h ? `พื้นดิน สูง ${c.h}` : "น้ำ"}${c.o ? `, ${OBJ_NAME_TH[c.o]}` : ""}`, `Row ${z + 1}, column ${x + 1}: ${c.h ? `land, height ${c.h}` : "water"}${c.o ? `, ${OBJ_NAME[c.o]}` : ""}`)}
                    className="relative flex aspect-square items-center justify-center rounded-md text-base leading-none shadow-inner sm:text-lg"
                    style={{ background: LAND[c.h] }}
                  >
                    {c.o && <span aria-hidden>{OBJ_ICON[c.o]}</span>}
                    {c.h > 1 && <span className="absolute bottom-0 right-0.5 text-[10px] font-extrabold text-white">{c.h}</span>}
                  </button>
                )),
              )}
            </div>
            <p className="text-xs font-bold text-[#6b7a88]">
              {tx(lang, "แตะช่องเพื่อใช้เครื่องมือ แตะนาโนอีกครั้งเพื่อหมุน นาโนกระโดดขึ้นได้ 1 ขั้นและขุดหินได้ ขั้นต่อไปเธอเลือกได้ว่าต้องเก็บเฟืองไหม", "Tap a square to use the tool. Tap Nano again to turn it. Nano can jump up 1 step and mine rocks. You choose if gears are needed in the next step.")}
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setGrid(starterGrid())} className="min-h-11 rounded-2xl bg-white px-3 text-sm font-extrabold text-[#1d2a36] shadow">
                {tx(lang, "เริ่มใหม่", "Start over")}
              </button>
              <button
                type="button"
                disabled={!!problem}
                onClick={() => setMode("rules")}
                className="min-h-11 flex-1 rounded-2xl bg-[#43c463] text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45] disabled:opacity-40"
              >
                {tx(lang, "ต่อไป: กติกา ▶", "Next: rules ▶")}
              </button>
            </div>
          </>
        ) : mode === "rules" ? (
          <>
            <p className="rounded-2xl bg-[#fff6e5] p-3 text-sm font-bold text-[#9a6b00]">
              {tx(lang, "เธอเป็นคนตั้งกติกา! ครอบครัวเล่นตามกติกานี้ และเธอก็ต้องทำตามตอนทดสอบด้วย", "You make the rules! Your family plays by them, and so do you when you test.")}
            </p>
            <RuleCard title={`🎯 ${tx(lang, "เป้าหมาย", "Goal")}`}>
              <div className="grid gap-2" role="radiogroup" aria-label={tx(lang, "เป้าหมาย", "Goal")}>
                {GOALS.map((g) => (
                  <button key={g.id} type="button" role="radio" aria-checked={rules.goal === g.id} onClick={() => setRules({ goal: g.id })} className={chip(rules.goal === g.id)}>
                    <span aria-hidden>{g.icon}</span> {tx(lang, GOAL_TH[g.id].label, g.label)}
                  </button>
                ))}
              </div>
              {rules.goal === "flag" && hasGears && <p className="mt-2 text-xs font-bold text-[#6b7a88]">{tx(lang, "เฟืองเป็นโบนัส นาโนเก็บก็ได้ ไม่เก็บก็ได้", "Gears are a bonus: Nano can pick them up, but doesn't have to.")}</p>}
            </RuleCard>
            {canPy && (
              <RuleCard title={`🐍 ${tx(lang, "ผู้เล่นเขียนโค้ดแบบไหน", "How players code")}`}>
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={tx(lang, "ผู้เล่นเขียนโค้ดแบบไหน", "How players code")}>
                  {[false, true].map((py) => (
                    <button key={String(py)} type="button" role="radio" aria-checked={!!rules.python === py} onClick={() => setRules({ python: py || undefined })} className={chip(!!rules.python === py)}>
                      {py ? tx(lang, "🐍 เขียน Python", "🐍 Players write Python") : tx(lang, "🧱 ใช้บล็อก", "🧱 Players use blocks")}
                    </button>
                  ))}
                </div>
                {rules.python && <p className="mt-2 text-xs font-bold text-[#6b7a88]">{tx(lang, "เธอต้องแก้ด้วย Python เหมือนกัน จำนวนบรรทัดของเธอจะเป็นคะแนนให้คนอื่นเอาชนะ", "You will solve it in Python too. Your line count becomes the score to beat.")}</p>}
              </RuleCard>
            )}
            {!rules.python && (
              <RuleCard title={`🧱 ${tx(lang, "บล็อกที่ผู้เล่นใช้ได้", "Blocks players may use")}`}>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label={tx(lang, "บล็อกที่ผู้เล่นใช้ได้", "Blocks players may use")}>
                  {palette.map((p) => (
                    <button key={p} type="button" aria-pressed={rules.blocks.includes(p)} disabled={p === "F"} onClick={() => toggleBlock(p)} className={chip(rules.blocks.includes(p))}>
                      {rules.blocks.includes(p) ? "✓" : "＋"} {palName(p, lang)}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs font-bold text-[#6b7a88]">{tx(lang, "บล็อกเดินหน้ามีเสมอ โปรแกรมของเธอต้องใช้เฉพาะบล็อกเหล่านี้", "Move forward is always in. Your own program must use only these blocks.")}</p>
              </RuleCard>
            )}
            <RuleCard title={`🎒 ${tx(lang, "กระเป๋า", "Backpack")}`}>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" aria-pressed={rules.backpack === null} onClick={() => setRules({ backpack: null })} className={chip(rules.backpack === null)}>
                  {tx(lang, "ไม่จำกัด", "No limit")}
                </button>
                <button type="button" aria-pressed={rules.backpack !== null} onClick={() => rules.backpack === null && setRules({ backpack: 10 })} className={chip(rules.backpack !== null)}>
                  🎒 {tx(lang, "มีกระเป๋า", "A backpack")}
                </button>
                {rules.backpack !== null && (
                  <span className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={tx(lang, "กระเป๋าเล็กลง", "Smaller backpack")}
                      disabled={rules.backpack <= MIN_BACKPACK}
                      onClick={() => setRules({ backpack: Math.max(MIN_BACKPACK, (rules.backpack ?? 10) - 1) })}
                      className="h-11 w-11 rounded-xl bg-[#eef2f6] text-xl font-extrabold text-[#1d2a36] disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="min-w-10 text-center text-xl font-extrabold text-[#1d2a36]">{rules.backpack}</span>
                    <button
                      type="button"
                      aria-label={tx(lang, "กระเป๋าใหญ่ขึ้น", "Bigger backpack")}
                      disabled={rules.backpack >= MAX_BACKPACK}
                      onClick={() => setRules({ backpack: Math.min(MAX_BACKPACK, (rules.backpack ?? 10) + 1) })}
                      className="h-11 w-11 rounded-xl bg-[#eef2f6] text-xl font-extrabold text-[#1d2a36] disabled:opacity-40"
                    >
                      +
                    </button>
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs font-bold text-[#6b7a88]">
                {rules.backpack === null
                  ? tx(lang, "ผู้เล่นใช้กี่บล็อกก็ได้", "Players can use as many blocks as they like.")
                  : tx(lang, `โปรแกรมมีได้มากสุด ${rules.backpack} ${rules.python ? "บรรทัด" : "บล็อก"} ของเธอก็ต้องพอดีด้วยนะ!`, `A program can have at most ${rules.backpack} ${rules.python ? "lines" : "blocks"}. Yours must fit too!`)}
              </p>
            </RuleCard>
            <RuleCard title={`🎨 ${tx(lang, "หน้าตา", "Look")}`}>
              <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={tx(lang, "ธีม", "Theme")}>
                {THEMES.map((t) => (
                  <button key={t.id} type="button" role="radio" aria-checked={rules.theme === t.id} onClick={() => setRules({ theme: t.id })} className={chip(rules.theme === t.id)}>
                    <span aria-hidden>{t.icon}</span> {tx(lang, THEME_TH[t.id] ?? t.label, t.label)}
                  </button>
                ))}
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-label={tx(lang, "กลางวันหรือกลางคืน", "Day or night")}>
                {[false, true].map((n) => (
                  <button key={String(n)} type="button" role="radio" aria-checked={rules.night === n} onClick={() => setRules({ night: n })} className={chip(rules.night === n)}>
                    {n ? tx(lang, "🌙 กลางคืน", "🌙 Night") : tx(lang, "☀️ กลางวัน", "☀️ Day")}
                  </button>
                ))}
              </div>
            </RuleCard>
            {ruleProblem && (
              <p className="rounded-2xl bg-[#fff0f0] p-3 text-sm font-bold text-[#8c1d1f]" role="status">
                {ruleProblem}
              </p>
            )}
            <button
              type="button"
              disabled={!!ruleProblem}
              onClick={() => {
                setMode("test");
                engRef.current?.resetNano();
              }}
              className="min-h-12 rounded-2xl bg-[#43c463] text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45] disabled:opacity-40"
            >
              {tx(lang, "ต่อไป: ทดสอบ ▶", "Next: test it ▶")}
            </button>
          </>
        ) : (
          <>
            <p className="rounded-2xl bg-[#fff6e5] p-3 text-sm font-bold text-[#9a6b00]">
              {tx(
                lang,
                `พิสูจน์ว่าด่านของเธอแก้ได้: ${GOAL_TH[rules.goal].short}${rules.backpack !== null ? ` โดยใช้ไม่เกิน ${rules.backpack} ${rules.python ? "บรรทัด" : "บล็อก"}` : ""} จำนวน${rules.python ? "บรรทัด" : "บล็อก"}ของเธอจะเป็นคะแนนที่ครอบครัวพยายามเอาชนะ!`,
                `Prove your level can be solved: ${GOALS.find((g) => g.id === rules.goal)?.short.toLowerCase()}${rules.backpack !== null ? `, with ${rules.backpack} ${rules.python ? "lines" : "blocks"} or fewer` : ""}. Your ${rules.python ? "line" : "block"} count becomes the score your family tries to beat!`,
              )}
            </p>
            {rules.python ? (
              <Py2Panel
                key="creator-py"
                level={level}
                maps={pyMaps}
                running={running}
                active={active}
                failPath={fail?.path ?? null}
                output={output}
                onRun={runPy}
                onStop={stop}
                onEdit={() => {
                  setFail(null);
                  if (!running) engRef.current?.resetNano();
                }}
                fast={fast}
                setFast={setFast}
                noPar
                backpack={rules.backpack}
              />
            ) : (
              <CodePanel
                key="creator"
                level={level}
                running={running}
                active={active}
                failPath={fail?.path ?? null}
                onRun={runCode}
                onStop={stop}
                onEdit={() => {
                  setFail(null);
                  if (!running) engRef.current?.resetNano();
                }}
                fast={fast}
                setFast={setFast}
                noPar
                myBlocks={save?.myBlocks}
                backpack={rules.backpack}
              />
            )}
            {fail && (
              <div className="rounded-2xl border-2 border-[#e5383b] bg-[#fff0f0] p-3 text-sm font-bold text-[#8c1d1f]" role="status">
                {fail.msg} <span className="block text-xs text-[#b04345]">{tx(lang, "แก้โปรแกรม หรือย้อนกลับไปเปลี่ยนแผนที่หรือกติกาก็ได้", "Fix the program, or go back and change the map or the rules.")}</span>
              </div>
            )}
          </>
        )}
      </section>

      {save && intro && (
        <Modal label={tx(lang, "โหมดสร้างสรรค์", "Creator Mode")} onClose={() => setIntro(false)}>
          <h1 className="text-3xl font-extrabold text-[#1d2a36]">🛠 {tx(lang, "โหมดสร้างสรรค์", "Creator Mode")}</h1>
          <p className="mt-2 font-bold text-[#1d2a36]">{tx(lang, "สร้างด่านของเธอเองให้ครอบครัวเล่น!", "Build your own level for your family to play!")}</p>
          <ol className="mt-3 space-y-2 font-bold text-[#1d2a36]">
            <li>{tx(lang, "1. สร้างแผนที่: พื้นดิน ขั้นบันได น้ำ หิน ต้นไม้ และเฟือง", "1. Build the map: land, steps, water, rocks, trees and gears.")}</li>
            <li>{tx(lang, "2. ตั้งกติกา: เป้าหมาย บล็อก กระเป๋า และหน้าตา", "2. Set the rules: the goal, the blocks, a backpack and the look.")}</li>
            <li>{tx(lang, "3. ทดสอบ: เขียนโปรแกรมที่ชนะตามกติกาของเธอ", "3. Test it: write a program that wins by your rules.")}</li>
            <li>{tx(lang, "4. บันทึกลงเกาะครอบครัว ครอบครัวจะใช้บล็อกน้อยกว่าเธอได้ไหมนะ?", "4. Save it to Family Island. Can your family use fewer blocks than you?")}</li>
          </ol>
          <p className="mt-3 text-sm font-bold text-[#6b7a88]">
            {tx(lang, `ด่านของเธอ: ${made}/${MAX_MADE} เคล็ดลับ: ด่านที่ดีต้องท้าทายแต่ยุติธรรม สร้างได้ 2 ด่านแล้ว? เอามารวมเป็นเกมของเธอเองสิ!`, `Your levels: ${made}/${MAX_MADE}. Tip: a great level is tricky but fair. Made 2 levels? Put them together into your own game!`)}
          </p>
          <button type="button" onClick={() => setIntro(false)} className="mt-4 w-full rounded-2xl bg-[#ff7a45] py-3 text-xl font-extrabold text-white shadow-[0_4px_0_#c0501f]">
            {tx(lang, "เริ่มสร้างเลย!", "Start building!")}
          </button>
        </Modal>
      )}

      {save && win && (
        <Modal label={tx(lang, "บันทึกด่านของเธอ", "Save your level")} onClose={saved ? undefined : () => setWin(null)}>
          {!saved ? (
            <>
              <div className="text-center">
                <div className="text-sm font-extrabold uppercase text-[#43c463]">{tx(lang, "ใช้ได้เลย!", "It works!")}</div>
                <h2 className="text-3xl font-extrabold text-[#1d2a36]">{tx(lang, "นาโนผ่านด่านของเธอแล้ว", "Nano solved your level")}</h2>
                <p className="font-bold text-[#6b7a88]">
                  {tx(lang, `เธอใช้ ${win.blocks} ${rules.python ? "บรรทัด" : "บล็อก"} นี่คือคะแนนที่ต้องเอาชนะ`, `You used ${win.blocks} ${rules.python ? "lines" : "blocks"}. That is the score to beat.`)}
                </p>
              </div>
              {win.prog && <SaveBlocksRow prog={win.prog} save={save} update={update} onReward={(r) => setRewards((x) => [...x, ...r])} />}
              <h3 className="mt-4 font-extrabold text-[#1d2a36]">{tx(lang, "ตั้งชื่อด่านของเธอ", "Name your level")}</h3>
              <div className="mt-1 rounded-2xl bg-[#fff6e5] p-3 text-center text-2xl font-extrabold text-[#1d2a36]">{levelName}</div>
              {(
                [
                  ["icon", NAME_ICON, NAME_ICON],
                  ["a", NAME_A, NAME_A_TH],
                  ["b", NAME_B, NAME_B_TH],
                ] as const
              ).map(([k, list, listTh]) => (
                <div key={k} className="mt-2 flex flex-wrap gap-1.5">
                  {list.map((w, i) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setName((n) => ({ ...n, [k]: i }))}
                      className={`min-h-10 rounded-xl px-2.5 text-sm font-extrabold ${name[k] === i ? "bg-[#ff7a45] text-white" : "bg-[#eef2f6] text-[#1d2a36]"}`}
                    >
                      {tx(lang, listTh[i], w)}
                    </button>
                  ))}
                </div>
              ))}
              {made >= MAX_MADE ? (
                <p className="mt-4 rounded-2xl bg-[#fff0f0] p-3 text-sm font-bold text-[#8c1d1f]">
                  {tx(lang, `เธอมีครบ ${MAX_MADE} ด่านแล้ว ลบด่านเก่าที่เกาะครอบครัวเพื่อเปิดที่ว่างนะ`, `You already have ${MAX_MADE} levels. Delete an old one on Family Island to make room.`)}
                </p>
              ) : (
                <button type="button" onClick={publish} className="mt-4 w-full rounded-2xl bg-[#43c463] py-3 text-xl font-extrabold text-white shadow-[0_4px_0_#2c8c45]">
                  {tx(lang, "บันทึกลงเกาะครอบครัว 🏝️", "Save to Family Island 🏝️")}
                </button>
              )}
            </>
          ) : (
            <>
              <div className="text-center">
                <div className="text-5xl" aria-hidden>
                  🎉
                </div>
                <h2 className="text-3xl font-extrabold text-[#1d2a36]">{saved}</h2>
                <p className="mt-1 font-bold text-[#6b7a88]">{tx(lang, "อยู่บนเกาะครอบครัวแล้ว! ครอบครัวเล่นได้จากลานกลาง", "is on Family Island! Your family can play it from the plaza.")}</p>
              </div>
              <StopHere save={save} onStop={() => setRecap(true)} />
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <Link
                  href="/botopia#family"
                  className={
                    playedEnough(save)
                      ? nextClass(true)
                      : "rounded-2xl bg-[#00a6a6] py-3 text-center text-lg font-extrabold text-white shadow-[0_4px_0_#007a7a]"
                  }
                >
                  {tx(lang, "เกาะครอบครัว", "Family Island")}
                </Link>
                <button type="button" onClick={buildAnother} className="rounded-2xl bg-white py-3 text-lg font-extrabold text-[#1d2a36] shadow ring-2 ring-[#e3e9ef]">
                  {tx(lang, "สร้างอีกด่าน", "Build another")}
                </button>
              </div>
              {made >= 2 && (
                <Link
                  href="/botopia/create/game"
                  className="mt-2 block rounded-2xl bg-[#ff5d8f] py-3 text-center text-lg font-extrabold text-white shadow-[0_4px_0_#c2185b]"
                >
                  🎮 {tx(lang, "สร้างเกมจากด่านของเธอ", "Make a game from your levels")}
                </Link>
              )}
            </>
          )}
        </Modal>
      )}
      {recap && save && <Recap save={save} onClose={() => setRecap(false)} />}
    </div>
  );
}
