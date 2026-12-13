"use client";

import { TEACHERS, findCourse } from "@/lib/school/catalog";
import type { CastMember, StoryLine } from "@/lib/school/types";
import Avatar, { type Face, lookFor } from "./Avatar";
import { Rich } from "./shared";
import Visual from "./Visual";

/** Face for a line: the writer's mood, or a guess from the punctuation. */
export function faceOf(l: { text: string; mood?: Face }): Face {
  if (l.mood) return l.mood;
  if (/\.\.\.|…/.test(l.text)) return "suspense";
  if (/!\s*$/.test(l.text)) return "excited";
  if (/\?\s*$/.test(l.text)) return "curious";
  return "happy";
}

/**
 * A two-character stage: the teacher stands on the left, the student who is talking on the right, and the
 * current line appears in a speech bubble over the speaker. Narration shows as a caption.
 */
export default function Scene({
  lines,
  cur,
  talking,
  courseId,
  cast,
  lang,
}: {
  lines: StoryLine[];
  cur: number;
  talking: boolean;
  courseId: string;
  cast: CastMember[];
  lang: "en" | "th";
}) {
  const t = TEACHERS[findCourse(courseId)!.family];
  const line = lines[cur];
  const students = cast.map((c) => c.name);
  // The student on the right: whoever is talking, or the last student who talked.
  let right = students[0];
  for (let k = cur; k >= 0; k--)
    if (students.includes(lines[k].who)) {
      right = lines[k].who;
      break;
    }
  const rc = cast.find((c) => c.name === right) ?? cast[0];
  const teacherLook = lookFor(t.name, t.emoji, {
    teacher: true,
    color: t.color,
  });
  const studentLook = lookFor(rc?.name ?? "Kid", rc?.emoji ?? "🙂", { girl: rc?.look ? rc.look === "girl" : undefined });
  const who = line.who;
  const leftTalks = who === "teacher";
  const rightTalks = who === right && who !== "teacher" && who !== "narrator";
  const narr = who === "narrator";
  const face = faceOf(line);
  const name = leftTalks ? t.name : who;

  return (
    <div>
      <div
        className="relative h-[330px] overflow-hidden rounded-3xl sm:h-[380px]"
        style={{
          background: `linear-gradient(180deg, ${t.color}26 0%, #eaf4ff 55%, #cfe9c8 55%, #b7dfae 100%)`,
        }}
      >
        {/* blocky ground details */}
        <div
          className="absolute inset-x-0 bottom-0 h-[45%]"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(0,0,0,.04) 1px, transparent 1px)",
            backgroundSize: "28px 100%",
          }}
        />

        {narr && (
          <div
            key={`n${cur}`}
            className="school-anim absolute inset-x-3 top-3 z-20 rounded-2xl bg-[#1f2a44]/90 px-4 py-3 text-center text-[16px] italic leading-snug text-white shadow-lg sm:text-[17px]"
            style={{ animation: "story-in 0.35s ease-out both" }}
          >
            <Rich text={line.text} lang={lang} />
          </div>
        )}

        {!narr && (
          <div
            key={`b${cur}`}
            className={`school-anim absolute top-3 z-20 w-[72%] rounded-3xl bg-white px-4 py-3 text-[17px] font-semibold leading-snug text-navy shadow-lg sm:text-[19px] ${leftTalks ? "left-3" : "right-3"}`}
            style={{
              animation: "story-in 0.3s ease-out both",
              border: `3px solid ${leftTalks ? t.color : "#c7cbe0"}`,
            }}
          >
            <p
              className="text-sm font-extrabold uppercase tracking-wide sm:text-base"
              style={{ color: leftTalks ? t.color : "#4b5563" }}
            >
              {name}
            </p>
            <Rich text={line.text} lang={lang} />
            {/* bubble tail */}
            <span
              className={`absolute -bottom-3 h-5 w-5 rotate-45 bg-white ${leftTalks ? "left-10" : "right-10"}`}
              style={{
                borderRight: `3px solid ${leftTalks ? t.color : "#c7cbe0"}`,
                borderBottom: `3px solid ${leftTalks ? t.color : "#c7cbe0"}`,
              }}
            />
          </div>
        )}

        <div
          className={`absolute bottom-1 left-3 flex h-[64%] flex-col items-center transition-all duration-300 ${leftTalks || narr ? "" : "scale-95 opacity-80"}`}
        >
          <Avatar
            look={teacherLook}
            face={leftTalks ? face : "happy"}
            talking={leftTalks && talking}
            className="h-[calc(100%-28px)] w-auto"
          />
          <p
            className="rounded-full bg-white/85 px-2.5 text-center text-sm font-extrabold leading-6 shadow-sm sm:text-base"
            style={{ color: t.color }}
          >
            {t.name}
          </p>
        </div>
        <div
          key={right}
          className={`school-anim absolute bottom-1 right-3 flex h-[64%] flex-col items-center transition-all duration-300 ${rightTalks || narr ? "" : "scale-95 opacity-80"}`}
          style={{ animation: "story-in 0.35s ease-out both" }}
        >
          <Avatar
            look={studentLook}
            face={rightTalks ? face : leftTalks ? "curious" : "happy"}
            talking={rightTalks && talking}
            flip
            className="h-[calc(100%-28px)] w-auto"
          />
          <p className="rounded-full bg-white/85 px-2.5 text-center text-sm font-extrabold leading-6 text-navy shadow-sm sm:text-base">
            {right}
          </p>
        </div>
      </div>
      {line.show && <Visual v={line.show} lang={lang} color={t.color} />}
    </div>
  );
}
