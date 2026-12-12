"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { PrepTopic, Subject } from "@/lib/prep/types";
import { findSubject, lessonHref, loadTopics, subjectHref } from "@/lib/prep/subjects";
import { usePrepText } from "./usePrepText";
import { PrepLangContext, RichText } from "./RichText";

export default function LessonView({ subject, topicId }: { subject: Subject; topicId: string }) {
  const info = findSubject(subject)!;
  const t = usePrepText(info);
  const [topics, setTopics] = useState<PrepTopic[] | null>(null);
  const [shown, setShown] = useState<Record<number, boolean>>({});

  useEffect(() => {
    let alive = true;
    loadTopics(subject).then((t) => {
      if (alive) setTopics(t ?? []);
    });
    return () => {
      alive = false;
    };
  }, [subject]);

  const index = topics?.findIndex((t) => t.id === topicId) ?? -1;
  const topic = topics && index >= 0 ? topics[index] : null;
  const next = topics && index >= 0 ? topics[index + 1] : undefined;

  return (
    <PrepLangContext value={info.lang}>
      <div lang={info.lang} className="min-h-screen pb-12" style={{ background: `linear-gradient(to bottom, ${info.tint}, #FFF7E6)` }}>
        <header className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-5 sm:px-6">
          <Link href={subjectHref(subject)} aria-label={t.backToSubjectAria} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-xl shadow-sm">
            ←
          </Link>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide" style={{ color: info.color }}>
              {t.lessonKicker(t.subjectTitle(info), topic ? topic.grade : null)}
            </p>
            <h1 className="text-2xl font-extrabold leading-tight text-navy">{topic ? t.topicTitle(topic.title) : t.lessonFallbackTitle}</h1>
            {topic && t.showAltTopicTitle && <p className="text-sm font-semibold text-muted">{topic.title.en}</p>}
          </div>
        </header>

        <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 sm:px-6">
          {topics === null && <p className="p-8 text-center text-muted">{t.loading}</p>}
          {topics && !topic && <p className="rounded-3xl bg-white p-6 text-center text-muted">{t.topicNotFound}</p>}
          {topic && (
            <>
              <section className="rounded-3xl bg-white p-5 shadow-sm sm:p-6">
                <h2 className="mb-3 font-extrabold text-navy">{t.keyPoints}</h2>
                <ul className="flex flex-col gap-2.5">
                  {topic.points.map((p, i) => (
                    <li key={i} className="flex gap-3 leading-relaxed text-navy">
                      <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: info.color }} />
                      <span>
                        <RichText text={p} />
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              {topic.examples.map((ex, i) => (
                <section key={i} className="rounded-3xl bg-white p-5 shadow-sm sm:p-6">
                  <p className="text-xs font-bold uppercase tracking-wide" style={{ color: info.color }}>
                    {t.exampleN(i + 1)}
                  </p>
                  <p className="mt-1 font-semibold leading-relaxed text-navy">
                    <RichText text={ex.question} />
                  </p>
                  {shown[i] ? (
                    <ol className="mt-3 list-decimal space-y-1.5 rounded-2xl bg-soft p-4 pl-9 text-navy">
                      {ex.steps.map((s, j) => (
                        <li key={j} className="leading-relaxed">
                          <RichText text={s} />
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShown((o) => ({ ...o, [i]: true }))}
                      className="mt-3 min-h-11 rounded-full px-5 text-sm font-bold"
                      style={{ background: info.tint, color: info.color }}
                    >
                      {t.tryFirst}
                    </button>
                  )}
                </section>
              ))}

              {topic.tips && topic.tips.length > 0 && (
                <section className="rounded-3xl bg-[#FEF3C7] p-5 sm:p-6">
                  <h2 className="mb-2 font-extrabold text-[#92400E]">{t.examTips}</h2>
                  <ul className="list-disc space-y-1.5 pl-5 text-[#78350F]">
                    {topic.tips.map((tip, i) => (
                      <li key={i} className="leading-relaxed">
                        <RichText text={tip} />
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {next && (
                <Link href={lessonHref(subject, next.id)} className="flex min-h-14 items-center justify-between rounded-3xl px-5 font-bold text-white shadow-sm" style={{ background: info.color }}>
                  <span>{t.nextTopic(t.topicTitle(next.title))}</span>
                  <span>▶</span>
                </Link>
              )}
            </>
          )}
        </main>
      </div>
    </PrepLangContext>
  );
}
