"use client";

// Data & Network Island level: binary cards and bulbs, pixel pictures, packet routing.
// A level is a short sequence of phases; each phase is one task.

import { useRef, useState } from "react";
import {
  DataLevelData,
  DataPhase,
  NETWORK_VIEW,
  Network,
  bitsValue,
  blackRanges,
  decodeRow,
  fewestFlips,
  isBroken,
  isLinked,
  neighbours,
  nodeById,
  pictureCells,
  shortestRoute,
  toBits,
} from "@/lib/game/dataLevels";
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
import { Bulb, DotCard, NetworkCables, PacketFace, RouterIcon } from "./DataArt";

/** How long a "well done" line stays before the next task (or the win screen) appears. */
const PHASE_PAUSE_MS = 1800;

type Shake = { at: number | string; key: number } | null;

type PhaseState =
  | { kind: "make"; on: boolean[]; flips: number }
  | { kind: "read"; wrongPicks: number[]; correct: number | null; shake: Shake }
  | { kind: "pixels"; cells: boolean[][]; mistakes: number }
  | { kind: "route"; route: string[]; shake: Shake }
  | { kind: "packets"; placed: number; wrong: number; shake: Shake };

type PhaseResult =
  | { kind: "make"; flips: number; optimal: number }
  | { kind: "read"; wrong: number }
  | { kind: "pixels"; mistakes: number }
  | { kind: "route"; hops: number; optimal: number }
  | { kind: "packets"; wrong: number };

function initPhase(phase: DataPhase): PhaseState {
  switch (phase.kind) {
    case "make":
      return { kind: "make", on: phase.bits.map(() => false), flips: 0 };
    case "read":
      return { kind: "read", wrongPicks: [], correct: null, shake: null };
    case "pixels":
      return { kind: "pixels", cells: phase.picture.map(() => Array.from({ length: phase.width }, () => false)), mistakes: 0 };
    case "route":
      return { kind: "route", route: [phase.from], shake: null };
    case "packets":
      return { kind: "packets", placed: 0, wrong: 0, shake: null };
  }
}

function isOptimal(r: PhaseResult): boolean {
  switch (r.kind) {
    case "make":
      return r.flips <= r.optimal;
    case "route":
      return r.hops <= r.optimal;
    case "read":
    case "packets":
      return r.wrong === 0;
    case "pixels":
      return r.mistakes === 0;
  }
}

function tipFor(r: PhaseResult): Line {
  switch (r.kind) {
    case "make":
      return {
        en: "start with the biggest number that fits, and flip each one only once.",
        th: "เริ่มจากเลขใหญ่สุดที่ไม่เกิน และพลิกแต่ละอันแค่ครั้งเดียว",
      };
    case "read":
      return { en: "add only the numbers above the lit bulbs.", th: "บวกเฉพาะเลขที่อยู่เหนือหลอดที่ติด" };
    case "pixels":
      return { en: "read the numbers in turn: white, then black.", th: "อ่านตัวเลขทีละตัว: ขาว แล้วดำ" };
    case "route":
      return { en: `the shortest route takes ${r.optimal} hops.`, th: `เส้นทางที่สั้นที่สุดใช้ ${r.optimal} กระโดด` };
    case "packets":
      return { en: "read the bulbs first, then tap 1, 2, 3…", th: "อ่านหลอดไฟก่อน แล้วค่อยแตะ 1, 2, 3…" };
  }
}

