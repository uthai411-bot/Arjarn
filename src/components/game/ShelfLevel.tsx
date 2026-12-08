"use client";

// List Island level: shelf puzzles for list skills (position, add/remove, sort, search).
// A level is a short sequence of phases; each phase is one task on the shelf.

import { useRef, useState } from "react";
import {
  SHELF_ITEMS,
  ShelfItemKey,
  ShelfLevelData,
  ShelfPhase,
  editPlan,
  firstAdjacentInversion,
  isSortedAscending,
  middleIndex,
  sameList,
} from "@/lib/game/listLevels";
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
import { BookFace, CrateFace, FaceTone, ShelfPlank } from "./ShelfArt";

/** How long a "well done" line stays before the next task (or the win screen) appears. */
const PHASE_PAUSE_MS = 1600;
const MAX_SHELF = 8;

type Crate = { uid: string; key: ShelfItemKey };
type NumCrate = { uid: string; value: number };

type PhaseState =
  | { kind: "index"; wrong: number; shakeAt: number | null; shakeKey: number; correctAt: number | null }
  | { kind: "edit"; list: Crate[]; ops: number }
  | { kind: "sort"; list: NumCrate[]; swaps: number; selected: number | null }
  | {
      kind: "search";
      peeked: number[];
      /** Still-possible range, inclusive. Boxes outside it are ruled out (dimmed). */
      lo: number;
      hi: number;
      outOfPeeks: boolean;
      retries: number;
      found: number | null;
    };

type PhaseResult =
  | { kind: "index"; wrong: number }
  | { kind: "edit"; ops: number; optimal: number }
  | { kind: "sort"; swaps: number; optimal: number }
  | { kind: "search"; peeks: number; limit: number; retries: number };

function initPhase(phase: ShelfPhase, retries = 0): PhaseState {
  switch (phase.kind) {
    case "index":
      return { kind: "index", wrong: 0, shakeAt: null, shakeKey: 0, correctAt: null };
    case "edit":
      return { kind: "edit", list: phase.start.map((key, i) => ({ uid: `s${i}-${key}`, key })), ops: 0 };
    case "sort":
      return { kind: "sort", list: phase.values.map((value) => ({ uid: `v${value}`, value })), swaps: 0, selected: null };
    case "search":
      return {
        kind: "search",
        peeked: [],
        lo: 0,
        hi: phase.values.length - 1,
        outOfPeeks: false,
        retries,
        found: null,
      };
  }
}

function isOptimal(r: PhaseResult): boolean {
  switch (r.kind) {
    case "index":
      return r.wrong === 0;
    case "edit":
      return r.ops <= r.optimal;
    case "sort":
      return r.swaps <= r.optimal;
    case "search":
      return r.retries === 0;
  }
}

function tipFor(r: PhaseResult): Line {
  switch (r.kind) {
    case "index":
      return { en: "count from the left, one crate at a time.", th: "นับจากทางซ้ายทีละลัง" };
    case "edit":
      return { en: `it can be done in ${r.optimal} changes.`, th: `ทำได้ใน ${r.optimal} ครั้ง` };
    case "sort":
      return { en: `it can be done in ${r.optimal} swaps.`, th: `สลับ ${r.optimal} ครั้งก็พอ` };
    case "search":
      return {
        en: "peek in the middle every time, and you will never run out.",
        th: "แอบดูตรงกลางทุกครั้ง แล้วจะไม่หมดสิทธิ์",
      };
  }
}

function summarize(results: PhaseResult[], usedFullHint: boolean): { stat: Line; tip?: Line } {
  const en: string[] = [];
  const th: string[] = [];
  const indexResults = results.filter((r) => r.kind === "index");
  if (indexResults.length) {
    const wrong = indexResults.reduce((n, r) => n + r.wrong, 0);
    en.push(`Wrong taps: ${wrong}`);
    th.push(`แตะผิด ${wrong} ครั้ง`);
  }
  for (const r of results) {
    if (r.kind === "edit") {
      en.push(`Changes: ${r.ops} (fewest ${r.optimal})`);
      th.push(`เปลี่ยน ${r.ops} ครั้ง (น้อยสุด ${r.optimal})`);
    } else if (r.kind === "sort") {
      en.push(`Swaps: ${r.swaps} (fewest ${r.optimal})`);
      th.push(`สลับ ${r.swaps} ครั้ง (น้อยสุด ${r.optimal})`);
    } else if (r.kind === "search") {
      en.push(`Peeks: ${r.peeks}/${r.limit}${r.retries ? ` after ${r.retries} retry` : ""}`);
      th.push(`แอบดู ${r.peeks}/${r.limit} ครั้ง${r.retries ? ` (ลองใหม่ ${r.retries} รอบ)` : ""}`);
    }
  }
  const firstMiss = results.find((r) => !isOptimal(r));
  const tip = firstMiss
    ? tipFor(firstMiss)
    : usedFullHint
      ? { en: "try it without the last hint for 3 stars.", th: "ลองไม่ใช้คำใบ้สุดท้ายเพื่อรับ 3 ดาว" }
      : undefined;
  return { stat: { en: en.join(" · "), th: th.join(" · ") }, tip };
}

