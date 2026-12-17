"use client";

// The Practice Arcade: one freshly made puzzle at a time for a topic. Reuses the level screen's
// pieces (3D engine, block / Python panels, map-by-map playback); only the win flow is its own:
// small capped rewards, adaptive tiers, and "Next puzzle" / "Harder" / "Back".

import { coach } from "@/lib/botopia/voice";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { BotopiaEngine } from "./engine";
import CodePanel from "./CodePanel";
import PyPanel from "./PyPanel";
import Py2Panel, { showVar } from "./Py2Panel";
import LittlePanel from "./LittlePanel";
import { type TestState, playMaps } from "./playback";
import { Hud, Modal, Recap, RewardToasts, StopHere, TouchControls, nextClass, playedEnough, useBotopiaSave, usePlayClock, useSoundScene } from "./ui";
import { nanoSay, sfx } from "@/lib/botopia/sound";
import { CMD_LABEL, COND_LABEL, type ParsedLevel } from "@/lib/botopia/levels";
import { type Block, type Program, countBlocks, parsePython } from "@/lib/botopia/program";
import { type Py2Program, parsePy2, py2Maps, runPy2, runPy2All } from "@/lib/botopia/py2";
import { type SimResult, levelMaps, runAll } from "@/lib/botopia/sim";
import { CHALLENGES, CHALLENGES_TH, EXPERT, type PracticeLevel, TIERS, TIERS_TH, TOPIC_TH, type Topic, type TopicId, movesOf, outcomeOf, practiceLevel, topicById } from "@/lib/botopia/practice";
import {
  type BotopiaSave,
  type Reward,
  completePractice,
  islandsCleared,
  practiceOpen,
  practiceRec,
  practiceSetTier,
  practiceSkipped,
  practiceNext,
} from "@/lib/botopia/save";
import { ISLANDS } from "@/lib/botopia/world";
import { reportCoding } from "@/lib/schedule/events";
import { type Lang, tx, useGameLang } from "@/lib/botopia/lang";

type Update = ReturnType<typeof useBotopiaSave>["update"];

/** Block programs read aloud as block names (Predict, World 1 blocks). */
const CMD_TH: Record<string, string> = { F: "เดินหน้า", L: "เลี้ยวซ้าย", R: "เลี้ยวขวา", J: "กระโดดไปข้างหน้า", M: "ขุด", Z: "รอ" };
const COND_TH: Record<string, string> = { pathAhead: "มีทางข้างหน้า", pathLeft: "มีทางทางซ้าย", pathRight: "มีทางทางขวา", rockAhead: "มีหินข้างหน้า", atFlag: "ถึงธง" };

function blockText(p: Program, lang: Lang): string[] {
  const out: string[] = [];
  const emit = (list: Block[], ind: string) =>
    list.forEach((b) => {
      if (b.k === "act") out.push(ind + (lang === "th" ? CMD_TH[b.c] : CMD_LABEL[b.c]));
      else if (b.k === "count") out.push(`${ind}🔢 ${b.zero ? tx(lang, "ตั้งตัวนับเป็น 0", "Set counter to 0") : tx(lang, "เพิ่มตัวนับ 1", "Add 1 to counter")}`);
      else if (b.k === "call") out.push(`${ind}⭐ ${tx(lang, "ทำท่าของฉัน", "Do My Move")}`);
      else if (b.k === "rep") {
        out.push(`${ind}🔁 ${tx(lang, `ทำซ้ำ ${b.n} ครั้ง:`, `Repeat ${b.n} times:`)}`);
        emit(b.body, ind + "    ");
      } else if (b.k === "while") {
        out.push(b.cond === "atFlag" && b.neg ? `${ind}🔁 ${tx(lang, "ทำซ้ำจนถึงธง:", "Repeat until at the flag:")}` : `${ind}🔁 ${tx(lang, `ทำซ้ำขณะที่${COND_TH[b.cond]}:`, `Repeat while ${COND_LABEL[b.cond]}:`)}`);
        emit(b.body, ind + "    ");
      } else {
        out.push(`${ind}❓ ${tx(lang, `ถ้า${COND_TH[b.cond]}:`, `If ${COND_LABEL[b.cond]}:`)}`);
        emit(b.then, ind + "    ");
        if (b.else) {
          out.push(`${ind}${tx(lang, "ไม่งั้น:", "Else:")}`);
          emit(b.else, ind + "    ");
        }
      }
    });
  for (const body of Object.values(p.fns)) {
    out.push(tx(lang, "⭐ ท่าของฉันคือ:", "⭐ My Move is:"));
    emit(body, "    ");
  }
  if (Object.keys(p.fns).length) out.push(tx(lang, "โปรแกรมหลัก:", "Main program:"));
  emit(p.main, "");
  return out;
}