function summarize(results: PhaseResult[], usedFullHint: boolean): { stat: Line; tip?: Line } {
  const en: string[] = [];
  const th: string[] = [];
  const sum = <K extends PhaseResult["kind"]>(kind: K, f: (r: Extract<PhaseResult, { kind: K }>) => number) =>
    results.filter((r): r is Extract<PhaseResult, { kind: K }> => r.kind === kind).reduce((n, r) => n + f(r), 0);
  const has = (kind: PhaseResult["kind"]) => results.some((r) => r.kind === kind);

  if (has("make")) {
    const flips = sum("make", (r) => r.flips);
    const best = sum("make", (r) => r.optimal);
    en.push(`Flips: ${flips} (fewest ${best})`);
    th.push(`พลิก ${flips} ครั้ง (น้อยสุด ${best})`);
  }
  if (has("read")) {
    const wrong = sum("read", (r) => r.wrong);
    en.push(`Wrong picks: ${wrong}`);
    th.push(`เลือกผิด ${wrong} ครั้ง`);
  }
  if (has("pixels")) {
    const mistakes = sum("pixels", (r) => r.mistakes);
    en.push(`Mistakes: ${mistakes}`);
    th.push(`ระบายผิด ${mistakes} ช่อง`);
  }
  if (has("route")) {
    const hops = sum("route", (r) => r.hops);
    const best = sum("route", (r) => r.optimal);
    en.push(`Hops: ${hops} (fewest ${best})`);
    th.push(`กระโดด ${hops} ครั้ง (น้อยสุด ${best})`);
  }
  if (has("packets")) {
    const wrong = sum("packets", (r) => r.wrong);
    en.push(`Wrong packets: ${wrong}`);
    th.push(`แตะแพ็กเก็ตผิด ${wrong} ครั้ง`);
  }
  const firstMiss = results.find((r) => !isOptimal(r));
  const tip = firstMiss
    ? tipFor(firstMiss)
    : usedFullHint
      ? { en: "try it without the last hint for 3 stars.", th: "ลองไม่ใช้คำใบ้สุดท้ายเพื่อรับ 3 ดาว" }
      : undefined;
  return { stat: { en: en.join(" · "), th: th.join(" · ") }, tip };
}

