"use client";

// Logic gate level: a short run of circuit tasks. Flip switches to light the lamp, pick the
// gate for each empty slot to match a target truth table, or fill in a truth table.
// The circuit is live: wires glow yellow when they carry a 1.

import { useRef, useState } from "react";
import {
  Assignment,
  Circuit,
  CircuitLayout,
  GATE_INFO,
  GateChoice,
  GateType,
  LOGIC_LAYOUT,
  LogicLevelData,
  LogicTask,
  allAssignments,
  closestSolution,
  evaluate,
  layoutCircuit,
  rowOf,
  slotIds,
  truthColumn,
  typesFor,
} from "@/lib/game/logicLevels";
import type { Line } from "@/lib/game/robotLevels";
import { unlockAudio } from "@/lib/game/sfx";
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
import { LearnOverlay } from "./LearnCard";

/** How long the "well done" line stays before the next task (or the win screen). */
const TASK_PAUSE_MS = 1800;

type Cell = "0" | "1" | null;

type TaskState =
  | { kind: "switches"; values: Assignment; flips: number }
  | { kind: "gates"; values: Assignment; choice: GateChoice; picking: string | null; wrong: number; checked: string | null; shake: number }
  | { kind: "table"; values: Assignment; cells: Cell[]; wrong: number; wrongRows: number[]; shake: number };

type TaskResult = { kind: "switches"; flips: number; optimal: number } | { kind: "gates"; wrong: number } | { kind: "table"; wrong: number };

function initTask(task: LogicTask): TaskState {
  switch (task.kind) {
    case "switches":
      return { kind: "switches", values: { ...task.start }, flips: 0 };
    case "gates":
      return { kind: "gates", values: {}, choice: {}, picking: slotIds(task.circuit)[0] ?? null, wrong: 0, checked: null, shake: 0 };
    case "table":
      return { kind: "table", values: {}, cells: allAssignments(task.circuit).map(() => null), wrong: 0, wrongRows: [], shake: 0 };
  }
}

const isOptimal = (r: TaskResult) => (r.kind === "switches" ? r.flips <= r.optimal : r.wrong === 0);

function summarize(results: TaskResult[], usedFullHint: boolean): { stat: Line; tip?: Line } {
  const en: string[] = [];
  const th: string[] = [];
  const sw = results.filter((r): r is Extract<TaskResult, { kind: "switches" }> => r.kind === "switches");
  if (sw.length) {
    const flips = sw.reduce((n, r) => n + r.flips, 0);
    const best = sw.reduce((n, r) => n + r.optimal, 0);
    en.push(`Flips: ${flips} (fewest ${best})`);
    th.push(`กดสวิตช์ ${flips} ครั้ง (น้อยสุด ${best})`);
  }
  const checks = results.filter((r): r is Exclude<TaskResult, { kind: "switches" }> => r.kind !== "switches");
  if (checks.length) {
    const wrong = checks.reduce((n, r) => n + r.wrong, 0);
    en.push(`Wrong checks: ${wrong}`);
    th.push(`ตรวจแล้วผิด ${wrong} ครั้ง`);
  }
  const miss = results.find((r) => !isOptimal(r));
  const tip: Line | undefined = miss
    ? miss.kind === "switches"
      ? { en: "think before you flip: which switches really need to change?", th: "คิดก่อนกด: สวิตช์ตัวไหนที่ต้องเปลี่ยนจริงๆ?" }
      : { en: "test rows on the circuit before you press Check.", th: "ลองตั้งสวิตช์ทดสอบแต่ละแถวก่อนกดตรวจ" }
    : usedFullHint
      ? { en: "try it without the last hint for 3 stars.", th: "ลองไม่ใช้คำใบ้สุดท้ายเพื่อรับ 3 ดาว" }
      : undefined;
  return { stat: { en: en.join(" · "), th: th.join(" · ") }, tip };
}

const onOff = (v: boolean): Line => (v ? { en: "on", th: "เปิด" } : { en: "off", th: "ปิด" });

