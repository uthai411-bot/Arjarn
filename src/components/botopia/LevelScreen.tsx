"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { BotopiaEngine } from "./engine";
import CodePanel from "./CodePanel";
import PyPanel from "./PyPanel";
import LittlePanel from "./LittlePanel";
import { Confetti, HearButton, LittleAiFlow, LittleFail, useLittleVoice } from "./Little";
import { SaveBlocksRow } from "./MyBlocks";
import { type TestState, playMaps } from "./playback";
import { Hud, Modal, Recap, RewardToasts, StarRow, StopHere, TouchControls, nextClass, playedEnough, useBotopiaSave, usePlayClock, useSoundScene, tagLabel } from "./ui";
import { duck, nanoSay, sfx } from "@/lib/botopia/sound";
import { type BotLevel, type CodeLevel, type Dir, type MapSpec, type ParsedLevel, parseLevel } from "@/lib/botopia/levels";
import { type Program, countBlocks } from "@/lib/botopia/program";
import type { Py2Program, Py2Result } from "@/lib/botopia/py2";
import type { ProjectReport } from "@/lib/botopia/project";
import { type SimResult, type SimStep, levelMaps, runAll } from "@/lib/botopia/sim";
import { blockFeatures, extraRules, py2Features } from "@/lib/botopia/rules";
import { type Reward, collectLostGear, completeLevel, islandsCleared, levelOpen, nextAfterLevel } from "@/lib/botopia/save";
import { islandOf } from "@/lib/botopia/world";
import { sceneOf } from "@/lib/botopia/scenes";
import { coach, sayAloud } from "@/lib/botopia/voice";
import { type Arc, type Line, arcOfIsland, cleanStory, finishIslandStory, markIntroSeen, storyOfIsland } from "@/lib/botopia/story";
import { EndingFlow, type EndingResult, StoryDialog } from "./StoryDialog";
import { reportCoding } from "@/lib/schedule/events";
import { tx, useGameLang, type Lang } from "@/lib/botopia/lang";

type Flow = null | "card" | "quiz" | "stars";
interface Won {
  bonus: boolean;
  bonusText: string;
  score: number;
  right: boolean;
  rewards: Reward[];
}

/** What the second star is for, per level kind. */
function bonusGoal(level: BotLevel, lang: Lang): string {
  switch (level.kind) {
    case "code":
      return level.py2
        ? tx(lang, `ใช้โค้ดไม่เกิน ${level.par} บรรทัด`, `Use ${level.par} lines of code or fewer`)
        : tx(lang, `ใช้บล็อกไม่เกิน ${level.par} บล็อก`, `Use ${level.par} blocks or fewer`);
    case "sort":
      return tx(lang, `ใช้กฎไม่เกิน ${level.maxRules} ข้อ`, `Use ${level.maxRules} rule${level.maxRules > 1 ? "s" : ""} or fewer`);
    case "train":
      return tx(lang, `เพิ่มตัวอย่างไม่เกิน ${level.maxAdd} ตัวอย่าง`, `Add ${level.maxAdd} examples or fewer`);
    case "reward":
      return tx(lang, `ฝึกให้สำเร็จภายใน ${level.maxEpisodes} ครั้ง`, `Train in ${level.maxEpisodes} tries or fewer`);
    case "chat":
      return tx(lang, `ใช้คำสำคัญไม่เกิน ${level.maxWords} คำ`, `Use ${level.maxWords} keywords or fewer`);
    case "predict":
      return tx(lang, "ทายถูกภายใน 2 ครั้ง", "Predict right in 2 tries or fewer");
    case "bits":
      return level.par !== undefined
        ? tx(lang, `ทำให้เสร็จภายใน ${level.par} ครั้งที่แตะ`, `Finish in ${level.par} taps or fewer`)
        : tx(lang, "ตอบถูกทุกรอบตั้งแต่ตรวจครั้งแรก", "Get every round right on the first check");
    case "testlab":
      return tx(lang, `ใช้การทดสอบไม่เกิน ${level.parCases} ข้อ`, `Use ${level.parCases} test${level.parCases > 1 ? "s" : ""} or fewer`);
  }
}

/** Turn a Reward Maze test run into robot steps (maze cell x,y sits at map cell x+1, y+1). */
function mazeSteps(path: Array<[number, number]>, end: string, start: Dir): SimStep[] {
  const steps: SimStep[] = [];
  let dir = start;
  for (let i = 1; i < path.length; i++) {
    const [px, py] = path[i - 1];
    const [x, y] = path[i];
    const st = (d: Dir) => ({ x: x + 1, z: y + 1, y: 1, dir: d, gears: 0 });
    if (x === px && y === py) {
      steps.push({ path: "", event: "bump", state: { ...st(dir), x: px + 1, z: py + 1 } });
      continue;
    }
    const nd: Dir = y < py ? 0 : x > px ? 1 : y > py ? 2 : 3;
    if (nd !== dir) {
      steps.push({ path: "", event: "turn", state: { x: px + 1, z: py + 1, y: 1, dir: nd, gears: 0 } });
      dir = nd;
    }
    const last = i === path.length - 1;
    steps.push({ path: "", event: last && end === "flag" ? "win" : "move", state: st(dir) });
  }
  return steps;
}

// Panels only some levels use load with the level that needs them (a prebuilt level page includes
// just its own panel). The Python ones bring the Python interpreter, so block levels never load it.
const Py2Panel = dynamic(() => import("./Py2Panel"));
const ProjectPanel = dynamic(() => import("./ProjectPanel"));
const PredictPanel = dynamic(() => import("./PredictPanel"));
const BitsPanel = dynamic(() => import("./BitsPanel"));
const TestLabPanel = dynamic(() => import("./TestLabPanel"));
const SortLab = dynamic(() => import("./Labs").then((m) => m.SortLab));
const TrainLab = dynamic(() => import("./Labs").then((m) => m.TrainLab));
const RewardLab = dynamic(() => import("./Labs").then((m) => m.RewardLab));
const ChatLab = dynamic(() => import("./Labs").then((m) => m.ChatLab));
const LittleSortLab = dynamic(() => import("./LittleLabs").then((m) => m.LittleSortLab));
const LittleTrainLab = dynamic(() => import("./LittleLabs").then((m) => m.LittleTrainLab));
const NO_SPECS: MapSpec[] = [];

