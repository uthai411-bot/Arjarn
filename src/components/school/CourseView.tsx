"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FAMILY_NAME, PASS, SCHOOL_HREF, TEACHERS, checkHref, findCourse, thaiGrade, topicHref } from "@/lib/school/catalog";
import { allTopics, loadCourse } from "@/lib/school/content";
import { courseOpen } from "@/lib/school/progress";
import type { CourseContent } from "@/lib/school/types";
import TeacherChat from "./TeacherChat";
import { Bar, NoProfile, Page, Rich, useSchool } from "./shared";

/** /school/<course>: units and topics, the grade check, and the subject teacher. */
export default function CourseView({ courseId }: { courseId: string }) {
  const course = findCourse(courseId)!;
  const t = TEACHERS[course.family];
  const th = course.lang === "th";
  const { profile, rec, ready } = useSchool();
  const [content, setContent] = useState<CourseContent | null | undefined>(undefined);
  useEffect(() => {
    loadCourse(courseId).then(setContent);
  }, [courseId]);

  if (!ready) return null;
  if (!profile) return <NoProfile />;
  const results = rec.topics[courseId] ?? {};
  const check = rec.checks[courseId];
  const topics = content ? allTopics(content) : [];
  const done = topics.filter((x) => results[x.id] && results[x.id].best[0] / results[x.id].best[1] >= 0.6);
  const hard = topics.filter((x) => results[x.id] && results[x.id].best[0] / results[x.id].best[1] < 0.6);

  return (
    <Page
      back={SCHOOL_HREF}
      backLabel="Back to My School"
      color={t.color}
      kicker={`${t.emoji} ${t.name} · Grade ${course.grade} · ${thaiGrade(course.grade)}`}
      title={course.title}
    >
      {!courseOpen(rec, profile.age, courseId) ? (
        <div className="rounded-3xl bg-white p-5 text-center shadow-sm">
          <p className="text-4xl">🔒</p>
          <p className="mt-2 font-bold text-navy">
            Pass the Grade {course.grade - 1} {FAMILY_NAME[course.family]} check to open this course.
          </p>
        </div>
      ) : content === undefined ? (
        <p className="p-6 text-center text-muted">Loading…</p>
      ) : content === null ? (
        <div className="rounded-3xl bg-white p-5 text-center shadow-sm">
          <p className="text-4xl">✏️</p>
          <p className="mt-2 font-bold text-navy">{t.name} is still writing the lessons for this course.</p>
        </div>
      ) : (
        <>
          <section className="rounded-3xl bg-white p-5 shadow-sm">
            <Rich text={content.intro} lang={content.lang} className="text-[15px] leading-relaxed text-navy" />
            <div className="mt-4 flex justify-between text-sm font-bold text-muted">
              <span>
                {th ? "เรียนแล้ว" : "Topics done"} {done.length}/{topics.length}
              </span>
              {course.label && <span>{course.label}</span>}
            </div>
            <div className="mt-1">
              <Bar value={done.length / Math.max(1, topics.length)} color={t.color} />
            </div>
          </section>

          {content.units.map((u, ui) => (
            <section key={u.id} className="mt-5">
              <h2 className="px-1 text-lg font-extrabold text-navy">
                <span className="text-muted">{th ? "หน่วยที่" : "Unit"} {ui + 1} · </span>
                <Rich text={u.title} lang={content.lang} />
              </h2>
              <ol className="mt-2 space-y-2">
                {u.topics.map((x) => {
                  const r = results[x.id];
                  const pct = r ? r.best[0] / r.best[1] : null;
                  return (
                    <li key={x.id}>
                      <Link href={topicHref(courseId, x.id)} className="flex min-h-16 items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-sm active:scale-[0.99]">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-extrabold"
                          style={pct !== null && pct >= 0.6 ? { background: t.color, color: "white" } : { background: `${t.color}1f`, color: t.color }}
                          aria-hidden
                        >
                          {pct !== null && pct >= 0.6 ? "✓" : allTopics(content).indexOf(x) + 1}
                        </span>
                        <span className="min-w-0 flex-1 font-bold text-navy">
                          <Rich text={x.title} lang={content.lang} />
                        </span>
                        {r && (
                          <span className="shrink-0 text-xs font-bold text-muted">
                            {r.best[0]}/{r.best[1]}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}

          <section className="mt-6 rounded-3xl p-5 text-white shadow-md" style={{ background: t.color }}>
            <p className="text-lg font-extrabold">🏁 {th ? "แบบทดสอบประจำชั้น" : "Grade check"}</p>
            <p className="mt-1 text-sm font-bold opacity-90">
              {th
                ? `ทำได้ ${Math.round(PASS * 100)}% ขึ้นไปเพื่อเปิดชั้นถัดไปของวิชานี้ ลองได้ทุกเมื่อ แม้ยังเรียนไม่ครบ`
                : `Score ${Math.round(PASS * 100)}% or more to open the next grade in this subject. You can try it any time, even before finishing every topic.`}
            </p>
            {check && (
              <p className="mt-2 text-sm font-extrabold">
                {th ? "คะแนนดีที่สุด" : "Best score"} {check.best[0]}/{check.best[1]} {check.passed ? (th ? "· ผ่านแล้ว ✓" : "· Passed ✓") : ""}
              </p>
            )}
            <Link href={checkHref(courseId)} className="mt-3 inline-flex min-h-12 items-center rounded-2xl bg-white px-5 font-extrabold" style={{ color: t.color }}>
              {check ? (th ? "ทำอีกครั้ง" : "Try again") : th ? "เริ่มทำ" : "Start the check"}
            </Link>
          </section>

          <TeacherChat
            profile={profile}
            context={{ courseId, done: done.map((x) => x.title), hard: hard.map((x) => x.title) }}
            starters={th ? ["วิชานี้เรียนอะไรบ้าง", "ควรเริ่มจากบทไหนดี", "ช่วยทบทวนบทที่ยากให้หน่อย"] : ["What will I learn in this course?", "Where should I start?", "Help me review a topic I found hard"]}
          />
        </>
      )}
    </Page>
  );
}
