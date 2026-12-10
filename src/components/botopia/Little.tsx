"use client";

// Little Bots mode (ages 6-8) on the level screen: read-aloud, number dots, picture feedback for a
// failed run, the picture AI card and a bigger confetti celebration. Levels opt in with `little: true`.

import { useEffect } from "react";
import type { BotLevel } from "@/lib/botopia/levels";
import { pic } from "@/lib/botopia/little";
import { type FailReason, failMessage } from "@/lib/botopia/sim";
import { sfx } from "@/lib/botopia/sound";
import { sayAloud, stopVoice } from "@/lib/botopia/voice";
import { Modal } from "./ui";

/** Reads the mission when it shows, each new hint, the AI card and its question; stops on leaving. */
export function useLittleVoice(level: BotLevel, intro: boolean, hints: number, flow: string | null) {
  const little = !!level.little;
  useEffect(() => {
    if (little && intro) sayAloud(level.mission);
  }, [little, intro, level.mission]);
  useEffect(() => {
    if (little && hints > 0) sayAloud(level.hints[hints - 1]);
  }, [little, hints, level.hints]);
  useEffect(() => {
    if (!little) return;
    if (flow === "card") sayAloud(`${level.ai.title}. ${level.ai.body}`);
    if (flow === "quiz") sayAloud(quizWords(level));
  }, [little, flow, level]);
  useEffect(() => () => stopVoice(), []);
}

const quizWords = (level: BotLevel) => `${level.ai.question} ${level.ai.options.map((o) => pic(o).word).join(", or ")}?`;

/** The big "hear it again" button. */
export function HearButton({ text, label = "Hear it again" }: { text: string; label?: string }) {
  return (
    <button
      type="button"
      onClick={() => sayAloud(text)}
      className="flex min-h-12 items-center gap-2 rounded-2xl bg-[#e8f4ff] px-4 text-base font-extrabold text-[#0b5f86] shadow-[0_3px_0_#b8d8ef] active:translate-y-0.5"
      aria-label={`${label}: read it aloud`}
    >
      <span className="text-2xl" aria-hidden>
        🔊
      </span>
      {label}
    </button>
  );
}