function joinList(items: string[], and: string): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} ${and} ${items[items.length - 1]}`;
}

/** Place values that are on for `n`, e.g. [4, 1] for 5 with bits 4·2·1. */
function onValues(n: number, bits: number[]): number[] {
  const on = toBits(n, bits);
  return bits.filter((_, i) => on[i]);
}

/** The live "next step" text that fills "{answer}" in the last hint. */
function answerFor(phase: DataPhase, ps: PhaseState): Line {
  if (phase.kind === "make") {
    const values = onValues(phase.target, phase.bits);
    const sumText = values.length > 1 ? ` (${values.join(" + ")} = ${phase.target})` : "";
    return phase.look === "cards"
      ? {
          en: `Show only the ${joinList(values.map(String), "and")} ${values.length > 1 ? "cards" : "card"}${sumText}.`,
          th: `เปิดเฉพาะการ์ด ${values.join(", ")}${sumText}`,
        }
      : {
          en: `Switch on only the ${joinList(values.map(String), "and")} ${values.length > 1 ? "bulbs" : "bulb"}${sumText}.`,
          th: `เปิดเฉพาะหลอด ${values.join(", ")}${sumText}`,
        };
  }
  if (phase.kind === "read") {
    const values = phase.bits.filter((_, i) => phase.pattern[i] === 1);
    const answer = bitsValue(phase.bits, phase.pattern.map((p) => p === 1));
    return {
      en: `The lit bulbs are ${joinList(values.map(String), "and")}: ${values.join(" + ")} = ${answer}.`,
      th: `หลอดที่ติดคือ ${values.join(", ")}: ${values.join(" + ")} = ${answer}`,
    };
  }
  if (phase.kind === "pixels" && ps.kind === "pixels") {
    const target = pictureCells(phase.picture);
    const r = target.findIndex((row, i) => row.some((c, j) => ps.cells[i][j] !== c));
    if (r < 0) return { en: "The picture is finished!", th: "ภาพเสร็จแล้ว!" };
    const ranges = blackRanges(phase.codes[r]);
    const en = ranges.map(([a, b]) => (a === b ? `square ${a}` : `squares ${a} to ${b}`));
    const th = ranges.map(([a, b]) => (a === b ? `ช่อง ${a}` : `ช่อง ${a} ถึง ${b}`));
    return {
      en: `Row ${r + 1}: colour ${joinList(en, "and")} black. Leave the rest white.`,
      th: `แถวที่ ${r + 1}: ระบาย${th.join(" และ ")}เป็นสีดำ ที่เหลือปล่อยเป็นสีขาว`,
    };
  }
  if (phase.kind === "route") {
    const best = shortestRoute(phase.network, phase.from, phase.to) ?? [];
    const names = best.map((id) => nodeById(phase.network, id).name);
    return { en: `${names.map((n) => n.en).join(" → ")}.`, th: names.map((n) => n.th).join(" → ") };
  }
  if (phase.kind === "packets" && ps.kind === "packets") {
    const n = ps.placed + 1;
    if (!phase.binaryLabels) return { en: `Tap packet ${n} next.`, th: `แตะแพ็กเก็ตหมายเลข ${n} ต่อไป` };
    const values = onValues(n, PACKET_BITS);
    return {
      en: `Find packet ${n} next. Its lit ${values.length > 1 ? "bulbs are" : "bulb is"} ${joinList(values.map(String), "and")}.`,
      th: `หาแพ็กเก็ตหมายเลข ${n} ต่อไป หลอดที่ติดคือ ${values.join(", ")}`,
    };
  }
  return { en: "", th: "" };
}

const PACKET_BITS = [4, 2, 1];

export default function DataLevel({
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
}: LevelShellProps & { entry: DataLevelData }) {
  const voice = useGameVoice(entry.intro);
  const { say, sfx } = voice;
  const [started, setStarted] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [ps, setPs] = useState<PhaseState>(() => initPhase(entry.phases[0]));
  const [results, setResults] = useState<PhaseResult[]>([]);
  const [busy, setBusy] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);
  const [won, setWon] = useState(false);
  const [earnedStars, setEarnedStars] = useState(0);
  const [celebrationKey, setCelebrationKey] = useState(0);
  const tokenRef = useRef(0);

  const phase = entry.phases[phaseIndex];
  const usedFullHint = hintsShown >= entry.hints.length;

  const start = () => {
    unlockAudio();
    setStarted(true);
    say(entry.intro);
  };

  const finish = (all: PhaseResult[]) => {
    const stars = starsFor(usedFullHint, all.every(isOptimal));
    setEarnedStars(stars);
    setWon(true);
    sfx("win");
    setCelebrationKey((k) => k + 1);
    say(entry.win);
    onWin(stars);
  };

  const completePhase = (result: PhaseResult, doneLine: Line) => {
    const all = [...results, result];
    setResults(all);
    setBusy(true);
    say(doneLine);
    const token = ++tokenRef.current;
    setTimeout(() => {
      if (tokenRef.current !== token) return;
      setBusy(false);
      const next = phaseIndex + 1;
      if (next < entry.phases.length) {
        setPhaseIndex(next);
        setPs(initPhase(entry.phases[next]));
        say(entry.phases[next].prompt);
      } else {
        finish(all);
      }
    }, PHASE_PAUSE_MS);
  };

  // ── make: flip cards / switch bulbs ──
  const flip = (i: number) => {
    if (busy || phase.kind !== "make" || ps.kind !== "make") return;
    const on = ps.on.map((v, j) => (j === i ? !v : v));
    const flips = ps.flips + 1;
    sfx(on[i] ? "tap" : "turn");
    setPs({ kind: "make", on, flips });
    const value = bitsValue(phase.bits, on);
    if (value === phase.target) {
      sfx("coin");
      const code = on.map((v) => (v ? "1" : "0")).join("");
      completePhase(
        { kind: "make", flips, optimal: fewestFlips(phase.bits, phase.target) },
        {
          en: `Yes! That's ${phase.target}. In bits it's ${code}.`,
          th: `ใช่แล้ว! นั่นคือ ${phase.target} เขียนเป็นบิตได้ ${code}`,
        },
      );
    }
  };

  // ── read: pick the number ──
  const pick = (choice: number, i: number) => {
    if (busy || phase.kind !== "read" || ps.kind !== "read" || ps.correct !== null) return;
    if (ps.wrongPicks.includes(choice)) return;
    const answer = bitsValue(phase.bits, phase.pattern.map((p) => p === 1));
    if (choice === answer) {
      sfx("coin");
      setPs({ ...ps, correct: choice });
      completePhase(
        { kind: "read", wrong: ps.wrongPicks.length },
        { en: `Correct! The code ${phase.pattern.join("")} means ${answer}.`, th: `ถูกต้อง! รหัส ${phase.pattern.join("")} คือ ${answer}` },
      );
    } else {
      sfx("bump");
      setPs({ ...ps, wrongPicks: [...ps.wrongPicks, choice], shake: { at: i, key: (ps.shake?.key ?? 0) + 1 } });
      say({
        en: `Not ${choice}. Add the numbers above the lit bulbs.`,
        th: `ไม่ใช่ ${choice} ลองบวกเลขที่อยู่เหนือหลอดที่ติดนะ`,
      });
    }
  };

  // ── pixels: colour squares ──
  const tapPixel = (r: number, c: number) => {
    if (busy || phase.kind !== "pixels" || ps.kind !== "pixels") return;
    const target = pictureCells(phase.picture);
    const cells = ps.cells.map((row, i) => (i === r ? row.map((v, j) => (j === c ? !v : v)) : row));
    const wrongNow = cells[r][c] !== target[r][c];
    const mistakes = ps.mistakes + (wrongNow ? 1 : 0);
    sfx(cells[r][c] ? "tap" : "turn");
    setPs({ kind: "pixels", cells, mistakes });
    const done = target.every((row, i) => row.every((v, j) => cells[i][j] === v));
    if (done) {
      sfx("coin");
      completePhase(
        { kind: "pixels", mistakes },
        { en: `You decoded it! It's ${phase.name.en}!`, th: `ถอดรหัสสำเร็จ! เป็น${phase.name.th}!` },
      );
    }
  };

  // ── route: hop the packet ──
  const tapNode = (id: string) => {
    if (busy || phase.kind !== "route" || ps.kind !== "route") return;
    const net = phase.network;
    const here = ps.route[ps.route.length - 1];
    if (id === here) return;
    const name = nodeById(net, id).name;
    const back = ps.route.indexOf(id);
    if (back >= 0) {
      sfx("turn");
      setPs({ kind: "route", route: ps.route.slice(0, back + 1), shake: null });
      say({ en: `Back to ${name.en}.`, th: `ถอยกลับไปที่${name.th}` });
      return;
    }
    const bump = (line: Line) => {
      sfx("bump");
      setPs({ ...ps, shake: { at: id, key: (ps.shake?.key ?? 0) + 1 } });
      say(line);
    };
    if (isLinked(net, here, id) && isBroken(net, here, id)) {
      bump({ en: "Oh no, that cable is broken! Find another way.", th: "แย่แล้ว สายเส้นนั้นขาด! หาทางอื่นนะ" });
      return;
    }
    if (!neighbours(net, here).includes(id)) {
      bump({
        en: `No cable goes there. Pick a stop joined to ${nodeById(net, here).name.en}.`,
        th: `ไม่มีสายไปถึงตรงนั้น เลือกจุดที่ต่อสายกับ${nodeById(net, here).name.th}`,
      });
      return;
    }
    const route = [...ps.route, id];
    sfx("step");
    setPs({ kind: "route", route, shake: null });
    if (id === phase.to) {
      sfx("coin");
      const hops = route.length - 1;
      completePhase(
        { kind: "route", hops, optimal: phase.optimalHops },
        hops <= phase.optimalHops
          ? { en: `Delivered in ${hops} hops. The fastest way!`, th: `ส่งถึงใน ${hops} กระโดด เร็วที่สุดเลย!` }
          : {
              en: `Delivered in ${hops} hops. There's a shorter way, with ${phase.optimalHops}.`,
              th: `ส่งถึงใน ${hops} กระโดด แต่มีทางที่สั้นกว่า ใช้แค่ ${phase.optimalHops}`,
            },
      );
    }
  };

  // ── packets: tap in number order ──
  const tapPacket = (slot: number) => {
    if (busy || phase.kind !== "packets" || ps.kind !== "packets") return;
    const index = phase.arrival[slot];
    if (index < ps.placed) return;
    if (index === ps.placed) {
      const placed = ps.placed + 1;
      sfx(placed === phase.words.length ? "coin" : "step");
      setPs({ ...ps, placed, shake: null });
      if (placed === phase.words.length) {
        completePhase(
          { kind: "packets", wrong: ps.wrong },
          { en: `The message says: ${phase.message.en}`, th: `ข้อความคือ: ${phase.message.th}` },
        );
      }
      return;
    }
    sfx("bump");
    setPs({ ...ps, wrong: ps.wrong + 1, shake: { at: slot, key: (ps.shake?.key ?? 0) + 1 } });
    say({
      en: `That's packet ${index + 1}. We need packet ${ps.placed + 1} first.`,
      th: `นั่นคือแพ็กเก็ตหมายเลข ${index + 1} ต้องหาหมายเลข ${ps.placed + 1} ก่อน`,
    });
  };

  const restartPhase = () => {
    if (busy) return;
    sfx("tap");
    setPs(initPhase(phase));
    say(phase.prompt);
  };

  const showHint = () => {
    const index = Math.min(hintsShown, entry.hints.length - 1);
    setHintsShown(Math.min(hintsShown + 1, entry.hints.length));
    const answer = answerFor(phase, ps);
    const hint = entry.hints[index];
    say({ en: hint.en.replace("{answer}", answer.en), th: hint.th.replace("{answer}", answer.th) });
  };

  const playAgain = () => {
    tokenRef.current += 1;
    setPhaseIndex(0);
    setPs(initPhase(entry.phases[0]));
    setResults([]);
    setBusy(false);
    setHintsShown(0);
    setWon(false);
    say(entry.intro);
  };

  const summary = summarize(results, usedFullHint);
  const canRestart = phase.kind === "make" || phase.kind === "pixels" || phase.kind === "route";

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
        {/* play area */}
        <section className="flex flex-col items-center gap-3">
          <div className="w-full max-w-[640px] rounded-2xl bg-white px-4 py-3 shadow-sm">
            <p className="text-xs font-extrabold uppercase tracking-wide text-purple">
              📋 Task {phaseIndex + 1} of {entry.phases.length} · ภารกิจ
            </p>
            <p className="text-base font-extrabold text-navy">{phase.prompt.en}</p>
            <p className="text-sm text-muted">{phase.prompt.th}</p>
          </div>

          <Counters phase={phase} ps={ps} />

          <div className="w-full max-w-[640px] rounded-[28px] bg-gradient-to-b from-[#F5F3FF] to-[#E4DEFF] px-3 pb-5 pt-4 shadow-[0_10px_30px_rgba(30,39,97,0.18)] sm:px-5">
            {phase.kind === "make" && ps.kind === "make" && (
              <MakeBoard bits={phase.bits} look={phase.look} on={ps.on} onFlip={flip} />
            )}
            {phase.kind === "read" && ps.kind === "read" && (
              <ReadBoard phase={phase} ps={ps} onPick={pick} />
            )}
            {phase.kind === "pixels" && ps.kind === "pixels" && (
              <PixelBoard phase={phase} cells={ps.cells} onTap={tapPixel} />
            )}
            {phase.kind === "route" && ps.kind === "route" && (
              <RouteBoard network={phase.network} to={phase.to} route={ps.route} shake={ps.shake} onTap={tapNode} />
            )}
            {phase.kind === "packets" && ps.kind === "packets" && (
              <PacketBoard phase={phase} ps={ps} onTap={tapPacket} />
            )}
          </div>
        </section>

        {/* side panel */}
        <section className="flex flex-col gap-4">
          <SpeechBubble caption={voice.caption} onListen={voice.listenAgain} />

          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <p className="text-sm font-extrabold text-navy">{howTo(phase).en}</p>
            <p className="text-xs font-semibold text-muted">{howTo(phase).th}</p>
            {canRestart && (
              <button
                type="button"
                onClick={restartPhase}
                disabled={busy}
                className="k-btn k-grey mt-3 w-full px-4 py-1.5 text-sm font-extrabold disabled:opacity-50"
              >
                ↺ Start over · เริ่มใหม่
              </button>
            )}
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
          detail={entry.detail}
          onStart={start}
        />
      )}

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

