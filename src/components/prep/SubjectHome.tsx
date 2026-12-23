"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { PrepIndex, PrepTopic, Subject } from "@/lib/prep/types";
import {
  LEVEL_LABEL,
  PREP_HREF,
  findSubject,
  lessonHref,
  loadIndex,
  loadTopics,
  setHref,
  setId,
} from "@/lib/prep/subjects";
import { type Attempt, bestScore, loadAttempts, topicTotals } from "@/lib/prep/progress";
import { usePrepText } from "./usePrepText";

type Tab = "sets" | "lessons";

export default function SubjectHome({ subject }: { subject: Subject }) {
  const info = findSubject(subject)!;
  const t = usePrepText(info);
  const [tab, setTab] = useState<Tab>("sets");
  const [index, setIndex] = useState<PrepIndex | null>(null);
  const [topics, setTopics] = useState<PrepTopic[] | null>(null);
  const [attempts, setAttempts] = useState<Record<string, Attempt[]>>({});
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([loadIndex(subject), loadTopics(subject)]).then(([idx, tps]) => {
      if (!alive) return;
      setIndex(idx);
      setTopics(tps);
      setFailed(!idx || !tps);
    });
    // localStorage only exists in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAttempts(loadAttempts());
    return () => {
      alive = false;
    };
  }, [subject]);

  const totals = topicTotals(attempts, `${subject}-`);
  const subtitle = t.homeSubtitle(info);

  return (
    <div lang={info.lang} className="min-h-screen pb-12" style={{ background: `linear-gradient(to bottom, ${info.tint}, #FFF7E6)` }}>
      <header className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-5 sm:px-6">
        <Link
          href={PREP_HREF}
          aria-label={t.backToSubjectsAria}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-xl shadow-sm"
        >
          ←
        </Link>
        <span className="text-4xl" aria-hidden>
          {info.emoji}
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-wide" style={{ color: info.color }}>
            {t.homeKicker(info)}
          </p>
          <h1 className="text-2xl font-extrabold leading-tight text-navy">{t.subjectTitle(info)}</h1>
          {subtitle && <p className="text-sm font-semibold text-muted">{subtitle}</p>}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 sm:px-6">
        <div role="tablist" className="flex gap-2 rounded-full bg-white p-1.5 shadow-sm">
          {(
            [
              ["sets", t.tabSets],
              ["lessons", t.tabLessons],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              type="button"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className="min-h-12 flex-1 rounded-full text-base font-bold transition"
              style={tab === id ? { background: info.color, color: "white" } : { color: "var(--navy)" }}
            >
              {label}
            </button>
          ))}
        </div>

        {failed && (
          <p className="mt-6 rounded-2xl bg-white p-5 text-center font-semibold text-muted">
            {t.notReady}
          </p>
        )}

        {tab === "sets" && index && (
          <div className="mt-6 flex flex-col gap-6">
            {([1, 2, 3, 4, 5] as const).map((level) => {
              const sets = index.sets.filter((s) => s.level === level);
              if (!sets.length) return null;
              const color = LEVEL_LABEL[level].color;
              const groups = level === 4
                ? ([4, 5, 6] as const).map((g) => ({ g: g as number, list: sets.filter((x) => x.grade === g) })).filter((x) => x.list.length)
                : [{ g: 0, list: sets }];
              return (
                <section key={level}>
                  <h2 className="mb-2 flex items-center gap-2 text-lg font-extrabold text-navy">
                    <span className="h-3 w-3 rounded-full" style={{ background: color }} />
                    {t.levelName(level)}
                    <span className="text-sm font-semibold text-muted">{t.setRange(sets[0].number, sets[sets.length - 1].number)}</span>
                  </h2>
                  {groups.map(({ g, list }) => (
                  <div key={g} className="mb-3">
                  {g ? <h3 className="mb-1 text-sm font-extrabold text-muted">{t.gradeHeading(g)}</h3> : null}
                  <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
                    {list.map((s) => {
                      const best = bestScore(attempts[setId(subject, s.number)]);
                      const pct = best ? Math.round((best.score / best.total) * 100) : null;
                      return (
                        <li key={s.number}>
                          <Link
                            href={setHref(subject, s.number)}
                            prefetch={false}
                            className="flex aspect-square flex-col items-center justify-center rounded-2xl bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                            aria-label={t.setTileAria(s.number, s.questions, s.timeMinutes, pct)}
                          >
                            <span className="text-lg font-extrabold text-navy">{s.number}</span>
                            {pct !== null ? (
                              <span
                                className="mt-0.5 rounded-full px-1.5 text-xs font-bold text-white"
                                style={{ background: pct >= 80 ? "#16A34A" : pct >= 50 ? "#D97706" : "#DC2626" }}
                              >
                                {pct}%
                              </span>
                            ) : (
                              <span className="text-[11px] font-semibold text-muted">{t.questionsShort(s.questions)}</span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  </div>
                  ))}
                </section>
              );
            })}
          </div>
        )}

        {tab === "lessons" && topics && (
          <div className="mt-6 flex flex-col gap-6">
            {([4, 5, 6] as const).map((grade) => {
              const list = topics.filter((tp) => tp.grade === grade);
              if (!list.length) return null;
              return (
                <section key={grade}>
                  <h2 className="mb-2 text-lg font-extrabold text-navy">{t.gradeHeading(grade)}</h2>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {list.map((tp) => {
                      const tot = totals[tp.id];
                      const pct = tot && tot[1] > 0 ? Math.round((tot[0] / tot[1]) * 100) : null;
                      return (
                        <li key={tp.id}>
                          <Link
                            href={lessonHref(subject, tp.id)}
                            prefetch={false}
                            className="flex min-h-16 items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 shadow-sm transition hover:shadow-md"
                          >
                            <span>
                              <span className="block font-bold text-navy">{t.topicTitle(tp.title)}</span>
                              {t.showAltTopicTitle && <span className="block text-xs text-muted">{tp.title.en}</span>}
                            </span>
                            {pct !== null && (
                              <span
                                className="shrink-0 rounded-full px-2 py-0.5 text-xs font-bold text-white"
                                style={{ background: pct >= 80 ? "#16A34A" : pct >= 50 ? "#D97706" : "#DC2626" }}
                                title={t.topicScoreTitle}
                              >
                                {pct < 50 ? t.needsReview : ""}
                                {pct}%
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