/** One level. Its full data comes with the page (read on the server), so no island data is in the
 *  game's shared code: every Botopia page would otherwise carry all ~900 levels. The server also
 *  works out the maps that need the Python or Predict code (py2Specs, predictMaps), so this screen
 *  doesn't load that code for them. */
export default function LevelScreen({
  n,
  level,
  py2Specs = NO_SPECS,
  predictMaps,
}: {
  n: number;
  level: BotLevel;
  /** World 2+ Python levels: the main map and its test maps (py2Maps in py2.ts) */
  py2Specs?: MapSpec[];
  /** Predict levels: their maps (predictMaps in predict.ts) */
  predictMaps?: ParsedLevel[];
}) {
  const router = useRouter();
  const lang = useGameLang();
  const island = islandOf(n);
  const code = level.kind === "code" ? (level as CodeLevel) : null;
  const maps = useMemo<ParsedLevel[]>(() => (code ? levelMaps(code) : (predictMaps ?? [parseLevel(level)])), [code, level, predictMaps]);
  const parsed = maps[0];
  const { save, update } = useBotopiaSave();
  usePlayClock(update);
  const hostRef = useRef<HTMLDivElement>(null);
  const engRef = useRef<BotopiaEngine | null>(null);
  const loaded = save !== null;
  const shown = useRef(0); // which test map the 3D scene shows
  // Step mode: the run being stepped through, how far it got and whether a step is playing (see
  // stepCode). Edit, Run, Stop and map changes clear it; they also drop the playing step's tween.
  const stepRef = useRef<{ key: string; r: SimResult; steps: SimStep[]; i: number; all: boolean; busy: boolean } | null>(null);

  const [running, setRunning] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [fail, setFail] = useState<{ msg: string; path: string | null } | null>(null);
  const [testState, setTestState] = useState<TestState[]>(() => maps.map(() => "wait"));
  const [placed, setPlaced] = useState<string[]>([]);
  const [mined, setMined] = useState<string[]>([]);
  const [hints, setHints] = useState(0);
  const [intro, setIntro] = useState(true);
  const [flow, setFlow] = useState<Flow>(null);
  const [pick, setPick] = useState<number | null>(null);
  const [won, setWon] = useState<Won | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [toast, setToast] = useState("");
  const [fast, setFast] = useState(false);
  const [recap, setRecap] = useState(false);
  const [output, setOutput] = useState<string[][] | null>(null);
  /** the World 1 program that won, so its blocks can be saved to My Blocks */
  const [wonProg, setWonProg] = useState<Program | null>(null);
  const py2 = !!code?.py2;
  const specs = py2Specs;
  const inv = mined.length - placed.length;
  const isBuild = parsed.build.length > 0;
  const swarm = !!code?.swarm;
  const multi = !!code && maps.length > 1 && !swarm;
  /** Little Bots mode (ages 6-8): picture blocks, read-aloud, dots (see Little.tsx) */
  const little = !!level.little;
  useLittleVoice(level, intro, hints, flow);

  useSoundScene(island.world, level.theme ?? "meadow", !!level.night, save);
  // Nano greets you with the mission, "Let's go!" plays the Botopia motif
  const introSeen = useRef(false);
  // the island story: its intro plays once, before the first level's mission (never for levels without a story)
  const storyChecked = useRef(false);
  const introStoryRef = useRef(false);
  const [introStory, setIntroStory] = useState<{ arc: Arc; lines: Line[] } | null>(null);
  const [ending, setEnding] = useState<EndingResult | null>(null);
  useEffect(() => {
    if (!save || storyChecked.current) return;
    storyChecked.current = true;
    const arc = arcOfIsland(island.id);
    const st = storyOfIsland(island.id);
    if (level.idx !== 1 || !arc || !st || st.intro.length === 0 || cleanStory(save.story).seen.includes(island.id)) return;
    introStoryRef.current = true;
    update((s) => markIntroSeen(s, island.id));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIntroStory({ arc, lines: st.intro });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!save]);
  useEffect(() => {
    if (!save) return;
    if (introStoryRef.current) return;
    if (intro) {
      const id = window.setTimeout(() => nanoSay(level.mission), 300);
      return () => window.clearTimeout(id);
    }
    if (!introSeen.current) sfx("levelStart");
    introSeen.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intro, !!save, !!introStory]);
  // Run powers Nano up and turns the music down; a failed test gets a soft "oops"
  const wasRunning = useRef(false);
  useEffect(() => {
    if (running && !wasRunning.current) sfx("run");
    wasRunning.current = running;
    duck(running);
  }, [running]);
  useEffect(() => {
    if (fail) sfx("oops");
    // Little Bots hear their picture-hint read aloud instead
    if (fail && !little) coach("fail");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fail]);
  useEffect(() => () => duck(false), []);

  const say = (t: string) => {
    if (t.startsWith("Nano")) nanoSay(t);
    else sfx("toast");
    if (little) sayAloud(t);
    setToast(t);
    window.setTimeout(() => setToast((x) => (x === t ? "" : x)), 2800);
  };

  // Engine events always see the latest state through this ref.
  const evRef = useRef<{ pick: (kind: string, key: string, dist: number) => void; lost: () => void; splash: () => void }>({
    pick: () => {},
    lost: () => {},
    splash: () => {},
  });
  useEffect(() => {
    evRef.current = {
      pick: (kind, key, dist) => {
        const e = engRef.current;
        if (!e || running) return;
        if (kind === "nano") return say(`Nano: "${level.learn}"`);
        if (shown.current !== 0) return;
        if (kind === "ore") {
          if (dist > 6) return say(tx(lang, "เดินเข้าไปใกล้ๆ ก่อน แล้วค่อยขุดแร่นะ", "Walk closer to mine that ore!"));
          e.mineOre(key);
          setMined((m) => [...m, key]);
          say(tx(lang, "ได้บล็อกแร่ +1 ในกระเป๋า", "+1 ore block in your bag"));
        }
        if (kind === "build") {
          if (inv <= 0) return say(tx(lang, "ขุดบล็อกแร่ที่เรืองแสงก่อนนะ", "Mine a glowing ore block first!"));
          if (dist > 7) return say(tx(lang, "เดินเข้าไปใกล้ๆ ก่อน แล้วค่อยสร้างตรงนั้นนะ", "Walk closer to build there!"));
          e.placeBlock(key);
          setPlaced((p) => [...p, key]);
        }
      },
      lost: () => {
        sfx("lostGear");
        const r = update((s) => collectLostGear(s, n));
        if (r) setRewards((x) => [...x, ...r]);
      },
      splash: () => say(tx(lang, "ตูม! กลับไปที่จุดเริ่มต้นนะ", "Splash! Back to the start.")),
    };
  });

  const showMap = (i: number, keepAvatar = true) => {
    const e = engRef.current;
    if (!e || !save) return;
    shown.current = i;
    stepRef.current = null;
    e.loadLevel(maps[i], save.look, {
      placed: new Set(i === 0 ? placed : []),
      mined: new Set(i === 0 ? mined : []),
      lostTaken: i !== 0 || !!save.levels[n]?.lostGear,
      theme: level.theme,
      night: level.night,
      scene: sceneOf(island.id),
      swarm: swarm ? maps.slice(1) : undefined,
      noFlag: !code && level.kind !== "predict",
      keepAvatar,
    });
  };

  useEffect(() => {
    if (!save || !hostRef.current) return;
    const low = (navigator.hardwareConcurrency ?? 8) <= 4;
    const e = new BotopiaEngine(
      hostRef.current,
      {
        onPick: (k, key, d) => evRef.current.pick(k, key, d),
        onLostGear: () => evRef.current.lost(),
        onSplash: () => evRef.current.splash(),
      },
      low,
    );
    engRef.current = e;
    e.setParts(islandsCleared(save));
    showMap(0, false);
    if (process.env.NODE_ENV !== "production") (window as unknown as { __botopia?: BotopiaEngine }).__botopia = e;
    return () => {
      e.dispose();
      engRef.current = null;
    };
    // built once per level after the save loads
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, maps]);

  useEffect(() => {
    if (engRef.current) engRef.current.paused = intro || flow !== null;
  }, [intro, flow]);

  const onEdit = () => {
    setFail(null);
    setOutput(null);
    stepRef.current = null;
    setActive(null);
    if (running) return;
    setTestState(maps.map(() => "wait"));
    if (shown.current !== 0) showMap(0);
    else engRef.current?.resetNano();
  };

  const winLevel = (bonus: boolean, score: number) => {
    setPick(null);
    sfx("win");
    window.setTimeout(() => coach(bonus ? "perfect" : "win"), 500);
    if (little) window.setTimeout(() => engRef.current?.celebrate(), 450);
    setWon({ bonus, bonusText: bonusGoal(level, lang), score, right: false, rewards: [] });
    window.setTimeout(() => setFlow("card"), 900);
  };

  const runCode = async (prog: Program) => {
    const e = engRef.current;
    if (!e || running || !code) return;
    setFail(null);
    stepRef.current = null;
    const results = runAll(code, prog, { placed: new Set(placed), mined: new Set(mined) });
    if (!results[0].steps.length) return setFail({ msg: results[0].message, path: null });
    const ms = fast ? 260 : 520;
    setRunning(true);
    let ok = true;
    if (swarm) {
      if (shown.current !== 0) showMap(0);
      e.resetNano();
      setTestState(maps.map(() => "run"));
      const finished = await e.play(
        results.map((r) => (r.reason === "loop" ? r.steps.slice(0, 40) : r.steps)),
        ms,
        setActive,
      );
      setRunning(false);
      setActive(null);
      if (!finished) return;
      setTestState(results.map((r) => (r.win ? "ok" : "bad")));
      const bad = results.findIndex((r) => !r.win);
      if (bad >= 0) {
        ok = false;
        setFail({ msg: `${tx(lang, "หุ่นยนต์", "Robot")} ${bad + 1}: ${results[bad].message}`, path: results[bad].failPath ?? null });
      }
    } else {
      // a stuck loop can run for hundreds of steps: show the first few, then stop
      const bad = await playMaps(e, results, { shown: () => shown.current, show: showMap, ms, cap: 40, setActive, setStates: setTestState });
      setRunning(false);
      if (bad === null) {
        setTestState(maps.map(() => "wait"));
        return;
      }
      if (bad >= 0) {
        ok = false;
        const r = results[bad];
        let msg = r.message;
        if (r.reason === "fall" && bad === 0 && isBuild && placed.length < parsed.build.length)
          msg = tx(lang, "สะพานยังไม่เสร็จนะ! ขุดแร่แล้วสร้างบนทุกจุดที่เรืองแสงก่อน", "The bridge isn't finished! Mine ore and build on every glowing spot first.");
        setFail({ msg: multi ? `${tx(lang, "แผนที่", "Map")} ${bad + 1}: ${msg}` : msg, path: r.failPath ?? null });
      }
    }
    if (ok) {
      const blocks = countBlocks(prog);
      // every map passed: the backpack (parRequired) and the open checker can still say "not yet"
      const why = extraRules(code, blocks, blockFeatures(prog), lang);
      if (why) return setFail({ msg: why, path: null });
      setWonProg(prog);
      winLevel(blocks <= code.par, blocks);
    }
  };

  /**
   * Step: one block at a time on the first map. The block lights up and Nano makes its move (the
   * same playback as Run); the next press plays the next block. Editing starts over.
   */
  const stepCode = async (prog: Program) => {
    const e = engRef.current;
    if (!e || running || !code || stepRef.current?.busy) return;
    const key = JSON.stringify(prog);
    let st = stepRef.current;
    if (!st || st.key !== key || shown.current !== 0) {
      const results = runAll(code, prog, { placed: new Set(placed), mined: new Set(mined) });
      const r = results[0];
      if (!r.steps.length) return setFail({ msg: r.message, path: null });
      setFail(null);
      setTestState(maps.map(() => "wait"));
      if (shown.current !== 0) showMap(0);
      else e.resetNano();
      st = stepRef.current = { key, r, steps: r.reason === "loop" ? r.steps.slice(0, 40) : r.steps, i: 0, all: results.every((x) => x.win), busy: false };
    }
    // a step that reaches the flag also plays the flag's celebration
    let i = st.i;
    const chunk = [st.steps[i++]];
    while (i < st.steps.length && st.steps[i].event === "win") chunk.push(st.steps[i++]);
    const cur: typeof st = { ...st, i, busy: true };
    stepRef.current = cur;
    const played = await e.play([chunk], fast ? 260 : 520, setActive);
    // an edit, Run or Stop during the step started over (its tween may never finish)
    if (stepRef.current !== cur) return;
    cur.busy = false;
    if (played && i < st.steps.length) return;
    stepRef.current = null;
    if (!played) return;
    if (!st.r.win) {
      setActive(null);
      setFail({ msg: multi ? `${tx(lang, "แผนที่", "Map")} 1: ${st.r.message}` : st.r.message, path: st.r.failPath ?? null });
    } else if (st.all && !swarm) {
      setWonProg(prog);
      const blocks = countBlocks(prog);
      winLevel(blocks <= code.par, blocks);
    } else say(tx(lang, "นาโนผ่านแผนที่ 1 แล้ว! กดเริ่มเพื่อลองทุกแผนที่นะ", "Nano made it on map 1! Press Run to try every map."));
  };

  /** World 2: run typed Python on every map, one after another, then show what it printed. */
  const runPy2 = async (prog: Py2Program) => {
    if (!engRef.current || running || !code) return;
    setFail(null);
    const { levelPy2 } = await import("@/lib/botopia/rules-py2");
    const results = levelPy2(code, prog, lang);
    if (results[0].reason === "empty") return setFail({ msg: results[0].message, path: null });
    await playPy2(results, () => extraRules(code, prog.lines, py2Features(prog), lang), prog.lines);
  };

  /** Project levels: the tests must all be green first, then the entry file drives Nano on every map. */
  const runProject = async (rep: ProjectReport) => {
    if (!engRef.current || running || !code) return;
    setFail(null);
    if (rep.error) return setFail({ msg: rep.error.message, path: null });
    if (!rep.maps) {
      const red = rep.tests.filter((t) => !t.pass).length;
      const msg = rep.missing.length
        ? tx(lang, `มีการทดสอบถูกลบไป (${rep.missing.join(", ")}) ใส่กลับมานะ เพราะการทดสอบคือตาข่ายนิรภัยของทีม`, `Some tests were deleted (${rep.missing.join(", ")}). Put them back: the tests are the team's safety net.`)
        : red
          ? tx(lang, `มีการทดสอบสีแดง ${red} ข้อ ทำให้เขียวทุกข้อก่อน แล้วนาโนจะลองทุกแผนที่`, `${red} test${red > 1 ? "s are" : " is"} red. Make every test green, then Nano runs the maps.`)
          : (rep.ownProblem ?? tx(lang, "ยังไม่มีการทดสอบให้รัน", "There are no tests to run yet."));
      return setFail({ msg, path: null });
    }
    await playPy2(rep.maps, () => rep.why, rep.lines);
  };

  /** Play World 2+ results map by map; `why` is the extra rule checked after every map passed. */
  const playPy2 = async (results: Py2Result[], why0: () => string | null, size: number) => {
    const e = engRef.current;
    if (!e || !code) return;
    const ms = fast ? 240 : 480;
    setRunning(true);
    setOutput(null);
    const printed: string[][] = [];
    const done = (i: number) => {
      printed.push(results[i].output);
      setOutput([...printed]);
    };
    const bad = await playMaps(e, results, { shown: () => shown.current, show: showMap, ms, cap: 60, setActive, setStates: setTestState, done });
    setRunning(false);
    if (bad === null) {
      setTestState(maps.map(() => "wait"));
      return;
    }
    if (bad >= 0) {
      const r = results[bad];
      setFail({ msg: multi ? `${tx(lang, "แผนที่", "Map")} ${bad + 1}: ${r.message}` : r.message, path: r.failPath ?? null });
    } else {
      const why = why0();
      if (why) setFail({ msg: why, path: null });
      else winLevel(size <= code.par, size);
    }
  };

  const stop = () => {
    if (running) sfx("stop");
    stepRef.current = null;
    engRef.current?.resetNano();
    setRunning(false);
    setActive(null);
  };

  const playMaze = async (path: Array<[number, number]>, end: string) => {
    const e = engRef.current;
    if (!e) return;
    e.resetNano();
    setRunning(true);
    await e.play([mazeSteps(path, end, parsed.nano.dir)], fast ? 200 : 380);
    setRunning(false);
    if (end !== "flag") window.setTimeout(() => engRef.current?.resetNano(), 600);
  };

  /** Predict levels: tries until the prediction was right (3 stars only for right first time) */
  const predictTries = useRef(0);
  /** Predict levels: "Improve my score" starts a fresh prediction */
  const [predictRound, setPredictRound] = useState(0);
  const opinion = level.ai.answer === -1;
  const answer = (i: number) => {
    if (pick !== null || !won) return;
    setPick(i);
    sfx(opinion || i === level.ai.answer ? "correct" : "wrong");
    setWon({ ...won, right: (opinion || i === level.ai.answer) && predictTries.current <= 1 });
  };
  const finish = () => {
    if (!won) return;
    const r = update((s) => completeLevel(s, n, won.bonus, won.right, won.score)) ?? [];
    const end = update((s) => finishIslandStory(s, island.id, island.levels.map((l) => l.n)));
    if (end) setEnding(end);
    reportCoding(`level:${n}`);
    setWon({ ...won, rewards: r });
    setRewards((x) => [...x, ...r]);
    setFlow("stars");
  };
  const replay = () => {
    setFlow(null);
    setWon(null);
    stop();
    setPredictRound((r) => r + 1);
  };

  if (save && !levelOpen(save, n))
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#8fd3ff] p-4" lang={lang}>
        <div className="max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl">
          <h1 className="text-2xl font-extrabold text-[#1d2a36]">{tx(lang, "ล็อกอยู่", "Locked")}</h1>
          <p className="mt-2 font-bold text-[#6b7a88]">{tx(lang, "ยังไม่เปิดนะ ดูแผนที่ชั้นเรียนเพื่อหาทางไปได้เลย", "Not open yet. The Grade Map shows the way there!")}</p>
          <Link href={`/botopia/map?grade=${island.gradeId}&island=${island.id}`} className="mt-4 inline-block rounded-2xl bg-[#ff8a1f] px-5 py-3 font-extrabold text-white">
            {tx(lang, "ดูแผนที่ชั้นเรียน", "See the Grade Map")}
          </Link>
        </div>
      </div>
    );

  const rec = save?.levels[n];
  const lab = level.kind !== "code" && level.kind !== "predict";
  const boss = level.idx === 5;
  const panelProps = { running, active, failPath: fail?.path ?? null, onRun: runCode, onStop: stop, onEdit, fast, setFast, myBlocks: save?.myBlocks };

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-[#8fd3ff] select-none lg:flex-row" lang={lang}>
      <div className={`relative min-h-0 flex-1 ${lab ? "max-lg:max-h-[34%]" : ""}`}>
        <div ref={hostRef} className="absolute inset-0" />
        {save && (
          <>
            <Hud save={save}>
              <div className="pointer-events-auto order-last flex w-full justify-center gap-2 sm:order-none sm:w-auto">
                <Link href="/botopia" className="flex min-h-11 items-center rounded-2xl bg-white/92 px-4 text-sm font-extrabold text-[#1d2a36] shadow-lg">
                  ← {tx(lang, "ลานกลาง", "Plaza")}
                </Link>
                <button type="button" onClick={() => setIntro(true)} className="min-h-11 rounded-2xl bg-[#1d2a36]/85 px-4 text-sm font-extrabold text-white shadow-lg">
                  {island.id}-{level.idx}. {level.title}
                </button>
              </div>
            </Hud>
            {(isBuild || multi || swarm) && (
              <div className="absolute bottom-2 left-1/2 z-20 flex max-w-[92%] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-2xl bg-white/95 px-3 py-1.5 text-sm font-extrabold text-[#1d2a36] shadow-lg sm:bottom-auto sm:top-20">
                {isBuild && (
                  <span>
                    {tx(lang, "แร่ในกระเป๋า", "Ore in bag")}: <span className="text-[#12866c]">{inv}</span> · {tx(lang, "สะพาน", "Bridge")}: {placed.length}/{parsed.build.length}
                  </span>
                )}
                {(multi || swarm) &&
                  maps.map((_, i) => {
                    const st = testState[i];
                    const bg = st === "ok" ? "#43c463" : st === "bad" ? "#e5383b" : st === "run" ? "#ffb020" : "#d5dde5";
                    return (
                      <button
                        key={i}
                        type="button"
                        disabled={running || swarm}
                        onClick={() => showMap(i)}
                        className={`rounded-xl font-extrabold ${little ? "min-h-11 px-3 text-base" : "px-2 py-0.5 text-xs"}`}
                        style={{ background: bg, color: st === "wait" ? "#1d2a36" : "white" }}
                        aria-label={`${swarm ? tx(lang, "หุ่นยนต์", "Robot") : tx(lang, "แผนที่", "Map")} ${i + 1}${st === "ok" ? tx(lang, " ผ่าน", " passed") : st === "bad" ? tx(lang, " ไม่ผ่าน", " failed") : ""}`}
                      >
                        {swarm ? tx(lang, "หุ่นยนต์", "Robot") : tx(lang, "แผนที่", "Map")} {i + 1} {st === "ok" ? "✓" : st === "bad" ? "✗" : ""}
                      </button>
                    );
                  })}
              </div>
            )}
            {toast && (
              <div className="pointer-events-none absolute inset-x-0 bottom-14 z-30 flex justify-center px-3 sm:bottom-10">
                <div className="botopia-pop rounded-2xl bg-white px-4 py-2 text-center font-extrabold text-[#1d2a36] shadow-xl">{toast}</div>
              </div>
            )}
            {!lab && (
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
            )}
            <RewardToasts rewards={rewards} />
          </>
        )}
      </div>

      <section
        aria-label={level.kind === "bits" ? tx(lang, "ห้องทดลองบิต", "Bits lab") : level.kind === "testlab" ? tx(lang, "ห้องทดสอบ", "Test Lab") : lab ? tx(lang, "ห้องทดลอง AI", "AI lab") : tx(lang, "โปรแกรมของนาโน", "Nano's program")}
        className={`flex w-full shrink-0 flex-col gap-3 overflow-y-auto border-t-4 border-[#1d2a36] bg-[#f4f7fb] p-3 lg:h-full lg:border-l-4 lg:border-t-0 lg:p-4 ${
          lab ? "h-[66%] lg:w-[460px]" : code?.project ? "h-[56%] lg:w-[520px]" : "h-[48%] lg:w-[400px]"
        }`}
      >
        {code && !code.python && !little && <CodePanel key={n} level={code} {...panelProps} onStep={swarm ? undefined : stepCode} />}
        {code && little && <LittlePanel key={n} level={code} {...panelProps} failed={!!fail} onStep={swarm ? undefined : stepCode} />}
        {code?.python && !py2 && <PyPanel key={n} level={code} {...panelProps} />}
        {code && py2 && !code.project && <Py2Panel key={n} level={code} maps={specs} output={output} {...panelProps} onRun={runPy2} />}
        {code?.project && <ProjectPanel key={n} level={code} maps={specs} output={output} {...panelProps} onRun={runProject} />}
        {level.kind === "sort" && !little && <SortLab key={n} level={level} onWin={winLevel} say={say} />}
        {level.kind === "train" && !little && <TrainLab key={n} level={level} onWin={winLevel} say={say} />}
        {level.kind === "sort" && little && <LittleSortLab key={n} level={level} onWin={winLevel} say={say} />}
        {level.kind === "train" && little && <LittleTrainLab key={n} level={level} onWin={winLevel} say={say} />}
        {level.kind === "reward" && <RewardLab key={n} level={level} onWin={winLevel} say={say} playPath={playMaze} />}
        {level.kind === "chat" && <ChatLab key={n} level={level} onWin={winLevel} say={say} />}
        {level.kind === "predict" && save && (
          <PredictPanel
            key={`${n}:${predictRound}`}
            level={level}
            engRef={engRef}
            shownRef={shown}
            showMap={showMap}
            running={running}
            setRunning={setRunning}
            active={active}
            setActive={setActive}
            fast={fast}
            setFast={setFast}
            ready={!intro}
            onWin={(tries) => {
              // stars: right first time 3 (with the AI card), second time 2, later 1; score = 100 / tries %
              predictTries.current = tries;
              winLevel(tries <= 2, Math.round(100 / tries));
            }}
          />
        )}
        {level.kind === "bits" && <BitsPanel key={n} level={level} onWin={winLevel} say={say} />}
        {level.kind === "testlab" && <TestLabPanel key={n} level={level} onWin={winLevel} say={say} />}

        {fail && little && <LittleFail msg={fail.msg} />}
        {fail && !little && (
          <div className="rounded-2xl border-2 border-[#e5383b] bg-[#fff0f0] p-3 text-sm font-bold text-[#8c1d1f]" role="status">
            {fail.msg}
            {fail.path && <span className="block text-xs text-[#b04345]">{py2 ? tx(lang, "เลขบรรทัดสีแดงคือจุดที่มีปัญหา", "The red line number is where it went wrong.") : tx(lang, "บล็อกสีแดงคือจุดที่นาโนหยุด", "The red block is where Nano stopped.")}</span>}
          </div>
        )}

        {hints > 0 && (
          <ol className="space-y-1 rounded-2xl bg-[#eef9ff] p-3 text-sm font-bold text-[#0b5f86]">
            {level.hints.slice(0, hints).map((h, i) => (
              <li key={i} className={little ? "flex items-center gap-2" : undefined}>
                {little && (
                  <button type="button" onClick={() => sayAloud(h, "calm")} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow" aria-label={tx(lang, `ฟังคำใบ้ ${i + 1}`, `Hear hint ${i + 1}`)}>
                    🔊
                  </button>
                )}
                <span>
                  {tx(lang, "คำใบ้", "Hint")} {i + 1}: {h}
                </span>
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
          {rec?.done && rec.bestBlocks !== null && (
            <p className="text-xs font-bold text-[#6b7a88]">
              {tx(lang, "ดีที่สุดของเธอ", "Your best")}: <StarRow n={rec.stars} size={14} /> · {code ? `${rec.bestBlocks} ${py2 ? tx(lang, "บรรทัด", "lines") : tx(lang, "บล็อก", "blocks")}` : level.kind === "testlab" ? `${rec.bestBlocks} ${tx(lang, "ข้อทดสอบ", "tests")}` : `${rec.bestBlocks}%`}
            </p>
          )}
        </div>
      </section>

      {introStory && <StoryDialog arc={introStory.arc} lines={introStory.lines} onDone={() => {
            introStoryRef.current = false;
            setIntroStory(null);
          }} />}
      {ending && <EndingFlow res={ending} onDone={() => setEnding(null)} />}
      {save && intro && !introStory && (
        <Modal label={tx(lang, "ภารกิจ", "Mission")} onClose={() => setIntro(false)}>
          <span className={`inline-block rounded-lg px-2 py-0.5 text-xs font-extrabold uppercase text-white ${boss ? "bg-[#e5383b]" : "bg-[#43c463]"}`}>
            {island.name} · {tx(lang, "ด่าน", "Level")} {level.idx} · {tagLabel(lang, level.tag)}
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-[#1d2a36]">{level.title}</h1>
          <p className="mt-2 text-lg font-bold text-[#1d2a36]">{level.mission}</p>
          {little && (
            <div className="mt-2">
              <HearButton text={level.mission} />
            </div>
          )}
          <p className="mt-3 rounded-2xl bg-[#eef9ff] p-3 text-sm font-bold text-[#0b5f86]">{tx(lang, "สิ่งที่จะได้เรียน", "You'll learn")}: {level.learn}</p>
          {multi && <p className="mt-2 text-sm font-bold text-[#9a6b00]">{tx(lang, `โปรแกรมของเธอต้องใช้ได้ทั้ง ${maps.length} แผนที่ แตะปุ่มแผนที่เพื่อดูได้เลย`, `Your program must work on all ${maps.length} maps. Tap a map button to look at it.`)}</p>}
          {swarm && <p className="mt-2 text-sm font-bold text-[#9a6b00]">{tx(lang, `หุ่นยนต์ ${maps.length} ตัววิ่งโปรแกรมของเธอพร้อมกัน ทุกตัวต้องไปถึงธง`, `${maps.length} robots run your program at the same time. All of them must reach their flag.`)}</p>}
          {level.night && <p className="mt-2 text-sm font-bold text-[#5530c4]">{tx(lang, "กลางคืนแล้ว! นาโนเดินได้เฉพาะบนทางที่เรืองแสง", "It's night! Nano can only walk on the glowing path.")}</p>}
          {code?.counterGoal !== undefined && (
            <p className="mt-2 text-sm font-bold text-[#12866c]">
              🔢 {tx(lang, `นาโนมีตัวนับบนหน้าจอ ต้องแสดง ${code.counterGoal} ตอนนาโนอยู่บนธง`, `Nano has a counter on its screen. It must show ${code.counterGoal} when Nano is on the flag`)}
              {multi && code.tests?.some((t) => t.counterGoal !== undefined) ? tx(lang, " (แต่ละแผนที่มีเลขของตัวเอง)", " (each map has its own number)") : ""}.
            </p>
          )}
          {code?.parRequired && (
            <p className="mt-2 text-sm font-bold text-[#9a6b00]">
              🎒 {tx(lang, `กระเป๋าของนาโนใส่ได้แค่ ${code.par} ${py2 ? "บรรทัด" : "บล็อก"} โปรแกรมที่ยาวกว่านี้ชนะไม่ได้`, `Nano's backpack holds only ${code.par} ${py2 ? "lines" : "blocks"}: a longer program can't win.`)}
            </p>
          )}
          {parsed.lost && !rec?.lostGear && <p className="mt-2 text-sm font-bold text-[#9a6b00]">{tx(lang, "ความลับ: มีเฟืองทองที่หายไปซ่อนอยู่บนเกาะนี้ กระโดดตามหาดูสิ!", "Secret: a golden Lost Gear is hidden on this island. Jump to find it!")}</p>}
          {n === 1 && <p className="mt-2 text-sm font-bold text-[#6b7a88]">{tx(lang, "เดินด้วย WASD หรือจอยสติ๊ก กระโดดด้วย Space ลากเพื่อมองรอบๆ", "Walk with WASD or the joystick, jump with Space, drag to look around.")}</p>}
          <p className="mt-2 text-sm font-bold text-[#6b7a88]">{tx(lang, "ดาวดวงที่ 2", "Star 2")}: {bonusGoal(level, lang)}.</p>
          <button type="button" onClick={() => setIntro(false)} className="mt-4 w-full rounded-2xl bg-[#ff8a1f] py-3 text-xl font-extrabold text-white shadow-[0_4px_0_#c0620c]">
            {tx(lang, "ไปกันเลย!", "Let's go!")}
          </button>
        </Modal>
      )}

      {little && (flow === "card" || flow === "quiz") && <LittleAiFlow level={level} flow={flow} lab={lab} pick={pick} onAnswer={answer} onQuiz={() => setFlow("quiz")} onFinish={finish} />}
      {little && flow !== null && <Confetti key={flow === "stars" ? "stars" : "won"} />}
      {flow === "card" && !little && (
        <Modal label={tx(lang, "ผ่านด่านแล้ว", "Level complete")}>
          <div className="text-center">
            <div className="text-sm font-extrabold uppercase text-[#43c463]">{tx(lang, "ผ่านด่านแล้ว!", "Level complete!")}</div>
            <h2 className="text-3xl font-extrabold text-[#1d2a36]">{level.kind === "predict" ? tx(lang, "เธอทายถูก!", "You predicted it!") : lab ? tx(lang, "นาโนเรียนรู้แล้ว!", "Nano learned it!") : tx(lang, "นาโนไปถึงแล้ว!", "Nano made it!")}</h2>
          </div>
          <div className="mt-4 rounded-2xl bg-gradient-to-br from-[#e8fbff] to-[#f0ebff] p-4">
            <div className="text-xs font-extrabold uppercase text-[#0a8fa3]">{tx(lang, "การ์ด AI ของนาโน", "Nano's AI card")}</div>
            <h3 className="text-xl font-extrabold text-[#1d2a36]">{level.ai.title}</h3>
            <p className="mt-1 font-bold text-[#1d2a36]">{level.ai.body}</p>
          </div>
          <button type="button" onClick={() => setFlow("quiz")} className="mt-4 w-full rounded-2xl bg-[#7c4dff] py-3 text-lg font-extrabold text-white shadow-[0_4px_0_#5530c4]">
            {tx(lang, "ตอบคำถามของนาโน →", "Answer Nano's question →")}
          </button>
        </Modal>
      )}

      {flow === "quiz" && !little && (
        <Modal label={tx(lang, "คำถาม AI", "AI question")}>
          <div className="text-xs font-extrabold uppercase text-[#0a8fa3]">{opinion ? tx(lang, "เธอคิดว่ายังไง? (ไม่มีคำตอบผิดนะ)", "What do you think? (no wrong answer)") : tx(lang, "คำถามสำหรับดาวดวงที่ 3", "Question for the third star")}</div>
          <h2 className="mt-1 text-2xl font-extrabold text-[#1d2a36]">{level.ai.question}</h2>
          <div className="mt-3 space-y-2">
            {level.ai.options.map((o, i) => {
              const state = pick === null ? "" : opinion ? (i === pick ? "right" : "") : i === level.ai.answer ? "right" : i === pick ? "wrong" : "";
              return (
                <button
                  key={i}
                  type="button"
                  disabled={pick !== null}
                  onClick={() => answer(i)}
                  className={`w-full rounded-2xl border-4 p-3 text-left font-extrabold ${
                    state === "right" ? "border-[#43c463] bg-[#e7f7ea]" : state === "wrong" ? "border-[#e5383b] bg-[#fff0f0]" : "border-[#e3e9ef] bg-white hover:border-[#7c4dff]"
                  } text-[#1d2a36]`}
                >
                  {o}
                </button>
              );
            })}
          </div>
          {pick !== null && (
            <>
              {opinion ? (
                <div className="mt-3 space-y-2 font-bold text-[#1d2a36]">
                  {level.ai.whyEach?.[pick] && <p className="text-[#2c8c45]">{level.ai.whyEach[pick]}</p>}
                  <p>{level.ai.why}</p>
                </div>
              ) : (
                <p className={`mt-3 font-extrabold ${pick === level.ai.answer ? "text-[#2c8c45]" : "text-[#b04345]"}`}>
                  {pick === level.ai.answer ? tx(lang, "ถูกต้อง!", "Correct!") : tx(lang, "เกือบแล้ว", "Not quite.")} <span className="font-bold text-[#1d2a36]">{level.ai.why}</span>
                </p>
              )}
              <button type="button" onClick={finish} className="mt-3 w-full rounded-2xl bg-[#ff8a1f] py-3 text-lg font-extrabold text-white shadow-[0_4px_0_#c0620c]">
                {tx(lang, "ดูดาวของฉัน →", "See my stars →")}
              </button>
            </>
          )}
        </Modal>
      )}

      {flow === "stars" && won && save && (
        <Modal label={tx(lang, "ดาวของเธอ", "Your stars")}>
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-[#1d2a36]">{boss ? tx(lang, `ผ่านเกาะ ${island.name} แล้ว!`, `${island.name} cleared!`) : tx(lang, "เก่งมาก!", "Great work!")}</h2>
            {boss && <p className="mt-1 font-extrabold text-[#5530c4]">{tx(lang, "นาโนได้ชิ้นส่วนใหม่", "Nano got a new part")}: {island.part}!</p>}
            <div className="mt-2 flex justify-center gap-2 text-6xl">
              {[true, won.bonus, won.right].map((ok, i) => (
                <span key={i} className="botopia-star" style={{ color: ok ? "#ffb020" : "#d5dde5", animationDelay: `${i * 0.25}s` }} aria-hidden>
                  ★
                </span>
              ))}
            </div>
          </div>
          <ul className="mt-3 space-y-1 font-bold text-[#1d2a36]">
            <li>✓ {level.kind === "predict" ? tx(lang, "ทายได้ว่าโปรแกรมทำอะไร", "Predicted what the program does") : lab ? tx(lang, "ทำเป้าหมายของห้องทดลองสำเร็จ", "Reached the lab goal") : tx(lang, "นาโนไปถึงธงแล้ว", "Nano reached the flag")}</li>
            <li className={won.bonus ? "" : "text-[#8a97a4]"}>
              {won.bonus ? "✓" : "○"} {won.bonusText}
              {(code || level.kind === "testlab") && tx(lang, ` (เธอใช้ ${won.score})`, ` (you used ${won.score})`)}
            </li>
            <li className={won.right ? "" : "text-[#8a97a4]"}>
              {won.right ? "✓" : "○"} {level.kind === "predict" ? tx(lang, "ทายถูกตั้งแต่ครั้งแรกและตอบการ์ด AI", "Right first time and answered the AI card") : tx(lang, "ตอบการ์ด AI แล้ว", "Answered the AI card")}
            </li>
          </ul>
          {won.rewards.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {won.rewards.map((r, i) => (
                <span key={i} className="rounded-xl bg-[#f0ebff] px-3 py-1 text-sm font-extrabold text-[#5530c4]">
                  {r.kind === "badge" ? `${tx(lang, "เหรียญตรา", "Badge")}: ${r.text}` : r.kind === "rank" ? `${tx(lang, "ระดับใหม่", "New rank")}: ${r.text}` : r.text}
                </span>
              ))}
            </div>
          )}
          {won.rewards.length === 0 && <p className="mt-3 text-sm font-bold text-[#6b7a88]">{tx(lang, "รอบนี้ยังไม่ได้ดาวเพิ่มนะ ทำให้ดีกว่าเดิมเพื่อรับเพิ่มได้เลย!", "No new stars this time. Beat your best to earn more!")}</p>}
          {code && !py2 && wonProg && <SaveBlocksRow prog={wonProg} save={save} update={update} onReward={(r) => setRewards((x) => [...x, ...r])} />}
          <StopHere save={save} onStop={() => setRecap(true)} />
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {(() => {
              // the next level in play order; after a boss, the next island opens on the Grade Map
              const next = save ? nextAfterLevel(save, n) : null;
              if (!next)
                return (
                  <Link href="/botopia" className={nextClass(playedEnough(save))}>
                    {tx(lang, "กลับไปลานกลาง", "Back to the plaza")}
                  </Link>
                );
              const isl = islandOf(next.level.n);
              return next.newIsland ? (
                <Link href={`/botopia/map?grade=${isl.gradeId}&island=${isl.id}`} className={nextClass(playedEnough(save))}>
                  {tx(lang, "เกาะต่อไป", "Next island")}: {isl.name} →
                </Link>
              ) : (
                <button type="button" onClick={() => router.push(`/botopia/level/${next.level.n}`)} className={nextClass(playedEnough(save))}>
                  {tx(lang, "ด่านต่อไป →", "Next level →")}
                </button>
              );
            })()}
            <button type="button" onClick={replay} className="rounded-2xl bg-white py-3 text-lg font-extrabold text-[#1d2a36] shadow ring-2 ring-[#e3e9ef]">
              {tx(lang, "เล่นอีกให้ได้คะแนนดีขึ้น", "Improve my score")}
            </button>
          </div>
        </Modal>
      )}
      {recap && save && <Recap save={save} onClose={() => setRecap(false)} />}
    </div>
  );
}
