"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SUBJECTS, subjectHref } from "@/lib/prep/subjects";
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

        <ul className="mt-5 grid gap-4 sm:grid-cols-3">
          {SUBJECTS.map((s) => {
            const tried = Object.keys(attempts).filter((id) => id.startsWith(`${s.id}-`)).length;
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
                  <span className="mt-3 text-xl font-extrabold text-navy">{s.title.th}</span>
                  <span className="text-sm font-semibold text-muted">{s.title.en}</span>
                  <span className="mt-2 flex-1 text-sm text-navy/80">{s.blurb.th}</span>
                  <span className="mt-4 text-sm font-bold" style={{ color: s.color }}>
                    ทำไปแล้ว {tried} / 100 ชุด
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}
