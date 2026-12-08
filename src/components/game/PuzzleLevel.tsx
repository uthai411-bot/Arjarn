"use client";

// Puzzle level: a short run of rounds (pick one / type the answer / put in order).
// Every answer is followed by a one-line explanation, so each round also teaches.

import { useState } from "react";
import { PuzzleLevelData, PuzzleRound, isInputCorrect, shuffledOrder } from "@/lib/game/puzzleLevels";
import type { Line } from "@/lib/game/robotLevels";
import { unlockAudio } from "@/lib/game/sfx";
import { GameHeader, IntroOverlay, LevelShellProps, SpeechBubble, WinOverlay, starsFor, useGameVoice } from "./GameChrome";
import { CodeBox, LearnOverlay } from "./LearnCard";

interface RoundState {
  /** choice: options tried and found wrong. */
  wrongPicks: number[];
  /** order: how many items are placed so far. */
  placed: number;
  /** input: current text. */
  text: string;
  solved: boolean;
  /** 0 = none, 1 = nudge shown, 2 = answer shown. */
  hintLevel: number;
  shakeKey: number;
  shakeAt: number | null;
}

const freshRound = (): RoundState => ({ wrongPicks: [], placed: 0, text: "", solved: false, hintLevel: 0, shakeKey: 0, shakeAt: null });

function answerText(round: PuzzleRound): string {
  if (round.kind === "choice") return round.options[round.answer];
  if (round.kind === "input") return round.answer;
  return round.items.join(" → ");
}