function howTo(phase: DataPhase): Line {
  switch (phase.kind) {
    case "make":
      return phase.look === "cards"
        ? { en: "Tap a card to turn it over.", th: "แตะการ์ดเพื่อพลิก" }
        : { en: "Tap a bulb to switch it on or off.", th: "แตะหลอดไฟเพื่อเปิดหรือปิด" };
    case "read":
      return { en: "Tap the number the bulbs show.", th: "แตะตัวเลขที่หลอดไฟแสดง" };
    case "pixels":
      return {
        en: "Tap a square to colour it black. Tap again to make it white.",
        th: "แตะช่องเพื่อระบายสีดำ แตะอีกครั้งให้กลับเป็นสีขาว",
      };
    case "route":
      return {
        en: "Tap the next stop along a cable. Tap an earlier stop to go back.",
        th: "แตะจุดถัดไปที่มีสายต่อกัน แตะจุดที่ผ่านมาแล้วเพื่อถอยกลับ",
      };
    case "packets":
      return { en: "Tap the packets in number order.", th: "แตะแพ็กเก็ตเรียงตามหมายเลข" };
  }
}

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full bg-white px-3 py-1 shadow-sm">{children}</span>;
}

function Counters({ phase, ps }: { phase: DataPhase; ps: PhaseState }) {
  return (
    <div className="flex w-full max-w-[640px] flex-wrap items-center justify-between gap-2 text-sm font-bold text-navy">
      {phase.kind === "make" && ps.kind === "make" && (
        <>
          <Chip>🎯 Make · ทำให้ได้: {phase.target}</Chip>
          <Chip>
            {phase.look === "cards" ? "Dots now · จุดตอนนี้" : "Number now · ตอนนี้"}: {bitsValue(phase.bits, ps.on)}
          </Chip>
          <Chip>Flips · พลิก: {ps.flips}</Chip>
        </>
      )}
      {phase.kind === "read" && ps.kind === "read" && <Chip>Wrong picks · เลือกผิด: {ps.wrongPicks.length}</Chip>}
      {phase.kind === "pixels" && ps.kind === "pixels" && <Chip>Mistakes · ระบายผิด: {ps.mistakes}</Chip>}
      {phase.kind === "route" && ps.kind === "route" && (
        <>
          <Chip>Hops · กระโดด: {ps.route.length - 1}</Chip>
          <Chip>Fewest · น้อยสุด: {phase.optimalHops}</Chip>
        </>
      )}
      {phase.kind === "packets" && ps.kind === "packets" && (
        <>
          <Chip>
            📦 Placed · เรียงแล้ว: {ps.placed}/{phase.words.length}
          </Chip>
          <Chip>Wrong · ผิด: {ps.wrong}</Chip>
        </>
      )}
    </div>
  );
}