function joinNames(keys: ShelfItemKey[], lang: "en" | "th"): string {
  const names = keys.map((k) => (lang === "en" ? `the ${SHELF_ITEMS[k].name.en}` : SHELF_ITEMS[k].name.th));
  if (lang === "th") return names.join(" และ ");
  return names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** The live "next step" text that fills "{answer}" in the last hint. */
function answerFor(phase: ShelfPhase, ps: PhaseState): Line {
  if (phase.kind === "index") {
    const item = SHELF_ITEMS[phase.items[phase.ask - 1]];
    return { en: `the ${item.name.en}`, th: `${item.name.th} ${item.emoji}` };
  }
  if (phase.kind === "edit" && ps.kind === "edit") {
    const keys = ps.list.map((c) => c.key);
    const plan = editPlan(keys, phase.target);
    const removeKeys = plan.remove.map((i) => keys[i]);
    const en: string[] = [];
    const th: string[] = [];
    if (removeKeys.length) {
      en.push(`Take out ${joinNames(removeKeys, "en")}`);
      th.push(`เอา${joinNames(removeKeys, "th")}ออก`);
    }
    if (plan.add.length) {
      en.push(`${removeKeys.length ? "then add" : "Add"} ${joinNames(plan.add, "en")} to the end`);
      th.push(`${removeKeys.length ? "แล้ว" : ""}เพิ่ม${joinNames(plan.add, "th")}ต่อท้าย`);
    }
    return { en: `${en.join(", ")}.`, th: th.join(" ") };
  }
  if (phase.kind === "sort" && ps.kind === "sort") {
    const values = ps.list.map((c) => c.value);
    const i = firstAdjacentInversion(values);
    if (i < 0) return { en: "It's already sorted!", th: "เรียงเสร็จแล้ว!" };
    return {
      en: `Swap the ${values[i]} and the ${values[i + 1]}.`,
      th: `สลับเลข ${values[i]} กับเลข ${values[i + 1]}`,
    };
  }
  if (phase.kind === "search" && ps.kind === "search" && phase.unsorted) {
    const next = phase.values.findIndex((_, i) => !ps.peeked.includes(i)) + 1;
    return { en: `Peek at box number ${next}, the next one from the left.`, th: `แอบดูกล่องหมายเลข ${next} กล่องถัดไปจากทางซ้าย` };
  }
  if (phase.kind === "search" && ps.kind === "search") {
    if (ps.outOfPeeks) return { en: "Press Try again, then peek at the middle box.", th: "กดลองใหม่ แล้วแอบดูกล่องตรงกลาง" };
    const mid = middleIndex(ps.lo, ps.hi) + 1;
    return { en: `Peek at box number ${mid}.`, th: `แอบดูกล่องหมายเลข ${mid}` };
  }
  return { en: "", th: "" };
}

export default function ShelfLevel({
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
}: LevelShellProps & { entry: ShelfLevelData }) {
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
  const addCounterRef = useRef(0);

  const phase = entry.phases[phaseIndex];
  const look = entry.look ?? "crate";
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

  // ── index ──
  const tapIndex = (i: number) => {
    if (busy || phase.kind !== "index" || ps.kind !== "index") return;
    const item = SHELF_ITEMS[phase.items[i]];
    if (i + 1 === phase.ask) {
      sfx("coin");
      setPs({ ...ps, correctAt: i });
      completePhase(
        { kind: "index", wrong: ps.wrong },
        {
          en: `Yes! The ${item.name.en} is item number ${phase.ask}.`,
          th: `ใช่แล้ว! ${item.name.th}คือของชิ้นที่ ${phase.ask}`,
        },
      );
    } else {
      sfx("bump");
      setPs({ ...ps, wrong: ps.wrong + 1, shakeAt: i, shakeKey: ps.shakeKey + 1 });
      say({
        en: `That's item number ${i + 1}, the ${item.name.en}. Count again from the left!`,
        th: `นั่นคือของชิ้นที่ ${i + 1} คือ${item.name.th} ลองนับจากทางซ้ายใหม่นะ!`,
      });
    }
  };

  // ── edit ──
  const applyEdit = (list: Crate[], ops: number) => {
    if (phase.kind !== "edit") return;
    setPs({ kind: "edit", list, ops });
    if (sameList(list.map((c) => c.key), phase.target)) {
      sfx("coin");
      completePhase({ kind: "edit", ops, optimal: phase.optimalOps }, { en: "It matches the card!", th: "ตรงกับการ์ดแล้ว!" });
    }
  };

  const removeAt = (i: number) => {
    if (busy || ps.kind !== "edit") return;
    sfx("tap");
    applyEdit(
      ps.list.filter((_, j) => j !== i),
      ps.ops + 1,
    );
  };

  const addItem = (key: ShelfItemKey) => {
    if (busy || ps.kind !== "edit" || ps.list.length >= MAX_SHELF) return;
    sfx("tap");
    addCounterRef.current += 1;
    applyEdit([...ps.list, { uid: `a${addCounterRef.current}-${key}`, key }], ps.ops + 1);
  };

  // ── sort ──
  const tapSort = (i: number) => {
    if (busy || phase.kind !== "sort" || ps.kind !== "sort") return;
    if (ps.selected === null) {
      sfx("tap");
      setPs({ ...ps, selected: i });
      return;
    }
    if (ps.selected === i) {
      setPs({ ...ps, selected: null });
      return;
    }
    if (Math.abs(ps.selected - i) !== 1) {
      sfx("tap");
      setPs({ ...ps, selected: i });
      say({
        en: "Only neighbours can swap. Pick a crate right next to it.",
        th: "สลับได้เฉพาะลังที่อยู่ติดกัน เลือกลังที่อยู่ข้างๆ นะ",
      });
      return;
    }
    const list = [...ps.list];
    const a = Math.min(i, ps.selected);
    [list[a], list[a + 1]] = [list[a + 1], list[a]];
    const swaps = ps.swaps + 1;
    sfx("step");
    setPs({ kind: "sort", list, swaps, selected: null });
    if (isSortedAscending(list.map((c) => c.value))) {
      sfx("coin");
      completePhase({ kind: "sort", swaps, optimal: phase.optimalSwaps }, { en: "All in order!", th: "เรียงครบแล้ว!" });
    }
  };

  // ── search ──
  const peek = (i: number) => {
    if (busy || phase.kind !== "search" || ps.kind !== "search") return;
    if (ps.outOfPeeks || ps.found !== null || i < ps.lo || i > ps.hi || ps.peeked.includes(i)) return;
    const peeked = [...ps.peeked, i];
    const v = phase.values[i];
    const target = phase.target;
    if (v === target) {
      sfx("coin");
      setPs({ ...ps, peeked, found: i });
      completePhase(
        { kind: "search", peeks: peeked.length, limit: phase.peekLimit, retries: ps.retries },
        {
          en: `Found ${v}! It took ${peeked.length} ${peeked.length === 1 ? "peek" : "peeks"}.`,
          th: `เจอเลข ${v} แล้ว! แอบดูไป ${peeked.length} ครั้ง`,
        },
      );
      return;
    }
    if (phase.unsorted) {
      // Linear search: no order, so a peek rules out only that box.
      sfx("turn");
      setPs({ ...ps, peeked });
      say({ en: `${v} is not ${target}. Keep looking!`, th: `${v} ไม่ใช่ ${target} หาต่อไปนะ!` });
      return;
    }
    const lo = v < target ? i + 1 : ps.lo;
    const hi = v > target ? i - 1 : ps.hi;
    if (peeked.length >= phase.peekLimit) {
      sfx("bump");
      setPs({ ...ps, peeked, lo, hi, outOfPeeks: true });
      say({
        en: "Out of peeks! Press Try again, and start in the middle.",
        th: "หมดสิทธิ์แอบดูแล้ว! กดลองใหม่ แล้วเริ่มที่ตรงกลางนะ",
      });
      return;
    }
    sfx("turn");
    setPs({ ...ps, peeked, lo, hi });
    say(
      v < target
        ? { en: `${v} is smaller than ${target}, so look to the right.`, th: `${v} น้อยกว่า ${target} ไปดูทางขวา` }
        : { en: `${v} is bigger than ${target}, so look to the left.`, th: `${v} มากกว่า ${target} ไปดูทางซ้าย` },
    );
  };

  const restartPhase = () => {
    if (busy) return;
    sfx("tap");
    setPs(initPhase(phase, ps.kind === "search" ? ps.retries + (ps.outOfPeeks ? 1 : 0) : 0));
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

          {phase.kind === "edit" && <OrderCard target={phase.target} />}

          <div className="w-full max-w-[640px] rounded-[28px] bg-gradient-to-b from-[#FFF7E6] to-[#FBE3BE] px-3 pb-5 pt-4 shadow-[0_10px_30px_rgba(30,39,97,0.18)] sm:px-5">
            {phase.kind === "index" && ps.kind === "index" && (
              <ItemRow
                keys={phase.items}
                positions={phase.showPositions}
                tone={(i) => (ps.correctAt === i ? "found" : "wood")}
                shake={ps.shakeAt === null ? null : { at: ps.shakeAt, key: ps.shakeKey }}
                onTap={tapIndex}
                label={(k) => SHELF_ITEMS[k].name.en}
              />
            )}

            {phase.kind === "edit" && ps.kind === "edit" && (
              <ItemRow
                keys={ps.list.map((c) => c.key)}
                uids={ps.list.map((c) => c.uid)}
                positions={false}
                removable
                tone={() => "wood"}
                shake={null}
                onTap={removeAt}
                label={(k) => `Take out the ${SHELF_ITEMS[k].name.en}`}
              />
            )}

            {phase.kind === "sort" && ps.kind === "sort" && (
              <SortRow list={ps.list} selected={ps.selected} look={look} onTap={tapSort} />
            )}

            {phase.kind === "search" && ps.kind === "search" && (
              <SearchGrid phase={phase} ps={ps} look={look} onPeek={peek} />
            )}
          </div>
        </section>

        {/* side panel */}
        <section className="flex flex-col gap-4">
          <SpeechBubble caption={voice.caption} onListen={voice.listenAgain} />

          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <p className="text-sm font-extrabold text-navy">{HOW_TO[phase.kind].en}</p>
            <p className="text-xs font-semibold text-muted">{HOW_TO[phase.kind].th}</p>

            {phase.kind === "edit" && ps.kind === "edit" && (
              <div className="mt-3 grid gap-2">
                {phase.addable.map((key) => (
                  <button
                    key={key}
                    type="button"
                    disabled={busy || ps.list.length >= MAX_SHELF}
                    onClick={() => addItem(key)}
                    className="k-btn k-green flex items-center gap-2 px-3 py-1.5 text-left disabled:opacity-50"
                  >
                    <span className="text-2xl" aria-hidden>
                      {SHELF_ITEMS[key].emoji}
                    </span>
                    <span className="leading-tight">
                      <span className="block text-sm font-extrabold">Add {SHELF_ITEMS[key].name.en} to the end</span>
                      <span className="block text-xs font-semibold opacity-90">
                        เพิ่ม{SHELF_ITEMS[key].name.th}ต่อท้าย
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            )}

            {(phase.kind === "edit" || phase.kind === "sort") && (
              <button
                type="button"
                onClick={restartPhase}
                disabled={busy}
                className="k-btn k-grey mt-3 w-full px-4 py-1.5 text-sm font-extrabold disabled:opacity-50"
              >
                ↺ Start over · เริ่มใหม่
              </button>
            )}

            {phase.kind === "search" && ps.kind === "search" && ps.outOfPeeks && (
              <button
                type="button"
                onClick={restartPhase}
                className="k-btn k-orange mt-3 w-full px-4 py-2 text-base font-extrabold"
              >
                ↺ Try again · ลองใหม่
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

const HOW_TO: Record<ShelfPhase["kind"], Line> = {
  index: { en: "Tap a crate to hand it to Bit.", th: "แตะลังเพื่อส่งให้บิต" },
  edit: { en: "Tap a crate to take it out. New crates go on the end.", th: "แตะลังเพื่อเอาออก ลังใหม่จะต่อท้ายแถว" },
  sort: { en: "Tap a crate, then tap its neighbour to swap them.", th: "แตะลังหนึ่งใบ แล้วแตะลังข้างๆ เพื่อสลับกัน" },
  search: { en: "Tap a box to peek inside.", th: "แตะกล่องเพื่อแอบดูข้างใน" },
};

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full bg-white px-3 py-1 shadow-sm">{children}</span>;
}

function Counters({ phase, ps }: { phase: ShelfPhase; ps: PhaseState }) {
  return (
    <div className="flex w-full max-w-[640px] flex-wrap items-center justify-between gap-2 text-sm font-bold text-navy">
      {phase.kind === "index" && ps.kind === "index" && (
        <>
          <Chip>🎯 Item number {phase.ask} · ชิ้นที่ {phase.ask}</Chip>
          <Chip>Wrong taps · แตะผิด: {ps.wrong}</Chip>
        </>
      )}
      {phase.kind === "edit" && ps.kind === "edit" && (
        <>
          <Chip>Changes · เปลี่ยน: {ps.ops}</Chip>
          <Chip>Fewest · น้อยสุด: {phase.optimalOps}</Chip>
        </>
      )}
      {phase.kind === "sort" && ps.kind === "sort" && (
        <>
          <Chip>Swaps · สลับ: {ps.swaps}</Chip>
          <Chip>Fewest · น้อยสุด: {phase.optimalSwaps}</Chip>
        </>
      )}
      {phase.kind === "search" && ps.kind === "search" && (
        <>
          <Chip>🎯 Find · หา: {phase.target}</Chip>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 shadow-sm">
            Peeks · แอบดู
            {Array.from({ length: phase.peekLimit }, (_, i) => (
              <span
                key={i}
                aria-hidden
                className={`h-3.5 w-3.5 rounded-full ${i < ps.peeked.length ? "bg-[#E3E7F1]" : "bg-[#8B7CF0]"}`}
              />
            ))}
            <span className="sr-only">
              {phase.peekLimit - ps.peeked.length} of {phase.peekLimit} left
            </span>
          </span>
        </>
      )}
    </div>
  );
}

function OrderCard({ target }: { target: ShelfItemKey[] }) {
  return (
    <div className="w-full max-w-[640px] rounded-2xl border-2 border-dashed border-[#534AB7]/40 bg-[#F5F3FF] px-4 py-2">
      <p className="text-xs font-extrabold uppercase tracking-wide text-purple">🧾 Order card · การ์ดรายการ</p>
      <div className="mt-1 flex flex-wrap items-center gap-1.5">
        {target.map((key, i) => (
          <span
            key={`${key}-${i}`}
            className="flex items-center gap-1 rounded-xl bg-white px-2 py-1 text-sm font-bold text-navy shadow-sm"
          >
            <span className="text-xs text-purple">{i + 1}.</span>
            <span aria-hidden>{SHELF_ITEMS[key].emoji}</span>
            {SHELF_ITEMS[key].name.en}
          </span>
        ))}
      </div>
    </div>
  );
}

function ItemRow({
  keys,
  uids,
  positions,
  removable,
  tone,
  shake,
  onTap,
  label,
}: {
  keys: ShelfItemKey[];
  uids?: string[];
  positions: boolean;
  removable?: boolean;
  tone: (i: number) => FaceTone;
  shake: { at: number; key: number } | null;
  onTap: (i: number) => void;
  label: (key: ShelfItemKey) => string;
}) {
  return (
    <>
      <div className="flex min-h-[72px] items-end justify-center gap-2 px-1">
        {keys.length === 0 && (
          <p className="self-center text-sm font-semibold text-muted">The shelf is empty · ชั้นว่างเปล่า</p>
        )}
        {keys.map((key, i) => {
          const shaking = shake !== null && shake.at === i;
          return (
            <div
              key={shaking ? `shake-${shake.key}` : (uids?.[i] ?? `c${i}`)}
              className={`flex min-w-0 max-w-[88px] flex-1 basis-0 flex-col items-center gap-1 ${shaking ? "robot-bump" : ""}`}
            >
              <button
                type="button"
                onClick={() => onTap(i)}
                aria-label={label(key)}
                className="relative aspect-square w-full transition-transform active:scale-95"
              >
                <CrateFace tone={tone(i)} />
                <span className="relative flex h-full w-full items-center justify-center pt-[18%] text-[clamp(1.4rem,5vw,2.6rem)]">
                  {SHELF_ITEMS[key].emoji}
                </span>
                {removable && (
                  <span
                    aria-hidden
                    className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#E0457B] text-xs font-bold text-white shadow"
                  >
                    ✕
                  </span>
                )}
              </button>
              {positions && <span className="text-sm font-extrabold text-purple">{i + 1}</span>}
            </div>
          );
        })}
      </div>
      <div className="mt-1">
        <ShelfPlank />
      </div>
    </>
  );
}

function SortRow({
  list,
  selected,
  look,
  onTap,
}: {
  list: NumCrate[];
  selected: number | null;
  look: "crate" | "book";
  onTap: (i: number) => void;
}) {
  const max = Math.max(...list.map((c) => c.value));
  return (
    <>
      <div className="flex h-[200px] items-end justify-center gap-2 px-1 sm:h-[240px]">
        {list.map((c, i) => {
          const isSelected = selected === i;
          const isNeighbour = selected !== null && Math.abs(selected - i) === 1;
          return (
            <button
              key={c.uid}
              type="button"
              onClick={() => onTap(i)}
              aria-label={`${look === "book" ? "Book" : "Crate"} ${c.value}${isSelected ? " (picked)" : ""}`}
              aria-pressed={isSelected}
              style={{ height: `${Math.round(28 + (c.value / max) * 72)}%` }}
              className={`relative min-w-0 max-w-[80px] flex-1 basis-0 rounded-xl transition-transform duration-200 ${
                isSelected ? "-translate-y-3 ring-4 ring-[#FFE066]" : isNeighbour ? "ring-2 ring-[#FFE066]/70" : ""
              }`}
            >
              {look === "book" ? <BookFace value={c.value} /> : <CrateFace tone={isSelected ? "open" : "wood"} />}
              <span
                className={`relative flex h-full items-center justify-center text-xl font-extrabold sm:text-2xl ${
                  look === "book" ? "text-white [text-shadow:0_2px_0_rgba(0,0,0,0.3)]" : "pt-[10%] text-navy"
                }`}
              >
                {c.value}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-1">
        <ShelfPlank />
      </div>
    </>
  );
}

function SearchGrid({
  phase,
  ps,
  look,
  onPeek,
}: {
  phase: Extract<ShelfPhase, { kind: "search" }>;
  ps: Extract<PhaseState, { kind: "search" }>;
  look: "crate" | "book";
  onPeek: (i: number) => void;
}) {
  const cols = Math.min(8, phase.values.length);
  return (
    <>
      <div className="grid gap-2 px-1" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {phase.values.map((v, i) => {
          const isPeeked = ps.peeked.includes(i);
          const isFound = ps.found === i;
          const inRange = i >= ps.lo && i <= ps.hi;
          const canPeek = !isPeeked && inRange && !ps.outOfPeeks && ps.found === null;
          const tone: FaceTone = isFound ? "found" : isPeeked ? "open" : canPeek ? "mystery" : "dim";
          return (
            <div key={i} className="flex min-w-0 flex-col items-center gap-1">
              <button
                type="button"
                onClick={() => onPeek(i)}
                disabled={!canPeek}
                aria-label={`Box ${i + 1}${isPeeked ? `: ${v}` : canPeek ? "" : " (ruled out)"}`}
                className={`relative w-full max-w-[72px] transition-transform enabled:active:scale-95 ${
                  look === "book" ? "aspect-[3/4]" : "aspect-square"
                }`}
              >
                {look === "book" ? <BookFace value={v} tone={isPeeked && !isFound ? undefined : tone} /> : <CrateFace tone={tone} />}
                <span
                  className={`relative flex h-full items-center justify-center text-base font-extrabold sm:text-xl ${
                    tone === "mystery" ? "text-white" : tone === "dim" ? "text-[#9AA3B5]" : look === "book" ? "text-white [text-shadow:0_2px_0_rgba(0,0,0,0.3)]" : "pt-[12%] text-navy"
                  }`}
                >
                  {isPeeked ? v : "?"}
                </span>
              </button>
              <span className="text-[11px] font-extrabold text-muted">#{i + 1}</span>
            </div>
          );
        })}
      </div>
      <div className="mt-1">
        <ShelfPlank />
      </div>
    </>
  );
}
