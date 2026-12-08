"use client";

// Grade 6 typed robot level: the child types Python-style code (src/lib/game/textRobot.ts)
// and watches the robot run it on the same boards as the block islands, with the running
// line lit up in the editor.

import { useRef, useState } from "react";
import { LINE_SLACK } from "@/lib/game/codeLevels";
import type { Dir, RunResult } from "@/lib/game/robotEngine";
import type { Line } from "@/lib/game/robotLevels";
import {
  FEATURE_LABEL,
  ShownBlock,
  TextRobotLevelData,
  countCodeLines,
  lineOfBlockId,
  missingFeatures,
  parseText,
  runText,
} from "@/lib/game/textRobot";
import { stopSpeaking } from "@/lib/game/narrate";
import { unlockAudio } from "@/lib/game/sfx";
import { CodeEditor, EditorKey } from "./CodeEditor";
import { IconForward, IconLeft, IconRepeat, IconRight } from "./GameArt";
import {
  GameHeader,
  HintsPanel,
  IntroOverlay,
  LevelShellProps,
  SpeechBubble,
  WinOverlay,
  starsFor,
  useGameVoice,
} from "./GameChrome";
import { LearnOverlay } from "./LearnCard";
import { CoinStatus, MapState, MapTabs, RobotBoardView } from "./RobotBoard";

type Status = "idle" | "running" | "won" | "fail";
/** How many events of a never-ending loop are animated before giving up. */
const STUCK_EVENTS = 40;
const SPEED = {
  normal: { step: 420, quick: 170 },
  fast: { step: 190, quick: 70 },
};
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const BASE_KEYS: EditorKey[] = [
  { kind: "text", label: "forward()", text: "forward()", aria: "Type forward()" },
  { kind: "text", label: "left()", text: "left()", aria: "Type left()" },
  { kind: "text", label: "right()", text: "right()", aria: "Type right()" },
  { kind: "indent", label: "⇥ Tab", aria: "Indent 4 spaces" },
  { kind: "dedent", label: "⇤", aria: "Remove 4 spaces" },
  { kind: "newline", label: "↵", aria: "New line" },
];
const LOOP_KEYS: EditorKey[] = [
  { kind: "text", label: "for", text: "for i in range(", aria: "Type a for loop" },
  { kind: "text", label: "while", text: "while ", aria: "Type while" },
  { kind: "text", label: "not", text: "not ", aria: "Type not" },
  { kind: "text", label: "wall_ahead()", text: "wall_ahead()", aria: "Type wall_ahead()" },
  { kind: "text", label: "on_flag()", text: "on_flag()", aria: "Type on_flag()" },
  { kind: "text", label: ")", text: ")", aria: "Type a closing bracket" },
  { kind: "text", label: ":", text: ":", aria: "Type a colon" },
];
const CHOICE_KEYS: EditorKey[] = [
  { kind: "text", label: "if", text: "if ", aria: "Type if" },
  { kind: "text", label: "elif", text: "elif ", aria: "Type elif" },
  { kind: "text", label: "else:", text: "else:", aria: "Type else" },
  { kind: "text", label: "and", text: "and ", aria: "Type and" },
  { kind: "text", label: "or", text: "or ", aria: "Type or" },
  { kind: "text", label: "on_red()", text: "on_red()", aria: "Type on_red()" },
  { kind: "text", label: "on_blue()", text: "on_blue()", aria: "Type on_blue()" },
  { kind: "text", label: "def", text: "def ", aria: "Type def" },
];

/** Keys for the tablet key bar: only the words this stage of the island chain uses. */
function keysFor(entry: TextRobotLevelData): EditorKey[] {
  const f = new Set<string>(entry.mustUse);
  const choice = ["if", "elif", "else", "and", "or", "def", "param"].some((k) => f.has(k));
  const loops = choice || ["for", "nested", "while", "not"].some((k) => f.has(k));
  return [...BASE_KEYS, ...(loops ? LOOP_KEYS : []), ...(choice ? CHOICE_KEYS : [])];
}

