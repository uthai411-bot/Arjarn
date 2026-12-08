"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { GRADES, gradeHref } from "@/lib/game/grades";
import { EMPTY_PROGRESS, WorldProgress, islandStars, loadWorldProgress } from "@/lib/game/worldProgress";
import { BitAvatar } from "./GameArt";

const TINT = ["#DDF4FF", "#FFF4D6", "#FFE4EC", "#E3F9E5", "#EDE9FE", "#FFEBD9", "#E0F7F4", "#F3E8FF", "#FEF3C7"];

/** Every grade, Grade 4 to Grade 12. All grades are open: each child starts at their own level. */
export default function GradePicker() {
  const [progress, setProgress] = useState<WorldProgress>(EMPTY_PROGRESS);

  useEffect(() => {
    // localStorage isn't available during SSR, so saved progress loads after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProgress(loadWorldProgress());
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#7FD3FA] via-[#BDE7FF] to-[#FFF7E6] pb-12">
      <header className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-4 sm:px-6">
        <Link
          href="/journey"
          aria-label="Back to journey"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl shadow-sm"
        >
          ←
        </Link>
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-purple">Computer Science · วิทยาการคอมพิวเตอร์</p>
          <h1 className="text-2xl font-extrabold leading-tight text-navy">
            Choose your grade <span className="font-semibold text-muted">· เลือกชั้นเรียน</span>
          </h1>
        </div>
      </header>

      <div className="mx-auto flex max-w-5xl items-start gap-3 px-4 sm:px-6">
        <div className="shrink-0 rounded-2xl bg-white p-1 shadow-sm">
          <BitAvatar size={58} />
        </div>
        <div className="bubble-in flex-1 rounded-2xl bg-white p-3 shadow-sm">
          <p className="text-[15px] font-bold leading-snug text-navy">
            From your first robot steps to university-level theory: pick the grade that fits you.
          </p>
          <p className="mt-1 text-sm leading-snug text-muted">
            ตั้งแต่สั่งหุ่นยนต์ก้าวแรกจนถึงทฤษฎีระดับมหาวิทยาลัย เลือกชั้นที่เหมาะกับเราได้เลย
          </p>
        </div>
      </div>

      <ol className="mx-auto mt-6 grid max-w-5xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {GRADES.map((grade, i) => {
          const levels = grade.islands.reduce((n, island) => n + island.levels.length, 0);
          const max = levels * 3;
          const earned = grade.islands.reduce((n, island) => n + islandStars(island, progress.stars), 0);
          const ready = grade.islands.length > 0;
          return (
            <li key={grade.id}>
              <Link
                href={gradeHref(grade.id)}
                aria-label={`Grade ${grade.number}: ${grade.title.en}`}
                className="block h-full rounded-[28px] p-5 shadow-[0_8px_24px_rgba(30,39,97,0.14)] transition hover:-translate-y-1"
                style={{ background: TINT[i % TINT.length] }}
              >
                <div className="flex items-start justify-between">
                  <span className="text-5xl" aria-hidden>
                    {grade.emoji}
                  </span>
                  <span className="rounded-full bg-white/80 px-3 py-0.5 text-sm font-extrabold text-navy">
                    G{grade.number} · {grade.thai} · {grade.age}+
                  </span>
                </div>
                <h2 className="mt-2 text-xl font-extrabold text-navy">{grade.title.en}</h2>
                <p className="text-sm font-semibold text-muted">{grade.title.th}</p>
                <p className="mt-2 text-xs font-semibold text-navy">{grade.focus.en}</p>
                <p className="mt-0.5 text-xs text-muted">{grade.focus.th}</p>
                <div className="mt-3 flex items-center justify-between text-xs font-extrabold text-navy">
                  <span>
                    {ready ? `${grade.islands.length} islands · ${levels} levels` : "🚧 Coming soon · กำลังสร้าง"}
                  </span>
                  {ready && (
                    <span className="text-[#B7791F]">
                      ⭐ {earned}/{max}
                    </span>
                  )}
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