/** A number as dots, five to a row like a ten-frame (numbers up to 10 for little children). */
export function Dots({ n, max = n, color = "#ffffff", empty = "rgba(255,255,255,.35)", size = 9 }: { n: number; max?: number; color?: string; empty?: string; size?: number }) {
  const total = Math.max(n, max);
  return (
    <span className="inline-grid grid-cols-5 gap-[3px]" role="img" aria-label={`${n}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className="rounded-full" style={{ width: size, height: size, background: i < n ? color : empty }} />
      ))}
    </span>
  );
}

const FAIL_PIC: Record<FailReason, [string, string]> = {
  fall: ["💦", "Splash! Nano fell in the water."],
  counter: ["🔢", "Count again! The number is not right."],
  tree: ["🌳", "Bonk! A tree is in the way."],
  wall: ["🧱", "Bonk! A wall is in the way."],
  rock: ["🪨", "A rock is in the way. Mine it!"],
  high: ["⬆️", "Too high! Nano needs to jump."],
  dark: ["🌙", "Stay on the glowing path."],
  nodig: ["⛏️", "No rock there! Mine only when a rock is in front."],
  noflag: ["🚩", "Nano stopped before the flag."],
  gears: ["⚙️", "Get every gear first."],
  empty: ["🧩", "Add some blocks first!"],
  loop: ["🔁", "The loop never stops!"],
  output: ["💬", "Nano said the wrong thing."],
  error: ["🤔", "Something went wrong."],
};

/** A failed run, in pictures and a few words (read aloud). Never a punishment: just a clue. */
export function LittleFail({ msg }: { msg: string }) {
  const reason = (Object.keys(FAIL_PIC) as FailReason[]).find((r) => msg.endsWith(failMessage(r)));
  const map = /^(Map|Robot) \d+/.exec(msg)?.[0];
  const [icon, text] = reason ? FAIL_PIC[reason] : ["🤔", msg];
  const said = `${map ? `${map}. ` : ""}${text} Let's try again!`;
  useEffect(() => sayAloud(said), [said]);
  return (
    <div className="flex items-center gap-3 rounded-2xl border-4 border-[#ffb020] bg-[#fff8e6] p-3" role="status">
      <span className="text-5xl leading-none" aria-hidden>
        {icon}
      </span>
      <div className="flex-1 text-lg font-extrabold text-[#7a4b00]">
        {map && <span className="mr-1 rounded-lg bg-white px-1.5">{map}</span>}
        {text}
        <span className="block text-sm text-[#9a6b00]">Try again! 👣 Step shows one block at a time.</span>
      </div>
      <button type="button" onClick={() => sayAloud(said)} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl shadow" aria-label="Hear it again">
        🔊
      </button>
    </div>
  );
}

/** Falling confetti over the whole screen (plays once each time it mounts). */
export function Confetti() {
  const cols = ["#ff4d4d", "#ffd23f", "#43e97b", "#3fd3e6", "#b36bff", "#ff8a1f"];
  return (
    <div className="pointer-events-none absolute inset-0 z-[55] overflow-hidden" aria-hidden>
      {Array.from({ length: 48 }, (_, i) => (
        <span
          key={i}
          className="celebration-piece rounded-sm"
          style={{
            left: `${(i * 37) % 100}%`,
            width: 8 + (i % 3) * 4,
            height: 12 + (i % 4) * 3,
            background: cols[i % cols.length],
            animationDuration: `${1.8 + ((i * 7) % 10) / 8}s`,
            animationDelay: `${((i * 13) % 10) / 12}s`,
          }}
        />
      ))}
    </div>
  );
}

/** The AI card and its picture question for little levels (replaces the reading-heavy modals). */
export function LittleAiFlow({
  level,
  flow,
  lab,
  pick,
  onAnswer,
  onQuiz,
  onFinish,
}: {
  level: BotLevel;
  flow: "card" | "quiz";
  lab: boolean;
  pick: number | null;
  onAnswer: (i: number) => void;
  onQuiz: () => void;
  onFinish: () => void;
}) {
  const ai = level.ai;
  const opinion = ai.answer === -1;
  useEffect(() => {
    if (flow === "card") window.setTimeout(() => sfx("badge"), 250);
  }, [flow]);
  const right = pick !== null && (opinion || pick === ai.answer);
  const after = pick === null ? "" : `${opinion ? "" : right ? "Yes! " : "Good try! "}${opinion ? (ai.whyEach?.[pick] ?? ai.why) : ai.why}`;
  useEffect(() => {
    if (after) sayAloud(after);
  }, [after]);

  if (flow === "card")
    return (
      <Modal label="Level complete">
        <div className="text-center">
          <div className="text-6xl" aria-hidden>
            🎉🤖🎉
          </div>
          <h2 className="mt-1 text-3xl font-extrabold text-[#1d2a36]">{lab ? "Nano learned it!" : "Nano made it!"}</h2>
        </div>
        <div className="mt-3 rounded-2xl bg-gradient-to-br from-[#e8fbff] to-[#f0ebff] p-4">
          <h3 className="text-xl font-extrabold text-[#1d2a36]">💡 {ai.title}</h3>
          <p className="mt-1 text-lg font-bold text-[#1d2a36]">{ai.body}</p>
          <div className="mt-2">
            <HearButton text={`${ai.title}. ${ai.body}`} />
          </div>
        </div>
        <button type="button" onClick={onQuiz} className="mt-4 w-full rounded-2xl bg-[#7c4dff] py-4 text-xl font-extrabold text-white shadow-[0_4px_0_#5530c4]">
          ❓ Nano&apos;s question →
        </button>
      </Modal>
    );

  return (
    <Modal label="AI question">
      <h2 className="pr-2 text-2xl font-extrabold text-[#1d2a36]">{ai.question}</h2>
      <div className="mt-2">
        <HearButton text={quizWords(level)} />
      </div>
      <div className={`mt-3 grid gap-3 ${ai.options.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
        {ai.options.map((o, i) => {
          const { icon, word } = pic(o);
          const state = pick === null ? "" : opinion ? (i === pick ? "right" : "") : i === ai.answer ? "right" : i === pick ? "wrong" : "";
          return (
            <button
              key={i}
              type="button"
              disabled={pick !== null}
              onClick={() => onAnswer(i)}
              className={`flex min-h-28 flex-col items-center justify-center gap-1 rounded-3xl border-4 p-2 font-extrabold text-[#1d2a36] ${
                state === "right" ? "border-[#43c463] bg-[#e7f7ea]" : state === "wrong" ? "border-[#ffb020] bg-[#fff8e6]" : "border-[#e3e9ef] bg-white active:scale-95"
              }`}
            >
              <span className="text-5xl leading-none" aria-hidden>
                {icon || "❔"}
              </span>
              <span className="text-base leading-tight">{word}</span>
            </button>
          );
        })}
      </div>
      {pick !== null && (
        <>
          <p className={`mt-3 text-lg font-extrabold ${right ? "text-[#2c8c45]" : "text-[#9a6b00]"}`}>
            {right ? "✅ " : "💛 "}
            {after}
          </p>
          <button type="button" onClick={onFinish} className="mt-3 w-full rounded-2xl bg-[#ff8a1f] py-4 text-xl font-extrabold text-white shadow-[0_4px_0_#c0620c]">
            ⭐ My stars →
          </button>
        </>
      )}
    </Modal>
  );
}
