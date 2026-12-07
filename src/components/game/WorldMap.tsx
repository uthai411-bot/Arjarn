"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { islandHref, levelIdOf } from "@/lib/game/world";
import { GRADES_HREF, findGrade } from "@/lib/game/grades";
import {
  EMPTY_PROGRESS,
  WorldProgress,
  isIslandUnlocked,
  islandStars,
  loadWorldProgress,
  saveWorldProgress,
} from "@/lib/game/worldProgress";
import { BitAvatar } from "./GameArt";

const CARD_TINT = ["#DDF4FF", "#FFF4D6", "#FFE4EC", "#E3F9E5", "#EDE9FE", "#FFEBD9", "#E0F7F4", "#F3E8FF"];

export default function WorldMap({ gradeId }: { gradeId: string }) {
  const grade = findGrade(gradeId);
  const islands = grade?.islands ?? [];
  const [progress, setProgress] = useState<WorldProgress>(EMPTY_PROGRESS);

  useEffect(() => {
    // localStorage isn't available during SSR, so saved progress loads after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProgress(loadWorldProgress());
  }, []);

  const total = islands.reduce((sum, island) => sum + island.levels.length * 3, 0);
  const earned = islands.reduce((sum, island) => sum + islandStars(island, progress.stars), 0);

  const toggleUnlockAll = () => {
    const next = { ...progress, unlockAll: !progress.unlockAll };
    setProgress(next);
    saveWorldProgress(next);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#7FD3FA] via-[#BDE7FF] to-[#FFF7E6] pb-12">
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href={GRADES_HREF}
            aria-label="Back to all grades"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl shadow-sm"
          >
            ←
          </Link>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-purple">
              Computer Science · Grade {grade?.number} · {grade?.thai}
            </p>
            <h1 className="text-2xl font-extrabold leading-tight text-navy">
              {grade?.title.en} <span className="font-semibold text-muted">· {grade?.title.th}</span>
            </h1>
          </div>
        </div>
        <span className="rounded-full bg-white px-4 py-1.5 text-sm font-extrabold text-[#B7791F] shadow-sm">
          ⭐ {earned}/{total}
        </span>
      </header>

      <div className="mx-auto flex max-w-5xl items-start gap-3 px-4 sm:px-6">
        <div className="shrink-0 rounded-2xl bg-white p-1 shadow-sm">
          <BitAvatar size={58} />
        </div>
        <div className="bubble-in flex-1 rounded-2xl bg-white p-3 shadow-sm">
          <p className="text-[15px] font-bold leading-snug text-navy">
            Each island teaches one big coding idea. Beat the boss to sail to the next island!
          </p>
          <p className="mt-1 text-sm leading-snug text-muted">
            แต่ละเกาะสอนแนวคิดการเขียนโค้ดหนึ่งเรื่อง ชนะด่านบอสเพื่อล่องเรือไปเกาะถัดไป!
          </p>
        </div>
      </div>

      {islands.length === 0 && (
        <p className="mx-auto mt-8 max-w-5xl rounded-3xl bg-white/80 px-6 py-8 text-center text-lg font-extrabold text-navy">
          🚧 These islands are still being built! · เกาะชั้นนี้กำลังสร้างอยู่นะ
        </p>
      )}

      <ol className="mx-auto mt-6 grid max-w-5xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {islands.map((island, i) => {
          const unlocked = isIslandUnlocked(islands, i, progress);
          const stars = islandStars(island, progress.stars);
          const max = island.levels.length * 3;
          const done = island.levels.filter((_, j) => Boolean(progress.stars[levelIdOf(island, j)])).length;
          const card = (
            <div
              className={`relative h-full rounded-[28px] p-5 shadow-[0_8px_24px_rgba(30,39,97,0.14)] transition ${
                unlocked ? "hover:-translate-y-1" : "opacity-70 grayscale"
              }`}
              style={{ background: CARD_TINT[i % CARD_TINT.length] }}
            >
              <span className="absolute right-4 top-4 rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-extrabold text-navy">
                {i + 1}
              </span>
              <div className={`text-5xl ${unlocked ? "float-slow" : ""}`} aria-hidden>
                {unlocked ? island.emoji : "🔒"}
              </div>
              <h2 className="mt-2 text-xl font-extrabold text-navy">{island.title.en}</h2>
              <p className="text-sm font-semibold text-muted">{island.title.th}</p>
              <p className="mt-2 inline-block rounded-full bg-white/80 px-3 py-0.5 text-xs font-bold text-purple">
                🧠 {island.skill.en} · {island.skill.th}
              </p>
              <div className="mt-4 flex items-center justify-between text-xs font-extrabold text-navy">
                <span>
                  {done}/{island.levels.length} levels · ด่าน
                </span>
                <span className="text-[#B7791F]">
                  ⭐ {stars}/{max}
                </span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/80">
                <div
                  className="h-full rounded-full bg-[#22C55E] transition-all"
                  style={{ width: `${(done / island.levels.length) * 100}%` }}
                />
              </div>
              {!unlocked && (
                <p className="mt-3 text-xs font-bold text-muted">
                  Beat the boss of {islands[i - 1].title.en} · ชนะบอสของ{islands[i - 1].title.th}ก่อน
                </p>
              )}
            </div>
          );
          return (
            <li key={island.id}>
              {unlocked ? (
                <Link href={islandHref(island.id)} aria-label={`${island.title.en}: ${done} of ${island.levels.length} levels`} className="block h-full">
                  {card}
                </Link>
              ) : (
                <div aria-label={`${island.title.en} (locked)`} className="h-full">
                  {card}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <div className="mx-auto mt-8 max-w-5xl px-4 text-center sm:px-6">
        <button
          type="button"
          onClick={toggleUnlockAll}
          className="rounded-full bg-white/80 px-4 py-2 text-xs font-bold text-muted shadow-sm"
        >
          {progress.unlockAll
            ? "🔓 Testing mode on: all islands open · ปิดโหมดทดสอบ"
            : "👨‍👩‍👧 For parents: open all islands to test · ผู้ปกครอง: เปิดทุกเกาะเพื่อทดสอบ"}
        </button>
      </div>
    </div>
  );
}
