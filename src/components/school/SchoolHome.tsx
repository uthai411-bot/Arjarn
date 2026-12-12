"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  FAMILY_NAME,
  GRADES,
  TEACHERS,
  TRACKS,
  type Course,
  courseHref,
  coursesOf,
  tracksAt,
  ukYear,
} from "@/lib/school/catalog";
import { type SchoolIndex, loadIndex } from "@/lib/school/content";
import { isOpen, startGrade, topicsDone, updateSchool } from "@/lib/school/progress";
import type { Track } from "@/lib/school/types";
import { Bar, NoProfile, Page, useSchool } from "./shared";
import ThemePicker from "./ThemePicker";

/** /school: pick a grade (and, from Grade 10, a system), then a subject. */
export default function SchoolHome() {
  const { profile, rec, ready, reload } = useSchool();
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
  const courses = coursesOf(grade, track);
  const anyOpen = (g: number) => (["math", "english", "science", "computing", "thai", "social"] as const).some((f) => isOpen(rec, profile.age, g, f));

  const pick = (g: number) => {
    updateSchool((r) => {
      r.viewing = g;
    }, profile.id);
    reload();
  };

  return (
    <Page back="/journey" backLabel="Back to my journey" kicker={`${profile.avatarEmoji} ${profile.name} · Botopia School`} title="My School">
      <Link
        href="/botopia"
        className="mb-4 flex min-h-12 w-full items-center gap-3 rounded-2xl bg-gradient-to-r from-[#2e86de] to-[#43c463] px-4 py-2.5 font-extrabold text-white shadow-sm transition active:scale-[0.99]"
      >
        <span className="text-2xl" aria-hidden>
          🤖
        </span>
        <span className="flex-1">Back to Botopia</span>
        <span aria-hidden>▶</span>
      </Link>
      <section className="rounded-3xl bg-white p-4 shadow-sm sm:p-5">
        <p className="font-extrabold text-navy">Choose a grade</p>
        <p className="mt-0.5 text-sm text-muted">
          You start in G.{start}. Earlier grades are open for review. Pass a subject&apos;s grade check to open the next grade in that subject.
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
                aria-label={`Grade ${g}${open ? "" : ", locked"}`}
                className={`flex min-h-14 flex-col items-center justify-center rounded-2xl text-sm font-extrabold transition active:scale-95 ${
                  sel ? "bg-purple text-white shadow-md" : open ? "bg-[#eef0fb] text-navy" : "bg-[#f3f4f7] text-[#a9b0bd]"
                }`}
              >
                <span className="text-lg leading-none">{open ? `G.${g}` : "🔒"}</span>
                {!open && <span className="mt-0.5 text-[10px] font-bold opacity-80">G.{g}</span>}
              </button>
            );
          })}
        </div>
      </section>

      <ThemePicker initial={rec.themes ?? []} onChange={reload} />

      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-extrabold text-navy">
          G.{grade} <span className="text-base font-bold text-muted">· UK Year {ukYear(grade)}</span>
        </h2>
      </div>

      {track && (
        <div className="mt-3 rounded-3xl bg-white p-3 shadow-sm">
          <p className="px-1 text-sm font-bold text-navy">Which system do you follow?</p>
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
                <span aria-hidden>{TRACKS[k].emoji}</span> {TRACKS[k].name}
                <span className="block text-xs font-bold opacity-75">{TRACKS[k].detail}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {courses.map((c) => (
          <CourseCard key={c.id} course={c} open={isOpen(rec, profile.age, c.grade, c.family)} ready={index?.courses[c.id]} done={topicsDone(rec, c.id)} passed={!!rec.checks[c.id]?.passed} />
        ))}
      </div>
    </Page>
  );
}

function CourseCard({ course, open, ready, done, passed }: {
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
          {course.family === "thai" ? FAMILY_NAME.thai : FAMILY_NAME[course.family]} · {t.name}
        </p>
        <p className="font-extrabold leading-snug text-navy">{course.title}</p>
        {course.label && <p className="text-xs text-muted">{course.label}</p>}
        <div className="mt-2">
          {!open ? (
            <p className="text-xs font-bold text-muted">Pass the Grade {course.grade - 1} {FAMILY_NAME[course.family]} check to open</p>
          ) : !ready ? (
            <p className="text-xs font-bold text-[#b7791f]">Lessons are being written</p>
          ) : (
            <>
              <div className="mb-1 flex justify-between text-xs font-bold text-muted">
                <span>
                  {done}/{ready.topics} topics
                </span>
                {passed && <span className="text-[#2f9e5b]">✓ Grade check passed</span>}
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
