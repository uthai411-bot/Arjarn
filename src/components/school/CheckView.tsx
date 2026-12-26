"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PASS, SCHOOL_HREF, TEACHERS, courseHref, courseTitle, familyName, findCourse, thaiGrade } from "@/lib/school/catalog";
import { tx } from "@/lib/i18n";
import { PointsEarned } from "@/components/child/Points";
import { type Answer, allTopics, isCorrect, loadCourse } from "@/lib/school/content";
import { courseOpen, saveCheck } from "@/lib/school/progress";
import type { CourseContent, Question } from "@/lib/school/types";
import { AnswerInput, QuestionBody, Solution } from "./QuestionCard";
import { NoProfile, Page, Rich, useSchool } from "./shared";
import BoardPanel from "@/components/board/BoardPanel";

const shuffle = <T,>(a: T[]): T[] => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

/** Grade check size: about 3 questions per topic, never fewer than 40 nor more than 50 (or the whole pool if smaller). */
const CHECK_MIN = 40;
const CHECK_MAX = 50;

/**
 * Sample the grade check from every topic's questions. Exam-style ones (the topic check and Round 4) come first,
 * then Rounds 3 and 2 and the practice set. Topics are served round-robin, so every topic is covered before any
 * topic gets a second extra question. The result keeps course order and has no repeated stems.
 */
function buildCheck(content: CourseContent): Question[] {
  const topics = content.units.filter((u) => !u.optional).flatMap((u) => u.topics);
  const target = Math.min(CHECK_MAX, Math.max(CHECK_MIN, topics.length * 3));
  const seen = new Set<string>();
  const lists = topics.map((t) => [
    ...shuffle([...t.check, ...(t.levels?.[2]?.practice ?? [])]),
    ...shuffle([...(t.levels?.[1]?.practice ?? []), ...(t.levels?.[0]?.practice ?? []), ...t.practice]),
  ]);
  const picked: Question[][] = topics.map(() => []);
  let total = 0;
  const order = shuffle(topics.map((_, k) => k));
  for (let guard = 0; total < target && guard < 200; guard++) {
    let any = false;
    for (const k of order) {
      if (total >= target) break;
      const q = lists[k].shift();
      if (!q) continue;
      any = true;
      const key = q.stem.trim().toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      picked[k].push(q);
      total++;
    }
    if (!any) break;
  }
  return picked.flat();
}