export default function PracticeScreen({ topicId }: { topicId: TopicId }) {
  const topic = topicById(topicId)!;
  const { save, update } = useBotopiaSave();
  const lang = useGameLang();
  usePlayClock(update);
  if (save && !practiceOpen(save, topic))
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#8fd3ff] p-4" lang={lang}>
        <div className="max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl">
          <h1 className="text-2xl font-extrabold text-[#1d2a36]">🔒 {tx(lang, TOPIC_TH[topic.id].nameTh, topic.name)}</h1>
          <p className="mt-2 font-bold text-[#6b7a88]">{tx(lang, `ผ่าน ${ISLANDS[topic.island - 1].name} เพื่อเปิดหัวข้อฝึกซ้อมนี้`, `Finish ${ISLANDS[topic.island - 1].name} to open this practice topic.`)}</p>
          <Link href="/botopia/practice" className="mt-4 inline-flex min-h-11 items-center rounded-2xl bg-[#ff8a1f] px-5 font-extrabold text-white">
            {tx(lang, "กลับไปฝึกซ้อม", "Back to Practice")}
          </Link>
        </div>
      </div>
    );
  if (!save) return <div className="fixed inset-0 bg-[#8fd3ff]" />;
  return <Arcade topic={topic} save={save} update={update} />;
}

/** Plays one puzzle after another. The save keeps the tier and the next seed, so a reload shows the same puzzle. */
function Arcade({ topic, save, update }: { topic: Topic; save: BotopiaSave; update: Update }) {
  const [pick, setPick] = useState(() => {
    const rec = practiceRec(save, topic.id);
    return { tier: rec.tier, seed: rec.seed };
  });
  const level = useMemo(() => practiceLevel(topic.id, pick.tier, pick.seed), [topic.id, pick]);
  const [notice, setNotice] = useState("");
  const lang = useGameLang();

  const next = (o: { harder?: boolean; struggled?: boolean }) => {
    let moved = 0;
    const rec = update((s) => {
      if (o.struggled) moved = practiceSkipped(s, topic.id);
      // one above the puzzle just played (a level-up after the win may already have moved there)
      if (o.harder) practiceSetTier(s, topic.id, level.practice.tier + 1);
      practiceNext(s, topic.id, level.practice.seed);
      return practiceRec(s, topic.id);
    });
    if (!rec) return;
    setPick({ tier: rec.tier, seed: rec.seed });
    setNotice(moved < 0 ? tx(lang, "ข้อนี้จะง่ายขึ้นนิดหน่อย ให้วอร์มอัพก่อนนะ 💪", "This one will be a bit easier, so you can warm up. 💪") : "");
  };

  return <Puzzle key={`${level.practice.tier}/${level.practice.seed}`} level={level} topic={topic} save={save} update={update} notice={notice} onNext={next} />;
}

interface Won {
  rewards: Reward[];
  moved: number;
  /** Speed: moves used */
  moves?: number;
}