function joinEn(items: string[]): string {
  return items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** The live answer that fills "{answer}" in the last hint. */
function answerFor(task: LogicTask, ts: TaskState): Line {
  if (task.kind === "switches") {
    const best = closestSolution(task.circuit, ts.values, task.target, task.locked);
    if (!best) return { en: "Press Start over and try again.", th: "กดเริ่มใหม่แล้วลองอีกครั้ง" };
    const changes = task.circuit.inputs.filter((i) => !!best[i.id] !== !!ts.values[i.id]);
    if (!changes.length) return { en: "It's already done!", th: "เสร็จแล้ว!" };
    return {
      en: `Switch ${joinEn(changes.map((i) => `${i.id} ${onOff(!!best[i.id]).en}`))}.`,
      th: changes.map((i) => `${onOff(!!best[i.id]).th} ${i.id}`).join(" และ "),
    };
  }
  if (task.kind === "gates") {
    const slots = slotIds(task.circuit);
    return {
      en: slots.map((id, k) => `slot ${k + 1} is ${task.answer[id]}`).join(", ") + ".",
      th: slots.map((id, k) => `ช่อง ${k + 1} คือ ${task.answer[id]}`).join(", "),
    };
  }
  const col = [...task.answer].join(", ");
  return { en: `from the top, the lamp is ${col}.`, th: `จากบนลงล่าง โคมไฟเป็น ${col}` };
}

function howTo(task: LogicTask): Line {
  switch (task.kind) {
    case "switches":
      return {
        en: `Tap a switch to flip it. Make the lamp ${task.target ? "light up" : "go dark"} with as few flips as you can.`,
        th: `แตะสวิตช์เพื่อเปิดหรือปิด ทำให้โคมไฟ${task.target ? "ติด" : "ดับ"}โดยกดให้น้อยที่สุด`,
      };
    case "gates":
      return {
        en: "Tap a ? slot, pick a gate, then press Check. Tap a table row to try it on the circuit.",
        th: "แตะช่อง ? เลือกเกต แล้วกดตรวจ แตะแถวในตารางเพื่อลองกับวงจร",
      };
    case "table":
      return {
        en: "Tap a row to set the switches and watch the lamp. Tap the lamp cell to write 1 or 0.",
        th: "แตะแถวเพื่อตั้งสวิตช์แล้วดูโคมไฟ แตะช่องโคมไฟเพื่อเขียน 1 หรือ 0",
      };
  }
}

export default function LogicLevel({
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
}: LevelShellProps & { entry: LogicLevelData }) {
  const voice = useGameVoice(entry.intro);
  const { say, sfx } = voice;
  const [started, setStarted] = useState(false);
  const [showLearn, setShowLearn] = useState(false);
  const [taskIndex, setTaskIndex] = useState(0);
  const [ts, setTs] = useState<TaskState>(() => initTask(entry.tasks[0]));
  const [results, setResults] = useState<TaskResult[]>([]);
  const [busy, setBusy] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);
  const [won, setWon] = useState(false);
  const [earnedStars, setEarnedStars] = useState(0);
  const [celebrationKey, setCelebrationKey] = useState(0);
  const tokenRef = useRef(0);

  const task = entry.tasks[taskIndex];
  const usedFullHint = hintsShown >= entry.hints.length;
  const choice = ts.kind === "gates" ? ts.choice : {};
  const values = evaluate(task.circuit, ts.values, choice);
  const lamp = values[task.circuit.output];

  const start = () => {
    unlockAudio();
    setStarted(true);
    setShowLearn(true);
    say(entry.intro);
  };

  const finish = (all: TaskResult[]) => {
    const stars = starsFor(usedFullHint, all.every(isOptimal));
    setEarnedStars(stars);
    setWon(true);
    sfx("win");
    setCelebrationKey((k) => k + 1);
    say(entry.win);
    onWin(stars);
  };

  const completeTask = (result: TaskResult, doneLine: Line) => {
    const all = [...results, result];
    setResults(all);
    setBusy(true);
    sfx("coin");
    say(doneLine);
    const token = ++tokenRef.current;
    setTimeout(() => {
      if (tokenRef.current !== token) return;
      setBusy(false);
      const next = taskIndex + 1;
      if (next < entry.tasks.length) {
        setTaskIndex(next);
        setTs(initTask(entry.tasks[next]));
        say(entry.tasks[next].prompt);
      } else {
        finish(all);
      }
    }, TASK_PAUSE_MS);
  };

  // ── switches ──
  const flip = (id: string) => {
    if (!started || busy) return;
    if (task.kind === "switches" && task.locked?.includes(id)) {
      sfx("bump");
      say({ en: `Switch ${id} is locked. Find another way!`, th: `สวิตช์ ${id} ถูกล็อก ลองหาทางอื่น!` });
      return;
    }
    const nextValues = { ...ts.values, [id]: !ts.values[id] };
    sfx(nextValues[id] ? "tap" : "turn");
    if (ts.kind === "switches" && task.kind === "switches") {
      const flips = ts.flips + 1;
      setTs({ ...ts, values: nextValues, flips });
      if (evaluate(task.circuit, nextValues)[task.circuit.output] === task.target) {
        completeTask(
          { kind: "switches", flips, optimal: task.optimalFlips },
          flips <= task.optimalFlips
            ? { en: `Yes! The lamp is ${onOff(task.target).en} in just ${flips} ${flips === 1 ? "flip" : "flips"}.`, th: `ใช่แล้ว! โคมไฟ${task.target ? "ติด" : "ดับ"}ด้วยการกดแค่ ${flips} ครั้ง` }
            : { en: `The lamp is ${onOff(task.target).en}! It can be done in ${task.optimalFlips} ${task.optimalFlips === 1 ? "flip" : "flips"}.`, th: `โคมไฟ${task.target ? "ติด" : "ดับ"}แล้ว! ทำได้ด้วยการกดแค่ ${task.optimalFlips} ครั้ง` },
        );
      }
    } else {
      setTs({ ...ts, values: nextValues } as TaskState);
    }
  };

  const setRow = (row: number) => {
    if (!started || busy) return;
    sfx("tap");
    const a = allAssignments(task.circuit)[row];
    setTs({ ...ts, values: a } as TaskState);
  };

  // ── gates ──
  const pickSlot = (id: string) => {
    if (!started || busy || ts.kind !== "gates") return;
    sfx("tap");
    setTs({ ...ts, picking: id });
  };

  const chooseGate = (type: GateType) => {
    if (!started || busy || ts.kind !== "gates" || !ts.picking) return;
    sfx("tap");
    const nextChoice = { ...ts.choice, [ts.picking]: type };
    const empty = slotIds(task.circuit).find((id) => !nextChoice[id]);
    setTs({ ...ts, choice: nextChoice, picking: empty ?? ts.picking, checked: null });
    say(GATE_INFO[type].rule);
  };

  const checkGates = () => {
    if (!started || busy || ts.kind !== "gates" || task.kind !== "gates") return;
    const slots = slotIds(task.circuit);
    if (slots.some((id) => !ts.choice[id])) {
      say({ en: "Fill every ? slot with a gate first.", th: "ใส่เกตให้ครบทุกช่อง ? ก่อนนะ" });
      return;
    }
    const col = truthColumn(task.circuit, ts.choice);
    if (col === task.target) {
      setTs({ ...ts, checked: col });
      completeTask({ kind: "gates", wrong: ts.wrong }, { en: "The circuit matches every row of the target!", th: "วงจรตรงกับเป้าหมายทุกแถว!" });
    } else {
      sfx("bump");
      const bad = [...col].filter((ch, i) => ch !== task.target[i]).length;
      setTs({ ...ts, checked: col, wrong: ts.wrong + 1, shake: ts.shake + 1 });
      say({
        en: `Not yet: ${bad} ${bad === 1 ? "row is" : "rows are"} different from the target. Look at the red rows.`,
        th: `ยังไม่ใช่: มี ${bad} แถวที่ไม่ตรงเป้าหมาย ดูแถวสีแดง`,
      });
    }
  };

  // ── table ──
  const toggleCell = (row: number) => {
    if (!started || busy || ts.kind !== "table") return;
    sfx("tap");
    const cells = ts.cells.map((c, i) => (i === row ? (c === "1" ? "0" : "1") : c));
    setTs({ ...ts, cells, wrongRows: ts.wrongRows.filter((r) => r !== row), values: allAssignments(task.circuit)[row] });
  };

  const checkTable = () => {
    if (!started || busy || ts.kind !== "table" || task.kind !== "table") return;
    if (ts.cells.some((c) => c === null)) {
      say({ en: "Write 1 or 0 in every row first.", th: "เขียน 1 หรือ 0 ให้ครบทุกแถวก่อนนะ" });
      return;
    }
    const wrongRows = ts.cells.flatMap((c, i) => (c === task.answer[i] ? [] : [i]));
    if (!wrongRows.length) {
      completeTask({ kind: "table", wrong: ts.wrong }, { en: "Every row is right. Great truth table!", th: "ถูกทุกแถว ตารางค่าความจริงยอดเยี่ยม!" });
    } else {
      sfx("bump");
      setTs({ ...ts, wrong: ts.wrong + 1, wrongRows, shake: ts.shake + 1 });
      say({
        en: `${wrongRows.length} ${wrongRows.length === 1 ? "row needs" : "rows need"} fixing. Tap a red row and watch the lamp.`,
        th: `มี ${wrongRows.length} แถวที่ต้องแก้ แตะแถวสีแดงแล้วดูโคมไฟ`,
      });
    }
  };

  const restartTask = () => {
    if (busy) return;
    sfx("tap");
    setTs(initTask(task));
    say(task.prompt);
  };

  const showHint = () => {
    const index = Math.min(hintsShown, entry.hints.length - 1);
    setHintsShown(Math.min(hintsShown + 1, entry.hints.length));
    const answer = answerFor(task, ts);
    const hint = entry.hints[index];
    say({ en: hint.en.replace("{answer}", answer.en), th: hint.th.replace("{answer}", answer.th) });
  };

  const playAgain = () => {
    tokenRef.current += 1;
    setTaskIndex(0);
    setTs(initTask(entry.tasks[0]));
    setResults([]);
    setBusy(false);
    setHintsShown(0);
    setWon(false);
    say(entry.intro);
  };

  const summary = summarize(results, usedFullHint);
  const target = task.kind === "switches" ? task.target : null;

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

      <main className="mx-auto grid max-w-6xl gap-5 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section className="flex min-w-0 flex-col items-center gap-3">
          <div className="w-full max-w-[680px] rounded-2xl bg-white px-4 py-3 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-extrabold uppercase tracking-wide text-purple">
                🔌 Circuit {taskIndex + 1} of {entry.tasks.length} · วงจร
              </p>
              <button
                type="button"
                onClick={() => setShowLearn(true)}
                className="shrink-0 rounded-full bg-soft px-3 py-1 text-xs font-bold text-purple"
              >
                📘 Lesson · บทเรียน
              </button>
            </div>
            <p className="mt-1 text-base font-extrabold text-navy">{task.prompt.en}</p>
            <p className="text-sm text-muted">{task.prompt.th}</p>
          </div>

          <div className="w-full max-w-[680px] rounded-[28px] bg-gradient-to-b from-[#1E2761] to-[#2B3A8C] p-3 shadow-[0_10px_30px_rgba(30,39,97,0.25)] sm:p-4">
            <CircuitBoard
              circuit={task.circuit}
              values={values}
              lamp={lamp}
              target={target}
              locked={task.kind === "switches" ? (task.locked ?? []) : []}
              picking={ts.kind === "gates" ? ts.picking : null}
              choice={choice}
              disabled={!started || busy}
              onFlip={flip}
              onSlot={pickSlot}
            />
          </div>

          {task.kind === "gates" && ts.kind === "gates" && (
            <GatePicker
              palette={typesFor(2, task.palette)}
              slotNumber={ts.picking ? slotIds(task.circuit).indexOf(ts.picking) + 1 : 0}
              current={ts.picking ? ts.choice[ts.picking] : undefined}
              disabled={!started || busy}
              onPick={chooseGate}
            />
          )}

          {(task.kind === "gates" || task.kind === "table") && ts.kind !== "switches" && (
            <TruthTable
              circuit={task.circuit}
              currentRow={rowOf(task.circuit, ts.values)}
              target={task.kind === "gates" ? task.target : null}
              mine={ts.kind === "gates" ? ts.checked : null}
              cells={ts.kind === "table" ? ts.cells : null}
              wrongRows={ts.kind === "table" ? ts.wrongRows : []}
              shakeKey={ts.shake}
              disabled={!started || busy}
              onRow={setRow}
              onCell={toggleCell}
              onCheck={task.kind === "gates" ? checkGates : checkTable}
            />
          )}
        </section>

        <section className="flex flex-col gap-4">
          <SpeechBubble caption={voice.caption} onListen={voice.listenAgain} />

          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <p className="text-sm font-extrabold text-navy">{howTo(task).en}</p>
            <p className="text-xs font-semibold text-muted">{howTo(task).th}</p>
            {ts.kind === "switches" && task.kind === "switches" && (
              <p className="mt-2 text-xs font-bold text-purple">
                Flips · กดไปแล้ว: <span className="text-navy">{ts.flips}</span> · Fewest · น้อยสุด:{" "}
                <span className="text-navy">{task.optimalFlips}</span>
              </p>
            )}
            {ts.kind !== "switches" && (
              <p className="mt-2 text-xs font-bold text-purple">
                Wrong checks · ตรวจแล้วผิด: <span className="text-navy">{ts.wrong}</span>
              </p>
            )}
            <button
              type="button"
              onClick={restartTask}
              disabled={busy}
              className="k-btn k-grey mt-3 w-full px-4 py-1.5 text-sm font-extrabold disabled:opacity-50"
            >
              ↺ Start over · เริ่มใหม่
            </button>
          </div>

          <HintButton shown={hintsShown} total={entry.hints.length} disabled={busy} onClick={showHint} />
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
          detail={{ en: `${entry.tasks.length} circuits to solve.`, th: `มี ${entry.tasks.length} วงจรให้แก้` }}
          onStart={start}
        />
      )}

      {showLearn && started && <LearnOverlay card={entry.learn} onClose={() => setShowLearn(false)} />}

      {won && (
        <WinOverlay
          celebrationKey={celebrationKey}
          earnedStars={earnedStars}
          hasNext={hasNext}
          islandTitle={islandTitle}
          lesson={entry.lesson}
          stat={summary.stat}
          tip={summary.tip}
          nextIsland={nextIsland}
          worldHref={worldHref}
          onPlayAgain={playAgain}
          onNext={onNext}
        />
      )}
    </div>
  );
}

