"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  GRADES,
  TEACHERS,
  TRACKS,
  type Course,
  courseHref,
  courseLabel,
  courseTitle,
  coursesOf,
  familyName,
  teacherName,
  thaiGrade,
  trackDetail,
  tracksAt,
  ukYear,
} from "@/lib/school/catalog";
import type { Language } from "@/types";
import { tx } from "@/lib/i18n";
import { useDocTitle } from "@/hooks/useDocTitle";
import { type SchoolIndex, loadIndex } from "@/lib/school/content";
import { isOpen, startGrade, topicsDone, updateSchool } from "@/lib/school/progress";
import type { Track } from "@/lib/school/types";
import { aiAllowed } from "@/lib/school/ai-switch";
import { Bar, NoProfile, Page, useSchool } from "./shared";
import ThemePicker from "./ThemePicker";

/** /school: pick a grade (and, from Grade 10, a system), then a subject. */
export default function SchoolHome() {
  const { profile, rec, ready, reload, lang } = useSchool();
  useDocTitle(ready && profile ? tx(lang, "โรงเรียน Botopia", "Botopia School") : null);
  const [index, setIndex] = useState<SchoolIndex | null>(null);
  useEffect(() => {
    loadIndex().then(setIndex);
  }, []);

  if (!ready) return null;
  if (!profile) return <NoProfile />;
  const start = startGrade(rec, profile.age);
  const grade = rec.viewing ?? start;
  const tracks = tracksAt(grade);
  const track: Exclude<Track, "core"> | undefined = tracks.length ? (rec.track && tracks.includes(rec.track) ? rec.track : tracks[0]) : undefined;
  // One edition of the AI subject at a time: Grades 10–12 follow the system (Thai system → Thai edition, UK/US/IB → English);
  // Grades 3–9 follow the child's own pick (English by default, so earlier progress stays on the shelf).
  const aiThai = grade >= 10 ? track === "th" : rec.aiEdition === "th";
  const hasAi = grade >= 3 && aiAllowed(profile);
  const courses = coursesOf(grade, track).filter((c) => c.family !== "ai" || (aiAllowed(profile) && c.id.endsWith("-ai-th") === aiThai));
  const anyOpen = (g: number) => (["math", "english", "science", "computing", "thai", "social", "ai"] as const).some((f) => isOpen(rec, profile.age, g, f));

  const pick = (g: number) => {
    updateSchool((r) => {
      r.viewing = g;
    }, profile.id);
    reload();
  };

  return (
    <Page
      back="/journey"
      backLabel={tx(lang, "กลับไปที่เส้นทาง", "Back to my journey")}
      kicker={`${profile.avatarEmoji} ${profile.name} · ${tx(lang, "โรงเรียน Botopia", "Botopia School")}`}
      title={tx(lang, "โรงเรียนของฉัน", "My School")}
    >
      <Link
        href="/botopia"
        className="mb-4 flex min-h-12 w-full items-center gap-3 rounded-2xl bg-gradient-to-r from-[#2e86de] to-[#43c463] px-4 py-2.5 font-extrabold text-white shadow-sm transition active:scale-[0.99]"
      >
        <span className="text-2xl" aria-hidden>
          🤖
        </span>
        <span className="flex-1">{tx(lang, "กลับไป Botopia", "Back to Botopia")}</span>
        <span aria-hidden>▶</span>
      </Link>
      <section className="rounded-3xl bg-white p-4 shadow-sm sm:p-5">
        <p className="font-extrabold text-navy">{tx(lang, "เลือกชั้นเรียน", "Choose a grade")}</p>
        <p className="mt-0.5 text-sm text-muted">
          {tx(
            lang,
            `เธอเริ่มที่ชั้น ${thaiGrade(start)} ทุกชั้นเปิดให้เรียนได้ ไปได้ไกลเท่าที่เธอเรียนรู้ ถ้าเก่งแล้วลองข้ามไปชั้นที่ยากขึ้นได้เลย`,
            `You start in G.${start}. Every grade is open: go as far as you can learn. If you are already strong, jump ahead to a harder grade.`,
          )}
        </p>
        <div className="mt-3 grid grid-cols-6 gap-2 sm:grid-cols-12">
          {GRADES.map((g) => {
            const open = anyOpen(g);
            const sel = g === grade;
            return (
              <button
                key={g}
                type="button"
                onClick={() => open && pick(g)}
                aria-pressed={sel}
                aria-label={tx(lang, `ชั้น ${thaiGrade(g)}${open ? "" : " ล็อกอยู่"}`, `Grade ${g}${open ? "" : ", locked"}`)}
                className={`flex min-h-14 flex-col items-center justify-center rounded-2xl text-sm font-extrabold transition active:scale-95 ${
                  sel ? "bg-purple text-white shadow-md" : open ? "bg-[#eef0fb] text-navy" : "bg-[#f3f4f7] text-[#a9b0bd]"
                }`}
              >
                <span className="text-lg leading-none">{open ? (lang === "th" ? thaiGrade(g) : `G.${g}`) : "🔒"}</span>
                {!open && <span className="mt-0.5 text-[10px] font-bold opacity-80">{lang === "th" ? thaiGrade(g) : `G.${g}`}</span>}
              </button>
            );
          })}
        </div>
      </section>

      <Link href="/english" className="mt-4 flex min-h-16 w-full items-center gap-3 rounded-3xl bg-gradient-to-r from-[#4f8ef7] to-[#7c4dff] px-5 py-3 font-extrabold text-white shadow-sm active:scale-[0.99]">
        <span className="text-3xl" aria-hidden>
          🐦
        </span>
        <span className="flex-1">
          {tx(lang, "ภาษาอังกฤษตั้งแต่ศูนย์ (Sky Bus English)", "English from zero (Sky Bus English)")}
          <span className="block text-sm font-bold opacity-90">{tx(lang, "สำหรับทุกวัย ตั้งแต่คำแรก ๆ ถึงระดับ B2", "For every age, from the first word to B2")}</span>
        </span>
        <span aria-hidden>▶</span>
      </Link>

      <ThemePicker initial={rec.themes ?? []} onChange={reload} lang={lang} />

      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-extrabold text-navy">
          {lang === "th" ? `ชั้น ${thaiGrade(grade)}` : `G.${grade}`} <span className="text-base font-bold text-muted">· UK Year {ukYear(grade)}</span>
        </h2>
      </div>

      {track && (
        <div className="mt-3 rounded-3xl bg-white p-3 shadow-sm">
          <p className="px-1 text-sm font-bold text-navy">{tx(lang, "เธอเรียนหลักสูตรไหน?", "Which system do you follow?")}</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {tracks.map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={k === track}
                onClick={() => {
                  updateSchool((r) => {
                    r.track = k;
                  }, profile.id);
                  reload();
                }}
                className={`min-h-14 rounded-2xl px-3 text-left text-sm font-extrabold ${k === track ? "bg-navy text-white" : "bg-[#eef0fb] text-navy"}`}
              >
                <span aria-hidden>{TRACKS[k].emoji}</span> {k === "th" ? tx(lang, "ไทย", "Thai") : TRACKS[k].name}
                <span className="block text-xs font-bold opacity-75">{trackDetail(k, lang)}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {hasAi && grade < 10 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-3xl bg-white p-3 shadow-sm">
          <p className="px-1 text-sm font-bold text-navy">{tx(lang, "วิชา AI เรียนเป็นภาษา", "The AI subject in")}</p>
          {(["en", "th"] as const).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={(k === "th") === aiThai}
              onClick={() => {
                updateSchool((r) => {
                  r.aiEdition = k;
                }, profile.id);
                reload();
              }}
              className={`min-h-11 rounded-2xl px-4 text-sm font-extrabold ${(k === "th") === aiThai ? "bg-navy text-white" : "bg-[#eef0fb] text-navy"}`}
            >
              {k === "th" ? tx(lang, "ไทย", "Thai") : tx(lang, "อังกฤษ (EP)", "English (EP)")}
            </button>
          ))}
        </div>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {courses.map((c) => (
          <CourseCard key={c.id} lang={lang} course={c} open={isOpen(rec, profile.age, c.grade, c.family)} ready={index?.courses[c.id]} done={topicsDone(rec, c.id)} passed={!!rec.checks[c.id]?.passed} />
        ))}
      </div>
    </Page>
  );
}

function CourseCard({ lang, course, open, ready, done, passed }: {
  lang: Language;
  course: Course;
  open: boolean;
  ready?: { topics: number };
  done: number;
  passed: boolean;
}) {
  const t = TEACHERS[course.family];
  const body = (
    <div className={`flex h-full gap-3 rounded-3xl bg-white p-4 shadow-sm ${open ? "" : "opacity-60"}`}>
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl" style={{ background: `${t.color}1f` }} aria-hidden>
        {open ? t.emoji : "🔒"}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold" style={{ color: t.color }}>
          {familyName(course.family, lang)} · {teacherName(t, lang)}
        </p>
        <p className="font-extrabold leading-snug text-navy">{courseTitle(course, lang)}</p>
        {course.label && <p className="text-xs text-muted">{courseLabel(course, lang)}</p>}
        <div className="mt-2">
          {!open ? (
            <p className="text-xs font-bold text-muted">
              {tx(
                lang,
                `ผ่านแบบทดสอบวิชา${familyName(course.family, "th")} ชั้น ${thaiGrade(course.grade - 1)} เพื่อเปิด`,
                `Pass the Grade ${course.grade - 1} ${familyName(course.family, "en")} check to open`,
              )}
            </p>
          ) : !ready ? (
            <p className="text-xs font-bold text-[#b7791f]">{tx(lang, "คุณครูกำลังเขียนบทเรียนอยู่", "Lessons are being written")}</p>
          ) : (
            <>
              <div className="mb-1 flex justify-between text-xs font-bold text-muted">
                <span>
                  {done}/{ready.topics} {tx(lang, "บท", "topics")}
                </span>
                {passed && <span className="text-[#2f9e5b]">{tx(lang, "✓ ผ่านแบบทดสอบประจำชั้นแล้ว", "✓ Grade check passed")}</span>}
              </div>
              <Bar value={done / ready.topics} color={t.color} />
            </>
          )}
        </div>
      </div>
    </div>
  );
  return open && ready ? (
    <Link href={courseHref(course.id)} className="block active:scale-[0.99]">
      {body}
    </Link>
  ) : (
    <div aria-disabled>{body}</div>
  );
}