function Puzzle({ level, topic, save, update, notice, onNext }: { level: PracticeLevel; topic: Topic; save: BotopiaSave; update: Update; notice: string; onNext: (o: { harder?: boolean; struggled?: boolean }) => void }) {
  const p = level.practice;
  const lang = useGameLang();
  const ch = { ...CHALLENGES[p.kind], name: tx(lang, CHALLENGES_TH[p.kind].nameTh, CHALLENGES[p.kind].name), goal: tx(lang, CHALLENGES_TH[p.kind].goalTh, CHALLENGES[p.kind].goal) };
  const tt = TOPIC_TH[topic.id];
  const topicName = tx(lang, tt.nameTh, topic.name);
  const py2 = !!level.py2;
  const maps = useMemo<ParsedLevel[]>(() => levelMaps(level), [level]);
  const specs = useMemo(() => (py2 ? py2Maps(level) : []), [level, py2]);
  const hostRef = useRef<HTMLDivElement>(null);
  const engRef = useRef<BotopiaEngine | null>(null);
  const shown = useRef(0);
  const lookRef = useRef(save.look);
  /** set the moment the puzzle is won, so a second tap on Run before the win card can't pay twice */
  const solved = useRef(false);
  const multi = maps.length > 1 && !p.predict;
  const unit = py2 ? tx(lang, "บรรทัด", "lines") : tx(lang, "บล็อก", "blocks");

  const [running, setRunning] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [fail, setFail] = useState<{ msg: string; path: string | null } | null>(null);
  const [note, setNote] = useState("");
  const [testState, setTestState] = useState<TestState[]>(() => maps.map(() => "wait"));
  const [output, setOutput] = useState<string[][] | null>(null);
  const [fast, setFast] = useState(false);
  const [hints, setHints] = useState(0);
  const [fails, setFails] = useState(0);
  const [intro, setIntro] = useState(true);
  const [won, setWon] = useState<Won | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [recap, setRecap] = useState(false);

  useSoundScene(topic.world, level.theme ?? "meadow", false, save);
  useEffect(() => {
    if (!intro) return;
    const id = window.setTimeout(() => nanoSay(level.mission), 300);
    return () => window.clearTimeout(id);
  }, [intro, level.mission]);

  const showMap = (i: number, keepAvatar = true) => {
    const e = engRef.current;
    if (!e) return;
    shown.current = i;
    e.loadLevel(maps[i], lookRef.current, { placed: new Set(), mined: new Set(), lostTaken: true, theme: level.theme, keepAvatar });
  };

  useEffect(() => {
    if (!hostRef.current) return;
    const e = new BotopiaEngine(
      hostRef.current,
      { onPick: (k) => k === "nano" && nanoSay(level.learn), onLostGear: () => {}, onSplash: () => {} },
      (navigator.hardwareConcurrency ?? 8) <= 4,
    );
    engRef.current = e;
    e.setParts(islandsCleared(save));
    showMap(0, false);
    return () => {
      e.dispose();
      engRef.current = null;
    };
    // built once per puzzle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maps]);

  useEffect(() => {
    if (engRef.current) engRef.current.paused = intro || won !== null;
  }, [intro, won]);

  const onEdit = () => {
    setFail(null);
    setNote("");
    setOutput(null);
    if (running) return;
    setTestState(maps.map(() => "wait"));
    if (shown.current !== 0) showMap(0);
    else engRef.current?.resetNano();
  };

  const stop = () => {
    if (running) sfx("stop");
    engRef.current?.resetNano();
    setRunning(false);
    setActive(null);
  };

  const win = (moves?: number) => {
    if (solved.current) return;
    solved.current = true;
    sfx("win");
    window.setTimeout(() => coach("win"), 500);
    const perfect = p.kind === "speed" && moves === p.bestMoves;
    const r = update((s) => completePractice(s, topic, outcomeOf(fails, hints), perfect));
    reportCoding(`practice:${topic}:${Date.now()}`);
    if (!r) return;
    setRewards((x) => [...x, ...r.rewards]);
    window.setTimeout(() => setWon({ rewards: r.rewards, moved: r.moved, moves }), 700);
  };

  /** Play every map's run; a failed map shows its message and counts as a try. */
  const play = async (results: SimResult[], cap: number, printed?: string[][]): Promise<boolean | null> => {
    const e = engRef.current!;
    setRunning(true);
    const done = printed ? (i: number) => setOutput((printed = [...printed!, results[i].output ?? []])) : undefined;
    const bad = await playMaps(e, results, { shown: () => shown.current, show: showMap, ms: fast ? 250 : 500, cap, setActive, setStates: setTestState, done });
    setRunning(false);
    if (bad === null) {
      setTestState(maps.map(() => "wait"));
      return null;
    }
    if (bad >= 0) {
      setFails((f) => f + 1);
      setFail({ msg: multi ? `${tx(lang, "แผนที่", "Map")} ${bad + 1}: ${results[bad].message}` : results[bad].message, path: results[bad].failPath ?? null });
      return false;
    }
    return true;
  };

  const fewestMiss = (used: number) => {
    setNote(tx(lang, `นาโนทำได้ด้วย ${used} ${unit}! ✂️ ภารกิจนี้ต้อง ${level.par} หรือน้อยกว่า ทำให้สั้นลงได้ไหม?`, `Nano made it with ${used} ${unit}! ✂️ The challenge is ${level.par} or fewer. Can you make it shorter?`));
    sfx("toast");
  };

  const runCode = async (prog: Program) => {
    if (!engRef.current || running || solved.current) return;
    setFail(null);
    setNote("");
    const results = runAll(level, prog);
    if (!results[0].steps.length) return setFail({ msg: results[0].message, path: null });
    if (!(await play(results, 40))) return;
    const blocks = countBlocks(prog);
    if (p.kind === "fewest" && blocks > level.par) return fewestMiss(blocks);
    win(p.kind === "speed" ? movesOf(results[0]) : undefined);
  };

  const runPy = async (prog: Py2Program) => {
    if (!engRef.current || running || solved.current) return;
    setFail(null);
    setNote("");
    const results = runPy2All(level, prog);
    if (results[0].reason === "empty") return setFail({ msg: results[0].message, path: null });
    setOutput(null);
    if (!(await play(results, 60, []))) return;
    if (p.kind === "fewest" && prog.lines > level.par) return fewestMiss(prog.lines);
    win();
  };

  /** Predict: pick an answer, then watch what really happens on the main map. */
  const predict = async (i: number) => {
    const q = p.predict!;
    if (running || solved.current || picked.includes(q.answer)) return;
    setPicked((x) => [...x, i]);
    const right = i === q.answer;
    sfx(right ? "correct" : "wrong");
    if (!right) setFails((f) => f + 1);
    const r = py2 ? runPy2(specs[0], parsePy2(q.program), { ban: level.py2Ban }) : runAll(level, parsePython(q.program))[0];
    const e = engRef.current;
    if (!e) return;
    if (shown.current !== 0) showMap(0);
    else e.resetNano();
    setRunning(true);
    const finished = await e.play([r.reason === "loop" ? r.steps.slice(0, 40) : r.steps], fast ? 250 : 500, setActive);
    setActive(null);
    setRunning(false);
    if (py2) setOutput([r.output ?? []]);
    if (finished && right) win();
    else if (finished) setNote(tx(lang, "ยังไม่ใช่นะ ลองดูว่าเกิดอะไรขึ้นจริงๆ แล้วเลือกคำตอบใหม่", "Not quite! Watch what really happened, then try another answer."));
  };

  const panelProps = { running, active, failPath: fail?.path ?? null, onRun: runCode, onStop: stop, onEdit, fast, setFast };
  const goal =
    p.kind === "fewest"
      ? tx(lang, `ชนะด้วย ${level.par} ${unit} หรือน้อยกว่า`, `Win using ${level.par} ${unit} or fewer.`)
      : p.kind === "speed"
        ? tx(lang, `ไปถึงธงด้วยก้าวให้น้อยที่สุด ทางที่ดีที่สุดใช้ ${p.bestMoves} ก้าว`, `Reach the flag in as few moves as you can. The best route takes ${p.bestMoves} moves.`)
        : ch.goal;
  const harder = p.tier < EXPERT;
  const tierName = tx(lang, TIERS_TH[p.tier], TIERS[p.tier]);
  const moveText = won?.moved ? (won.moved > 0 ? tx(lang, `เลื่อนขั้น! ปริศนา ${topicName} ต่อไปจะเป็นระดับ${TIERS_TH[Math.min(EXPERT, p.tier + 1)]} 🚀`, `Level up! Your next ${topic.name} puzzles are ${TIERS[Math.min(EXPERT, p.tier + 1)]}. 🚀`) : tx(lang, "ปริศนาต่อไปจะง่ายขึ้นนิดหน่อย ให้วอร์มอัพก่อนนะ 💪", "The next puzzles will be a bit easier, so you can warm up. 💪")) : "";

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-[#8fd3ff] select-none lg:flex-row" lang={lang}>
      <div className="relative min-h-0 flex-1">
        <div ref={hostRef} className="absolute inset-0" />
        <Hud save={save}>
          <div className="pointer-events-auto order-last flex w-full justify-center gap-2 sm:order-none sm:w-auto">
            <Link href="/botopia/practice" className="flex min-h-11 items-center rounded-2xl bg-white/92 px-4 text-sm font-extrabold text-[#1d2a36] shadow-lg">
              {tx(lang, "← ฝึกซ้อม", "← Practice")}
            </Link>
            <button type="button" onClick={() => setIntro(true)} className="min-h-11 rounded-2xl bg-[#1d2a36]/85 px-4 text-sm font-extrabold text-white shadow-lg">
              {topic.icon} {tierName} · {ch.icon} {ch.name}
            </button>
          </div>
        </Hud>
        {multi && (
          <div className="absolute bottom-2 left-1/2 z-20 flex max-w-[92%] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-2xl bg-white/95 px-3 py-1.5 shadow-lg sm:bottom-auto sm:top-20">
            {maps.map((_, i) => {
              const st = testState[i];
              const bg = st === "ok" ? "#43c463" : st === "bad" ? "#e5383b" : st === "run" ? "#ffb020" : "#d5dde5";
              return (
                <button
                  key={i}
                  type="button"
                  disabled={running}
                  onClick={() => showMap(i)}
                  className="min-h-11 rounded-xl px-3 text-sm font-extrabold"
                  style={{ background: bg, color: st === "wait" ? "#1d2a36" : "white" }}
                  aria-label={`${tx(lang, "แผนที่", "Map")} ${i + 1}${st === "ok" ? tx(lang, " ผ่านแล้ว", " passed") : st === "bad" ? tx(lang, " ไม่ผ่าน", " failed") : ""}`}
                >
                  {tx(lang, "แผนที่", "Map")} {i + 1} {st === "ok" ? "✓" : st === "bad" ? "✗" : ""}
                </button>
              );
            })}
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
      </div>

      <section
        aria-label={p.predict ? tx(lang, "ทายผลโปรแกรม", "Predict the program") : tx(lang, "โปรแกรมของนาโน", "Nano's program")}
        className="flex h-[48%] w-full shrink-0 flex-col gap-3 overflow-y-auto border-t-4 border-[#1d2a36] bg-[#f4f7fb] p-3 lg:h-full lg:w-[400px] lg:border-l-4 lg:border-t-0 lg:p-4"
      >
        {p.predict ? (
          <PredictPanel lang={lang} level={level} picked={picked} running={running} output={output} onPick={predict} />
        ) : py2 ? (
          <Py2Panel level={level} maps={specs} output={output} {...panelProps} onRun={runPy} />
        ) : level.little ? (
          <LittlePanel level={level} {...panelProps} failed={!!fail} />
        ) : level.python ? (
          <PyPanel level={level} {...panelProps} />
        ) : (
          <CodePanel level={level} {...panelProps} />
        )}

        {fail && (
          <div className="rounded-2xl border-2 border-[#e5383b] bg-[#fff0f0] p-3 text-sm font-bold text-[#8c1d1f]" role="status">
            {fail.msg}
            {fail.path && <span className="block text-xs text-[#b04345]">{py2 ? tx(lang, "เลขบรรทัดสีแดงคือจุดที่ผิด", "The red line number is where it went wrong.") : tx(lang, "บล็อกสีแดงคือจุดที่นาโนหยุด", "The red block is where Nano stopped.")}</span>}
          </div>
        )}
        {note && (
          <div className="rounded-2xl border-2 border-[#ffb020] bg-[#fff6e5] p-3 text-sm font-bold text-[#7a5200]" role="status">
            {note}
          </div>
        )}
        {hints > 0 && (
          <ol className="space-y-1 rounded-2xl bg-[#eef9ff] p-3 text-sm font-bold text-[#0b5f86]">
            {level.hints.slice(0, hints).map((h, i) => (
              <li key={i}>
                {tx(lang, "คำใบ้", "Hint")} {i + 1}: {h}
              </li>
            ))}
          </ol>
        )}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={running || hints >= 3}
            onClick={() => setHints((h) => h + 1)}
            className="min-h-11 rounded-2xl bg-white px-3 text-sm font-extrabold text-[#0b5f86] shadow disabled:opacity-40"
          >
            💡 {tx(lang, "คำใบ้", "Hint")} {hints}/3
          </button>
          <button
            type="button"
            disabled={running}
            onClick={() => onNext({ struggled: fails >= 3 })}
            className="min-h-11 rounded-2xl bg-white px-3 text-sm font-extrabold text-[#6b7a88] shadow disabled:opacity-40"
          >
            {tx(lang, "🔀 ปริศนาใหม่", "🔀 New puzzle")}
          </button>
        </div>
      </section>

      {intro && (
        <Modal label={tx(lang, "ปริศนาฝึกซ้อม", "Practice puzzle")} onClose={() => setIntro(false)}>
          <span className="inline-block rounded-lg bg-[#7c4dff] px-2 py-0.5 text-xs font-extrabold uppercase text-white">
            {topic.icon} {topicName} · {tierName}
          </span>
          <span className="ml-2 inline-block rounded-lg bg-[#ff8a1f] px-2 py-0.5 text-xs font-extrabold uppercase text-white">
            {ch.icon} {ch.name}
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-[#1d2a36]">{level.title}</h1>
          {notice && <p className="mt-2 rounded-2xl bg-[#e7f7ea] p-2 text-sm font-bold text-[#2c8c45]">{notice}</p>}
          <p className="mt-2 text-lg font-bold text-[#1d2a36]">{level.mission}</p>
          <p className="mt-3 rounded-2xl bg-[#eef9ff] p-3 text-sm font-bold text-[#0b5f86]">{tx(lang, "สิ่งที่จะได้ฝึก:", "You'll practise:")} {level.learn}</p>
          {multi && <p className="mt-2 text-sm font-bold text-[#9a6b00]">{tx(lang, `โปรแกรมของเธอต้องใช้ได้กับทั้ง ${maps.length} แผนที่ แตะปุ่มแผนที่เพื่อดูได้เลย`, `Your program must work on all ${maps.length} maps. Tap a map button to look at it.`)}</p>}
          <p className="mt-2 text-sm font-bold text-[#6b7a88]">{tx(lang, "เป้าหมาย:", "Goal:")} {goal}</p>
          <button type="button" onClick={() => setIntro(false)} className="mt-4 min-h-12 w-full rounded-2xl bg-[#ff8a1f] py-3 text-xl font-extrabold text-white shadow-[0_4px_0_#c0620c]">
            {tx(lang, "ไปกันเลย!", "Let's go!")}
          </button>
        </Modal>
      )}

      {won && (
        <Modal label={tx(lang, "แก้ปริศนาได้แล้ว", "Puzzle solved")}>
          <div className="text-center">
            <div className="text-sm font-extrabold uppercase text-[#43c463]">
              {ch.icon} {ch.name} · {tierName}
            </div>
            <h2 className="text-3xl font-extrabold text-[#1d2a36]">{tx(lang, "แก้ปริศนาได้แล้ว! 🎉", "Puzzle solved! 🎉")}</h2>
            {won.moves !== undefined && (
              <p className="mt-1 font-extrabold text-[#5530c4]">
                {won.moves === p.bestMoves ? tx(lang, `ทางที่ดีที่สุด: ${won.moves} ก้าว! ⚡`, `Perfect route: ${won.moves} moves! ⚡`) : tx(lang, `นาโนใช้ ${won.moves} ก้าว ทางที่ดีที่สุดใช้ ${p.bestMoves} ก้าว`, `Nano used ${won.moves} moves. The best route takes ${p.bestMoves}.`)}
              </p>
            )}
            {moveText && <p className="mt-2 rounded-2xl bg-[#f0ebff] p-2 font-extrabold text-[#5530c4]">{moveText}</p>}
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {won.rewards.map((r, i) => (
              <span key={i} className="rounded-xl bg-[#f0ebff] px-3 py-1 text-sm font-extrabold text-[#5530c4]">
                {r.kind === "badge" ? `${tx(lang, "เหรียญตรา", "Badge")}: ${r.text}` : r.kind === "rank" ? `${tx(lang, "ระดับใหม่", "New rank")}: ${r.text}` : r.text}
              </span>
            ))}
          </div>
          <p className="mt-3 rounded-2xl bg-gradient-to-br from-[#e8fbff] to-[#f0ebff] p-3 text-sm font-bold text-[#1d2a36]">
            <span className="font-extrabold text-[#0a8fa3]">{tx(lang, "เคล็ดลับจากนาโน: ", "Nano's tip: ")}</span>
            {tx(lang, tt.tipTh, topic.tip)}
          </p>
          <StopHere save={save} onStop={() => setRecap(true)} />
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            <button type="button" onClick={() => onNext({})} className={`min-h-12 ${nextClass(playedEnough(save))}`}>
              {tx(lang, "ปริศนาต่อไป →", "Next puzzle →")}
            </button>
            {harder && (
              <button type="button" onClick={() => onNext({ harder: true })} className="min-h-12 rounded-2xl bg-[#e5383b] py-3 text-lg font-extrabold text-white shadow-[0_4px_0_#a52628]">
                {tx(lang, "ยากขึ้น 🔥", "Harder 🔥")}
              </button>
            )}
            <Link href="/botopia/practice" className="flex min-h-12 items-center justify-center rounded-2xl bg-white py-3 text-lg font-extrabold text-[#1d2a36] shadow ring-2 ring-[#e3e9ef]">
              {tx(lang, "กลับ", "Back")}
            </Link>
          </div>
        </Modal>
      )}
      {recap && <Recap save={save} onClose={() => setRecap(false)} />}
    </div>
  );
}

/** Predict: the program to read (blocks or Python), the map's data, and big answer buttons. */
function PredictPanel({ lang, level, picked, running, output, onPick }: { lang: Lang; level: PracticeLevel; picked: number[]; running: boolean; output: string[][] | null; onPick: (i: number) => void }) {
  const q = level.practice.predict!;
  const asBlocks = !level.python;
  const solved = picked.includes(q.answer);
  const vars = Object.entries(level.vars ?? {});
  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl bg-white p-3 shadow-inner">
        <div className="text-xs font-extrabold uppercase text-[#6b7a88]">{tx(lang, "โปรแกรมของนาโน", "Nano's program")}</div>
        <pre className={`mt-1 max-h-64 overflow-auto whitespace-pre-wrap text-sm font-bold leading-relaxed ${asBlocks ? "text-[#1d2a36]" : "font-mono text-[#3776ab]"}`}>
          {asBlocks ? blockText(parsePython(q.program), lang).join("\n") : q.program}
        </pre>
      </div>
      {vars.length > 0 && (
        <pre className="max-h-40 overflow-auto rounded-2xl bg-[#1d2a36] p-3 text-xs font-bold leading-relaxed text-[#bde8ff]" aria-label={tx(lang, "ข้อมูลแผนที่", "Map data")}>
          {vars.map(([k, v]) => showVar(k, v)).join("\n")}
        </pre>
      )}
      <h2 className="text-lg font-extrabold text-[#1d2a36]">🔮 {q.question}</h2>
      <div className="grid gap-2">
        {q.options.map((o, i) => {
          const tried = picked.includes(i);
          const state = tried ? (i === q.answer ? "right" : "wrong") : "";
          return (
            <button
              key={i}
              type="button"
              disabled={running || solved || tried}
              onClick={() => onPick(i)}
              className={`min-h-12 rounded-2xl border-4 px-3 py-2 text-left font-extrabold text-[#1d2a36] ${
                state === "right" ? "border-[#43c463] bg-[#e7f7ea]" : state === "wrong" ? "border-[#e5383b] bg-[#fff0f0] opacity-70" : "border-[#e3e9ef] bg-white hover:border-[#7c4dff]"
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>
      {output && (
        <pre className="rounded-2xl bg-[#0d1b2a] p-3 font-mono text-sm font-bold text-[#7dff9a]" aria-label={tx(lang, "สิ่งที่โปรแกรมพิมพ์ออกมา", "What the program printed")}>
          {output[0]?.length ? output[0].join("\n") : tx(lang, "(ไม่ได้พิมพ์อะไร)", "(nothing printed)")}
        </pre>
      )}
    </div>
  );
}
