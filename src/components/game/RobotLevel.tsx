"use client";

import { useRef, useState } from "react";
import {
  Block,
  BlockKind,
  Cond,
  Dir,
  IfBlock,
  LogicOp,
  LoopBlock,
  PrimitiveBlock,
  RobotLevel as Board,
  Test,
  countBlocks,
  countEdits,
  hasBody,
  runProgram,
} from "@/lib/game/robotEngine";
import type { IslandLevel, Line } from "@/lib/game/robotLevels";
import { SHARED_COPY } from "@/lib/game/robotLevels";
import type { RobotIsland } from "@/lib/game/robotIslands";
import { unlockAudio } from "@/lib/game/sfx";
import { stopSpeaking } from "@/lib/game/narrate";
import {
  BitRobot,
  Coin,
  CoinIcon,
  FlowerPad,
  GrassTile,
  IconBackpack,
  IconForward,
  IconIf,
  IconLeft,
  IconRepeat,
  IconRight,
  PalmTree,
  Rock,
  WaterTile,
} from "./GameArt";
import {
  GameHeader,
  HintButton,
  IntroOverlay,
  LevelShellProps,
  SpeechBubble,
  WinOverlay,
  starsFor,
  useGameVoice,
} from "./GameChrome";

const CELL = 80;
const PAD = 48;
const STEP_MS = 480;
const QUICK_MS = 320;
const PRIMS = ["forward", "left", "right"] as const;
const VAR_KINDS: BlockKind[] = ["set", "change", "forwardX"];

type Status = "idle" | "running" | "won" | "bump" | "incomplete";
/** How many events of a never-ending until loop are animated before giving up. */
const STUCK_EVENTS = 40;
const LOOP_KINDS: BlockKind[] = ["repeat", "until", "repeatN"];
const isLoopKind = (k: BlockKind) => LOOP_KINDS.includes(k);

/** Grade 5 failure lines (Grade 4 levels never produce these). */
const G5_COPY = {
  stuck: {
    en: "My loop never ended! Check the until condition.",
    th: "ลูปของฉันไม่จบเลย! ลองตรวจเงื่อนไขของ 'ทำซ้ำจนกว่า' ดูนะ",
  },
  offGoal: {
    en: "I got the coins, but I must stop on the flag!",
    th: "ฉันเก็บเหรียญครบแล้ว แต่ต้องหยุดบนธงด้วยนะ!",
  },
} satisfies Record<string, Line>;
type MapState = "pending" | "ok" | "fail";

/** `btn` is the Kenney UI button skin (see globals.css). */
const BLOCK_STYLE: Record<BlockKind, { btn: string; label: string; th: string }> = {
  forward: { btn: "k-blue", label: "Forward", th: "เดินหน้า" },
  left: { btn: "k-orange", label: "Turn Left", th: "เลี้ยวซ้าย" },
  right: { btn: "k-violet", label: "Turn Right", th: "เลี้ยวขวา" },
  repeat: { btn: "k-yellow", label: "Repeat", th: "ทำซ้ำ" },
  until: { btn: "k-orange", label: "Repeat until", th: "ทำซ้ำจนกว่า" },
  repeatN: { btn: "k-yellow", label: "Repeat n", th: "ทำซ้ำ n ครั้ง" },
  if: { btn: "k-green", label: "If", th: "ถ้า" },
  set: { btn: "k-purple", label: "Set x", th: "ตั้งค่า x" },
  change: { btn: "k-purple", label: "x + 1", th: "เพิ่ม/ลด x" },
  forwardX: { btn: "k-purple", label: "Forward x", th: "เดินหน้า x ช่อง" },
  call: { btn: "k-green", label: "My Block", th: "บล็อกของฉัน" },
};

function IconMyBlock() {
  return (
    <span aria-hidden className="flex h-7 w-7 items-center justify-center text-lg leading-none">
      ⭐
    </span>
  );
}

const ICON: Record<BlockKind, () => React.JSX.Element> = {
  forward: IconForward,
  left: IconLeft,
  right: IconRight,
  repeat: IconRepeat,
  until: IconRepeat,
  repeatN: IconRepeat,
  if: IconIf,
  set: IconBackpack,
  change: IconBackpack,
  forwardX: IconBackpack,
  call: IconMyBlock,
};

const COND_LABEL: Record<Cond, { icon: string; en: string; th: string }> = {
  blocked: { icon: "🪨", en: "rock or edge ahead", th: "ข้างหน้ามีหินหรือขอบ" },
  red: { icon: "🌺", en: "on a red flower", th: "อยู่บนดอกแดง" },
  blue: { icon: "💠", en: "on a blue flower", th: "อยู่บนดอกฟ้า" },
  goal: { icon: "🏁", en: "on the flag", th: "อยู่บนธง" },
};

let nextId = 0;
const newId = () => `blk-${++nextId}`;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// ─── program tree helpers (immutable) ───────────────────────────────────────

function withFreshIds(program: Block[]): Block[] {
  return program.map((b) => {
    if (b.type === "if") return { ...b, id: newId(), body: b.body.map((c) => ({ ...c, id: newId() })) };
    if (hasBody(b)) return { ...b, id: newId(), body: withFreshIds(b.body) } as Block;
    return { ...b, id: newId() };
  });
}

function mapBlocks(program: Block[], fn: (b: Block) => Block | null): Block[] {
  const out: Block[] = [];
  for (const b of program) {
    const next = fn(b);
    if (!next) continue;
    if (next.type === "if") out.push({ ...next, body: mapBlocks(next.body, fn) as PrimitiveBlock[] });
    else if (hasBody(next)) out.push({ ...next, body: mapBlocks(next.body, fn) } as Block);
    else out.push(next);
  }
  return out;
}

function findBlock(program: Block[], id: string): Block | null {
  for (const b of program) {
    if (b.id === id) return b;
    if (hasBody(b)) {
      const inner = findBlock(b.body, id);
      if (inner) return inner;
    }
  }
  return null;
}

/** The container block that directly holds `id` (null at the top of a program). */
function findParent(program: Block[], id: string): Block | null {
  for (const b of program) {
    if (!hasBody(b)) continue;
    if ((b.body as Block[]).some((c) => c.id === id)) return b;
    const inner = findParent(b.body, id);
    if (inner) return inner;
  }
  return null;
}

