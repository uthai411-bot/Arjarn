"use client";

import Link from "next/link";
import { useState } from "react";
import { topicHref } from "@/lib/school/catalog";
import { type Band, levelOpen, playful, stars } from "@/lib/school/game";
import type { TopicResult } from "@/lib/school/progress";
import type { CourseContent } from "@/lib/school/types";
import { Rich } from "./shared";
import { tx } from "@/lib/i18n";
import type { Language } from "@/types";

// Zig-zag offsets (px from centre) for the winding path of levels.
const OFFSET = [0, 70, 100, 70, 0, -70, -100, -70];
const ROW = 134;

function Stars({ n, size = "text-sm", lang }: { n: number; size?: string; lang: Language }) {
  return (
    <span className={`${size} leading-none tracking-tight`} aria-label={tx(lang, `${n} จาก 3 ดาว`, `${n} of 3 stars`)}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={i < n ? undefined : { filter: "grayscale(1) opacity(0.3)" }}>
          ⭐
        </span>
      ))}
    </span>
  );
}

/** Course map: a winding path of levels per unit (younger bands) or a clean topic list (older bands). */
/** `uiLang` (the child's language) drives the chrome; unit and topic titles keep content.lang. */
export default function LevelMap({ uiLang, courseId, content, results, band, color }: {
  uiLang: Language;
  courseId: string;
  content: CourseContent;
  results: Record<string, TopicResult>;
  band: Band;
  color: string;
}) {
  const [hint, setHint] = useState<string | null>(null);
  const th = uiLang === "th";
  const all = content.units.flatMap((u) => u.topics);
  const ids = all.map((x) => x.id);
  const current = all.findIndex((x, i) => levelOpen(band, ids, i, results) && stars(results[x.id]) === 0);

  if (!playful(band))
    return (
      <>
        {content.units.map((u, ui) => (
          <section key={u.id} className="mt-5">
            <h2 className="px-1 text-lg font-extrabold text-navy">
              <span className="text-muted">{th ? "หน่วยที่" : "Unit"} {ui + 1} · </span>
              <Rich text={u.title} lang={content.lang} />
            </h2>
            <ol className="mt-2 space-y-2">
              {u.topics.map((x) => {
                const n = stars(results[x.id]);
                return (
                  <li key={x.id}>
                    <Link href={topicHref(courseId, x.id)} className="flex min-h-16 items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-sm active:scale-[0.99]">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-extrabold" style={n ? { background: color, color: "white" } : { background: `${color}1f`, color }} aria-hidden>
                        {n ? "✓" : ids.indexOf(x.id) + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold text-navy">
                          <Rich text={x.title} lang={content.lang} />
                        </span>
                        {x.quest && <span className="block truncate text-xs font-bold text-muted">{x.quest}</span>}
                      </span>
                      {results[x.id] && <Stars n={n} size="text-xs" lang={uiLang} />}
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </>
    );

  return (
    <>
      {content.units.map((u, ui) => {
        const height = u.topics.length * ROW + 40;
        const pts = u.topics.map((_, k) => {
          const g = ids.indexOf(u.topics[k].id);
          return { x: 160 + OFFSET[g % OFFSET.length], y: 50 + k * ROW };
        });
        return (
          <section key={u.id} className="mt-6 rounded-3xl bg-white/70 p-4 shadow-sm">
            <h2 className="rounded-2xl px-4 py-2 text-center text-lg font-extrabold text-white" style={{ background: color }}>
              {th ? "โลกที่" : "World"} {ui + 1} · <Rich text={u.title} lang={content.lang} />
            </h2>
            <div className="relative mx-auto mt-2 w-[320px] max-w-full" style={{ height }}>
              <svg className="absolute inset-0" width="320" height={height} aria-hidden>
                <polyline points={pts.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke={`${color}55`} strokeWidth="6" strokeDasharray="2 14" strokeLinecap="round" />
              </svg>
              {u.topics.map((x, k) => {
                const g = ids.indexOf(x.id);
                const open = levelOpen(band, ids, g, results);
                const n = stars(results[x.id]);
                const now = g === current;
                const size = now ? 84 : 68;
                const p = pts[k];
                const face = n ? "✓" : open ? String(g + 1) : "🔒";
                const style = {
                  left: p.x - size / 2,
                  top: p.y - size / 2,
                  width: size,
                  height: size,
                  background: open ? (n || now ? color : "white") : "#e6e8ef",
                  color: open ? (n || now ? "white" : color) : "#9aa1b2",
                  animation: now ? "level-pulse 1.8s ease-in-out infinite" : undefined,
                } as const;
                const label = (
                  <span className="absolute left-1/2 top-full mt-1 w-40 -translate-x-1/2 text-center">
                    {results[x.id] && <Stars n={n} lang={uiLang} />}
                    <span className="block truncate text-xs font-extrabold text-navy">{x.quest ?? ""}</span>
                  </span>
                );
                return open ? (
                  <Link key={x.id} href={topicHref(courseId, x.id)} aria-label={`${tx(uiLang, "ด่าน", "Level")} ${g + 1}${x.quest ? `: ${x.quest}` : ""}`} className="school-anim absolute flex items-center justify-center rounded-full text-2xl font-extrabold shadow-md ring-4 ring-white active:scale-95" style={style}>
                    {face}
                    {now && <span className="absolute -top-7 rounded-full bg-[#ffcc3a] px-2 py-0.5 text-xs text-[#5c4300]">{th ? "เล่นเลย!" : "Play!"}</span>}
                    {label}
                  </Link>
                ) : (
                  <button key={x.id} type="button" onClick={() => setHint(x.id)} aria-label={tx(uiLang, `ด่าน ${g + 1} ล็อกอยู่`, `Level ${g + 1} locked`)} className="absolute flex items-center justify-center rounded-full text-xl shadow-sm ring-4 ring-white" style={style}>
                    {face}
                    {label}
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
      {hint && (
        <p role="status" className="sticky bottom-24 mx-auto mt-3 w-fit rounded-full bg-navy px-5 py-3 text-center text-sm font-bold text-white shadow-lg" onClick={() => setHint(null)}>
          🔒 {th ? "เก็บดาวในด่านก่อนหน้าก่อน แล้วด่านนี้จะเปิด" : "Earn a star on the level before to open this one."}
        </p>
      )}
    </>
  );
}
