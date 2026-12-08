"use client";

// Shared game "chrome" used by every island's level component: header, Bit's speech
// bubble, intro and win overlays, narration/sfx state. Each mechanic (robot board,
// shelf puzzle, ...) only draws its own play area and supplies the text.

import Link from "next/link";
import { ReactNode, useRef, useState } from "react";
import type { Line } from "@/lib/game/robotLevels";
import { playSfx } from "@/lib/game/sfx";
import { speakEnglish, stopSpeaking } from "@/lib/game/narrate";
import Celebration from "@/components/mission/Celebration";
import { BitAvatar, StarIcon } from "./GameArt";

/** Props every level component receives from the island player. */
export interface LevelShellProps {
  levelNumber: number;
  totalLevels: number;
  islandTitle: Line;
  skillLabel: Line;
  /** Island progress strip, rendered under the header. */
  levelMap: ReactNode;
  hasNext: boolean;
  /** Where "Next island" leads after the last level; null on the last island. */
  nextIsland: { href: string; title: Line } | null;
  /** World map link (back arrow, island-complete screen). */
  worldHref: string;
  onWin: (stars: number) => void;
  onNext: () => void;
}

/** 3 stars, minus one for needing the last (full-answer) hint, minus one for a non-optimal answer. */
export function starsFor(usedFullHint: boolean, optimal: boolean): number {
  return Math.max(1, 3 - (usedFullHint ? 1 : 0) - (optimal ? 0 : 1));
}

/** Narration + sound state shared by all level components. */
export function useGameVoice(initial: Line) {
  const [caption, setCaption] = useState<Line>(initial);
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(false);

  const say = (line: Line) => {
    setCaption(line);
    speakEnglish(line.en, mutedRef.current);
  };
  const sfx = (kind: Parameters<typeof playSfx>[0]) => playSfx(kind, mutedRef.current);
  const toggleMute = () => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    if (next) stopSpeaking();
  };
  const listenAgain = () => speakEnglish(caption.en, mutedRef.current);

  return { caption, say, sfx, muted, toggleMute, listenAgain };
}