/** How many loops enclose (and include) block `id`: 0 at the top level. */
function loopDepthAt(program: Block[], id: string, depth = 0): number | null {
  for (const b of program) {
    const here = depth + (isLoopKind(b.type) ? 1 : 0);
    if (b.id === id) return here;
    if (hasBody(b)) {
      const inner = loopDepthAt(b.body, id, here);
      if (inner !== null) return inner;
    }
  }
  return null;
}

type Container = "root" | "fn" | "repeat" | "until" | "repeatN" | "if";

/**
 * Which blocks may go inside a container. My Block can't use itself; "Repeat n" only lives
 * in My Block; a loop may hold a loop only while the level's nesting limit allows it
 * (`depth` = loops around the spot, `maxDepth` = the level's limit; Grade 4 uses 1).
 */
function allowedIn(kind: BlockKind, container: Container, inMyBlock: boolean, depth: number, maxDepth: number): boolean {
  if (kind === "call" && inMyBlock) return false;
  if (kind === "repeatN" && !inMyBlock) return false;
  if (container === "if") return (PRIMS as readonly string[]).includes(kind);
  if (isLoopKind(kind)) return depth < maxDepth;
  return true;
}

function makeBlock(kind: BlockKind, conds: Cond[], withInput: boolean): Block {
  const id = newId();
  switch (kind) {
    case "repeat":
      return { id, type: "repeat", count: 2, body: [] };
    case "until":
      return { id, type: "until", cond: conds[0] ?? "blocked", body: [] };
    case "repeatN":
      return { id, type: "repeatN", body: [] };
    case "if":
      return { id, type: "if", cond: conds[0] ?? "blocked", body: [] };
    case "set":
      return { id, type: "set", value: 1 };
    case "change":
      return { id, type: "change", delta: 1 };
    case "forwardX":
      return { id, type: "forwardX" };
    case "call":
      return withInput ? { id, type: "call", arg: 2 } : { id, type: "call" };
    default:
      return { id, type: kind };
  }
}

/** Short text of a test, e.g. "NOT rock ahead AND on a red flower". */
function testText(t: Test, lang: "en" | "th"): string {
  const part = (c: Cond, not?: boolean) =>
    `${not ? (lang === "en" ? "NOT " : "ไม่ ") : ""}${COND_LABEL[c][lang]}`;
  const first = part(t.cond, t.not);
  if (!t.op || !t.cond2) return first;
  const op = lang === "en" ? t.op.toUpperCase() : t.op === "and" ? "และ" : "หรือ";
  return `${first} ${op} ${part(t.cond2, t.not2)}`;
}

// ─── component ──────────────────────────────────────────────────────────────

