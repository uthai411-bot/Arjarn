"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { type SubjectInfo, isSetOf, subjectHref, subjectsByTrack } from "@/lib/prep/subjects";
import { type Attempt, loadAttempts } from "@/lib/prep/progress";
import type { Language } from "@/types";
import { tx } from "@/lib/i18n";
import { useDocTitle } from "@/hooks/useDocTitle";
import { useChildLang } from "./usePrepText";

/** /prep: pick a subject. Shows how many sets each subject has been tried. Chrome follows the
 *  child's language; the Thai-track papers are Thai and the EP papers English, by design. */
export default function SubjectPicker() {
  const [attempts, setAttempts] = useState<Record<string, Attempt[]>>({});
  const lang = useChildLang();
  useDocTitle(tx(lang, "ฝึกสอบเข้า ม.1 สาธิต — Botopia", "Satit M.1 Entrance Prep — Botopia"));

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
          aria-label={tx(lang, "กลับไปหน้าเส้นทางเรียน", "Back to my journey")}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-xl shadow-sm"
        >
          ←
        </Link>
        <div>
          {lang === "th" && <p className="text-xs font-bold uppercase tracking-wide text-purple">Satit M.1 Entrance Prep</p>}
          <h1 className="text-2xl font-extrabold leading-tight text-navy">{tx(lang, "ฝึกสอบเข้า ม.1 โรงเรียนสาธิต", "Satit M.1 entrance practice")}</h1>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <p className="font-bold text-navy">{tx(lang, "เลือกวิชาที่จะฝึก", "Choose a subject to practise")}</p>
          <p className="mt-1 text-sm text-muted">
            {tx(
              lang,
              "แต่ละวิชามีบทสรุปเนื้อหาตามหัวข้อ และชุดข้อสอบเสมือนจริง 100 ชุด พร้อมเฉลยวิธีทำทีละขั้น ข้อสอบทุกข้อแต่งขึ้นใหม่ตามแนวและขอบเขตของการสอบจริง ไม่ใช่ข้อสอบจริงของโรงเรียนใด",
              "Each subject has topic lessons and 100 realistic practice papers with step-by-step solutions. Every question is newly written to match the style and scope of the real exam; none is a real paper from any school.",
            )}
          </p>
        </div>

        <section className="mt-6 rounded-3xl bg-white/60 p-4 sm:p-5" aria-labelledby="prep-track-regular">
          <h2 id="prep-track-regular" className="text-lg font-extrabold text-navy">
            {tx(lang, "🏫 ภาคปกติ (หลักสูตรไทย)", "🏫 Thai programme (Thai curriculum)")}
          </h2>
          {lang === "en" && <p className="mt-1 text-sm text-muted">The papers, solutions and lessons of the Thai programme are in Thai.</p>}
          <SubjectCards subjects={subjectsByTrack("regular")} attempts={attempts} lang={lang} />
        </section>

        <section className="mt-6 rounded-3xl bg-white/60 p-4 sm:p-5" aria-labelledby="prep-track-ep">
          <h2 id="prep-track-ep" lang="en" className="text-lg font-extrabold text-navy">
            🌏 English Program (EP)
          </h2>
          <p className="mt-1 text-sm text-muted">
            {tx(lang, "ข้อสอบ เฉลย และบทสรุปเนื้อหาของ EP เป็นภาษาอังกฤษทั้งหมด", "EP papers, solutions and lessons are entirely in English.")}
          </p>
          <SubjectCards subjects={subjectsByTrack("ep")} attempts={attempts} lang={lang} />
        </section>
      </main>
    </div>
  );
}

function SubjectCards({ subjects, attempts, lang }: { subjects: SubjectInfo[]; attempts: Record<string, Attempt[]>; lang: Language }) {
  return (
    <ul className="mt-3 grid gap-4 sm:grid-cols-3">
      {subjects.map((s) => {
        const tried = Object.keys(attempts).filter((id) => isSetOf(id, s.id)).length;
        // EP cards and every card in English mode lead with the English title and blurb; in Thai mode
        // the Thai-track cards lead with Thai and show the English title underneath.
        const ep = s.lang === "en" || lang === "en";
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
              {lang === "th" && (
                <span className="text-sm font-semibold text-muted" lang={ep ? undefined : "en"}>
                  {ep ? s.title.th : s.title.en}
                </span>
              )}
              <span className="mt-2 flex-1 text-sm text-navy/80" lang={ep ? "en" : undefined}>
                {ep ? s.blurb.en : s.blurb.th}
              </span>
              <span className="mt-4 text-sm font-bold" style={{ color: s.color }}>
                {tx(lang, `ทำไปแล้ว ${tried} / 100 ชุด`, `${tried} / 100 sets done`)}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