// ───────────────────────── circuit drawing ─────────────────────────

const WIRE_ON = "#FFC93C";
const WIRE_OFF = "#6B78B0";
const WIRE_UNKNOWN = "#4B5690";

function wireStyle(v: boolean | null | undefined) {
  if (v === true) return { stroke: WIRE_ON, strokeWidth: 7 };
  if (v === false) return { stroke: WIRE_OFF, strokeWidth: 5 };
  return { stroke: WIRE_UNKNOWN, strokeWidth: 5, strokeDasharray: "8 7" };
}

function wirePath(x1: number, y1: number, x2: number, y2: number): string {
  const mx = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
}

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

function CircuitBoard({
  circuit,
  values,
  lamp,
  target,
  locked,
  picking,
  choice,
  disabled,
  onFlip,
  onSlot,
}: {
  circuit: Circuit;
  values: Record<string, boolean | null>;
  lamp: boolean | null;
  /** Switch tasks: what the lamp should be. */
  target: boolean | null;
  locked: string[];
  picking: string | null;
  choice: GateChoice;
  disabled: boolean;
  onFlip: (id: string) => void;
  onSlot: (id: string) => void;
}) {
  const L: CircuitLayout = layoutCircuit(circuit);
  const slots = slotIds(circuit);
  const { gateW, gateH } = LOGIC_LAYOUT;
  const SW = { w: 70, h: 58 };
  return (
    <div className="relative w-full" style={{ aspectRatio: `${L.width} / ${L.height}` }}>
      <svg viewBox={`0 0 ${L.width} ${L.height}`} className="absolute inset-0 h-full w-full" aria-hidden>
        {/* wires */}
        {circuit.gates.flatMap((g) =>
          g.from.map((f, k) => {
            const a = L.outPort[f];
            const b = L.inPorts[g.id][k];
            return <path key={`${g.id}-${k}`} d={wirePath(a.x, a.y, b.x + 12, b.y)} fill="none" strokeLinecap="round" {...wireStyle(values[f])} />;
          }),
        )}
        <path
          d={wirePath(L.outPort[circuit.output].x, L.outPort[circuit.output].y, L.lamp.x - 24, L.lamp.y)}
          fill="none"
          strokeLinecap="round"
          {...wireStyle(lamp)}
        />
        {/* gates */}
        {circuit.gates.map((g) => {
          const p = L.at[g.id];
          const type = g.type ?? choice[g.id] ?? null;
          const isSlot = g.type === null;
          return (
            <g key={g.id}>
              <line
                x1={p.x}
                y1={p.y}
                x2={L.outPort[g.id].x}
                y2={p.y}
                strokeLinecap="round"
                {...wireStyle(values[g.id])}
              />
              {type ? (
                <GateShape type={type} x={p.x} y={p.y} value={values[g.id]} editable={isSlot} />
              ) : (
                <rect
                  x={p.x - gateW / 2}
                  y={p.y - gateH / 2}
                  width={gateW}
                  height={gateH}
                  rx={14}
                  fill="#F5F3FF"
                  stroke="#A78BFA"
                  strokeWidth={4}
                  strokeDasharray="9 6"
                />
              )}
              {!type && (
                <text x={p.x} y={p.y + 11} textAnchor="middle" fontSize={32} fontWeight={800} fill="#7C3AED">
                  ?
                </text>
              )}
              <text x={p.x} y={p.y + gateH / 2 + 20} textAnchor="middle" fontSize={15} fontWeight={800} fill={isSlot ? "#C4B5FD" : "#FFFFFF"}>
                {isSlot ? `${type ?? "?"} · ${slots.indexOf(g.id) + 1}` : type}
              </text>
            </g>
          );
        })}
        {/* switch names */}
        {circuit.inputs.map((inp) =>
          inp.name ? (
            <text key={inp.id} x={L.at[inp.id].x} y={L.at[inp.id].y - SW.h / 2 - 8} textAnchor="middle" fontSize={13} fontWeight={800} fill="#C7D2FE">
              {inp.name.en}
            </text>
          ) : null,
        )}
        <LampArt x={L.lamp.x} y={L.lamp.y} on={lamp} />
        {target !== null && (
          <text x={L.lamp.x} y={L.lamp.y + 62} textAnchor="middle" fontSize={14} fontWeight={800} fill={lamp === target ? "#86EFAC" : "#FDE68A"}>
            {target ? "Goal: ON" : "Goal: OFF"}
          </text>
        )}
      </svg>

      {/* switches (real buttons, big touch targets) */}
      {circuit.inputs.map((inp) => {
        const p = L.at[inp.id];
        const v = !!values[inp.id];
        const isLocked = locked.includes(inp.id);
        return (
          <button
            key={inp.id}
            type="button"
            onClick={() => onFlip(inp.id)}
            disabled={disabled}
            aria-pressed={v}
            aria-label={`Switch ${inp.id}${inp.name ? ` (${inp.name.en})` : ""}: ${v ? "on" : "off"}${isLocked ? ", locked" : ""}`}
            title={inp.name ? `${inp.name.en} · ${inp.name.th}` : undefined}
            className={`absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-2xl border-4 font-extrabold leading-none shadow-md transition active:scale-95 ${
              v ? "border-[#E8A400] bg-[#FFD43B] text-[#5B3B00]" : "border-[#AEB6C8] bg-[#E3E7F1] text-[#3B4466]"
            } ${isLocked ? "opacity-80" : ""}`}
            style={{ left: pct(p.x, L.width), top: pct(p.y, L.height), width: pct(SW.w, L.width), height: pct(SW.h, L.height) }}
          >
            <span className="text-[clamp(14px,3.2vw,22px)]">
              {isLocked ? "🔒" : ""}
              {inp.id}
            </span>
            <span className="text-[clamp(9px,1.8vw,12px)]">{v ? "ON · 1" : "OFF · 0"}</span>
          </button>
        );
      })}

      {/* empty slots: tap to choose which slot the picker fills */}
      {slots.map((id, k) => {
        const p = L.at[id];
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSlot(id)}
            disabled={disabled}
            aria-label={`Slot ${k + 1}: ${choice[id] ?? "empty"}`}
            aria-pressed={picking === id}
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-2xl transition ${
              picking === id ? "ring-4 ring-[#FFD43B] ring-offset-2 ring-offset-[#1E2761]" : "hover:ring-2 hover:ring-white/60"
            }`}
            style={{ left: pct(p.x, L.width), top: pct(p.y, L.height), width: pct(gateW + 16, L.width), height: pct(gateH + 16, L.height) }}
          />
        );
      })}
    </div>
  );
}

/** A gate drawn in the usual symbol shapes, centred on (x, y), with its body glowing when it outputs 1. */
function GateShape({ type, x, y, value, editable }: { type: GateType; x: number; y: number; value: boolean | null | undefined; editable?: boolean }) {
  const { gateW, gateH } = LOGIC_LAYOUT;
  const x0 = x - gateW / 2;
  const y0 = y - gateH / 2;
  const fill = value === true ? "#FFF3BF" : value === false ? "#FFFFFF" : "#E9ECF5";
  const stroke = editable ? "#A78BFA" : value === true ? "#E8A400" : "#1E2761";
  const common = { fill, stroke, strokeWidth: 4, strokeLinejoin: "round" as const };
  const andBody = `M ${x0} ${y0} H ${x0 + 38} A ${gateH / 2} ${gateH / 2} 0 0 1 ${x0 + 38} ${y0 + gateH} H ${x0} Z`;
  const orBody = (dx: number) =>
    `M ${x0 + dx} ${y0} Q ${x0 + dx + 16} ${y + 0} ${x0 + dx} ${y0 + gateH} Q ${x0 + dx + 46} ${y0 + gateH} ${x0 + dx + 70} ${y} Q ${x0 + dx + 46} ${y0} ${x0 + dx} ${y0} Z`;
  const bubble = (cx: number) => <circle cx={cx} cy={y} r={6} {...common} />;
  switch (type) {
    case "AND":
      return <path d={andBody} {...common} />;
    case "NAND":
      return (
        <g>
          <path d={andBody} {...common} />
          {bubble(x0 + 72)}
        </g>
      );
    case "OR":
      return <path d={orBody(0)} {...common} />;
    case "NOR":
      return (
        <g>
          <path d={orBody(0)} {...common} />
          {bubble(x0 + 76)}
        </g>
      );
    case "XOR":
      return (
        <g>
          <path d={`M ${x0 - 4} ${y0} Q ${x0 + 12} ${y} ${x0 - 4} ${y0 + gateH}`} fill="none" stroke={stroke} strokeWidth={4} strokeLinecap="round" />
          <path d={orBody(6)} {...common} />
        </g>
      );
    case "NOT":
      return (
        <g>
          <path d={`M ${x0 + 8} ${y0 + 4} L ${x0 + 60} ${y} L ${x0 + 8} ${y0 + gateH - 4} Z`} {...common} />
          {bubble(x0 + 67)}
        </g>
      );
  }
}

function LampArt({ x, y, on }: { x: number; y: number; on: boolean | null }) {
  return (
    <g>
      {on && <circle cx={x} cy={y - 4} r={46} fill="#FFE066" opacity={0.35} />}
      {on && <circle cx={x} cy={y - 4} r={34} fill="#FFE066" opacity={0.45} />}
      <circle cx={x} cy={y - 4} r={24} fill={on ? "#FFD43B" : on === false ? "#C9CFDD" : "#8E97B5"} stroke={on ? "#E8A400" : "#5B648A"} strokeWidth={4} />
      {on && <ellipse cx={x - 8} cy={y - 12} rx={6} ry={8} fill="#FFFFFF" opacity={0.75} />}
      <rect x={x - 12} y={y + 20} width={24} height={9} rx={3} fill="#8D96AB" />
      <rect x={x - 9} y={y + 30} width={18} height={7} rx={3} fill="#6F7891" />
      {on === null && (
        <text x={x} y={y + 5} textAnchor="middle" fontSize={24} fontWeight={800} fill="#FFFFFF">
          ?
        </text>
      )}
    </g>
  );
}

// ───────────────────────── gate picker + truth table ─────────────────────────

function GatePicker({
  palette,
  slotNumber,
  current,
  disabled,
  onPick,
}: {
  palette: GateType[];
  slotNumber: number;
  current: GateType | undefined;
  disabled: boolean;
  onPick: (t: GateType) => void;
}) {
  return (
    <div className="w-full max-w-[680px] rounded-2xl bg-white p-3 shadow-sm">
      <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-purple">
        Pick a gate for slot {slotNumber} · เลือกเกตใส่ช่อง {slotNumber}
      </p>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {palette.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onPick(t)}
            disabled={disabled}
            title={`${GATE_INFO[t].rule.en} · ${GATE_INFO[t].rule.th}`}
            className={`flex min-h-[64px] flex-col items-center justify-center rounded-2xl border-2 px-2 py-1 font-extrabold transition active:scale-95 ${
              current === t ? "border-purple bg-[#EDE9FE] text-purple" : "border-[#E3E7F1] bg-[#F8FAFF] text-navy hover:-translate-y-0.5"
            }`}
          >
            <svg viewBox="0 0 110 70" className="h-8 w-14" aria-hidden>
              <GateShape type={t} x={55} y={35} value={false} />
            </svg>
            <span className="text-sm">{t}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function TruthTable({
  circuit,
  currentRow,
  target,
  mine,
  cells,
  wrongRows,
  shakeKey,
  disabled,
  onRow,
  onCell,
  onCheck,
}: {
  circuit: Circuit;
  currentRow: number;
  /** Gates task: the column to match. */
  target: string | null;
  /** Gates task: the circuit's column at the last Check. */
  mine: string | null;
  /** Table task: what the learner wrote. */
  cells: Cell[] | null;
  wrongRows: number[];
  shakeKey: number;
  disabled: boolean;
  onRow: (row: number) => void;
  onCell: (row: number) => void;
  onCheck: () => void;
}) {
  const rows = allAssignments(circuit);
  return (
    <div className="w-full max-w-[680px] rounded-2xl bg-white p-3 shadow-sm">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-extrabold uppercase tracking-wide text-purple">Truth table · ตารางค่าความจริง</p>
        <button type="button" onClick={onCheck} disabled={disabled} className="k-btn k-green px-5 py-1.5 font-extrabold disabled:opacity-50">
          ✅ Check · ตรวจ
        </button>
      </div>
      <div key={shakeKey} className={`overflow-x-auto ${shakeKey ? "shake" : ""}`}>
        <table className="w-full border-separate border-spacing-y-1 text-center font-mono text-base">
          <thead>
            <tr className="text-xs font-extrabold text-purple">
              {circuit.inputs.map((i) => (
                <th key={i.id} className="px-2 py-1">
                  {i.id}
                </th>
              ))}
              {target !== null && <th className="px-2 py-1">🎯 Target</th>}
              {target !== null && <th className="px-2 py-1">💡 Yours</th>}
              {cells && <th className="px-2 py-1">💡 Lamp</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((a, r) => {
              const isCurrent = r === currentRow;
              const bad = wrongRows.includes(r) || (mine !== null && target !== null && mine[r] !== target[r]);
              const cellBg = isCurrent ? "bg-[#FFF3BF]" : bad ? "bg-[#FFE4EC]" : "bg-[#F5F3FF]";
              return (
                <tr key={r} className="font-bold text-navy">
                  {circuit.inputs.map((i, k) => (
                    <td key={i.id} className={`p-0 ${k === 0 ? "rounded-l-xl" : ""} ${cellBg}`}>
                      <button
                        type="button"
                        onClick={() => onRow(r)}
                        disabled={disabled}
                        aria-label={`Set switches to row ${r + 1}`}
                        className="h-11 w-full"
                      >
                        {a[i.id] ? 1 : 0}
                      </button>
                    </td>
                  ))}
                  {target !== null && <td className={cellBg}>{target[r]}</td>}
                  {target !== null && (
                    <td className={`rounded-r-xl ${cellBg} ${bad ? "text-[#BE123C]" : "text-[#15803D]"}`}>{mine ? mine[r] : "·"}</td>
                  )}
                  {cells && (
                    <td className={`rounded-r-xl p-1 ${cellBg}`}>
                      <button
                        type="button"
                        onClick={() => onCell(r)}
                        disabled={disabled}
                        aria-label={`Lamp for row ${r + 1}: ${cells[r] ?? "blank"}`}
                        className={`h-10 w-14 rounded-lg border-2 text-lg font-extrabold ${
                          cells[r] === null
                            ? "border-dashed border-purple/50 bg-white text-purple/50"
                            : wrongRows.includes(r)
                              ? "border-[#BE123C] bg-white text-[#BE123C]"
                              : "border-purple bg-white text-purple"
                        }`}
                      >
                        {cells[r] ?? "?"}
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