export default function RobotLevel({
  island,
  entry,
  levelNumber,
  totalLevels,
  islandTitle,
  skillLabel,
  levelMap,
  hasNext,
  nextIsland,
  worldHref,
  onWin,
  onNext,
}: LevelShellProps & { island: RobotIsland; entry: IslandLevel }) {
  const { level } = entry;
  const boards: Board[] = [level, ...(entry.variants ?? [])];
  const debugMode = island.mode === "debug";
  const palette = entry.palette ?? island.palette;
  const conds: Cond[] = entry.conds ?? ["blocked", "red", "blue"];
  const usesVariable = palette.some((k) => VAR_KINDS.includes(k));
  const hasMyBlock = palette.includes("call");
  /** Grade 5 Input Block Island: calls carry a number, used by "Repeat n" in My Block. */
  const withInput = palette.includes("repeatN");
  const nest = entry.nest ?? 1;
  const nestInMyBlock = entry.nestInMyBlock ?? nest;
  const logic = entry.logic ?? [];
  const initialProgram = () => (debugMode && entry.buggy ? withFreshIds(entry.buggy) : []);

  const voice = useGameVoice(entry.intro);
  const { say, sfx } = voice;
  const [started, setStarted] = useState(false);
  const [program, setProgram] = useState<Block[]>(initialProgram);
  /** Body of "My Block" (Build-a-Block Island). */
  const [myBlock, setMyBlock] = useState<Block[]>([]);
  const [target, setTarget] = useState<string>("root");
  const [boardIndex, setBoardIndex] = useState(0);
  const [robot, setRobot] = useState<{ x: number; y: number; dir: Dir }>({ ...level.start });
  const [varX, setVarX] = useState(0);
  const [collected, setCollected] = useState<string[]>([]);
  const [trail, setTrail] = useState<string[]>([]);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [checkResult, setCheckResult] = useState<boolean | null>(null);
  const [mapStates, setMapStates] = useState<MapState[]>(() => boards.map(() => "pending"));
  const [status, setStatus] = useState<Status>("idle");
  const [bumping, setBumping] = useState(false);
  const [hop, setHop] = useState(0);
  const [hintsShown, setHintsShown] = useState(0);
  const [celebrationKey, setCelebrationKey] = useState(0);
  const [earnedStars, setEarnedStars] = useState(0);
  const runTokenRef = useRef(0);

  const board = boards[boardIndex];
  const used = countBlocks(program) + countBlocks(myBlock);
  const edits = debugMode && entry.buggy ? (countEdits(entry.buggy, program) ?? 0) : 0;
  const atLimit = !debugMode && used >= level.blockLimit;
  const running = status === "running";
  const targetBlock = target === "root" || target === "fn" ? null : (findBlock(program, target) ?? findBlock(myBlock, target));
  const container: Container =
    targetBlock && hasBody(targetBlock) ? targetBlock.type : target === "fn" ? "fn" : "root";
  const inMyBlock = target === "fn" || (targetBlock !== null && findBlock(myBlock, target) !== null);
  /** Loops around the spot where new blocks go. */
  const targetDepth = targetBlock ? (loopDepthAt(inMyBlock ? myBlock : program, target) ?? 0) : 0;
  const canAdd = (kind: BlockKind) =>
    allowedIn(kind, container, inMyBlock, targetDepth, inMyBlock ? nestInMyBlock : nest);
  const usedFullHint = hintsShown >= entry.hints.length;

  const resetBoard = (index = boardIndex) => {
    runTokenRef.current += 1;
    const b = boards[index];
    setRobot({ ...b.start });
    setVarX(0);
    setCollected([]);
    setTrail([]);
    setActiveBlockId(null);
    setCheckResult(null);
    setStatus("idle");
    setBumping(false);
  };

  const start = () => {
    unlockAudio();
    setStarted(true);
    say(entry.intro);
  };

  const editStarted = () => {
    if (status !== "idle") resetBoard();
    setMapStates(boards.map(() => "pending"));
  };

  const showBoard = (index: number) => {
    if (running) return;
    setBoardIndex(index);
    resetBoard(index);
  };

  // ── building (build mode) ──
  const addBlock = (kind: BlockKind) => {
    if (running || atLimit || !canAdd(kind)) return;
    editStarted();
    sfx("tap");
    const block = makeBlock(kind, conds, withInput);
    const putInside = (p: Block[]) =>
      mapBlocks(p, (b) => (b.id === target && hasBody(b) ? ({ ...b, body: [...b.body, block] } as Block) : b));
    if (target === "root") setProgram((p) => [...p, block]);
    else if (target === "fn") setMyBlock((p) => [...p, block]);
    else if (inMyBlock) setMyBlock(putInside);
    else setProgram(putInside);
    if (hasBody(block)) setTarget(block.id);
  };

  const removeBlock = (id: string) => {
    if (running) return;
    editStarted();
    const removed = findBlock(program, id) ?? findBlock(myBlock, id);
    setProgram((p) => mapBlocks(p, (b) => (b.id === id ? null : b)));
    setMyBlock((p) => mapBlocks(p, (b) => (b.id === id ? null : b)));
    if (target === id || (removed && findBlock([removed], target))) setTarget("root");
  };

  const update = (id: string, fn: (b: Block) => Block) => {
    if (running) return;
    editStarted();
    sfx("tap");
    setProgram((p) => mapBlocks(p, (b) => (b.id === id ? fn(b) : b)));
    setMyBlock((p) => mapBlocks(p, (b) => (b.id === id ? fn(b) : b)));
  };

  const changeCount = (id: string, delta: number) =>
    update(id, (b) => (b.type === "repeat" ? { ...b, count: Math.min(9, Math.max(2, b.count + delta)) } : b));
  const changeSetValue = (id: string, delta: number) =>
    update(id, (b) => (b.type === "set" ? { ...b, value: Math.min(9, Math.max(1, b.value + delta)) } : b));
  const flipDelta = (id: string) => update(id, (b) => (b.type === "change" ? { ...b, delta: b.delta === 1 ? -1 : 1 } : b));
  const cycleCond = (id: string) =>
    update(id, (b) => (b.type === "if" ? { ...b, cond: conds[(conds.indexOf(b.cond) + 1) % conds.length] } : b));
  /** Grade 5: edit an If / Repeat-until test (condition, NOT, AND / OR, second condition). */
  const editTest = (id: string, change: (t: Test) => Test) =>
    update(id, (b) => (b.type === "if" || b.type === "until" ? ({ ...b, ...change(b) } as Block) : b));
  const changeArg = (id: string, delta: number) =>
    update(id, (b) => (b.type === "call" ? { ...b, arg: Math.min(9, Math.max(1, (b.arg ?? 1) + delta)) } : b));
  /** Bug Island: tap a move to cycle Forward → Left → Right. */
  const cycleMove = (id: string) =>
    update(id, (b) =>
      (PRIMS as readonly string[]).includes(b.type)
        ? { ...b, type: PRIMS[(PRIMS.indexOf(b.type as (typeof PRIMS)[number]) + 1) % PRIMS.length] }
        : b,
    );

  const clearAll = () => {
    if (running) return;
    resetBoard();
    setMapStates(boards.map(() => "pending"));
    setProgram(initialProgram());
    setMyBlock([]);
    setTarget("root");
  };

  const showHint = () => {
    const index = Math.min(hintsShown, entry.hints.length - 1);
    setHintsShown(Math.min(hintsShown + 1, entry.hints.length));
    say(entry.hints[index]);
  };

  // ── running ──
  /** Animates one board. Returns its result, or null if the run was cancelled. */
  const playBoard = async (index: number, token: number) => {
    const b = boards[index];
    setBoardIndex(index);
    setRobot({ ...b.start });
    setVarX(0);
    setCollected([]);
    setTrail([`${b.start.x},${b.start.y}`]);
    setBumping(false);
    setCheckResult(null);

    const result = runProgram(b, program, myBlock);
    const events = result.failure === "stuck" ? result.events.slice(0, STUCK_EVENTS) : result.events;
    for (const ev of events) {
      setActiveBlockId(ev.blockId);
      setCheckResult(ev.kind === "check" ? (ev.result ?? null) : null);
      setVarX(ev.varX);
      await sleep(ev.kind === "check" || ev.kind === "var" || ev.kind === "call" ? QUICK_MS : STEP_MS);
      if (runTokenRef.current !== token) return null;
      if (ev.kind === "bump") {
        setBumping(true);
        sfx("bump");
        break;
      }
      setRobot({ x: ev.x, y: ev.y, dir: ev.dir });
      if (ev.kind === "move") {
        setHop((h) => h + 1);
        setTrail((t) => [...t, `${ev.x},${ev.y}`]);
        sfx("step");
      } else if (ev.kind === "turn") sfx("turn");
      else sfx("tap");
      if (ev.collected) {
        setCollected((c) => [...c, `${ev.x},${ev.y}`]);
        sfx("coin");
      }
    }
    await sleep(350);
    if (runTokenRef.current !== token) return null;
    setActiveBlockId(null);
    setCheckResult(null);
    return result;
  };

  const run = async () => {
    if (running || program.length === 0) return;
    unlockAudio();
    stopSpeaking();
    const token = ++runTokenRef.current;
    setStatus("running");
    setTarget("root");
    setMapStates(boards.map(() => "pending"));

    for (let i = 0; i < boards.length; i++) {
      const result = await playBoard(i, token);
      if (!result) return;
      setMapStates((s) => s.map((v, j) => (j === i ? (result.success ? "ok" : "fail") : v)));
      if (!result.success) {
        const copy =
          result.failure === "bump"
            ? SHARED_COPY.bump
            : result.failure === "too_many_blocks"
              ? (island.tooMany ?? SHARED_COPY.tooMany)
              : result.failure === "stuck"
                ? G5_COPY.stuck
                : result.failure === "off_goal"
                  ? G5_COPY.offGoal
                  : SHARED_COPY.incomplete;
        const line: Line =
          boards.length > 1 ? { en: `Map ${i + 1}: ${copy.en}`, th: `แผนที่ ${i + 1}: ${copy.th}` } : copy;
        setStatus(result.failure === "bump" ? "bump" : result.failure === "too_many_blocks" ? "idle" : "incomplete");
        say(line);
        return;
      }
      if (i < boards.length - 1) {
        say({ en: `Map ${i + 1} done! Now map ${i + 2}...`, th: `ผ่านแผนที่ ${i + 1} แล้ว! ต่อไปแผนที่ ${i + 2}...` });
        await sleep(900);
        if (runTokenRef.current !== token) return;
      }
    }

    const optimal = debugMode ? edits <= (entry.bugs ?? 0) : used <= entry.optimalBlocks;
    const stars = starsFor(usedFullHint, optimal);
    setEarnedStars(stars);
    setStatus("won");
    sfx("win");
    setCelebrationKey((k) => k + 1);
    say(entry.win);
    onWin(stars);
  };

  const playAgain = () => {
    resetBoard(0);
    setBoardIndex(0);
    setMapStates(boards.map(() => "pending"));
    setProgram(initialProgram());
    setMyBlock([]);
    setTarget("root");
    setHintsShown(0);
    say(entry.intro);
  };

  // ── win screen text ──
  const stat: Line = (() => {
    switch (island.stat) {
      case "loop":
        return {
          en: `Without a loop: ${entry.flatBlocks} blocks · You used: ${used}`,
          th: `ถ้าไม่ใช้ลูปต้องใช้ ${entry.flatBlocks} บล็อก เธอใช้ ${used}`,
        };
      case "debug":
        return {
          en: `Bugs: ${entry.bugs} · Your changes: ${edits}`,
          th: `มีบั๊ก ${entry.bugs} ตัว เธอแก้ไป ${edits} จุด`,
        };
      case "maps":
        return {
          en: `One program solved ${boards.length} maps · Blocks: ${used} (best ${entry.optimalBlocks})`,
          th: `โปรแกรมเดียวผ่าน ${boards.length} แผนที่ ใช้ ${used} บล็อก (ดีที่สุด ${entry.optimalBlocks})`,
        };
      case "variable":
        return {
          en: `Without x it can't fit in ${level.blockLimit} blocks · You used: ${used}`,
          th: `ถ้าไม่ใช้ x จะใส่ไม่พอใน ${level.blockLimit} บล็อก เธอใช้ ${used}`,
        };
      case "function":
        return entry.flatBlocks
          ? {
              en: `Without My Block: ${entry.flatBlocks} blocks · You used: ${used}`,
              th: `ถ้าไม่ใช้บล็อกของฉันต้องใช้ ${entry.flatBlocks} บล็อก เธอใช้ ${used}`,
            }
          : {
              en: `Without My Block it can't fit in ${level.blockLimit} blocks · You used: ${used}`,
              th: `ถ้าไม่ใช้บล็อกของฉันจะใส่ไม่พอใน ${level.blockLimit} บล็อก เธอใช้ ${used}`,
            };
      case "nested":
        return {
          en: `Without a loop inside a loop it can't fit in ${level.blockLimit} blocks · You used: ${used}`,
          th: `ถ้าไม่ใช้ลูปซ้อนลูปจะใส่ไม่พอใน ${level.blockLimit} บล็อก เธอใช้ ${used}`,
        };
      case "until":
        return {
          en: `One program, ${boards.length} maps of different lengths · Blocks: ${used} (best ${entry.optimalBlocks})`,
          th: `โปรแกรมเดียว ผ่าน ${boards.length} แผนที่ที่ยาวไม่เท่ากัน ใช้ ${used} บล็อก (ดีที่สุด ${entry.optimalBlocks})`,
        };
      case "input":
        return {
          en: `Without an input number it can't fit in ${level.blockLimit} blocks · You used: ${used}`,
          th: `ถ้าบล็อกของฉันไม่รับตัวเลข จะใส่ไม่พอใน ${level.blockLimit} บล็อก เธอใช้ ${used}`,
        };
      case "logic":
        return {
          en: `With one simple check it can't fit in ${level.blockLimit} blocks · You used: ${used}`,
          th: `ถ้าเช็กเงื่อนไขเดียวแบบธรรมดา จะใส่ไม่พอใน ${level.blockLimit} บล็อก เธอใช้ ${used}`,
        };
      default:
        return {
          en: `Fewest possible: ${entry.optimalBlocks} blocks · You used: ${used}`,
          th: `น้อยที่สุดที่ทำได้ ${entry.optimalBlocks} บล็อก เธอใช้ ${used}`,
        };
    }
  })();
  const tip: Line = debugMode
    ? edits > (entry.bugs ?? 0)
      ? { en: `it can be fixed with only ${entry.bugs} change(s).`, th: `แก้ได้ด้วย ${entry.bugs} จุดเท่านั้น` }
      : { en: "try it without the last hint for 3 stars.", th: "ลองไม่ใช้คำใบ้สุดท้ายเพื่อรับ 3 ดาว" }
    : used > entry.optimalBlocks
      ? { en: `it can be done with ${entry.optimalBlocks} blocks.`, th: `ทำได้ด้วย ${entry.optimalBlocks} บล็อกนะ` }
      : { en: "try it without the last hint for 3 stars.", th: "ลองไม่ใช้คำใบ้สุดท้ายเพื่อรับ 3 ดาว" };
  const baseDetail: Line = debugMode
    ? {
        en: `Find and fix ${entry.bugs} bug${entry.bugs === 1 ? "" : "s"}.`,
        th: `หาและแก้บั๊ก ${entry.bugs} ตัว`,
      }
    : hasMyBlock
      ? {
          en: `You have ${level.blockLimit} blocks. Blocks inside My Block count too.`,
          th: `มีบล็อก ${level.blockLimit} อัน บล็อกที่อยู่ในบล็อกของฉันก็นับด้วยนะ`,
        }
      : boards.length > 1
      ? {
          en: `You have ${level.blockLimit} blocks and ${boards.length} maps.`,
          th: `มีบล็อก ${level.blockLimit} อัน และ ${boards.length} แผนที่`,
        }
      : { en: `You have ${level.blockLimit} blocks.`, th: `มีบล็อก ${level.blockLimit} อัน` };
  const introDetail: Line = boards.some((b) => b.goal)
    ? { en: `${baseDetail.en} Stop on the flag 🏁.`, th: `${baseDetail.th} และต้องหยุดบนธง 🏁` }
    : baseDetail;

  // ── rendering ──
  const boardW = board.cols * CELL + PAD * 2;
  const boardH = board.rows * CELL + PAD * 2;
  const coinsLeft = board.coins.length - collected.length;

  const renderBlocks = (blocks: Block[]): React.ReactNode =>
    blocks.map((b) => {
      const active = activeBlockId === b.id;
      if (hasBody(b)) {
        const isTarget = target === b.id;
        const ring = active && checkResult !== null
          ? checkResult
            ? "ring-4 ring-[#22C55E]"
            : "ring-4 ring-[#E0457B]"
          : isTarget
            ? "ring-4 ring-[#534AB7]/70"
            : "";
        return (
          <div
            key={b.id}
            onClick={(e) => {
              e.stopPropagation();
              if (!running && !debugMode) setTarget(b.id);
            }}
            className={`k-btn ${BLOCK_STYLE[b.type].btn} w-full rounded-xl px-1 py-0.5 ${ring}`}
          >
            <div className="flex flex-wrap items-center gap-2 font-extrabold">
              {b.type === "repeat" ? (
                <>
                  <IconRepeat />
                  <span>Repeat</span>
                  <Stepper
                    label="times"
                    value={b.count}
                    onDec={() => changeCount(b.id, -1)}
                    onInc={() => changeCount(b.id, 1)}
                    decLabel="Fewer times"
                    incLabel="More times"
                  />
                  <span>times</span>
                </>
              ) : b.type === "repeatN" ? (
                <>
                  <IconRepeat />
                  <span>Repeat</span>
                  <span className="rounded-lg bg-white px-2 text-lg text-[#6B3FA0]">n</span>
                  <span>times</span>
                  <span className="text-xs font-semibold opacity-80">· ทำซ้ำ n ครั้ง</span>
                </>
              ) : b.type === "until" || logic.length > 0 ? (
                <>
                  {b.type === "until" ? <IconRepeat /> : <IconIf />}
                  <span>{b.type === "until" ? "Repeat until" : "If"}</span>
                  <TestEditor
                    test={b}
                    conds={conds}
                    logic={logic}
                    onChange={(change) => editTest(b.id, change)}
                  />
                  {active && checkResult !== null && (
                    <span className="rounded-full bg-white px-2 text-sm">{checkResult ? "✓ yes" : "✗ no"}</span>
                  )}
                </>
              ) : (
                <>
                  <IconIf />
                  <span>If</span>
                  <button
                    type="button"
                    aria-label={`Condition: ${COND_LABEL[b.cond].en}. Tap to change.`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (conds.length > 1) cycleCond(b.id);
                    }}
                    className="rounded-lg bg-white px-2 py-0.5 text-left text-sm leading-tight text-[#14783F]"
                  >
                    {COND_LABEL[b.cond].icon} {COND_LABEL[b.cond].en}
                    <span className="block text-[11px] font-semibold opacity-80">{COND_LABEL[b.cond].th}</span>
                  </button>
                  {active && checkResult !== null && (
                    <span className="rounded-full bg-white px-2 text-sm">{checkResult ? "✓ yes" : "✗ no"}</span>
                  )}
                </>
              )}
              {!debugMode && (
                <button
                  type="button"
                  aria-label={`Remove ${BLOCK_STYLE[b.type].label} block`}
                  onClick={(e) => {
                    e.stopPropagation();
                    removeBlock(b.id);
                  }}
                  className="ml-auto h-7 w-7 rounded-full bg-white/30 text-sm"
                >
                  ✕
                </button>
              )}
            </div>
            <div className="mt-2 flex min-h-[52px] flex-wrap gap-2 rounded-xl bg-white/90 p-2">
              {b.body.length === 0 ? (
                <span className="self-center px-1 text-xs font-semibold text-muted">
                  {isTarget ? "Tap blocks to put them inside · แตะบล็อกเพื่อใส่ข้างใน" : "Tap here to add inside · แตะเพื่อใส่บล็อก"}
                </span>
              ) : (
                renderBlocks(b.body)
              )}
            </div>
          </div>
        );
      }
      return (
        <Chip
          key={b.id}
          block={b}
          active={active}
          debugMode={debugMode}
          onCycle={() => cycleMove(b.id)}
          onRemove={() => removeBlock(b.id)}
          onSetValue={(d) => changeSetValue(b.id, d)}
          onFlip={() => flipDelta(b.id)}
          onArg={(d) => changeArg(b.id, d)}
        />
      );
    });

  const myBlockActive =
    activeBlockId !== null &&
    (findBlock(myBlock, activeBlockId) !== null || findBlock(program, activeBlockId)?.type === "call");

  const limitMessage = (() => {
    if (debugMode || !atLimit || status !== "idle") return null;
    if (island.stat === "loop" && !program.some((b) => b.type === "repeat"))
      return "Block limit reached — can a loop help? · บล็อกเต็มแล้ว ลองใช้ลูปดูไหม?";
    if (hasMyBlock && myBlock.length === 0)
      return "Block limit reached — build My Block! · บล็อกเต็มแล้ว ลองสร้างบล็อกของฉันดูไหม?";
    return "No blocks left — press Run to test it! · บล็อกหมดแล้ว กดเริ่มเพื่อทดสอบ!";
  })();

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#BDE7FF] via-[#E6F6FF] to-[#FFF7E6] pb-10">
      <GameHeader
        islandTitle={islandTitle}
        title={entry.title}
        skillLabel={skillLabel}
        difficulty={entry.difficulty}
        muted={voice.muted}
        onToggleMute={voice.toggleMute}
        worldHref={worldHref}
      />

      <div className="mx-auto max-w-6xl px-4 pb-3 sm:px-6">{levelMap}</div>

      <main className="mx-auto grid max-w-6xl gap-5 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        {/* board */}
        <section className="flex flex-col items-center gap-3">
          {boards.length > 1 && (
            <div className="flex w-full max-w-[600px] gap-2" role="tablist" aria-label="Maps">
              {boards.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  role="tab"
                  aria-selected={i === boardIndex}
                  onClick={() => showBoard(i)}
                  disabled={running}
                  className={`flex-1 rounded-2xl px-3 py-2 text-sm font-extrabold shadow-sm transition ${
                    i === boardIndex ? "bg-purple text-white" : "bg-white text-navy"
                  }`}
                >
                  🗺️ Map {i + 1} · แผนที่ {i + 1}{" "}
                  {mapStates[i] === "ok" ? "✅" : mapStates[i] === "fail" ? "❌" : ""}
                </button>
              ))}
            </div>
          )}
          <div className="flex w-full max-w-[600px] flex-wrap items-center justify-between gap-2 text-sm font-bold text-navy">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 shadow-sm">
              <CoinIcon size={18} /> {collected.length}/{board.coins.length}
            </span>
            {usesVariable && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full bg-[#EDE9FE] px-3 py-1 text-purple shadow-sm"
                aria-live="polite"
              >
                🎒 x = <span className="min-w-[1ch] text-lg leading-none">{varX}</span>
              </span>
            )}
            <span className="rounded-full bg-white px-3 py-1 shadow-sm">
              {coinsLeft === 0 ? "All coins collected! 🎉" : `${coinsLeft} coins left · เหลือ ${coinsLeft} เหรียญ`}
            </span>
          </div>

          <div className="w-full max-w-[600px] overflow-hidden rounded-[28px] shadow-[0_10px_30px_rgba(30,39,97,0.18)]">
            <svg viewBox={`0 0 ${boardW} ${boardH}`} className="block h-auto w-full" role="img" aria-label="Island board">
              <defs>
                <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5CC8F2" />
                  <stop offset="100%" stopColor="#2EA6DD" />
                </linearGradient>
              </defs>
              <rect width={boardW} height={boardH} fill="url(#sea)" />
              <g className="wave-drift" opacity="0.5">
                {[30, 110, 190, 270, 350, 430, 510, 590]
                  .filter((yy) => yy < boardH)
                  .map((yy, i) => (
                    <path
                      key={yy}
                      d={`M${10 + (i % 2) * 20} ${yy} q8 -6 16 0 t16 0`}
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                      fill="none"
                      strokeLinecap="round"
                    />
                  ))}
              </g>
              <rect
                x={PAD - 22}
                y={PAD - 22}
                width={board.cols * CELL + 44}
                height={board.rows * CELL + 44}
                rx="34"
                fill="#F6DC9A"
                stroke="#E8C673"
                strokeWidth="4"
              />
              <PalmTree x={PAD - 8} y={boardH - 14} scale={0.75} />
              <PalmTree x={boardW - 18} y={PAD + 26} scale={0.7} />

              <g transform={`translate(${PAD} ${PAD})`}>
                <clipPath id={`grid-clip-${board.id}`}>
                  <rect width={board.cols * CELL} height={board.rows * CELL} rx="22" />
                </clipPath>
                <g clipPath={`url(#grid-clip-${board.id})`}>
                  {Array.from({ length: board.rows }, (_, y) =>
                    Array.from({ length: board.cols }, (_, x) => <GrassTile key={`${x}-${y}`} x={x} y={y} />),
                  )}
                  {entry.wallStyle === "water" &&
                    board.walls.map((w) => <WaterTile key={`${w.x},${w.y}`} x={w.x} y={w.y} />)}
                </g>
                {(board.pads ?? []).map((p) => (
                  <FlowerPad key={`${p.x},${p.y}`} x={p.x} y={p.y} color={p.color} />
                ))}
                {board.goal && (
                  <g transform={`translate(${board.goal.x * CELL + CELL / 2} ${board.goal.y * CELL + CELL / 2})`} aria-label="Flag">
                    <circle r="30" fill="#FFFFFF" opacity="0.45" />
                    <text textAnchor="middle" dominantBaseline="central" fontSize="40" y="-4">
                      🏁
                    </text>
                  </g>
                )}
                {entry.wallStyle === "rock" && board.walls.map((w) => <Rock key={`${w.x},${w.y}`} x={w.x} y={w.y} />)}

                {trail.map((key, i) => {
                  const [tx, ty] = key.split(",").map(Number);
                  return (
                    <circle
                      key={`${key}-${i}`}
                      cx={tx * CELL + CELL / 2}
                      cy={ty * CELL + CELL / 2 + 22}
                      r="5"
                      fill="#FFFFFF"
                      opacity="0.55"
                    />
                  );
                })}

                {board.coins.map((c) => {
                  const key = `${c.x},${c.y}`;
                  return (
                    <g key={key} transform={`translate(${c.x * CELL + CELL / 2} ${c.y * CELL + CELL / 2})`}>
                      <g className={collected.includes(key) ? "coin-collected" : undefined}>
                        <g className="coin-spin">
                          <Coin />
                        </g>
                      </g>
                    </g>
                  );
                })}

                <g
                  style={{
                    transform: `translate(${robot.x * CELL}px, ${robot.y * CELL}px)`,
                    transition: "transform 0.38s cubic-bezier(0.3, 1.3, 0.6, 1)",
                  }}
                >
                  <g key={hop} className="robot-hop">
                    <g className={bumping ? "robot-bump" : undefined}>
                      <BitRobot dir={robot.dir} />
                    </g>
                  </g>
                </g>
              </g>
            </svg>
          </div>
        </section>

        {/* side panel */}
        <section className="flex flex-col gap-4">
          <SpeechBubble caption={voice.caption} onListen={voice.listenAgain} />

          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-navy">
                {debugMode ? "Fix the Program" : "My Program"}{" "}
                <span className="text-sm font-semibold text-muted">
                  · {debugMode ? "ซ่อมโปรแกรม" : "โปรแกรมของฉัน"}
                </span>
              </h2>
              {debugMode ? (
                <span className="text-sm font-extrabold text-purple">
                  Changes {edits} · Bugs {entry.bugs}
                </span>
              ) : (
                <span className={`text-sm font-extrabold ${atLimit ? "text-[#E0457B]" : "text-purple"}`}>
                  Blocks {used}/{level.blockLimit}
                </span>
              )}
            </div>
            {!debugMode && (
              <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-soft">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, (used / level.blockLimit) * 100)}%`,
                    background: atLimit ? "#E0457B" : "#534AB7",
                  }}
                />
              </div>
            )}

            <div
              className={`min-h-[96px] rounded-2xl border-2 border-dashed p-2 ${
                target === "root" && !debugMode ? "border-purple/60 bg-[#F5F3FF]" : "border-soft bg-soft/40"
              }`}
              onClick={() => !running && setTarget("root")}
            >
              {program.length === 0 ? (
                <p className="p-3 text-center text-sm text-muted">
                  Tap the blocks below to build a program
                  <br />
                  แตะบล็อกด้านล่างเพื่อสร้างโปรแกรม
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">{renderBlocks(program)}</div>
              )}
            </div>

            {hasMyBlock && (
              <div
                className={`mt-3 rounded-2xl border-2 border-dashed p-2 transition ${
                  target === "fn" ? "border-[#22C55E] bg-[#ECFDF3]" : "border-[#22C55E]/40 bg-[#F6FEF9]"
                } ${myBlockActive ? "ring-4 ring-[#FFE066]" : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!running) setTarget("fn");
                }}
              >
                <p className="mb-1.5 flex items-center gap-1.5 text-sm font-extrabold text-[#14783F]">
                  ⭐ My Block <span className="font-semibold opacity-80">· บล็อกของฉัน</span>
                  <span className="ml-auto text-xs font-semibold text-muted">
                    {countBlocks(myBlock)} block{countBlocks(myBlock) === 1 ? "" : "s"}
                  </span>
                </p>
                {myBlock.length === 0 ? (
                  <p className="p-2 text-center text-xs font-semibold text-muted">
                    {target === "fn"
                      ? "Tap moves to build My Block · แตะบล็อกเพื่อสร้างบล็อกของฉัน"
                      : "Tap here, then add the moves that repeat · แตะที่นี่ แล้วใส่ท่าที่ซ้ำกัน"}
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">{renderBlocks(myBlock)}</div>
                )}
              </div>
            )}

            {debugMode ? (
              <p className="mt-3 text-center text-xs font-bold text-muted">
                Tap a move to change it · tap − / + to change a count
                <br />
                แตะบล็อกเดินเพื่อเปลี่ยน · แตะ − / + เพื่อเปลี่ยนจำนวนครั้ง
              </p>
            ) : (
              <>
                <div className="mt-3 flex items-center justify-between text-xs font-bold text-muted">
                  <span>
                    {container === "repeat" || container === "repeatN"
                      ? "Adding inside Repeat · กำลังใส่ในบล็อกทำซ้ำ"
                      : container === "until"
                        ? "Adding inside Repeat until · กำลังใส่ในบล็อกทำซ้ำจนกว่า"
                        : container === "if"
                        ? "Adding inside If · กำลังใส่ในบล็อกถ้า"
                        : container === "fn"
                          ? "Adding to My Block · กำลังใส่ในบล็อกของฉัน"
                          : "Adding to program · กำลังเพิ่มในโปรแกรม"}
                  </span>
                  {container !== "root" && (
                    <button
                      type="button"
                      onClick={() => {
                        const parent = findParent(program, target) ?? findParent(myBlock, target);
                        const topOfMyBlock = myBlock.some((b) => b.id === target);
                        setTarget(parent ? parent.id : topOfMyBlock ? "fn" : "root");
                      }}
                      className="rounded-full bg-[#F5A524] px-3 py-1 text-white"
                    >
                      Done ✓
                    </button>
                  )}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {palette.map((kind) => {
                    const Icon = ICON[kind];
                    const disabled = running || atLimit || !canAdd(kind);
                    return (
                      <button
                        key={kind}
                        type="button"
                        disabled={disabled}
                        aria-label={`${BLOCK_STYLE[kind].label} · ${BLOCK_STYLE[kind].th}`}
                        onClick={() => addBlock(kind)}
                        className={`k-btn ${BLOCK_STYLE[kind].btn} flex items-center gap-2 px-2 py-1.5 text-left disabled:opacity-40`}
                      >
                        <Icon />
                        <span className="leading-tight">
                          <span className="block text-sm font-extrabold">{BLOCK_STYLE[kind].label}</span>
                          <span className="block text-xs font-semibold opacity-90">{BLOCK_STYLE[kind].th}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                {limitMessage && <p className="mt-2 text-center text-xs font-bold text-[#E0457B]">{limitMessage}</p>}
              </>
            )}
          </div>

          <div className="grid grid-cols-[1fr_auto_auto] gap-2">
            <button
              type="button"
              onClick={run}
              disabled={running || program.length === 0}
              className="k-btn k-green px-4 py-2.5 text-lg font-extrabold disabled:opacity-50"
            >
              {running ? "Running… · กำลังเดิน" : "▶ Run · เริ่ม"}
            </button>
            <button
              type="button"
              onClick={() => resetBoard()}
              aria-label="Reset robot"
              className="rounded-2xl bg-white px-4 text-xl shadow-sm"
            >
              ↺
            </button>
            <button
              type="button"
              onClick={clearAll}
              disabled={running}
              aria-label={debugMode ? "Undo all my changes" : "Clear program"}
              className="rounded-2xl bg-white px-4 text-xl shadow-sm disabled:opacity-50"
            >
              {debugMode ? "⟲" : "🗑"}
            </button>
          </div>
          <HintButton shown={hintsShown} total={entry.hints.length} disabled={running} onClick={showHint} />
        </section>
      </main>

      {!started && (
        <IntroOverlay
          islandTitle={islandTitle}
          levelNumber={levelNumber}
          totalLevels={totalLevels}
          title={entry.title}
          boss={entry.boss}
          difficulty={entry.difficulty}
          detail={introDetail}
          onStart={start}
        />
      )}

      {status === "won" && (
        <WinOverlay
          celebrationKey={celebrationKey}
          earnedStars={earnedStars}
          hasNext={hasNext}
          islandTitle={islandTitle}
          lesson={entry.lesson}
          stat={stat}
          tip={tip}
          nextIsland={nextIsland}
          worldHref={worldHref}
          onPlayAgain={playAgain}
          onNext={onNext}
        />
      )}
    </div>
  );
}

function Stepper({
  value,
  onDec,
  onInc,
  decLabel,
  incLabel,
}: {
  label: string;
  value: number;
  onDec: () => void;
  onInc: () => void;
  decLabel: string;
  incLabel: string;
}) {
  return (
    <>
      <button
        type="button"
        aria-label={decLabel}
        onClick={(e) => {
          e.stopPropagation();
          onDec();
        }}
        className="h-8 w-8 rounded-full bg-white/30 text-lg leading-none"
      >
        −
      </button>
      <span className="min-w-[1.5rem] rounded-lg bg-white px-2 text-center text-lg text-[#6B3FA0]">{value}</span>
      <button
        type="button"
        aria-label={incLabel}
        onClick={(e) => {
          e.stopPropagation();
          onInc();
        }}
        className="h-8 w-8 rounded-full bg-white/30 text-lg leading-none"
      >
        +
      </button>
    </>
  );
}

/**
 * Grade 5 condition editor for If / Repeat-until: tap a condition to change it, and (when
 * the level offers them) tap NOT to flip it or AND / OR to join a second condition.
 */
function TestEditor({
  test,
  conds,
  logic,
  onChange,
}: {
  test: Test;
  conds: Cond[];
  logic: Array<"not" | LogicOp>;
  onChange: (change: (t: Test) => Test) => void;
}) {
  const ops = logic.filter((k): k is LogicOp => k === "and" || k === "or");
  const canNot = logic.includes("not");
  const next = (c: Cond) => conds[(conds.indexOf(c) + 1) % conds.length];
  const stop = (fn: () => void) => (e: React.MouseEvent) => {
    e.stopPropagation();
    fn();
  };
  const pill = "rounded-lg bg-white px-2 py-0.5 text-left text-sm leading-tight text-[#14783F]";
  const notPill = (on: boolean) =>
    `rounded-lg px-2 py-0.5 text-sm font-extrabold ${on ? "bg-[#E0457B] text-white" : "bg-white/40 text-white"}`;
  const condButton = (c: Cond, which: 1 | 2) => (
    <button
      type="button"
      aria-label={`Condition: ${COND_LABEL[c].en}. Tap to change.`}
      onClick={stop(() =>
        onChange((t) => (which === 1 ? { ...t, cond: next(t.cond) } : { ...t, cond2: next(t.cond2 ?? conds[0]) })),
      )}
      className={pill}
    >
      {COND_LABEL[c].icon} {COND_LABEL[c].en}
      <span className="block text-[11px] font-semibold opacity-80">{COND_LABEL[c].th}</span>
    </button>
  );
  const notButton = (on: boolean, which: 1 | 2) =>
    canNot && (
      <button
        type="button"
        aria-label={on ? "NOT is on. Tap to remove." : "Tap to add NOT"}
        onClick={stop(() => onChange((t) => (which === 1 ? { ...t, not: !t.not } : { ...t, not2: !t.not2 })))}
        className={notPill(on)}
      >
        NOT · ไม่
      </button>
    );
  const cycleOp = () =>
    onChange((t) => {
      const order: Array<LogicOp | undefined> = [undefined, ...ops];
      const op = order[(order.indexOf(t.op) + 1) % order.length];
      if (!op) return { cond: t.cond, not: t.not };
      const cond2 = t.cond2 ?? conds.find((c) => c !== t.cond) ?? conds[0];
      return { ...t, op, cond2 };
    });
  return (
    <span className="flex flex-wrap items-center gap-1">
      {notButton(Boolean(test.not), 1)}
      {condButton(test.cond, 1)}
      {ops.length > 0 && (
        <button
          type="button"
          aria-label={test.op ? `Joined with ${test.op.toUpperCase()}. Tap to change.` : "Tap to join a second condition"}
          onClick={stop(cycleOp)}
          className="rounded-lg bg-[#1E2761] px-2 py-0.5 text-sm font-extrabold text-white"
        >
          {test.op === "and" ? "AND · และ" : test.op === "or" ? "OR · หรือ" : "+ and/or"}
        </button>
      )}
      {test.op && test.cond2 && (
        <>
          {notButton(Boolean(test.not2), 2)}
          {condButton(test.cond2, 2)}
        </>
      )}
      <span className="sr-only">{testText(test, "en")}</span>
    </span>
  );
}

function Chip({
  block,
  active,
  debugMode,
  onCycle,
  onRemove,
  onSetValue,
  onFlip,
  onArg,
}: {
  block: Exclude<Block, IfBlock | LoopBlock>;
  active: boolean;
  debugMode: boolean;
  onCycle: () => void;
  onRemove: () => void;
  onSetValue: (delta: number) => void;
  onFlip: () => void;
  onArg: (delta: number) => void;
}) {
  const style = BLOCK_STYLE[block.type];
  const Icon = ICON[block.type];
  const isMove = (PRIMS as readonly string[]).includes(block.type);
  const tappable = debugMode && isMove;

  const label =
    block.type === "set" ? (
      <span className="flex items-center gap-1 text-sm font-extrabold">
        x =
        <Stepper label="value" value={block.value} onDec={() => onSetValue(-1)} onInc={() => onSetValue(1)} decLabel="Smaller number" incLabel="Bigger number" />
      </span>
    ) : block.type === "change" ? (
      <button
        type="button"
        aria-label={`x ${block.delta > 0 ? "plus" : "minus"} 1. Tap to switch.`}
        onClick={(e) => {
          e.stopPropagation();
          onFlip();
        }}
        className="rounded-lg bg-white/25 px-2 text-sm font-extrabold"
      >
        x {block.delta > 0 ? "+ 1" : "− 1"} ⇅
      </button>
    ) : block.type === "call" && block.arg !== undefined ? (
      <span className="flex items-center gap-1 text-sm font-extrabold">
        My Block n =
        <Stepper
          label="input"
          value={block.arg}
          onDec={() => onArg(-1)}
          onInc={() => onArg(1)}
          decLabel="Smaller input"
          incLabel="Bigger input"
        />
      </span>
    ) : (
      <span className="text-sm font-extrabold">{style.label}</span>
    );

  return (
    <div
      onClick={(e) => {
        if (!tappable) return;
        e.stopPropagation();
        onCycle();
      }}
      role={tappable ? "button" : undefined}
      aria-label={tappable ? `${style.label}. Tap to change.` : undefined}
      className={`k-btn k-btn-sm ${style.btn} flex items-center gap-1.5 rounded-lg px-1.5 py-1 transition ${
        active ? "scale-110 ring-4 ring-[#FFE066]" : ""
      } ${tappable ? "cursor-pointer" : ""}`}
    >
      <Icon />
      {label}
      {tappable && <span className="text-xs opacity-80">⇅</span>}
      {!debugMode && (
        <button
          type="button"
          aria-label={`Remove ${style.label}`}
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/25 text-xs"
        >
          ✕
        </button>
      )}
    </div>
  );
}
