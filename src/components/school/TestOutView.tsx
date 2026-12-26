"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { TEACHERS, courseHref, courseTitle, findCourse, topicHref } from "@/lib/school/catalog";
import { tx } from "@/lib/i18n";
import { type Answer, isCorrect, loadCourse } from "@/lib/school/content";
import { PointsEarned } from "@/components/child/Points";
import { thaiHelpFor } from "@/lib/school/english";
import { buildPretest, isScope, needToSkip, scopeTopics, testSize } from "@/lib/school/pretest";
import { addSeconds, courseOpen, savePretest } from "@/lib/school/progress";
import type { CourseContent } from "@/lib/school/types";
import { AnswerInput, QuestionBody, Solution } from "./QuestionCard";
import { NoProfile, Page, Rich, ThaiHelpScope, useSchool } from "./shared";

/**
 * The pre-test: /school/<course>/testout#all (the whole subject), #u1 (one unit) or #t05 (one level).
 * 90% or more marks every topic in it done, so the child can skip it.
 */
export default function TestOutView({ courseId }: { courseId: string }) {
  const course = findCourse(courseId)!;
  const t = TEACHERS[course.family];
  const { profile, rec, ready, reload, lang: ui } = useSchool();
  const th = ui === "th";
  const [content, setContent] = useState<CourseContent | null | undefined>(undefined);
  const [scope, setScope] = useState<string | null>(null);
  // a new test each time: other questions, no answers yet
  const [round, setRound] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [i, setI] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const began = useRef(0);
  const restart = () => {
    began.current = Date.now();
    setRound((n) => n + 1);
    setAnswers([]);
    setI(0);
    setSubmitted(false);
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    loadCourse(courseId).then(setContent);
    const read = () => {
      const s = window.location.hash.slice(1);
      setScope(isScope(s) ? s : "");
      restart();
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [courseId]);

  const topics = useMemo(() => (content && scope ? scopeTopics(content, scope) : []), [content, scope]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const test = useMemo(() => (scope && topics.length ? buildPretest(topics, testSize(scope, topics.length)) : []), [topics, scope, round]);

  if (!ready) return null;
  if (!profile) return <NoProfile />;
  const back = courseHref(courseId);
  const backLabel = tx(ui, "กลับหน้าวิชา", "Back to the course");
  if (!courseOpen(rec, profile.age, courseId) || content === null || (content && scope !== null && !topics.length))
    return (
      <Page back={back} backLabel={backLabel} title={courseTitle(course, ui)}>
        <p className="rounded-3xl bg-white p-6 text-center font-bold text-navy shadow-sm">{tx(ui, "ข้อสอบนี้ยังไม่เปิดนะ", "This test isn't open yet.")}</p>
      </Page>
    );
  if (!content || !scope || !topics.length) return null;
  const lang = content.lang;
  const q = test[i]?.q;
  const score = test.filter((x, k) => isCorrect(x.q, answers[k] ?? null)).length;
  const need = needToSkip(test.length);
  const passed = score >= need;
  const answered = answers.filter((a) => a !== null && a !== undefined && a !== "").length;
  const missedTopics = [...new Set(test.filter((x, k) => !isCorrect(x.q, answers[k] ?? null)).map((x) => x.topic))];

  const submit = () => {
    // time on the test, at most a minute per question so an open page left alone adds little
    addSeconds(courseId, Math.min(60 * test.length, (Date.now() - began.current) / 1000));
    savePretest(courseId, scope, topics.map((x) => x.id), score, test.length, passed);
    reload();
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const one = scope[0] === "t" ? topics[0] : null;
  const all = content.units.flatMap((u) => u.topics);
  const next = one ? all[all.indexOf(one) + 1] : undefined;
  const name = scope === "all" ? courseTitle(course, ui) : one ? one.title : (content.units.find((u) => u.id === scope)?.title ?? "");
  const wrap = (page: React.ReactNode) => (course.ladder ? <ThaiHelpScope mode={thaiHelpFor(profile, rec, courseId)}>{page}</ThaiHelpScope> : page);

  return wrap(
    <Page
      back={back}
      backLabel={backLabel}
      color={t.color}
      kicker={`📝 ${tx(ui, "ข้อสอบก่อนเรียน", "Pre-test")} · ${courseTitle(course, ui)}`}
      title={<Rich text={name} lang={lang} />}
    >
      {!submitted ? (
        <section className="rounded-3xl bg-white p-5 shadow-sm">
          <p className="mb-3 text-sm font-bold text-muted">
            {th
              ? `มาดูกันว่ารู้อะไรแล้วบ้าง ตอบถูก ${need} จาก ${test.length} ข้อ ข้ามไปได้เลย ข้อไหนยังไม่รู้ ข้ามไปก่อนได้ ไม่เสียอะไร`
              : `Let's see what you know already. Get ${need} of ${test.length} right and you can skip it. Leave out anything you don't know yet: nothing is lost.`}
          </p>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {test.map((_, k) => {
              const a = answers[k];
              const done = a !== null && a !== undefined && a !== "";
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setI(k)}
                  aria-label={tx(ui, `ข้อ ${k + 1}${done ? " ตอบแล้ว" : ""}`, `Question ${k + 1}${done ? ", answered" : ""}`)}
                  className={`h-9 w-9 rounded-full text-xs font-extrabold ${k === i ? "ring-2 ring-navy" : ""} ${done ? "text-white" : "bg-[#eef0f6] text-muted"}`}
                  style={done ? { background: t.color } : undefined}
                >
                  {k + 1}
                </button>
              );
            })}
          </div>
          {q && (
            <>
              <QuestionBody q={q} lang={lang} />
              <AnswerInput
                q={q}
                value={answers[i] ?? null}
                onChange={(a) => setAnswers((prev) => Object.assign([...prev], { [i]: a }))}
                locked={false}
                lang={lang}
                ui={ui}
                onEnter={() => i + 1 < test.length && setI(i + 1)}
              />
            </>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            {i > 0 && (
              <button type="button" onClick={() => setI(i - 1)} className="min-h-14 rounded-2xl bg-white px-5 font-bold text-navy ring-2 ring-[#e2e5ee]">
                ← {th ? "ก่อนหน้า" : "Back"}
              </button>
            )}
            {i + 1 < test.length ? (
              <button type="button" onClick={() => setI(i + 1)} className="min-h-14 rounded-2xl bg-navy px-6 font-extrabold text-white">
                {th ? "ข้อต่อไป" : "Next"} →
              </button>
            ) : (
              <button type="button" onClick={submit} className="min-h-14 rounded-2xl px-6 font-extrabold text-white" style={{ background: t.color }}>
                {th ? `ส่งคำตอบ (${answered}/${test.length})` : `Finish (${answered}/${test.length} answered)`}
              </button>
            )}
          </div>
        </section>
      ) : (
        <>
          <section className="rounded-3xl bg-white p-6 text-center shadow-sm">
            <p className="text-5xl">{passed ? "🚀" : "💪"}</p>
            <p className="mt-2 text-3xl font-extrabold text-navy">
              {score}/{test.length}
            </p>
            <p className="mt-1 font-bold text-muted">
              {passed
                ? th
                  ? one
                    ? "รู้เรื่องนี้ดีแล้ว! ไม่ต้องเรียนด่านนี้ ไปต่อได้เลย"
                    : `รู้เรื่องนี้ดีแล้ว! ไม่ต้องเรียน ${topics.length} บทนี้ ไปต่อได้เลย`
                  : one
                    ? "You know this already! No need to study this level: move on."
                    : `You know this already! No need to study these ${topics.length} topics: move on.`
                : th
                  ? one
                    ? "ตอนนี้รู้แล้วว่าจะเรียนอะไรเพิ่ม ไปเรียนกันเลย!"
                    : "ตอนนี้รู้แล้วว่าจะเรียนอะไรเพิ่ม เริ่มจากบทด้านล่างได้เลย"
                  : one
                    ? "Now you know what there is to learn. Let's go!"
                    : "Now you know what there is to learn. Start with a topic below."}
            </p>
            {!one && missedTopics.length > 0 && (
              <>
                {passed && <p className="mt-3 text-sm font-bold text-muted">{tx(ui, "บทที่ยังพลาดอยู่ อยากทบทวนก็เปิดได้", "Topics with a miss, if you want a quick look")}</p>}
              <ul className="mt-3 space-y-1 text-left text-sm font-bold text-navy">
                {missedTopics.map((x) => (
                  <li key={x.id}>
                    <Link href={`/school/${courseId}/play#${x.id}`} className="underline">
                      📖 <Rich text={x.title} lang={lang} />
                    </Link>
                  </li>
                ))}
              </ul>
              </>
            )}
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Link href={back} className="flex min-h-14 items-center rounded-2xl bg-white px-6 font-extrabold text-navy ring-2 ring-[#e2e5ee]">
                {th ? "กลับหน้าวิชา" : "Back to the course"}
              </Link>
              {one && !passed && (
                <Link href={topicHref(courseId, one.id)} className="flex min-h-14 items-center rounded-2xl px-6 font-extrabold text-white" style={{ background: t.color }}>
                  {th ? "เริ่มเรียนด่านนี้ →" : "Start this level →"}
                </Link>
              )}
              {passed && next && (
                <Link href={topicHref(courseId, next.id)} className="flex min-h-14 items-center rounded-2xl px-6 font-extrabold text-white" style={{ background: t.color }}>
                  {th ? "ไปด่านต่อไป →" : "Next level →"}
                </Link>
              )}
              {!passed && (
                <button type="button" onClick={restart} className="min-h-14 rounded-2xl bg-white px-6 font-extrabold text-navy ring-2 ring-[#e2e5ee]">
                  {th ? "ลองข้อสอบชุดใหม่" : "Try new questions"}
                </button>
              )}
            </div>
          </section>
          <PointsEarned lang={ui} />
          {score < test.length && <h2 className="mt-6 px-1 text-lg font-extrabold text-navy">{th ? "ข้อที่ยังไม่ถูก" : "Questions to look at"}</h2>}
          <div className="mt-2 space-y-3">
            {test.map((x, k) =>
              isCorrect(x.q, answers[k] ?? null) ? null : (
                <section key={x.q.id} className="rounded-3xl bg-white p-5 shadow-sm">
                  <QuestionBody q={x.q} lang={lang} />
                  <Solution q={x.q} lang={lang} ui={ui} />
                </section>
              ),
            )}
          </div>
        </>
      )}
    </Page>
  );
}
