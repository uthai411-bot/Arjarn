"use client";

import { TEACHERS, findCourse } from "@/lib/school/catalog";
import { type Band, playful } from "@/lib/school/game";
import type { CastMember, StoryLine } from "@/lib/school/types";
import { Rich } from "./shared";

/** Face and display name for a story speaker. */
function speaker(who: string, courseId: string, cast: CastMember[]) {
  const t = TEACHERS[findCourse(courseId)!.family];
  if (who === "teacher") return { face: t.emoji, name: t.name, teacher: true };
  if (who === "narrator") return { face: "📖", name: "", teacher: false };
  const c = cast.find((x) => x.name === who);
  return { face: c?.emoji ?? "🙂", name: who, teacher: false };
}

/**
 * A level's story (hook or ending). Younger bands get comic speech bubbles that pop in one by one;
 * older bands get a plain "case file" card.
 */
export function StoryPanel({ lines, courseId, cast, lang, band, title }: {
  lines: StoryLine[];
  courseId: string;
  cast: CastMember[];
  lang: "en" | "th";
  band: Band;
  title: string;
}) {
  const color = TEACHERS[findCourse(courseId)!.family].color;
  if (!playful(band))
    return (
      <section className="rounded-3xl border-l-8 bg-white p-5 shadow-sm" style={{ borderColor: color }}>
        <p className="text-xs font-extrabold uppercase tracking-wide" style={{ color }}>
          {title}
        </p>
        <div className="mt-2 space-y-2 text-[16px] leading-relaxed text-navy">
          {lines.map((l, i) => {
            const s = speaker(l.who, courseId, cast);
            return (
              <p key={i}>
                {s.name && <span className="font-extrabold">{s.name}: </span>}
                <Rich text={l.text} lang={lang} />
              </p>
            );
          })}
        </div>
      </section>
    );
  const big = band === "little";
  return (
    <section className="rounded-3xl bg-white p-4 shadow-sm sm:p-5">
      <p className="text-xs font-extrabold uppercase tracking-wide" style={{ color }}>
        {title}
      </p>
      <div className="mt-3 space-y-3">
        {lines.map((l, i) => {
          const s = speaker(l.who, courseId, cast);
          const narrator = l.who === "narrator";
          return (
            <div
              key={i}
              className={`school-anim flex items-end gap-3 ${narrator ? "justify-center" : ""}`}
              style={{ animation: `story-in 0.45s ease-out ${i * 0.55}s both` }}
            >
              {!narrator && (
                <span
                  className={`flex shrink-0 items-center justify-center rounded-full ${big ? "h-14 w-14 text-3xl" : "h-11 w-11 text-2xl"}`}
                  style={{ background: s.teacher ? `${color}22` : "#f1f3f9" }}
                  aria-hidden
                >
                  {s.face}
                </span>
              )}
              <div
                className={`rounded-3xl px-4 py-3 leading-snug text-navy ${big ? "text-[19px]" : "text-[16px]"} ${narrator ? "bg-[#fff6dd] italic" : "rounded-bl-md"}`}
                style={narrator ? undefined : { background: s.teacher ? `${color}14` : "#f4f5fa" }}
              >
                {s.name && <p className="text-xs font-extrabold not-italic" style={{ color: s.teacher ? color : "#6b7280" }}>{s.name}</p>}
                <Rich text={l.text} lang={lang} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