export default function PuzzleLevel({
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
}: LevelShellProps & { entry: PuzzleLevelData }) {
  const voice = useGameVoice(entry.intro);
  const { say, sfx } = voice;
  const [started, setStarted] = useState(false);
  const [showLearn, setShowLearn] = useState(false);
  const [index, setIndex] = useState(0);
  const [rs, setRs] = useState<RoundState>(freshRound);
  const [mistakes, setMistakes] = useState(0);
  const [usedAnswer, setUsedAnswer] = useState(false);
  const [won, setWon] = useState<number | null>(null);
  const [celebrationKey, setCelebrationKey] = useState(0);

  const round = entry.rounds[index];
  const order = round.kind === "order" ? shuffledOrder(round.items.length, entry.id + ":" + index) : [];
  // Options are shown in a fixed shuffled order so the answer's position in the data never gives it away.
  const choiceOrder = round.kind === "choice" ? shuffledOrder(round.options.length, entry.id + ":c" + index) : [];

  const start = () => {
    unlockAudio();
    setStarted(true);
    setShowLearn(true);
    say(entry.intro);
  };

  const wrong = (at: number | null, line: Line) => {
    sfx("bump");
    setMistakes((m) => m + 1);
    setRs((s) => ({ ...s, shakeKey: s.shakeKey + 1, shakeAt: at }));
    say(line);
  };

  const solve = () => {
    sfx("coin");
    setRs((s) => ({ ...s, solved: true }));
    say(round.explain);
  };

  const pick = (i: number) => {
    if (round.kind !== "choice" || rs.solved || rs.wrongPicks.includes(i)) return;
    if (i === round.answer) solve();
    else {
      setRs((s) => ({ ...s, wrongPicks: [...s.wrongPicks, i] }));
      wrong(i, { en: "Not that one. Think again!", th: "ยังไม่ใช่ ลองคิดอีกที!" });
    }
  };

  const submitInput = () => {
    if (round.kind !== "input" || rs.solved || !rs.text.trim()) return;
    if (isInputCorrect(round, rs.text)) solve();
    else wrong(null, { en: "Not quite. Check your working and try again.", th: "ยังไม่ถูก ลองตรวจวิธีคิดแล้วตอบใหม่" });
  };

  const tapItem = (itemIndex: number) => {
    if (round.kind !== "order" || rs.solved || itemIndex < rs.placed) return;
    if (itemIndex === rs.placed) {
      sfx("tap");
      const placed = rs.placed + 1;
      setRs((s) => ({ ...s, placed }));
      if (placed === round.items.length) solve();
    } else {
      wrong(itemIndex, { en: "That one comes later. What comes next?", th: "อันนี้มาทีหลัง แล้วอะไรมาก่อนล่ะ?" });
    }
  };

  const hint = () => {
    if (rs.solved) return;
    sfx("tap");
    if (rs.hintLevel === 0 && round.hint) {
      setRs((s) => ({ ...s, hintLevel: 1 }));
      say(round.hint);
      return;
    }
    setUsedAnswer(true);
    setRs((s) => ({ ...s, hintLevel: 2, ...(round.kind === "input" ? { text: round.answer } : {}) }));
    say({ en: `The answer is: ${answerText(round)}`, th: `คำตอบคือ: ${answerText(round)}` });
  };

  const next = () => {
    sfx("tap");
    if (index + 1 < entry.rounds.length) {
      setIndex(index + 1);
      setRs(freshRound());
      say(entry.rounds[index + 1].prompt);
    } else {
      const stars = starsFor(usedAnswer, mistakes === 0);
      sfx("win");
      say(entry.win);
      setWon(stars);
      setCelebrationKey((k) => k + 1);
      onWin(stars);
    }
  };

  const playAgain = () => {
    setWon(null);
    setIndex(0);
    setRs(freshRound());
    setMistakes(0);
    setUsedAnswer(false);
    say(entry.intro);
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

      <main className="mx-auto grid max-w-6xl gap-5 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section className="flex min-w-0 flex-col gap-3">
          <div className="rounded-2xl bg-white px-4 py-3 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-extrabold uppercase tracking-wide text-purple">
                ❓ Question {index + 1} of {entry.rounds.length} · ข้อ
              </p>
              <button
                type="button"
                onClick={() => setShowLearn(true)}
                className="shrink-0 rounded-full bg-soft px-3 py-1 text-xs font-bold text-purple"
              >
                📘 Lesson · บทเรียน
              </button>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#EEF0F7]">
              <div
                className="h-full rounded-full bg-[#22C55E] transition-all"
                style={{ width: `${((index + (rs.solved ? 1 : 0)) / entry.rounds.length) * 100}%` }}
              />
            </div>
            <p className="mt-3 whitespace-pre-line text-lg font-extrabold text-navy">{round.prompt.en}</p>
            <p className="whitespace-pre-line text-sm text-muted">{round.prompt.th}</p>
          </div>

          {round.code && <CodeBox code={round.code} />}

          {round.table && (
            <div className="overflow-x-auto rounded-2xl bg-white p-3 shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F5F3FF] text-purple">
                  <tr>
                    {round.table.columns.map((c) => (
                      <th key={c} className="px-3 py-1.5 font-extrabold">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {round.table.rows.map((r, i) => (
                    <tr key={i} className="border-t border-[#E3E7F1] text-navy">
                      {r.map((v, j) => (
                        <td key={j} className="px-3 py-1.5">
                          {v}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="rounded-[28px] bg-gradient-to-b from-[#F5F3FF] to-[#E4DEFF] p-4 shadow-[0_10px_30px_rgba(30,39,97,0.18)]">
            {round.kind === "choice" && (
              <div className="grid gap-2 sm:grid-cols-2">
                {choiceOrder.map((i) => {
                  const opt = round.options[i];
                  const isWrong = rs.wrongPicks.includes(i);
                  const isRight = rs.solved && i === round.answer;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => pick(i)}
                      disabled={!started || rs.solved || isWrong}
                      className={`min-h-[52px] rounded-2xl px-4 py-2 text-left font-mono text-sm font-bold shadow-sm transition ${
                        isRight
                          ? "bg-[#22C55E] text-white"
                          : isWrong
                            ? "bg-[#FFE4EC] text-[#BE123C] line-through"
                            : "bg-white text-navy hover:-translate-y-0.5"
                      } ${rs.shakeAt === i ? "shake" : ""}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}

            {round.kind === "input" && (
              <form
                className="flex flex-wrap gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  submitInput();
                }}
              >
                <input
                  key={`in-${index}`}
                  value={rs.text}
                  onChange={(e) => setRs((s) => ({ ...s, text: e.target.value }))}
                  disabled={!started || rs.solved}
                  placeholder={round.placeholder ? `${round.placeholder.en} · ${round.placeholder.th}` : "Your answer · คำตอบ"}
                  aria-label="Your answer"
                  autoComplete="off"
                  spellCheck={false}
                  className={`min-w-0 flex-1 rounded-2xl border-2 border-white bg-white px-4 py-3 font-mono text-lg font-bold text-navy outline-none focus:border-purple ${
                    rs.shakeKey ? "shake" : ""
                  } ${rs.solved ? "bg-[#E3F9E5]" : ""}`}
                />
                <button type="submit" disabled={!started || rs.solved || !rs.text.trim()} className="k-btn k-green px-5 py-2 font-extrabold disabled:opacity-50">
                  ✅ Check
                </button>
              </form>
            )}

            {round.kind === "order" && (
              <div className="space-y-3">
                <ol className="space-y-1.5">
                  {round.items.slice(0, rs.placed).map((item, i) => (
                    <li key={i} className="flex items-center gap-2 rounded-xl bg-[#22C55E] px-3 py-2 font-mono text-sm font-bold text-white">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/30 text-xs">{i + 1}</span>
                      {item}
                    </li>
                  ))}
                </ol>
                {!rs.solved && (
                  <>
                    <p className="text-xs font-bold text-purple">Tap what comes next · แตะสิ่งที่มาต่อไป</p>
                    <div className="flex flex-wrap gap-2">
                      {order
                        .filter((i) => i >= rs.placed)
                        .map((i) => (
                          <button
                            key={`${i}-${rs.shakeAt === i ? rs.shakeKey : 0}`}
                            type="button"
                            onClick={() => tapItem(i)}
                            disabled={!started}
                            className={`rounded-xl bg-white px-3 py-2 font-mono text-sm font-bold text-navy shadow-sm hover:-translate-y-0.5 ${
                              rs.shakeAt === i ? "shake" : ""
                            }`}
                          >
                            {round.items[i]}
                          </button>
                        ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {rs.solved && (
            <div className="bubble-in rounded-2xl bg-white px-4 py-3 shadow-sm">
              <p className="text-xs font-extrabold uppercase tracking-wide text-[#15803D]">✔ Why · ทำไม</p>
              <p className="mt-1 text-sm font-bold text-navy">{round.explain.en}</p>
              <p className="text-sm text-muted">{round.explain.th}</p>
              <button type="button" onClick={next} className="k-btn k-purple mt-3 w-full px-5 py-2 font-extrabold">
                {index + 1 < entry.rounds.length ? "Next question ▶ · ข้อต่อไป" : "Finish ▶ · จบด่าน"}
              </button>
            </div>
          )}
        </section>

        <section className="flex flex-col gap-4">
          <SpeechBubble caption={voice.caption} onListen={voice.listenAgain} />
          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <p className="text-xs font-bold text-muted">
              Mistakes · ตอบผิด: <span className="font-extrabold text-navy">{mistakes}</span>
            </p>
            <button
              type="button"
              onClick={hint}
              disabled={!started || rs.solved || rs.hintLevel >= 2}
              className="k-btn k-yellow mt-3 w-full px-4 py-1.5 text-sm font-extrabold disabled:opacity-50"
            >
              {rs.hintLevel === 0 && round.hint ? "💡 Hint · คำใบ้" : "🔑 Show answer · ดูเฉลย (−1 ⭐)"}
            </button>
          </div>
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
          detail={{ en: `${entry.rounds.length} questions.`, th: `มี ${entry.rounds.length} ข้อ` }}
          onStart={start}
        />
      )}

      {showLearn && started && <LearnOverlay card={entry.learn} onClose={() => setShowLearn(false)} />}

      {won !== null && (
        <WinOverlay
          celebrationKey={celebrationKey}
          earnedStars={won}
          hasNext={hasNext}
          islandTitle={islandTitle}
          lesson={entry.lesson}
          stat={{ en: `Mistakes: ${mistakes}`, th: `ตอบผิด ${mistakes} ครั้ง` }}
          tip={
            usedAnswer
              ? { en: "try again without showing an answer.", th: "ลองใหม่โดยไม่ดูเฉลย" }
              : { en: "get every question right first time for 3 stars.", th: "ตอบถูกทุกข้อในครั้งแรกเพื่อรับ 3 ดาว" }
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
