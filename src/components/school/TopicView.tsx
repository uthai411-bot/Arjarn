"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FAMILY_NAME, TEACHERS, courseHref, findCourse, topicHref } from "@/lib/school/catalog";
import { allTopics, findTopic, loadCourse } from "@/lib/school/content";
import { courseOpen, saveTopic } from "@/lib/school/progress";
import type { CourseContent, LessonBlock } from "@/lib/school/types";
import { PracticeQuestion } from "./QuestionCard";
import TeacherChat from "./TeacherChat";
import { NoProfile, Page, ReadAloud, Rich, lessonText, useSchool } from "./shared";

/** /school/<course>/<topic>: the lesson, then practice questions with hints and worked solutions. */
export default function TopicView({ courseId, topicId }: { courseId: string; topicId: string }) {
  const course = findCourse(courseId)!;
  const t = TEACHERS[course.family];
  const th = course.lang === "th";
  const { profile, rec, ready, reload } = useSchool();
  const [content, setContent] = useState<CourseContent | null | undefined>(undefined);
  const [mode, setMode] = useState<"lesson" | "practice" | "done">("lesson");
  const [qi, setQi] = useState(0);
  const [right, setRight] = useState(0);
  const [missed, setMissed] = useState<string[]>([]);
  const [stuckOn, setStuckOn] = useState<string | undefined>(undefined);

  useEffect(() => {
    loadCourse(courseId).then(setContent);
  }, [courseId]);

  if (!ready) return null;
  if (!profile) return <NoProfile />;
  const found = content ? findTopic(content, topicId) : null;
  const back = courseHref(courseId);

  if (!courseOpen(rec, profile.age, courseId) || content === null || (content && !found))
    return (
      <Page back={back} backLabel="Back to the course" title={course.title}>
        <p className="rounded-3xl bg-white p-6 text-center font-bold text-navy shadow-sm">
          {!courseOpen(rec, profile.age, courseId) ? `Pass the Grade ${course.grade - 1} ${FAMILY_NAME[course.family]} check to open this course.` : "This topic isn't ready yet."}
        </p>
      </Page>
    );
  if (!content || !found) return null;

  const { topic, unit, next, index, count } = found;
  const lang = content.lang;
  const results = rec.topics[courseId] ?? {};
  const topics = allTopics(content);
  const q = topic.practice[qi];

  const finishQuestion = (ok: boolean) => {
    const r = right + (ok ? 1 : 0);
    const m = ok ? missed : [...missed, q.id];
    setStuckOn(undefined);
    if (qi + 1 < topic.practice.length) {
      setRight(r);
      setMissed(m);
      setQi(qi + 1);
    } else {
      setRight(r);
      setMissed(m);
      saveTopic(courseId, topic.id, r, topic.practice.length, m);
      reload();
      setMode("done");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const restart = () => {
    setQi(0);
    setRight(0);
    setMissed([]);
    setMode("practice");
  };

  return (
    <Page
      back={back}
      backLabel="Back to the course"
      color={t.color}
      kicker={`${course.title} · ${th ? "หัวข้อ" : "Topic"} ${index + 1}/${count}`}
      title={<Rich text={topic.title} lang={lang} />}
    >
      {mode === "lesson" && (
        <>
          <section className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">
              <Rich text={unit.title} lang={lang} />
            </p>
            <p className="mt-2 font-extrabold text-navy">{th ? "เป้าหมายของบทนี้" : "By the end you can:"}</p>
            <ul className="mt-1 space-y-1">
              {topic.goals.map((g, i) => (
                <li key={i} className="flex gap-2 text-[15px] text-navy">
                  <span style={{ color: t.color }}>✓</span>
                  <Rich text={g} lang={lang} />
                </li>
              ))}
            </ul>
            <div className="mt-3">
              <ReadAloud text={lessonText(topic.lesson)} lang={lang} />
            </div>
          </section>

          <div className="mt-4 space-y-4">
            {topic.lesson.map((b, i) => (
              <Block key={i} b={b} lang={lang} color={t.color} teacher={`${t.emoji} ${t.name}`} />
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <button type="button" onClick={restart} className="min-h-14 rounded-2xl px-7 text-lg font-extrabold text-white shadow-md" style={{ background: t.color }}>
              {th ? "ไปฝึกทำโจทย์" : "Practice now"} ✏️
            </button>
            {results[topic.id] && (
              <span className="self-center text-sm font-bold text-muted">
                {th ? "คะแนนดีที่สุด" : "Best"} {results[topic.id].best[0]}/{results[topic.id].best[1]}
              </span>
            )}
          </div>
        </>
      )}

      {mode === "practice" && q && (
        <section className="rounded-3xl bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between text-sm font-bold text-muted">
            <span>
              {th ? "ข้อ" : "Question"} {qi + 1}/{topic.practice.length}
            </span>
            <button type="button" onClick={() => setMode("lesson")} className="min-h-11 rounded-full bg-soft px-4 text-navy">
              📖 {th ? "กลับไปอ่านบทเรียน" : "Back to the lesson"}
            </button>
          </div>
          <PracticeQuestion key={q.id} q={q} lang={lang} onDone={finishQuestion} onStuck={() => setStuckOn(q.stem)} />
        </section>
      )}

      {mode === "done" && (
        <section className="rounded-3xl bg-white p-6 text-center shadow-sm">
          <p className="text-5xl">{right / topic.practice.length >= 0.8 ? "🌟" : right / topic.practice.length >= 0.6 ? "🎉" : "💪"}</p>
          <p className="mt-2 text-2xl font-extrabold text-navy">
            {right}/{topic.practice.length} {th ? "ถูกตั้งแต่ครั้งแรก" : "right first time"}
          </p>
          <p className="mt-1 text-muted">
            {right / topic.practice.length >= 0.6
              ? th
                ? "เยี่ยมมาก! บทนี้ผ่านแล้ว"
                : "Great work! This topic is done."
              : th
                ? `ลองอ่านบทเรียนอีกรอบ หรือถาม${t.name}แล้วฝึกอีกครั้งนะ`
                : `Read the lesson again or ask ${t.name}, then practise once more. Every try makes your brain stronger.`}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={restart} className="min-h-14 rounded-2xl bg-white px-6 font-extrabold text-navy shadow-sm ring-2 ring-[#e2e5ee]">
              {th ? "ฝึกอีกครั้ง" : "Practise again"}
            </button>
            {next ? (
              <Link href={topicHref(courseId, next.id)} className="flex min-h-14 items-center rounded-2xl px-6 font-extrabold text-white" style={{ background: t.color }}>
                {th ? "บทต่อไป" : "Next topic"} →
              </Link>
            ) : (
              <Link href={back} className="flex min-h-14 items-center rounded-2xl px-6 font-extrabold text-white" style={{ background: t.color }}>
                {th ? "กลับหน้าวิชา" : "Back to the course"}
              </Link>
            )}
          </div>
        </section>
      )}

      <TeacherChat
        profile={profile}
        context={{
          courseId,
          unit: unit.title,
          topic: topic.title,
          goals: topic.goals,
          standard: topic.standard,
          lesson: lessonText(topic.lesson),
          done: topics.filter((x) => results[x.id] && results[x.id].best[0] / results[x.id].best[1] >= 0.6).map((x) => x.title),
          hard: topics.filter((x) => results[x.id] && results[x.id].best[0] / results[x.id].best[1] < 0.6).map((x) => x.title),
          question: mode === "practice" ? stuckOn : undefined,
        }}
        starters={
          mode === "practice" && stuckOn
            ? th
              ? ["ข้อนี้ติดค่ะ/ครับ ช่วยใบ้หน่อย", "ช่วยอธิบายบทนี้อีกแบบ"]
              : ["I'm stuck on this question. Can you give me a hint?", "Can you explain this topic another way?"]
            : th
              ? ["ช่วยอธิบายบทนี้ง่าย ๆ หน่อย", "ขอตัวอย่างเพิ่มอีกข้อ", "เรื่องนี้ใช้ในชีวิตจริงยังไง"]
              : ["Explain this topic in a simpler way", "Can I have another example?", "Where is this used in real life?"]
        }
      />
    </Page>
  );
}

function Block({ b, lang, color, teacher }: { b: LessonBlock; lang: "en" | "th"; color: string; teacher: string }) {
  switch (b.type) {
    case "text":
      return (
        <div className="rounded-3xl bg-white p-5 text-[16px] leading-relaxed text-navy shadow-sm">
          <Rich text={b.text} lang={lang} />
        </div>
      );
    case "example":
      return (
        <div className="rounded-3xl border-2 bg-white p-5 shadow-sm" style={{ borderColor: `${color}55` }}>
          <p className="font-extrabold" style={{ color }}>
            {lang === "th" ? "ตัวอย่าง" : "Example"}: <Rich text={b.title} lang={lang} />
          </p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-[15px] text-navy">
            {b.steps.map((s, i) => (
              <li key={i}>
                <Rich text={s} lang={lang} />
              </li>
            ))}
          </ol>
        </div>
      );
    case "terms":
      return (
        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <p className="font-extrabold text-navy">{lang === "th" ? "คำสำคัญ" : "Words to know"}</p>
          <dl className="mt-2 space-y-2">
            {b.terms.map((x, i) => (
              <div key={i} className="text-[15px]">
                <dt className="inline font-extrabold" style={{ color }}>
                  <Rich text={x.term} lang={lang} />
                </dt>
                <dd className="inline text-navy">
                  {" — "}
                  <Rich text={x.meaning} lang={lang} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      );
    case "tip":
      return (
        <div className="rounded-3xl bg-[#fff6dd] p-5 text-[15px] text-[#5c4300]">
          <span className="font-extrabold">💡 </span>
          <Rich text={b.text} lang={lang} />
        </div>
      );
    case "think":
      return (
        <div className="rounded-3xl p-5 text-[15px] text-navy" style={{ background: `${color}14` }}>
          <p className="font-extrabold" style={{ color }}>
            🤔 {lang === "th" ? "ลองคิดดู" : "Think about it"}
          </p>
          <Rich text={b.text} lang={lang} />
          <p className="mt-1 text-xs font-bold text-muted">{lang === "th" ? `คุยกับ ${teacher} ได้นะ` : `Talk it through with ${teacher}.`}</p>
        </div>
      );
    case "table":
      return (
        <div className="overflow-x-auto rounded-3xl bg-white p-4 shadow-sm">
          <table className="min-w-full border-collapse text-[15px]">
            <thead>
              <tr>
                {b.table.header.map((h, i) => (
                  <th key={i} className="border border-[#d9dde7] bg-[#f3f5fa] px-3 py-2 text-left text-navy">
                    <Rich text={h} lang={lang} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.table.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j} className="border border-[#d9dde7] px-3 py-2 text-navy">
                      <Rich text={c} lang={lang} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {b.table.caption && (
            <p className="mt-2 text-sm text-muted">
              <Rich text={b.table.caption} lang={lang} />
            </p>
          )}
        </div>
      );
    case "figure":
      return (
        <figure className="rounded-3xl bg-white p-4 shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`data:image/svg+xml;utf8,${encodeURIComponent(b.svg)}`} alt={b.alt} className="mx-auto max-h-72" />
        </figure>
      );
  }
}
