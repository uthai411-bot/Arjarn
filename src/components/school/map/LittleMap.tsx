"use client";

// Grades 1–2: a picture-book island path. Big picture bubbles (about four on a tablet screen), a gentle
// winding trail, and the subject teacher as a friendly guide who suggests one but lets the child pick.
import Link from "next/link";
import { type Course, TEACHERS, teacherName } from "@/lib/school/catalog";
import type { CourseContent } from "@/lib/school/types";
import { tx } from "@/lib/i18n";
import type { Language } from "@/types";
import Avatar, { lookFor } from "../Avatar";
import { Rich } from "../shared";
import { type MapModel, type Spot, Stars, TopicPicture, spotAria } from "./common";

// x positions (% of the island width) for the winding trail
const XS = [24, 62, 76, 38];
const ROW = 176;
const BUBBLE = 116;

export default function LittleMap({ model, course, content, lang, onLocked }: {
  model: MapModel;
  course: Course;
  content: CourseContent;
  lang: Language;
  onLocked: (s: Spot) => void;
}) {
  const t = TEACHERS[course.family];
  const look = lookFor(t.name, t.emoji, { teacher: true, color: t.color });
  const sug = model.suggested;
  return (
    <>
      <div className="mt-5 flex items-end gap-3">
        <div className="school-anim h-24 w-20 shrink-0" style={{ animation: "map-bob 2.6s ease-in-out infinite" }}>
          <Avatar look={look} className="h-full w-full" />
        </div>
        <div className="relative mb-3 flex-1 rounded-3xl bg-white px-4 py-3 shadow-sm">
          <span className="absolute -left-2 bottom-4 h-4 w-4 rotate-45 bg-white" aria-hidden />
          <p className="font-extrabold text-navy">
            {tx(lang, `${teacherName(t, lang)}: แตะรูปไหนก็ได้ที่อยากรู้เลย!`, `${teacherName(t, lang)}: Tap any picture you're curious about!`)}
          </p>
          {sug && (
            <Link href={sug.href} className="mt-1 inline-flex min-h-10 items-center gap-2 font-bold" style={{ color: t.color }}>
              {tx(lang, "หรือลองอันนี้ไหม", "Or how about")} <TopicPicture spot={sug} className="text-xl" /> {sug.label}?
            </Link>
          )}
        </div>
      </div>

      {model.units.map((u, ui) => {
        const height = u.spots.length * ROW + 30;
        const pts = u.spots.map((s, k) => ({ x: XS[(s.index + ui) % XS.length], y: 88 + k * ROW }));
        const path = pts.map((p, k) => (k ? `S ${(pts[k - 1].x + p.x) / 2} ${p.y - ROW / 2} ${p.x} ${p.y}` : `M ${p.x} ${p.y}`)).join(" ");
        return (
          <section key={u.id} className="relative mt-6 overflow-hidden rounded-[2.5rem] shadow-sm" style={{ background: "linear-gradient(#bfe7ff 0%, #e4f6ff 30%, #d9f5c9 70%, #bde9a4 100%)" }}>
            {/* scenery */}
            <span className="pointer-events-none absolute left-4 top-16 text-4xl opacity-70" aria-hidden>☁️</span>
            <span className="pointer-events-none absolute right-6 top-28 text-3xl opacity-60" aria-hidden>☁️</span>
            <span className="pointer-events-none absolute bottom-6 left-5 text-3xl opacity-70" aria-hidden>🌷</span>
            <span className="pointer-events-none absolute bottom-10 right-5 text-3xl opacity-70" aria-hidden>🌳</span>
            <h2 className="relative mx-4 mt-4 flex items-center gap-3 rounded-full bg-white/90 px-4 py-2 text-lg font-extrabold text-navy shadow-sm">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-2xl" style={{ background: `${t.color}26` }} aria-hidden>
                {u.icon}
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-bold uppercase tracking-wide" style={{ color: t.color }}>
                  {tx(lang, `เกาะที่ ${ui + 1}`, `Island ${ui + 1}`)}
                </span>
                <Rich text={u.title} lang={content.lang} />
              </span>
            </h2>
            <div className="relative mx-auto w-full max-w-[460px]" style={{ height }}>
              <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden>
                <path d={path} fill="none" stroke="#fff8e1" strokeWidth="22" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                <path d={path} fill="none" stroke="#e9c97a" strokeWidth="5" strokeDasharray="2 16" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
              {u.spots.map((s, k) => (
                <Bubble key={s.id} s={s} x={pts[k].x} y={pts[k].y} color={t.color} lang={lang} onLocked={onLocked} />
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}

function Bubble({ s, x, y, color, lang, onLocked }: { s: Spot; x: number; y: number; color: string; lang: Language; onLocked: (s: Spot) => void }) {
  const done = s.stars > 0;
  const face = (
    <>
      <span
        className="school-anim relative flex items-center justify-center rounded-full bg-white shadow-lg"
        style={{
          width: BUBBLE,
          height: BUBBLE,
          boxShadow: s.suggested ? `0 0 0 6px #ffcc3a, 0 8px 18px ${color}55` : `0 0 0 6px ${done ? "#ffcc3a" : s.open ? color : "#d5d9e4"}, 0 6px 14px rgb(0 0 0 / 0.12)`,
          animation: s.suggested ? "level-pulse 1.8s ease-in-out infinite" : undefined,
          filter: s.open ? undefined : "grayscale(0.85)",
          opacity: s.open ? 1 : 0.75,
        }}
      >
        <TopicPicture spot={s} className="h-16 w-16 text-6xl" />
        {!s.open && (
          <span className="absolute -right-1 -top-1 flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg shadow" aria-hidden>
            🔒
          </span>
        )}
        {s.members && s.open && (
          <span className="absolute -right-1 -top-1 flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg shadow" aria-hidden>
            🎟️
          </span>
        )}
        {s.suggested && (
          <span className="absolute -top-8 whitespace-nowrap rounded-full bg-[#ffcc3a] px-3 py-1 text-sm font-extrabold text-[#5c4300] shadow">
            {tx(lang, "ลองอันนี้ไหม?", "Try me!")}
          </span>
        )}
      </span>
      <span className="mt-2 block w-40 text-center">
        {s.played && <Stars n={s.stars} size="text-base" lang={lang} />}
        <span className="line-clamp-2 block text-base font-extrabold leading-tight text-navy drop-shadow-[0_1px_0_white]">{s.label}</span>
      </span>
    </>
  );
  const cls = "absolute flex -translate-x-1/2 flex-col items-center active:scale-95";
  const style = { left: `clamp(82px, ${x}%, calc(100% - 82px))`, top: y - BUBBLE / 2 };
  return s.open ? (
    <Link href={s.href} aria-label={spotAria(s, lang)} className={cls} style={style}>
      {face}
    </Link>
  ) : (
    <button type="button" onClick={() => onLocked(s)} aria-label={spotAria(s, lang)} className={cls} style={style}>
      {face}
    </button>
  );
}
