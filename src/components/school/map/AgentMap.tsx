"use client";

// Grades 5–6: a mission board on a star map. Each unit is a sector; each topic a mission card with its
// picture, code and status. Pick any open mission; a few wait for the mission they build on.
import Link from "next/link";
import { type Course, TEACHERS } from "@/lib/school/catalog";
import type { CourseContent } from "@/lib/school/types";
import { tx } from "@/lib/i18n";
import type { Language } from "@/types";
import { Rich } from "../shared";
import { type MapModel, type Spot, Stars, TopicPicture, needLabels, spotAria } from "./common";

const code = (s: Spot) => `M-${String(s.index + 1).padStart(2, "0")}`;

export default function AgentMap({ model, course, content, lang, onLocked }: {
  model: MapModel;
  course: Course;
  content: CourseContent;
  lang: Language;
  onLocked: (s: Spot) => void;
}) {
  const color = TEACHERS[course.family].color;
  const all = model.units.flatMap((u) => u.spots);
  const done = all.filter((s) => s.stars > 0).length;
  return (
    <section
      className="relative mt-6 overflow-hidden rounded-[2rem] p-4 text-white shadow-lg sm:p-5"
      style={{
        backgroundColor: "#141a3d",
        backgroundImage:
          "radial-gradient(1.5px 1.5px at 20px 30px,#fff9,transparent),radial-gradient(1px 1px at 80px 120px,#fff8,transparent),radial-gradient(1.5px 1.5px at 150px 60px,#fffa,transparent),radial-gradient(1px 1px at 210px 160px,#fff7,transparent),radial-gradient(ellipse at top right,#3a2f8a66,transparent 60%)",
        backgroundSize: "240px 200px,240px 200px,240px 200px,240px 200px,100% 100%",
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold tracking-wide">🛰️ {tx(lang, "กระดานภารกิจ", "Mission board")}</h2>
        <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold">
          ✅ {done}/{all.length} {tx(lang, "ภารกิจ", "missions")}
        </span>
      </div>
      <p className="mt-1 text-sm font-bold text-white/70">{tx(lang, "เลือกภารกิจไหนก่อนก็ได้ที่เปิดอยู่", "Pick any open mission, in any order.")}</p>

      {model.units.map((u, ui) => {
        const ud = u.spots.filter((s) => s.stars > 0).length;
        return (
          <div key={u.id} className="mt-5">
            <h3 className="flex items-center gap-2 border-b border-white/15 pb-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xl" style={{ background: `${color}55` }} aria-hidden>
                {u.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block text-[11px] font-bold uppercase text-white/60 ${lang === "en" ? "font-mono tracking-[0.2em]" : ""}`}>
                  {tx(lang, `เขต ${ui + 1}`, `Sector ${ui + 1}`)}
                </span>
                <span className="block font-extrabold leading-tight">
                  <Rich text={u.title} lang={content.lang} />
                </span>
              </span>
              <span className="font-mono text-sm font-bold text-white/70">
                {ud}/{u.spots.length}
              </span>
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {u.spots.map((s) => (
                <Mission key={s.id} s={s} color={color} lang={lang} model={model} onLocked={onLocked} />
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}

function Mission({ s, color, lang, model, onLocked }: { s: Spot; color: string; lang: Language; model: MapModel; onLocked: (s: Spot) => void }) {
  const done = s.stars > 0;
  const after = needLabels(s, model);
  const body = (
    <>
      <span className="flex items-start justify-between gap-2">
        <span
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl"
          style={{ background: s.open ? `${color}40` : "#ffffff14", boxShadow: s.open ? `0 0 18px ${color}88` : undefined, filter: s.open ? undefined : "grayscale(0.9)" }}
        >
          <TopicPicture spot={s} className="h-10 w-10 text-3xl" />
        </span>
        <span className="text-right font-mono text-[11px] font-bold text-white/60">
          {code(s)}
          <span className="mt-1 block">
            {!s.open ? (
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-white/80">🔒</span>
            ) : done ? (
              <Stars n={s.stars} size="text-xs" lang={lang} dim />
            ) : s.members ? (
              <span className="rounded-full bg-white/10 px-2 py-0.5">🎟️</span>
            ) : (
              <span className="rounded-full px-2 py-0.5 text-[#141a3d]" style={{ background: s.played ? "#ffd27a" : "#7ef0c4" }}>
                {s.played ? tx(lang, "ลองอีก", "RETRY") : tx(lang, "ใหม่", "NEW")}
              </span>
            )}
          </span>
        </span>
      </span>
      <span className="mt-2 block text-[15px] font-extrabold leading-tight">{s.label}</span>
      {after.length > 0 && (
        <span className={`mt-1 block text-[11px] font-bold leading-tight ${s.open ? "text-white/50" : "text-[#ffd27a]"}`}>
          {tx(lang, "ต่อจาก", "Builds on")} {after.map((n) => `${code(n)} ${n.icon}`).join(", ")}
        </span>
      )}
      {s.suggested && (
        <span className="mt-2 inline-block rounded-full bg-[#ffcc3a] px-2.5 py-0.5 text-[11px] font-extrabold text-[#5c4300]">
          ✨ {tx(lang, "แนะนำต่อไป", "Suggested next")}
        </span>
      )}
    </>
  );
  const cls = `school-anim block min-h-[132px] rounded-2xl border p-3 text-left transition active:scale-[0.98] ${s.open ? "bg-white/[0.07] hover:bg-white/[0.12]" : "bg-white/[0.03] opacity-80"}`;
  const style = {
    borderColor: s.suggested ? "#ffcc3a" : done ? "#ffcc3a66" : "#ffffff26",
    boxShadow: s.suggested ? "0 0 0 2px #ffcc3a, 0 0 22px #ffcc3a66" : undefined,
    animation: s.suggested ? "map-glow 2.2s ease-in-out infinite" : undefined,
  };
  return s.open ? (
    <Link href={s.href} aria-label={spotAria(s, lang)} className={cls} style={style}>
      {body}
    </Link>
  ) : (
    <button type="button" onClick={() => onLocked(s)} aria-label={spotAria(s, lang)} className={cls} style={style}>
      {body}
    </button>
  );
}
