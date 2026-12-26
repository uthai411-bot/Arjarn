"use client";

import { levelsOpenAll } from "@/lib/school/open-levels";
import { bandFor, thaiHelpFor } from "@/lib/school/english";
import { soloLearner } from "@/lib/mode";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PASS, SCHOOL_HREF, TEACHERS, checkHref, courseLabel, courseTitle, familyName, findCourse, teacherName, thaiGrade } from "@/lib/school/catalog";
import { tx } from "@/lib/i18n";
import { useDocTitle } from "@/hooks/useDocTitle";
import { allTopics, loadCourse } from "@/lib/school/content";
import { band as bandOf, playful, stars } from "@/lib/school/game";
import { testSize } from "@/lib/school/pretest";
import { courseOpen, dueTopics } from "@/lib/school/progress";
import LevelMap from "./LevelMap";
import type { CourseContent } from "@/lib/school/types";
import TeacherChat from "./TeacherChat";
import { Bar, NoProfile, Page, Rich, ThaiHelpScope, useSchool } from "./shared";

/** /school/<course>: units and topics, the grade check, and the subject teacher. */
export default function CourseView({ courseId }: { courseId: string }) {
  const course = findCourse(courseId)!;
  const t = TEACHERS[course.family];
  const { profile, rec, ready, lang: ui } = useSchool();
  const th = ui === "th"; // chrome follows the child; lessons keep the course language
  useDocTitle(ready && profile ? `${courseTitle(course, ui)} — Botopia` : null);
  const [content, setContent] = useState<CourseContent | null | undefined>(undefined);
  useEffect(() => {
    loadCourse(courseId).then(setContent);
  }, [courseId]);

  if (!ready) return null;
  if (!profile) return <NoProfile />;
  const results = rec.topics[courseId] ?? {};
  const check = rec.checks[courseId];
  const preAll = rec.pre?.[courseId]?.all;
  const topics = content ? allTopics(content) : [];
  const done = topics.filter((x) => stars(results[x.id]) > 0);
  const hard = topics.filter((x) => results[x.id] && stars(results[x.id]) === 0);
  const b = bandFor(course, profile.age);
  const fun = playful(b);
  const starCount = topics.reduce((n, x) => n + stars(results[x.id]), 0);

  return (
    <Page
      back={course.ladder ? "/english" : SCHOOL_HREF}
      backLabel={tx(ui, "กลับไปโรงเรียนของฉัน", "Back to My School")}
      color={t.color}
      kicker={course.ladder ? `${t.emoji} ${teacherName(t, ui)} · Sky Bus English` : th ? `${t.emoji} ${teacherName(t, ui)} · ชั้น ${thaiGrade(course.grade)}` : `${t.emoji} ${teacherName(t, ui)} · Grade ${course.grade}`}
      title={courseTitle(course, ui)}
    >
      {!courseOpen(rec, profile.age, courseId) ? (
        <div className="rounded-3xl bg-white p-5 text-center shadow-sm">
          <p className="text-4xl">🔒</p>
          <p className="mt-2 font-bold text-navy">
            {tx(
              ui,
              `ผ่านแบบทดสอบวิชา${familyName(course.family, "th")} ชั้น ${thaiGrade(course.grade - 1)} เพื่อเปิดวิชานี้`,
              `Pass the Grade ${course.grade - 1} ${familyName(course.family, "en")} check to open this course.`,
            )}
          </p>
        </div>
      ) : content === undefined ? (
        <p className="p-6 text-center text-muted">{tx(ui, "กำลังโหลด…", "Loading…")}</p>
      ) : content === null ? (
        <div className="rounded-3xl bg-white p-5 text-center shadow-sm">
          <p className="text-4xl">✏️</p>
          <p className="mt-2 font-bold text-navy">{tx(ui, `${teacherName(t, ui)} กำลังเขียนบทเรียนของวิชานี้อยู่`, `${t.name} is still writing the lessons for this course.`)}</p>
        </div>
      ) : (
        <>
          <section className="rounded-3xl bg-white p-5 shadow-sm">
            <ThaiHelpScope mode={course.ladder ? thaiHelpFor(profile, rec, courseId) : "off"}>
              <Rich text={content.intro} lang={content.lang} className="text-[15px] leading-relaxed text-navy" />
            </ThaiHelpScope>
            {course.ladder && rec.placement?.start.course === courseId && (
              <Link href={`/school/${courseId}/play#${rec.placement.start.topic}`} className="mt-3 inline-flex min-h-11 items-center rounded-full bg-[#e6f7ec] px-4 font-extrabold text-[#1f7a43]">
                📍 {th ? "ด่านเริ่มต้นของฉัน" : "My start level"}
              </Link>
            )}
            <div className="mt-4 flex justify-between text-sm font-bold text-muted">
              <span>
                {fun ? `⭐ ${starCount}/${topics.length * 3}` : `${th ? "เรียนแล้ว" : "Topics done"} ${done.length}/${topics.length}`}
              </span>
              {course.label && <span>{courseLabel(course, ui)}</span>}
            </div>
            <div className="mt-1">
              <Bar value={done.length / Math.max(1, topics.length)} color={t.color} />
            </div>
          </section>

          {done.length === 0 && !course.ladder && (
            <section className="mt-6 rounded-3xl bg-white p-5 shadow-sm">
              <p className="text-lg font-extrabold text-navy">📝 {tx(ui, "ข้อสอบก่อนเรียน", "Pre-test")}</p>
              <p className="mt-1 text-sm text-muted">
                {tx(
                  ui,
                  `${testSize("all", topics.length)} ข้อ จากทุกบทของวิชานี้ ถูก 90% ขึ้นไป ข้ามทั้งวิชาได้เลย ถ้าไม่ถึง จะได้รู้ว่าควรเริ่มเรียนบทไหน`,
                  `${testSize("all", topics.length)} questions from every topic. Get 90% or more and you can skip the whole subject. If not, you'll know which topics to start with.`,
                )}
              </p>
              {preAll && (
                <p className="mt-2 text-sm font-bold text-navy">
                  {tx(ui, "ครั้งล่าสุด", "Last time")}: {preAll.s[0]}/{preAll.s[1]}
                </p>
              )}
              <Link href={`/school/${courseId}/testout#all`} className="mt-3 inline-flex min-h-12 items-center rounded-2xl px-5 font-extrabold text-white" style={{ background: t.color }}>
                {preAll ? tx(ui, "ลองอีกครั้ง", "Try again") : tx(ui, "เริ่มทำ", "Start")}
              </Link>
            </section>
          )}

          <LevelMap uiLang={ui} course={course} content={content} results={results} band={b} openAll={levelsOpenAll(profile)} />

          {content.units.some((u) => u.topics.some((x) => stars(results[x.id]) === 0)) && (
            <section className="mt-6 rounded-3xl bg-white p-5 shadow-sm">
              <p className="font-extrabold text-navy">⏩ {th ? "รู้แล้วใช่ไหม? ข้ามได้ทั้งหน่วย" : "Know it already? Skip a whole unit"}</p>
              <p className="mt-1 text-sm text-muted">
                {th ? "ทำข้อสอบ 10 ข้อของหน่วย ถ้าได้ 90% ขึ้นไปจะข้ามทุกบทในหน่วยนั้น ไม่ผ่านก็ไม่เสียอะไร" : "Take a 10-question test on a unit. Score 90% or more and every topic in it counts as done. Missing it costs nothing."}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {done.length > 0 && !course.ladder && (
                  <Link href={`/school/${courseId}/testout#all`} className="min-h-11 rounded-full bg-soft px-4 py-2.5 text-sm font-bold text-navy">
                    📝 {tx(ui, `ทั้งวิชา (${testSize("all", topics.length)} ข้อ)`, `Whole subject (${testSize("all", topics.length)} questions)`)}
                  </Link>
                )}
                {content.units
                  .filter((u) => u.topics.some((x) => stars(results[x.id]) === 0))
                  .map((u) => (
                    <Link key={u.id} href={`/school/${courseId}/testout#${u.id}`} className="min-h-11 rounded-full bg-soft px-4 py-2.5 text-sm font-bold text-navy">
                      <Rich text={u.title} lang={content.lang} />
                    </Link>
                  ))}
              </div>
            </section>
          )}

          {done.length > 0 && (
            <section className="mt-6 rounded-3xl bg-white p-5 shadow-sm">
              <p className="font-extrabold text-navy">🔁 {th ? "ทบทวนให้จำได้นาน" : "Review to remember"}</p>
              <p className="mt-1 text-sm text-muted">
                {(() => {
                  const n = dueTopics(rec, courseId).length;
                  return n > 0
                    ? th
                      ? `ถึงเวลาทบทวน ${n} บท · มีรอบ 5 (ผสมทั้งหน่วย) และรอบ 6 (ผสมทั้งวิชา) ด้วย`
                      : `${n} topic${n > 1 ? "s" : ""} ready to review · plus Round 5 (unit mix) and Round 6 (course mix)`
                    : th
                      ? "วันนี้ไม่มีบทค้าง ลองรอบ 5 (ผสมทั้งหน่วย) หรือรอบ 6 (ผสมทั้งวิชา) ได้"
                      : "Nothing due today. Try Round 5 (unit mix) or Round 6 (course mix).";
                })()}
              </p>
              <Link href={`/school/${courseId}/review`} className="mt-3 inline-flex min-h-12 items-center rounded-2xl bg-soft px-5 font-extrabold text-navy">
                {th ? "ไปทบทวน" : "Go to review"}
              </Link>
            </section>
          )}

          <section className="mt-6 rounded-3xl p-5 text-white shadow-md" style={{ background: t.color }}>
            <p className="text-lg font-extrabold">{fun ? (th ? "👾 ด่านบอส · แบบทดสอบประจำชั้น" : "👾 Boss level · Grade check") : th ? "🏁 แบบทดสอบประจำชั้น" : "🏁 Grade check"}</p>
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

          {!soloLearner() && <TeacherChat
            profile={profile}
            context={{ courseId, done: done.map((x) => x.title), hard: hard.map((x) => x.title) }}
            starters={th ? ["วิชานี้เรียนอะไรบ้าง", "ควรเริ่มจากบทไหนดี", "ช่วยทบทวนบทที่ยากให้หน่อย"] : ["What will I learn in this course?", "Where should I start?", "Help me review a topic I found hard"]}
          />}
        </>
      )}
    </Page>
  );
}
