"use client";

// Creator Mode: build a level, prove it can be solved with your own program, then put it on
// Family Island for your brothers and sisters. Your block count becomes the score to beat.
// Names are picked from word lists (no free typing), so nothing personal ends up in a level.

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { BotopiaEngine } from "./engine";
import CodePanel from "./CodePanel";
import { SaveBlocksRow } from "./MyBlocks";
import { Hud, Modal, Recap, RewardToasts, StopHere, TouchControls, nextClass, playedEnough, useBotopiaSave, usePlayClock, useSoundScene } from "./ui";
import { type Program, countBlocks, toPython } from "@/lib/botopia/program";
import { runProgram } from "@/lib/botopia/sim";
import {
  type CellObj,
  type Grid,
  GRID,
  MAX_GEARS,
  MAX_HEIGHT,
  MAX_MADE,
  NAME_A,
  NAME_B,
  NAME_ICON,
  checkGrid,
  customCodeLevel,
  gridToSpec,
  knownPalette,
  parseCustom,
  starterGrid,
} from "@/lib/botopia/custom";
import { type Reward, islandsCleared, publishLevel } from "@/lib/botopia/save";

type Tool = "up" | "down" | "water" | "nano" | "flag" | "rock" | "tree" | "gear" | "erase";
const TOOLS: Array<{ id: Tool; icon: string; label: string }> = [
  { id: "up", icon: "⬆️", label: "Raise" },
  { id: "down", icon: "⬇️", label: "Lower" },
  { id: "water", icon: "🌊", label: "Water" },
  { id: "nano", icon: "🤖", label: "Nano" },
  { id: "flag", icon: "🚩", label: "Flag" },
  { id: "rock", icon: "🪨", label: "Rock" },
  { id: "tree", icon: "🌳", label: "Tree" },
  { id: "gear", icon: "⚙️", label: "Gear" },
  { id: "erase", icon: "🧽", label: "Erase" },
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

export default function CreatorScreen() {
  const { save, update } = useBotopiaSave();
  useSoundScene("hub", "meadow", false, save);
  usePlayClock(update);
  const hostRef = useRef<HTMLDivElement>(null);
  const engRef = useRef<BotopiaEngine | null>(null);
  const loaded = save !== null;

  const [grid, setGrid] = useState<Grid>(starterGrid);
  const [tool, setTool] = useState<Tool>("up");
  const [mode, setMode] = useState<"build" | "test">("build");
  const [intro, setIntro] = useState(true);
  const [running, setRunning] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [fail, setFail] = useState<{ msg: string; path: string | null } | null>(null);
  const [fast, setFast] = useState(false);
  const [win, setWin] = useState<{ blocks: number; py: string; prog: Program } | null>(null);
  const [name, setName] = useState({ icon: 0, a: 0, b: 0 });
  const [saved, setSaved] = useState<string | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [recap, setRecap] = useState(false);

  const spec = useMemo(() => gridToSpec(grid), [grid]);
  const specKey = JSON.stringify(spec);
  const problem = checkGrid(grid);
  const palette = useMemo(() => (save ? knownPalette(save.levels) : knownPalette({})), [save]);
  const level = useMemo(() => customCodeLevel({ name: "My level", ...spec, par: 0, solution: "" }, palette), [spec, palette]);
  const made = save?.made?.length ?? 0;

  const showMap = (keepAvatar = true) => {
    const e = engRef.current;
    if (!e || !save || checkGrid(grid)) return;
    e.loadLevel(parseCustom(spec), save.look, { placed: new Set(), mined: new Set(), lostTaken: true, theme: "meadow", keepAvatar });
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

  // redraw the 3D preview whenever the map changes (an invalid map keeps the last good preview)
  useEffect(() => {
    showMap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [specKey]);

  useEffect(() => {
    if (engRef.current) engRef.current.paused = intro || win !== null;
  }, [intro, win]);

  const paint = (x: number, z: number) => {
    if (running) return;
    setFail(null);
    setGrid((g) => applyTool(g, x, z, tool));
  };

  const runCode = async (prog: Program) => {
    const e = engRef.current;
    if (!e || running || problem) return;
    setFail(null);
    const r = runProgram(parseCustom(spec), prog);
    if (!r.steps.length) return setFail({ msg: r.message, path: null });
    setRunning(true);
    e.resetNano();
    const finished = await e.play([r.reason === "loop" ? r.steps.slice(0, 40) : r.steps], fast ? 240 : 480, setActive);
    setActive(null);
    setRunning(false);
    if (!finished) return;
    if (!r.win) return setFail({ msg: r.message, path: r.failPath ?? null });
    window.setTimeout(() => setWin({ blocks: countBlocks(prog), py: toPython(prog), prog }), 600);
  };

  const stop = () => {
    engRef.current?.resetNano();
    setRunning(false);
    setActive(null);
  };

  const levelName = `${NAME_ICON[name.icon]} ${NAME_A[name.a]} ${NAME_B[name.b]}`;

  const publish = () => {
    if (!win) return;
    const r = update((s) => publishLevel(s, { name: levelName, heights: spec.heights, objects: spec.objects, par: win.blocks, solution: win.py }));
    if (!r) return;
    setRewards((x) => [...x, ...r]);
    setSaved(levelName);
  };

  const buildAnother = () => {
    setGrid(starterGrid());
    setMode("build");
    setWin(null);
    setSaved(null);
    setFail(null);
  };

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-[#8fd3ff] select-none lg:flex-row" lang="en">
      <div className="relative min-h-0 flex-1">
        <div ref={hostRef} className="absolute inset-0" />
        {save && (
          <>
            <Hud save={save}>
              <div className="pointer-events-auto order-last flex w-full justify-center gap-2 sm:order-none sm:w-auto">
                <Link href="/botopia" className="rounded-2xl bg-white/92 px-4 py-2 text-sm font-extrabold text-[#1d2a36] shadow-lg">
                  ← Plaza
                </Link>
                <button type="button" onClick={() => setIntro(true)} className="rounded-2xl bg-[#ff7a45]/95 px-4 py-2 text-sm font-extrabold text-white shadow-lg">
                  🛠 Creator Mode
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
            />
            <RewardToasts rewards={rewards} />
          </>
        )}
      </div>

      <section
        aria-label={mode === "build" ? "Build your map" : "Test your level"}
        className="flex h-[55%] w-full shrink-0 flex-col gap-3 overflow-y-auto border-t-4 border-[#1d2a36] bg-[#f4f7fb] p-3 lg:h-full lg:w-[420px] lg:border-l-4 lg:border-t-0 lg:p-4"
      >
        <div className="grid grid-cols-2 gap-2" role="tablist">
          {(["build", "test"] as const).map((m, i) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              disabled={running || (m === "test" && !!problem)}
              onClick={() => {
                setMode(m);
                setFail(null);
                engRef.current?.resetNano();
              }}
              className={`min-h-11 rounded-2xl font-extrabold disabled:opacity-40 ${mode === m ? "bg-[#1d2a36] text-white" : "bg-white text-[#1d2a36] shadow"}`}
            >
              {i + 1}. {m === "build" ? "Build the map" : "Test it"}
            </button>
          ))}
        </div>

        {mode === "build" ? (
          <>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Building tool">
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
                  {t.label}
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
                    aria-label={`Row ${z + 1}, column ${x + 1}: ${c.h ? `land, height ${c.h}` : "water"}${c.o ? `, ${OBJ_NAME[c.o]}` : ""}`}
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
              Tap a square to use the tool. Tap Nano again to turn it. Nano can jump up 1 step, mine rocks and must collect every gear before the flag.
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setGrid(starterGrid())} className="min-h-11 rounded-2xl bg-white px-3 text-sm font-extrabold text-[#1d2a36] shadow">
                Start over
              </button>
              <button
                type="button"
                disabled={!!problem}
                onClick={() => {
                  setMode("test");
                  engRef.current?.resetNano();
                }}
                className="min-h-11 flex-1 rounded-2xl bg-[#43c463] text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45] disabled:opacity-40"
              >
                Next: test it ▶
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="rounded-2xl bg-[#fff6e5] p-3 text-sm font-bold text-[#9a6b00]">
              Prove your level can be solved: program Nano to reach the flag. Your block count becomes the score your family tries to beat!
            </p>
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
            />
            {fail && (
              <div className="rounded-2xl border-2 border-[#e5383b] bg-[#fff0f0] p-3 text-sm font-bold text-[#8c1d1f]" role="status">
                {fail.msg} <span className="block text-xs text-[#b04345]">Fix the program, or go back and change the map.</span>
              </div>
            )}
          </>
        )}
      </section>

      {save && intro && (
        <Modal label="Creator Mode" onClose={() => setIntro(false)}>
          <h1 className="text-3xl font-extrabold text-[#1d2a36]">🛠 Creator Mode</h1>
          <p className="mt-2 font-bold text-[#1d2a36]">Build your own level for your family to play!</p>
          <ol className="mt-3 space-y-2 font-bold text-[#1d2a36]">
            <li>1. Build the map: land, steps, water, rocks, trees and gears.</li>
            <li>2. Test it: write a program that gets Nano to the flag.</li>
            <li>3. Save it to Family Island. Can your family use fewer blocks than you?</li>
          </ol>
          <p className="mt-3 text-sm font-bold text-[#6b7a88]">
            Your levels: {made}/{MAX_MADE}. Tip: a great level is tricky but fair.
          </p>
          <button type="button" onClick={() => setIntro(false)} className="mt-4 w-full rounded-2xl bg-[#ff7a45] py-3 text-xl font-extrabold text-white shadow-[0_4px_0_#c0501f]">
            Start building!
          </button>
        </Modal>
      )}

      {save && win && (
        <Modal label="Save your level" onClose={saved ? undefined : () => setWin(null)}>
          {!saved ? (
            <>
              <div className="text-center">
                <div className="text-sm font-extrabold uppercase text-[#43c463]">It works!</div>
                <h2 className="text-3xl font-extrabold text-[#1d2a36]">Nano solved your level</h2>
                <p className="font-bold text-[#6b7a88]">You used {win.blocks} blocks. That is the score to beat.</p>
              </div>
              <SaveBlocksRow prog={win.prog} save={save} update={update} onReward={(r) => setRewards((x) => [...x, ...r])} />
              <h3 className="mt-4 font-extrabold text-[#1d2a36]">Name your level</h3>
              <div className="mt-1 rounded-2xl bg-[#fff6e5] p-3 text-center text-2xl font-extrabold text-[#1d2a36]">{levelName}</div>
              {(
                [
                  ["icon", NAME_ICON],
                  ["a", NAME_A],
                  ["b", NAME_B],
                ] as const
              ).map(([k, list]) => (
                <div key={k} className="mt-2 flex flex-wrap gap-1.5">
                  {list.map((w, i) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setName((n) => ({ ...n, [k]: i }))}
                      className={`min-h-10 rounded-xl px-2.5 text-sm font-extrabold ${name[k] === i ? "bg-[#ff7a45] text-white" : "bg-[#eef2f6] text-[#1d2a36]"}`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              ))}
              {made >= MAX_MADE ? (
                <p className="mt-4 rounded-2xl bg-[#fff0f0] p-3 text-sm font-bold text-[#8c1d1f]">
                  You already have {MAX_MADE} levels. Delete an old one on Family Island to make room.
                </p>
              ) : (
                <button type="button" onClick={publish} className="mt-4 w-full rounded-2xl bg-[#43c463] py-3 text-xl font-extrabold text-white shadow-[0_4px_0_#2c8c45]">
                  Save to Family Island 🏝️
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
                <p className="mt-1 font-bold text-[#6b7a88]">is on Family Island! Your family can play it from the plaza.</p>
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
                  Family Island
                </Link>
                <button type="button" onClick={buildAnother} className="rounded-2xl bg-white py-3 text-lg font-extrabold text-[#1d2a36] shadow ring-2 ring-[#e3e9ef]">
                  Build another
                </button>
              </div>
            </>
          )}
        </Modal>
      )}
      {recap && save && <Recap save={save} onClose={() => setRecap(false)} />}
    </div>
  );
}