function MakeBoard({
  bits,
  look,
  on,
  onFlip,
}: {
  bits: number[];
  look: "cards" | "bulbs";
  on: boolean[];
  onFlip: (i: number) => void;
}) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex w-full items-end justify-center gap-2 sm:gap-3">
        {bits.map((b, i) => (
          <div key={b} className="flex min-w-0 max-w-[112px] flex-1 basis-0 flex-col items-center gap-1">
            {look === "bulbs" && <span className="text-lg font-extrabold text-purple">{b}</span>}
            <button
              type="button"
              onClick={() => onFlip(i)}
              aria-pressed={on[i]}
              aria-label={`${look === "cards" ? "Card" : "Bulb"} ${b}, ${on[i] ? "on" : "off"}`}
              className={`relative w-full transition-transform active:scale-95 ${look === "cards" ? "aspect-[5/7]" : "aspect-[5/6]"}`}
            >
              {look === "cards" ? <DotCard value={b} up={on[i]} /> : <Bulb on={on[i]} />}
            </button>
            {look === "cards" && <span className="text-lg font-extrabold text-purple">{b}</span>}
            <span
              className={`rounded-lg px-2 text-base font-extrabold ${on[i] ? "bg-[#FFE066] text-navy" : "bg-white text-muted"}`}
            >
              {on[i] ? 1 : 0}
            </span>
          </div>
        ))}
      </div>
      <p className="text-xs font-bold text-muted">
        Bits · บิต: <span className="font-mono text-base text-navy">{on.map((v) => (v ? "1" : "0")).join(" ")}</span>
      </p>
    </div>
  );
}