const at = (line: number | null, l: Line): Line =>
  line ? { en: `Line ${line}: ${l.en}`, th: `บรรทัด ${line}: ${l.th}` } : l;

function failureLine(result: RunResult): { line: number | null; msg: Line } {
  const last = result.events[result.events.length - 1];
  const line = last ? lineOfBlockId(last.blockId) : null;
  switch (result.failure) {
    case "bump":
      return { line, msg: { en: "Bump! I walked into a rock or the edge.", th: "โป๊ก! ฉันเดินชนหินหรือขอบเกาะ" } };
    case "stuck":
      return {
        line,
        msg: {
          en: "My loop never ended! Check the condition of the while loop.",
          th: "ลูปของฉันไม่จบเลย! ลองตรวจเงื่อนไขของลูป while ดูนะ",
        },
      };
    case "off_goal":
      return {
        line: null,
        msg: { en: "I got the coins, but I must stop on the flag 🏁!", th: "ฉันเก็บเหรียญครบแล้ว แต่ต้องหยุดบนธง 🏁 ด้วยนะ!" },
      };
    default:
      return {
        line: null,
        msg: {
          en: "The program ended, but some coins are still left.",
          th: "โปรแกรมจบแล้ว แต่ยังเหลือเหรียญอยู่",
        },
      };
  }
}

const SHOWN_STYLE = {
  forward: { btn: "k-blue", label: "Forward", Icon: IconForward },
  left: { btn: "k-orange", label: "Turn Left", Icon: IconLeft },
  right: { btn: "k-violet", label: "Turn Right", Icon: IconRight },
};