/** /school/<course>/check: the grade check (40–50 questions sampled from every topic, no feedback until the end). */
export default function CheckView({ courseId }: { courseId: string }) {
  const course = findCourse(courseId)!;
  const t = TEACHERS[course.family];
  const { profile, rec, ready, reload, lang: ui } = useSchool();
  const th = ui === "th"; // chrome follows the child; questions keep the course language
  const [content, setContent] = useState<CourseContent | null | undefined>(undefined);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [i, setI] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    loadCourse(courseId).then(setContent);
  }, [courseId]);
  const qs = useMemo(() => (content ? buildCheck(content) : []), [content]);

  if (!ready) return null;
  if (!profile) return <NoProfile />;
  const back = courseHref(courseId);
  if (!courseOpen(rec, profile.age, courseId) || content === null)
    return (
      <Page back={back} backLabel={tx(ui, "กลับหน้าวิชา", "Back to the course")} title={courseTitle(course, ui)}>
        <p className="rounded-3xl bg-white p-6 text-center font-bold text-navy shadow-sm">{tx(ui, "แบบทดสอบนี้ยังไม่เปิดนะ", "This check isn't open yet.")}</p>
      </Page>
    );
  if (!content) return null;
  const lang = content.lang;
  const q = qs[i];
  const score = qs.filter((x, k) => isCorrect(x, answers[k] ?? null)).length;
  const passed = score / qs.length >= PASS;
  const answered = answers.filter((a) => a !== null && a !== undefined && a !== "").length;

  const submit = () => {
    saveCheck(courseId, score, qs.length);
    reload();
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <Page back={back} backLabel={tx(ui, "กลับหน้าวิชา", "Back to the course")} color={t.color} kicker={courseTitle(course, ui)} title={`🏁 ${th ? "แบบทดสอบประจำชั้น" : "Grade check"}`}>
      {!submitted ? (
        <section className="rounded-3xl bg-white p-5 shadow-sm">
          <div className="mb-3 flex flex-wrap gap-1.5" aria-label={tx(ui, "ข้อสอบ", "Questions")}>
            {qs.map((_, k) => {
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
                onEnter={() => i + 1 < qs.length && setI(i + 1)}
              />
              {/* scratch paper only: this is a test, so no teacher check here */}
              <BoardPanel boardKey={`check:${courseId}:${q.id}`} ui={ui} typedBox={course.grade >= 5} title={<Rich text={q.stem} lang={lang} />} />
            </>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            {i > 0 && (
              <button type="button" onClick={() => setI(i - 1)} className="min-h-14 rounded-2xl bg-white px-5 font-bold text-navy ring-2 ring-[#e2e5ee]">
                ← {th ? "ก่อนหน้า" : "Back"}
              </button>
            )}
            {i + 1 < qs.length ? (
              <button type="button" onClick={() => setI(i + 1)} className="min-h-14 rounded-2xl bg-navy px-6 font-extrabold text-white">
                {th ? "ข้อต่อไป" : "Next"} →
              </button>
            ) : (
              <button type="button" onClick={submit} className="min-h-14 rounded-2xl px-6 font-extrabold text-white" style={{ background: t.color }}>
                {th ? `ส่งคำตอบ (${answered}/${qs.length})` : `Finish (${answered}/${qs.length} answered)`}
              </button>
            )}
          </div>
        </section>
      ) : (
        <>
          <section className="rounded-3xl bg-white p-6 text-center shadow-sm">
            <p className="text-5xl">{passed ? "🏆" : "💪"}</p>
            <p className="mt-2 text-3xl font-extrabold text-navy">
              {score}/{qs.length}
            </p>
            <p className="mt-1 font-bold text-muted">
              {passed
                ? course.grade < 12
                  ? th
                    ? `ผ่านแล้ว! เปิดวิชา${familyName(course.family, "th")} ชั้น ${thaiGrade(course.grade + 1)} ให้แล้ว`
                    : `You passed! Grade ${course.grade + 1} ${familyName(course.family, "en")} is now open.`
                  : th
                    ? "ผ่านแล้ว! เก่งมาก"
                    : "You passed! Wonderful work."
                : th
                  ? `ต้องได้ ${Math.ceil(PASS * qs.length)} ข้อขึ้นไป ทบทวนข้อที่ผิดด้านล่าง แล้วลองใหม่ได้เสมอ`
                  : `You need ${Math.ceil(PASS * qs.length)} to pass. Look at the ones you missed below, review those topics, and try again whenever you like.`}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Link href={back} className="flex min-h-14 items-center rounded-2xl bg-white px-6 font-extrabold text-navy ring-2 ring-[#e2e5ee]">
                {th ? "กลับหน้าวิชา" : "Back to the course"}
              </Link>
              {passed && (
                <Link href={SCHOOL_HREF} className="flex min-h-14 items-center rounded-2xl px-6 font-extrabold text-white" style={{ background: t.color }}>
                  {th ? "ไปหน้าโรงเรียน" : "My School"}
                </Link>
              )}
            </div>
          </section>
          <PointsEarned lang={ui} />
          <h2 className="mt-6 px-1 text-lg font-extrabold text-navy">{th ? "ข้อที่ผิด" : "Questions to review"}</h2>
          <div className="mt-2 space-y-3">
            {qs.map((x, k) =>
              isCorrect(x, answers[k] ?? null) ? null : (
                <section key={x.id} className="rounded-3xl bg-white p-5 shadow-sm">
                  <p className="mb-2 text-sm font-bold text-muted">
                    {th ? "ข้อ" : "Question"} {k + 1}
                  </p>
                  <QuestionBody q={x} lang={lang} />
                  <Solution q={x} lang={lang} ui={ui} />
                </section>
              ),
            )}
            {score === qs.length && <p className="rounded-3xl bg-white p-5 text-center font-bold text-navy">{th ? "ถูกทุกข้อ! 🌟" : "Every answer right! 🌟"}</p>}
          </div>
        </>
      )}
    </Page>
  );
}