function ReadBoard({
  phase,
  ps,
  onPick,
}: {
  phase: Extract<DataPhase, { kind: "read" }>;
  ps: Extract<PhaseState, { kind: "read" }>;
  onPick: (choice: number, i: number) => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex w-full items-end justify-center gap-2 sm:gap-3">
        {phase.bits.map((b, i) => (
          <div key={b} className="flex min-w-0 max-w-[96px] flex-1 basis-0 flex-col items-center gap-1">
            <span className="text-lg font-extrabold text-purple">{b}</span>
            <div className="relative aspect-[5/6] w-full">
              <Bulb on={phase.pattern[i] === 1} />
            </div>
            <span
              className={`rounded-lg px-2 text-base font-extrabold ${phase.pattern[i] ? "bg-[#FFE066] text-navy" : "bg-white text-muted"}`}
            >
              {phase.pattern[i]}
            </span>
          </div>
        ))}
      </div>
      <div className="grid w-full max-w-[440px] grid-cols-2 gap-3">
        {phase.choices.map((c, i) => {
          const wrong = ps.wrongPicks.includes(c);
          const correct = ps.correct === c;
          const shaking = ps.shake !== null && ps.shake.at === i;
          return (
            <button
              key={shaking ? `shake-${ps.shake?.key}` : `c${c}`}
              type="button"
              onClick={() => onPick(c, i)}
              disabled={wrong || ps.correct !== null}
              className={`k-btn ${correct ? "k-green" : wrong ? "k-grey" : "k-blue"} py-3 text-3xl font-extrabold disabled:opacity-60 ${
                shaking ? "robot-bump" : ""
              }`}
            >
              {wrong ? `✕ ${c}` : c}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PixelBoard({
  phase,
  cells,
  onTap,
}: {
  phase: Extract<DataPhase, { kind: "pixels" }>;
  cells: boolean[][];
  onTap: (r: number, c: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wide text-muted">
        <span className="w-[88px] shrink-0 sm:w-[110px]">Code · รหัส</span>
        <span>Picture · ภาพ</span>
      </div>
      {cells.map((row, r) => {
        const rowDone = decodeRow(phase.codes[r]).every((v, j) => row[j] === v);
        return (
          <div key={r} className="flex items-center gap-2">
            <div className="flex w-[88px] shrink-0 flex-wrap items-center gap-0.5 sm:w-[110px]">
              {phase.codes[r].map((n, k) => (
                <span
                  key={k}
                  className={`min-w-[1.3rem] rounded-md px-1 text-center text-sm font-extrabold ${
                    k % 2 === 1 ? "bg-[#1E2761] text-white" : "bg-white text-navy ring-1 ring-[#C3CADB]"
                  }`}
                >
                  {n}
                </span>
              ))}
            </div>
            <div className="grid flex-1 gap-1" style={{ gridTemplateColumns: `repeat(${phase.width}, minmax(0, 1fr))` }}>
              {row.map((black, c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => onTap(r, c)}
                  aria-pressed={black}
                  aria-label={`Row ${r + 1}, square ${c + 1}, ${black ? "black" : "white"}`}
                  className={`aspect-square max-h-[56px] w-full rounded-md border-2 transition-transform active:scale-90 ${
                    black ? "border-[#1E2761] bg-[#1E2761]" : "border-[#C3CADB] bg-white"
                  }`}
                />
              ))}
            </div>
            <span aria-hidden className={`w-5 text-lg ${rowDone ? "text-[#22A05A]" : "text-transparent"}`}>
              ✓
            </span>
          </div>
        );
      })}
    </div>
  );
}

const NODE_EMOJI: Record<string, string> = { home: "🏠", computer: "💻", school: "🏫", library: "📚", grandma: "👵" };

function RouteBoard({
  network,
  to,
  route,
  shake,
  onTap,
}: {
  network: Network;
  to: string;
  route: string[];
  shake: Shake;
  onTap: (id: string) => void;
}) {
  const here = route[route.length - 1];
  const next = neighbours(network, here);
  return (
    <div className="relative aspect-[3/2] w-full">
      <NetworkCables network={network} route={route} />
      {network.nodes.map((n) => {
        const isHere = n.id === here;
        const visited = route.includes(n.id);
        const isGoal = n.id === to;
        const canHop = next.includes(n.id) && !visited;
        const shaking = shake !== null && shake.at === n.id;
        return (
          <div
            key={shaking ? `shake-${shake.key}-${n.id}` : n.id}
            className={`absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center ${shaking ? "robot-bump" : ""}`}
            style={{ left: `${(n.x * 100) / NETWORK_VIEW.width}%`, top: `${(n.y * 100) / NETWORK_VIEW.height}%` }}
          >
            <button
              type="button"
              onClick={() => onTap(n.id)}
              aria-label={`${n.name.en}${isHere ? " (packet is here)" : ""}${isGoal ? " (goal)" : ""}`}
              className={`relative flex h-14 w-14 items-center justify-center rounded-full border-4 bg-white shadow-md transition-transform active:scale-90 sm:h-[72px] sm:w-[72px] ${
                isHere
                  ? "border-[#F5A524] ring-4 ring-[#FFE066]"
                  : isGoal
                    ? "border-[#22A05A]"
                    : visited
                      ? "border-[#F5A524]"
                      : canHop
                        ? "border-[#8B7CF0]"
                        : "border-[#C3CADB]"
              }`}
            >
              {n.kind === "router" ? (
                <span className="h-9 w-9 sm:h-11 sm:w-11">
                  <RouterIcon />
                </span>
              ) : (
                <span className="text-2xl sm:text-3xl" aria-hidden>
                  {NODE_EMOJI[n.kind]}
                </span>
              )}
              {isHere && (
                <span aria-hidden className="float-slow absolute -right-3 -top-3 text-2xl">
                  ✉️
                </span>
              )}
              {isGoal && !isHere && (
                <span aria-hidden className="absolute -right-2 -top-2 text-lg">
                  🎯
                </span>
              )}
            </button>
            <span className="mt-0.5 whitespace-nowrap rounded-full bg-white/90 px-1.5 text-[10px] font-extrabold text-navy sm:text-xs">
              {n.name.en}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function PacketLabel({ n, binary }: { n: number; binary: boolean }) {
  if (!binary) return <span className="text-3xl font-extrabold text-navy">{n}</span>;
  const on = toBits(n, PACKET_BITS);
  return (
    <span className="flex w-full items-end justify-center gap-0.5 px-1">
      {PACKET_BITS.map((b, i) => (
        <span key={b} className="flex min-w-0 flex-1 flex-col items-center">
          <span className="text-[10px] font-extrabold text-purple sm:text-xs">{b}</span>
          <span className="relative aspect-[5/6] w-full max-w-[28px]">
            <Bulb on={on[i]} />
          </span>
        </span>
      ))}
    </span>
  );
}

function PacketBoard({
  phase,
  ps,
  onTap,
}: {
  phase: Extract<DataPhase, { kind: "packets" }>;
  ps: Extract<PhaseState, { kind: "packets" }>;
  onTap: (slot: number) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="mb-1 text-xs font-extrabold uppercase tracking-wide text-purple">📥 Arrived · มาถึงแล้ว</p>
        <div className="flex justify-center gap-2">
          {phase.arrival.map((index, slot) => {
            const placed = index < ps.placed;
            const shaking = ps.shake !== null && ps.shake.at === slot;
            return (
              <button
                key={shaking ? `shake-${ps.shake?.key}` : `p${index}`}
                type="button"
                onClick={() => onTap(slot)}
                disabled={placed}
                aria-label={
                  placed
                    ? `Packet ${index + 1} (placed)`
                    : phase.binaryLabels
                      ? `Packet with code ${toBits(index + 1, PACKET_BITS).map((v) => (v ? "1" : "0")).join("")}`
                      : `Packet ${index + 1}`
                }
                className={`relative flex aspect-square min-w-0 max-w-[96px] flex-1 basis-0 items-center justify-center pt-[22%] transition-transform enabled:active:scale-95 ${
                  placed ? "opacity-35" : ""
                } ${shaking ? "robot-bump" : ""}`}
              >
                <PacketFace tone={placed ? "placed" : shaking ? "wrong" : "waiting"} />
                <span className="relative w-full">
                  <PacketLabel n={index + 1} binary={phase.binaryLabels} />
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <p className="mb-1 text-xs font-extrabold uppercase tracking-wide text-purple">💌 Message · ข้อความ</p>
        <div className="flex flex-wrap justify-center gap-2">
          {phase.words.map((w, i) => (
            <span
              key={w}
              className={`flex min-w-[84px] flex-col items-center rounded-2xl px-2 py-1.5 shadow-sm ${
                i < ps.placed ? "bg-[#D9F8E2]" : "border-2 border-dashed border-[#8B7CF0]/50 bg-white"
              }`}
            >
              <span className="text-[11px] font-extrabold text-purple">#{i + 1}</span>
              <span className={`text-base font-extrabold ${i < ps.placed ? "text-navy" : "text-[#C3CADB]"}`}>
                {i < ps.placed ? w : "?"}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