/** The block program a "translate" level shows (read only). */
function ShownBlocks({ blocks }: { blocks: ShownBlock[] }) {
  return (
    <ol className="flex flex-col items-start gap-1.5">
      {blocks.map((b, i) => {
        if (b.type === "repeat")
          return (
            <li key={i} className="k-btn k-yellow rounded-xl px-2 py-1">
              <span className="flex items-center gap-1.5 text-sm font-extrabold">
                <IconRepeat /> Repeat {b.count} times
              </span>
              <div className="mt-1 rounded-lg bg-white/90 p-1.5">
                <ShownBlocks blocks={b.body} />
              </div>
            </li>
          );
        const s = SHOWN_STYLE[b.type];
        return (
          <li key={i} className={`k-btn k-btn-sm ${s.btn} flex items-center gap-1.5 rounded-lg px-1.5 py-1`}>
            <s.Icon />
            <span className="text-sm font-extrabold">{s.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default function TextRobotLevel({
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
}: LevelShellProps & { entry: TextRobotLevelData }) {
  const boards = entry.boards;
  const wallStyle = entry.wallStyle ?? "rock";
  const voice = useGameVoice(entry.intro);
  const { say, sfx } = voice;
  const [started, setStarted] = useState(false);
  const [showLearn, setShowLearn] = useState(false);
  const [code, setCode] = useState(entry.starter);
  const [boardIndex, setBoardIndex] = useState(0);
  const [robot, setRobot] = useState<{ x: number; y: number; dir: Dir }>({ ...boards[0].start });
  const [collected, setCollected] = useState<string[]>([]);
  const [trail, setTrail] = useState<string[]>([]);
  const [hop, setHop] = useState(0);
  const [bumping, setBumping] = useState(false);
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [check, setCheck] = useState<{ line: number; result: boolean } | null>(null);
  const [mapStates, setMapStates] = useState<MapState[]>(() => boards.map(() => "pending"));
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<{ line: Line; bad: boolean } | null>(null);
  const [errorLine, setErrorLine] = useState<number | null>(null);
  const [fast, setFast] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);
  const [won, setWon] = useState<{ stars: number; lines: number } | null>(null);
  const [celebrationKey, setCelebrationKey] = useState(0);
  const runTokenRef = useRef(0);

  const board = boards[boardIndex];
  const running = status === "running";
  const lines = countCodeLines(code);
  const optimal = lines <= entry.optimalLines + LINE_SLACK;
  const keys = keysFor(entry);

  const resetBoard = (index = boardIndex) => {
    runTokenRef.current += 1;
    setRobot({ ...boards[index].start });
    setCollected([]);
    setTrail([]);
    setBumping(false);
    setActiveLine(null);
    setCheck(null);
    setStatus("idle");
  };

  const start = () => {
    unlockAudio();
    setStarted(true);
    setShowLearn(true);
    say(entry.intro);
  };

  const editCode = (next: string) => {
    if (running) return;
    setCode(next);
    setErrorLine(null);
    if (status !== "idle") resetBoard();
    setMapStates(boards.map(() => "pending"));
  };

  const showBoard = (index: number) => {
    if (running) return;
    setBoardIndex(index);
    resetBoard(index);
  };

  const showHint = () => {
    if (hintsShown >= entry.hints.length) return;
    sfx("tap");
    say(entry.hints[hintsShown]);
    setHintsShown((n) => n + 1);
  };

  const report = (line: Line, bad: boolean) => {
    setMessage({ line, bad });
    say(line);
  };

  /** Animates one board's run. false = the run was cancelled. */
  const play = async (index: number, result: RunResult, token: number) => {
    const b = boards[index];
    const speed = fast ? SPEED.fast : SPEED.normal;
    setBoardIndex(index);
    setRobot({ ...b.start });
    setCollected([]);
    setTrail([`${b.start.x},${b.start.y}`]);
    setBumping(false);
    setCheck(null);
    const events = result.failure === "stuck" ? result.events.slice(0, STUCK_EVENTS) : result.events;
    for (const ev of events) {
      const line = lineOfBlockId(ev.blockId);
      setActiveLine(line);
      setCheck(ev.kind === "check" && line !== null ? { line, result: Boolean(ev.result) } : null);
      await sleep(ev.kind === "check" || ev.kind === "call" ? speed.quick : speed.step);
      if (runTokenRef.current !== token) return false;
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
      if (ev.collected) {
        setCollected((c) => [...c, `${ev.x},${ev.y}`]);
        sfx("coin");
      }
    }
    await sleep(300);
    if (runTokenRef.current !== token) return false;
    setCheck(null);
    if (result.success) setActiveLine(null);
    return true;
  };

  const run = async () => {
    if (running || !started) return;
    unlockAudio();
    stopSpeaking();
    const parsed = parseText(code);
    if (!parsed.ok) {
      setErrorLine(parsed.error.line);
      report(at(parsed.error.line, parsed.error.msg), true);
      sfx("bump");
      return;
    }
    setErrorLine(null);
    setMessage(null);
    const token = ++runTokenRef.current;
    setStatus("running");
    setMapStates(boards.map(() => "pending"));

    for (let i = 0; i < boards.length; i++) {
      const result = runText(boards[i], parsed.program);
      if (!(await play(i, result, token))) return;
      setMapStates((s) => s.map((v, j) => (j === i ? (result.success ? "ok" : "fail") : v)));
      if (!result.success) {
        const { line, msg } = failureLine(result);
        const where = at(line, msg);
        report(boards.length > 1 ? { en: `Map ${i + 1} · ${where.en}`, th: `แผนที่ ${i + 1} · ${where.th}` } : where, true);
        setStatus("fail");
        return;
      }
      if (i < boards.length - 1) {
        say({ en: `Map ${i + 1} done! Now map ${i + 2}...`, th: `ผ่านแผนที่ ${i + 1} แล้ว! ต่อไปแผนที่ ${i + 2}...` });
        await sleep(fast ? 400 : 800);
        if (runTokenRef.current !== token) return;
      }
    }

    const missing = missingFeatures(parsed.program, entry.mustUse);
    if (missing.length) {
      report(
        {
          en: `The robot made it, but this level asks you to use ${missing.map((f) => FEATURE_LABEL[f].en).join(", ")}.`,
          th: `หุ่นยนต์ไปถึงแล้ว แต่ด่านนี้ต้องใช้ ${missing.map((f) => FEATURE_LABEL[f].th).join(", ")} ด้วยนะ`,
        },
        true,
      );
      setStatus("fail");
      return;
    }
    const stars = starsFor(hintsShown >= entry.hints.length, optimal);
    setStatus("won");
    setMessage({ line: { en: "Every map solved! 🎉", th: "ผ่านทุกแผนที่แล้ว! 🎉" }, bad: false });
    sfx("win");
    say(entry.win);
    setWon({ stars, lines });
    setCelebrationKey((k) => k + 1);
    onWin(stars);
  };

  const backToStarter = () => {
    if (running) return;
    sfx("tap");
    editCode(entry.starter);
    setMessage(null);
  };

  const playAgain = () => {
    setWon(null);
    setBoardIndex(0);
    resetBoard(0);
    setCode(entry.starter);
    setErrorLine(null);
    setMessage(null);
    setMapStates(boards.map(() => "pending"));
    setHintsShown(0);
    say(entry.intro);
  };

  const detail: Line = {
    en: `Type Python to move the robot.${boards.length > 1 ? ` One program must solve all ${boards.length} maps.` : ""}${
      boards.some((b) => b.goal) ? " Stop on the flag 🏁." : ""
    }`,
    th: `พิมพ์โค้ดไพทอนเพื่อบังคับหุ่นยนต์${boards.length > 1 ? ` โปรแกรมเดียวต้องผ่านทั้ง ${boards.length} แผนที่` : ""}${
      boards.some((b) => b.goal) ? " และต้องหยุดบนธง 🏁" : ""
    }`,
  };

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

      <main className="mx-auto grid max-w-6xl gap-5 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)]">
        {/* board */}
        <section className="flex flex-col items-center gap-3">
          <MapTabs boards={boards} index={boardIndex} states={mapStates} disabled={running} onSelect={showBoard} />
          <CoinStatus collected={collected.length} total={board.coins.length} />
          <RobotBoardView
            board={board}
            wallStyle={wallStyle}
            robot={robot}
            collected={collected}
            trail={trail}
            hop={hop}
            bumping={bumping}
          />
          {entry.shownBlocks && (
            <div className="w-full max-w-[600px] rounded-3xl bg-white p-4 shadow-sm">
              <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-purple">
                🧩 Blocks to type · บล็อกที่ต้องพิมพ์เป็นโค้ด
              </p>
              <ShownBlocks blocks={entry.shownBlocks} />
            </div>
          )}
        </section>

        {/* code */}
        <section className="flex min-w-0 flex-col gap-4">
          <SpeechBubble caption={voice.caption} onListen={voice.listenAgain} />

          <div className="rounded-2xl bg-white px-4 py-3 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-extrabold uppercase tracking-wide text-purple">📋 Task · ภารกิจ</p>
              <button
                type="button"
                onClick={() => setShowLearn(true)}
                className="min-h-9 shrink-0 rounded-full bg-soft px-3 py-1 text-xs font-bold text-purple"
              >
                📘 Lesson · บทเรียน
              </button>
            </div>
            <p className="mt-1 whitespace-pre-line text-base font-extrabold text-navy">{entry.task.en}</p>
            <p className="whitespace-pre-line text-sm text-muted">{entry.task.th}</p>
            {entry.mustUse.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {entry.mustUse.map((f) => (
                  <span key={f} className="rounded-full bg-[#E3F9E5] px-2.5 py-0.5 text-xs font-bold text-[#15803D]">
                    ✔ use {FEATURE_LABEL[f].en} · ใช้ {FEATURE_LABEL[f].th}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-navy">
                My Python <span className="text-sm font-semibold text-muted">· โค้ดของฉัน</span>
              </h2>
              <span
                className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                  optimal ? "bg-[#E3F9E5] text-[#15803D]" : "bg-[#FFF1D6] text-[#B45309]"
                }`}
                aria-live="polite"
              >
                Lines {lines} / target {entry.optimalLines} · บรรทัด
              </span>
            </div>
            <CodeEditor
              value={code}
              onChange={editCode}
              ariaLabel="Python code for the robot"
              autoIndent
              errorLine={errorLine}
              activeLine={activeLine}
              readOnly={running || !started}
              large
              keys={keys}
            />
            <div className="mt-2 min-h-[1.5rem]" aria-live="polite">
              {running && check && (
                <p className="text-sm font-bold text-navy">
                  Line {check.line} asks… · บรรทัด {check.line} ถามว่า…{" "}
                  <span
                    className={`rounded-full px-2 font-mono ${
                      check.result ? "bg-[#E3F9E5] text-[#15803D]" : "bg-[#FFE4EC] text-[#BE123C]"
                    }`}
                  >
                    {check.result ? "True ✓" : "False ✗"}
                  </span>
                </p>
              )}
              {!running && message && (
                <p className={`text-sm font-bold ${message.bad ? "text-[#BE123C]" : "text-[#15803D]"}`}>
                  {message.line.en} <span className="font-semibold text-muted">· {message.line.th}</span>
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-[1fr_auto_auto_auto] gap-2">
            <button
              type="button"
              onClick={run}
              disabled={running || !started}
              className="k-btn k-green min-h-12 px-4 py-2.5 text-lg font-extrabold disabled:opacity-50"
            >
              {running ? "Running… · กำลังเดิน" : "▶ Run · รัน"}
            </button>
            <button
              type="button"
              onClick={() => setFast((f) => !f)}
              aria-pressed={fast}
              aria-label={fast ? "Speed: fast. Tap for normal speed." : "Speed: normal. Tap for fast."}
              className="min-h-12 min-w-12 rounded-2xl bg-white px-3 text-xl shadow-sm"
            >
              {fast ? "🐇" : "🐢"}
            </button>
            <button
              type="button"
              onClick={() => resetBoard()}
              aria-label="Reset robot"
              className="min-h-12 min-w-12 rounded-2xl bg-white px-3 text-xl shadow-sm"
            >
              ↺
            </button>
            <button
              type="button"
              onClick={backToStarter}
              disabled={running}
              aria-label="Go back to the starting code"
              className="min-h-12 min-w-12 rounded-2xl bg-white px-3 text-xl shadow-sm disabled:opacity-50"
            >
              ⟲
            </button>
          </div>

          <HintsPanel hints={entry.hints} shown={hintsShown} disabled={running} onShow={showHint} />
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
          detail={detail}
          onStart={start}
        />
      )}

      {showLearn && started && <LearnOverlay card={entry.learn} onClose={() => setShowLearn(false)} />}

      {won && (
        <WinOverlay
          celebrationKey={celebrationKey}
          earnedStars={won.stars}
          hasNext={hasNext}
          islandTitle={islandTitle}
          lesson={entry.lesson}
          stat={{
            en: `Your code: ${won.lines} lines · Target: ${entry.optimalLines}${boards.length > 1 ? ` · ${boards.length} maps solved` : ""}`,
            th: `โค้ดของเรา ${won.lines} บรรทัด · เป้าหมาย ${entry.optimalLines} บรรทัด${
              boards.length > 1 ? ` · ผ่าน ${boards.length} แผนที่` : ""
            }`,
          }}
          tip={
            won.lines > entry.optimalLines + LINE_SLACK
              ? { en: `it can be done in ${entry.optimalLines} lines.`, th: `ทำได้ใน ${entry.optimalLines} บรรทัดนะ` }
              : { en: "try it without the last hint for 3 stars.", th: "ลองไม่ใช้คำใบ้สุดท้ายเพื่อรับ 3 ดาว" }
          }
          nextIsland={nextIsland}
          worldHref={worldHref}
          onPlayAgain={playAgain}
          onNext={onNext}
        />
      )}
    </div>
  );
}
