"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { type SubjectInfo, isSetOf, subjectHref, subjectsByTrack } from "@/lib/prep/subjects";
import { type Attempt, loadAttempts } from "@/lib/prep/progress";

/** /prep: pick a subject. Shows how many sets each subject has been tried. */
export default function SubjectPicker() {
  const [attempts, setAttempts] = useState<Record<string, Attempt[]>>({});

  useEffect(() => {
    // localStorage only exists in the browser, so saved results load after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAttempts(loadAttempts());
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#EEF2FF] to-[#FFF7E6] pb-12">
      <header className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-5 sm:px-6">
        <Link
          href="/journey"
          aria-label="กลับไปหน้าเส้นทางเรียน"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-xl shadow-sm"
        >
          ←
        </Link>
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-purple">Satit M.1 Entrance Prep</p>
          <h1 className="text-2xl font-extrabold leading-tight text-navy">ฝึกสอบเข้า ม.1 โรงเรียนสาธิต</h1>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <p className="font-bold text-navy">เลือกวิชาที่จะฝึก</p>
          <p className="mt-1 text-sm text-muted">
            แต่ละวิชามีบทสรุปเนื้อหาตามหัวข้อ และชุดข้อสอบเสมือนจริง 100 ชุด พร้อมเฉลยวิธีทำทีละขั้น
            ข้อสอบทุกข้อแต่งขึ้นใหม่ตามแนวและขอบเขตของการสอบจริง ไม่ใช่ข้อสอบจริงของโรงเรียนใด
          </p>
        </div>

        <section className="mt-6 rounded-3xl bg-white/60 p-4 sm:p-5" aria-labelledby="prep-track-regular">
          <h2 id="prep-track-regular" className="text-lg font-extrabold text-navy">
            🏫 ภาคปกติ (หลักสูตรไทย)
          </h2>
          <SubjectCards subjects={subjectsByTrack("regular")} attempts={attempts} />
        </section>

        <section className="mt-6 rounded-3xl bg-white/60 p-4 sm:p-5" aria-labelledby="prep-track-ep">
          <h2 id="prep-track-ep" lang="en" className="text-lg font-extrabold text-navy">
            🌏 English Program (EP)
          </h2>
          <p className="mt-1 text-sm text-muted">
            ข้อสอบ เฉลย และบทสรุปเนื้อหาของ EP เป็นภาษาอังกฤษทั้งหมด ·{" "}
            <span lang="en">EP papers, solutions and lessons are entirely in English.</span>
          </p>
          <SubjectCards subjects={subjectsByTrack("ep")} attempts={attempts} />
        </section>
      </main>
    </div>
  );
}

function SubjectCards({ subjects, attempts }: { subjects: SubjectInfo[]; attempts: Record<string, Attempt[]> }) {
  return (
    <ul className="mt-3 grid gap-4 sm:grid-cols-3">
      {subjects.map((s) => {
        const tried = Object.keys(attempts).filter((id) => isSetOf(id, s.id)).length;
        // EP cards lead with the English title and blurb, since everything inside is in English.
        const ep = s.lang === "en";
        return (
          <li key={s.id}>
            <Link
              href={subjectHref(s.id)}
              className="flex h-full flex-col rounded-3xl p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              style={{ background: s.tint }}
            >
              <span className="text-5xl" aria-hidden>
                {s.emoji}
              </span>
              <span className="mt-3 text-xl font-extrabold text-navy" lang={ep ? "en" : undefined}>
                {ep ? s.title.en : s.title.th}
              </span>
              <span className="text-sm font-semibold text-muted" lang={ep ? undefined : "en"}>
                {ep ? s.title.th : s.title.en}
              </span>
              <span className="mt-2 flex-1 text-sm text-navy/80" lang={ep ? "en" : undefined}>
                {ep ? s.blurb.en : s.blurb.th}
              </span>
              <span className="mt-4 text-sm font-bold" style={{ color: s.color }}>
                ทำไปแล้ว {tried} / 100 ชุด
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
