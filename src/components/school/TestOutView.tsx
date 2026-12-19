"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PASS, TEACHERS, courseHref, courseTitle, findCourse } from "@/lib/school/catalog";
import { tx } from "@/lib/i18n";
import { type Answer, isCorrect, loadCourse } from "@/lib/school/content";
import { courseOpen, saveTestOut } from "@/lib/school/progress";
import type { CourseContent, Question, Topic, Unit } from "@/lib/school/types";
import { AnswerInput, QuestionBody, Solution } from "./QuestionCard";
import { NoProfile, Page, Rich, useSchool } from "./shared";

const TEST_SIZE = 10;
const shuffle = <T,>(a: T[]): T[] => {
  const x = [...a];
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
};

/** Hardest first: the topic's check questions, then Round 4, Round 3, Round 2, then practice. */
const pool = (t: Topic): Question[] => [...shuffle(t.check), ...shuffle(t.levels?.[2]?.practice ?? []), ...shuffle(t.levels?.[1]?.practice ?? []), ...shuffle(t.levels?.[0]?.practice ?? []), ...shuffle(t.practice)];

/** 10 mixed questions across the unit's topics: one from each topic in turn, until there are 10. */
function buildTest(unit: Unit): { q: Question; topic: Topic }[] {
  const topics = shuffle(unit.topics);
  const lists = topics.map((t) => ({ t, qs: pool(t) }));
  const out: { q: Question; topic: Topic }[] = [];
  for (let round = 0; out.length < TEST_SIZE && round < 20; round++)
    for (const { t, qs } of lists) {
      if (out.length >= TEST_SIZE) break;
      if (qs[round]) out.push({ q: qs[round], topic: t });
    }
  return out;
}

/** /school/<course>/testout#u1: a 10-question test for a whole unit; 80% marks every topic of the unit done. */
export default function TestOutView({ courseId }: { courseId: string }) {
  const course = findCourse(courseId)!;
  const t = TEACHERS[course.family];
  const { profile, rec, ready, reload, lang: ui } = useSchool();
  const th = ui === "th";
  const [content, setContent] = useState<CourseContent | null | undefined>(undefined);
  const [unitId, setUnitId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [i, setI] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    loadCourse(courseId).then(setContent);
    const read = () => setUnitId(/^#(u\d+)$/.exec(window.location.hash)?.[1] ?? "");
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [courseId]);

  const unit = content?.units.find((u) => u.id === unitId);
  const test = useMemo(() => (unit ? buildTest(unit) : []), [unit]);

  if (!ready) return null;
  if (!profile) return <NoProfile />;
  const back = courseHref(courseId);
  const backLabel = tx(ui, "กลับหน้าวิชา", "Back to the course");
  if (!courseOpen(rec, profile.age, courseId) || content === null || (content && unitId !== null && !unit))
    return (
      <Page back={back} backLabel={backLabel} title={courseTitle(course, ui)}>
        <p className="rounded-3xl bg-white p-6 text-center font-bold text-navy shadow-sm">{tx(ui, "ข้อสอบนี้ยังไม่เปิดนะ", "This test isn't open yet.")}</p>
      </Page>
    );
  if (!content || !unit) return null;
  const lang = content.lang;
  const q = test[i]?.q;
  const score = test.filter((x, k) => isCorrect(x.q, answers[k] ?? null)).length;
  const need = Math.ceil(PASS * test.length);
  const passed = score >= need;
  const answered = answers.filter((a) => a !== null && a !== undefined && a !== "").length;
  const missedTopics = [...new Set(test.filter((x, k) => !isCorrect(x.q, answers[k] ?? null)).map((x) => x.topic))];

  const submit = () => {
    if (passed) saveTestOut(courseId, unit.topics.map((x) => x.id), score, test.length);
    reload();
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <Page back={back} backLabel={backLabel} color={t.color} kicker={courseTitle(course, ui)} title={`⏩ ${th ? "ข้ามหน่วยนี้" : "Test out"}: ${unit.title}`}>
      {!submitted ? (
        <section className="rounded-3xl bg-white p-5 shadow-sm">
          <p className="mb-3 text-sm font-bold text-muted">
            {th
              ? `ตอบถูก ${need} ใน ${test.length} ข้อ เพื่อข้ามทุกบทในหน่วยนี้ ไม่ผ่านก็ไม่เสียอะไร ลองใหม่ได้ ข้อสอบจะสุ่มข้อใหม่`
              : `Get ${need} of ${test.length} right to skip every topic in this unit. If you don't pass, nothing is lost: try again for a fresh mix.`}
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
                  ? `ผ่าน! ข้ามหน่วยนี้แล้ว (${unit.topics.length} บท)`
                  : `Passed! You skipped this unit (${unit.topics.length} topics).`
                : th
                  ? `ต้องได้ ${need} ข้อขึ้นไป ลองบทที่พลาดด้านล่าง แล้วกลับมาสอบใหม่ได้`
                  : `You need ${need}. Try the topics you missed below, then test again whenever you like.`}
            </p>
            {!passed && missedTopics.length > 0 && (
              <ul className="mt-3 space-y-1 text-left text-sm font-bold text-navy">
                {missedTopics.map((x) => (
                  <li key={x.id}>
                    <Link href={`/school/${courseId}/play#${x.id}`} className="underline">
                      📖 <Rich text={x.title} lang={lang} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Link href={back} className="flex min-h-14 items-center rounded-2xl bg-white px-6 font-extrabold text-navy ring-2 ring-[#e2e5ee]">
                {th ? "กลับหน้าวิชา" : "Back to the course"}
              </Link>
              {!passed && (
                <button type="button" onClick={() => window.location.reload()} className="min-h-14 rounded-2xl px-6 font-extrabold text-white" style={{ background: t.color }}>
                  {th ? "สอบใหม่" : "Test again"}
                </button>
              )}
            </div>
          </section>
          <h2 className="mt-6 px-1 text-lg font-extrabold text-navy">{th ? "ข้อที่ผิด" : "Questions to review"}</h2>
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