export function DifficultyDots({ value }: { value: number }) {
  return (
    <span className="inline-flex gap-1" aria-label={`Difficulty ${value} of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={`h-2.5 w-2.5 rounded-full ${n <= value ? "bg-[#F97316]" : "bg-[#E3E7F1]"}`} />
      ))}
    </span>
  );
}

export function GameHeader({
  islandTitle,
  title,
  skillLabel,
  difficulty,
  muted,
  onToggleMute,
  worldHref,
}: {
  islandTitle: Line;
  title: Line;
  skillLabel: Line;
  difficulty: number;
  muted: boolean;
  onToggleMute: () => void;
  worldHref: string;
}) {
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
      <div className="flex items-center gap-3">
        <Link
          href={worldHref}
          aria-label="Back to the world map"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-xl shadow-sm"
        >
          ←
        </Link>
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-purple">
            {islandTitle.en} · {islandTitle.th}
          </p>
          <h1 className="text-lg font-extrabold leading-tight text-navy sm:text-xl">
            {title.en} <span className="font-semibold text-muted">· {title.th}</span>
          </h1>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="hidden items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold text-purple shadow-sm sm:inline-flex">
          🧠 {skillLabel.en} · {skillLabel.th}
          <DifficultyDots value={difficulty} />
        </span>
        <span className="rounded-full bg-[#FFE7A3] px-3 py-1 text-xs font-extrabold text-[#8a6d1f]">PROTOTYPE</span>
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? "Turn sound on" : "Turn sound off"}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl shadow-sm"
        >
          {muted ? "🔇" : "🔊"}
        </button>
      </div>
    </header>
  );
}

export function SpeechBubble({ caption, onListen }: { caption: Line; onListen: () => void }) {
  return (
    <div className="flex items-start gap-3">
      <div className="shrink-0 rounded-2xl bg-white p-1 shadow-sm">
        <BitAvatar size={58} />
      </div>
      <div key={caption.en} aria-live="polite" className="bubble-in relative flex-1 rounded-2xl bg-white p-3 shadow-sm">
        <p className="text-[15px] font-bold leading-snug text-navy">{caption.en}</p>
        <p className="mt-1 text-sm leading-snug text-muted">{caption.th}</p>
        <button
          type="button"
          onClick={onListen}
          className="mt-2 rounded-full bg-soft px-3 py-1 text-xs font-bold text-purple"
        >
          🔊 Listen again
        </button>
      </div>
    </div>
  );
}

export function HintButton({
  shown,
  total,
  disabled,
  onClick,
}: {
  shown: number;
  total: number;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="k-btn k-yellow px-4 py-1.5 text-sm font-extrabold disabled:opacity-50"
    >
      💡 Hint {Math.min(shown + 1, total)}/{total} · คำใบ้
    </button>
  );
}

/** The 3-step hint ladder with every hint shown so far (the last one nearly gives the answer). */
export function HintsPanel({
  hints,
  shown,
  disabled,
  onShow,
}: {
  hints: Line[];
  shown: number;
  disabled?: boolean;
  onShow: () => void;
}) {
  return (
    <div className="rounded-3xl bg-white p-4 shadow-sm">
      <button
        type="button"
        onClick={onShow}
        disabled={disabled || shown >= hints.length}
        className="k-btn k-yellow w-full px-4 py-1.5 text-sm font-extrabold disabled:opacity-50"
      >
        💡 Hint {Math.min(shown + 1, hints.length)}/{hints.length} · คำใบ้
      </button>
      {shown > 0 && (
        <ol className="mt-3 space-y-2">
          {hints.slice(0, shown).map((h, i) => (
            <li key={i} className="rounded-xl bg-[#FFF8E1] px-3 py-2 text-xs">
              <p className="whitespace-pre-wrap font-bold text-navy">{h.en}</p>
              <p className="whitespace-pre-wrap text-muted">{h.th}</p>
            </li>
          ))}
        </ol>
      )}
      {shown === hints.length - 1 && (
        <p className="mt-2 text-[11px] text-muted">
          The last hint shows the answer (costs a star). · คำใบ้สุดท้ายเฉลยเลย (เสียดาว 1 ดวง)
        </p>
      )}
    </div>
  );
}

export function IntroOverlay({
  islandTitle,
  levelNumber,
  totalLevels,
  title,
  boss,
  difficulty,
  detail,
  onStart,
}: {
  islandTitle: Line;
  levelNumber: number;
  totalLevels: number;
  title: Line;
  boss?: boolean;
  difficulty: number;
  /** One line about this level's rules, e.g. how many blocks you have. */
  detail: Line;
  onStart: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E2761]/55 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-[32px] bg-white p-6 text-center shadow-2xl">
        <div className="float-slow mx-auto w-fit">
          <BitAvatar size={120} />
        </div>
        <p className="mt-2 text-xs font-extrabold uppercase tracking-wider text-purple">
          {islandTitle.en} · Level {levelNumber} of {totalLevels}
        </p>
        <h2 className="mt-1 text-2xl font-extrabold text-navy">
          {boss && "👑 "}
          {title.en}
        </h2>
        <p className="text-base font-semibold text-muted">{title.th}</p>
        <div className="mt-3 flex items-center justify-center gap-2 text-xs font-bold text-muted">
          Difficulty · ความยาก <DifficultyDots value={difficulty} />
        </div>
        <p className="mt-3 text-sm text-muted">
          {detail.en} Sound on for the story! · {detail.th} เปิดเสียงเพื่อฟังเรื่องราวนะ
        </p>
        <button type="button" onClick={onStart} className="k-btn k-purple mt-5 w-full px-6 py-2.5 text-lg font-extrabold">
          ▶ {levelNumber === 1 ? "Start Adventure · เริ่มผจญภัย" : "Let's go! · ไปกันเลย"}
        </button>
      </div>
    </div>
  );
}

export function WinOverlay({
  celebrationKey,
  earnedStars,
  hasNext,
  islandTitle,
  lesson,
  stat,
  tip,
  nextIsland,
  worldHref,
  onPlayAgain,
  onNext,
}: {
  celebrationKey: number;
  earnedStars: number;
  hasNext: boolean;
  islandTitle: Line;
  lesson: Line;
  /** Island-specific comparison line, e.g. "Without a loop: 6 blocks · You used: 2". */
  stat?: Line;
  /** Shown when fewer than 3 stars were earned. */
  tip?: Line;
  nextIsland: { href: string; title: Line } | null;
  worldHref: string;
  onPlayAgain: () => void;
  onNext: () => void;
}) {
  return (
    <>
      <Celebration celebrationKey={celebrationKey} />
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E2761]/45 p-4">
        <div className="bubble-in w-full max-w-md rounded-[32px] bg-white p-6 text-center shadow-2xl">
          <div className="flex justify-center gap-1">
            {[1, 2, 3].map((n) => (
              <StarIcon key={n} filled={n <= earnedStars} size={56} />
            ))}
          </div>
          <h2 className="mt-2 text-2xl font-extrabold text-navy">{hasNext ? "Level Complete!" : "Island Complete! 🏝️"}</h2>
          <p className="font-semibold text-muted">
            {hasNext ? "ผ่านด่านแล้ว!" : `ผ่าน${islandTitle.th}ครบทุกด่านแล้ว!`}
          </p>
          <div className="mt-4 rounded-2xl bg-[#F5F3FF] p-4 text-left">
            <p className="text-xs font-extrabold uppercase tracking-wide text-purple">What you learned · สิ่งที่ได้เรียนรู้</p>
            <p className="mt-1 text-sm font-bold text-navy">{lesson.en}</p>
            <p className="mt-1 text-sm text-muted">{lesson.th}</p>
            {stat && (
              <p className="mt-2 text-xs font-bold text-purple">
                {stat.en}
                <span className="font-semibold text-muted"> · {stat.th}</span>
              </p>
            )}
            {earnedStars < 3 && tip && (
              <p className="mt-2 text-xs text-muted">
                Tip: {tip.en} · {tip.th}
              </p>
            )}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <button type="button" onClick={onPlayAgain} className="k-btn k-grey px-4 py-1.5 font-extrabold">
              ↺ Play again
            </button>
            {hasNext ? (
              <button type="button" onClick={onNext} className="k-btn k-purple px-4 py-1.5 font-extrabold">
                Next level ▶
              </button>
            ) : nextIsland ? (
              <Link href={nextIsland.href} className="k-btn k-purple px-4 py-1.5 text-center font-extrabold">
                Next island ▶
              </Link>
            ) : (
              <Link href={worldHref} className="k-btn k-purple px-4 py-1.5 text-center font-extrabold">
                World map 🗺️
              </Link>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
