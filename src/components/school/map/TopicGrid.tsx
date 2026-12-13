"use client";

// Grades 7–12: a clean topic grid per unit with a progress bar, the score per topic and a small
// "builds on" line linking to the earlier topics it uses. Everything is open.
import Link from "next/link";
import { type Course, TEACHERS } from "@/lib/school/catalog";
import type { CourseContent } from "@/lib/school/types";
import { tx } from "@/lib/i18n";
import type { Language } from "@/types";
import type { TopicResult } from "@/lib/school/progress";
import { Bar, Rich } from "../shared";
import { type MapModel, type Spot, Stars, TopicPicture, needLabels, spotAria } from "./common";

export default function TopicGrid({ model, course, content, lang, results }: {
  model: MapModel;
  course: Course;
  content: CourseContent;
  lang: Language;
  results: Record<string, TopicResult>;
}) {
  const color = TEACHERS[course.family].color;
  return (
    <>
      {model.units.map((u, ui) => {
        const done = u.spots.filter((s) => s.stars > 0).length;
        return (
          <section key={u.id} className="mt-6">
            <div className="flex items-end justify-between gap-3 px-1">
              <h2 className="text-lg font-extrabold leading-tight text-navy">
                <span className="text-muted">{tx(lang, `หน่วยที่ ${ui + 1}`, `Unit ${ui + 1}`)} · </span>
                <Rich text={u.title} lang={content.lang} />
              </h2>
              <span className="shrink-0 text-sm font-bold text-muted">
                {done}/{u.spots.length}
              </span>
            </div>
            <div className="mt-2 px-1">
              <Bar value={done / Math.max(1, u.spots.length)} color={color} />
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {u.spots.map((s) => (
                <Card key={s.id} s={s} model={model} color={color} lang={lang} contentLang={content.lang} result={results[s.id]} />
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}

function Card({ s, model, color, lang, contentLang, result }: { s: Spot; model: MapModel; color: string; lang: Language; contentLang: "en" | "th"; result?: TopicResult }) {
  const after = needLabels(s, model);
  const pct = result ? Math.round((result.best[0] / result.best[1]) * 100) : null;
  return (
    <div
      className="flex flex-col rounded-2xl bg-white p-4 shadow-sm"
      style={s.suggested ? { boxShadow: `0 0 0 2px ${color}, 0 6px 18px ${color}33` } : undefined}
    >
      <Link href={s.href} aria-label={spotAria(s, lang)} className="flex flex-1 items-start gap-3 active:scale-[0.99]">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl" style={{ background: `${color}1a` }}>
          <TopicPicture spot={s} className="h-8 w-8 text-2xl" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold leading-snug text-navy">
            <Rich text={s.title} lang={contentLang} />
          </span>
          {s.quest && <span className="mt-0.5 block text-xs font-bold text-muted">{s.quest}</span>}
          {s.suggested && (
            <span className="mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-extrabold text-white" style={{ background: color }}>
              {tx(lang, "แนะนำต่อไป", "Suggested next")}
            </span>
          )}
        </span>
        <span className="shrink-0 text-right">
          {pct !== null ? (
            <>
              <span className="block text-sm font-extrabold" style={{ color }}>
                {pct}%
              </span>
              <Stars n={s.stars} size="text-[10px]" lang={lang} />
            </>
          ) : (
            s.members && <span aria-hidden>🎟️</span>
          )}
        </span>
      </Link>
      {after.length > 0 && (
        <p className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#eef0f5] pt-2 text-xs font-bold text-muted">
          <span>{tx(lang, "ต่อยอดจาก", "Builds on")}</span>
          {after.map((n) => (
            <Link key={n.id} href={n.href} className="inline-flex min-h-8 items-center gap-1 rounded-full bg-[#f3f4f8] px-2.5 text-navy">
              <span aria-hidden>{n.stars > 0 ? "✓" : n.icon}</span> {n.label}
            </Link>
          ))}
        </p>
      )}
    </div>
  );
}
