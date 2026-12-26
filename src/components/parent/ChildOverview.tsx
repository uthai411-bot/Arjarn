"use client";

// The first thing a parent sees for a child. Three questions, in order: how was the week, where does the child
// need help, and what are they learning. Everything else is one tap away in the other tabs.
import { useEffect, useState } from "react";
import { type BotopiaSave, dayKey, peekSave } from "@/lib/botopia/save";
import { tx } from "@/lib/i18n";
import { activity, courseReports, weekSummary } from "@/lib/school/report";
import type { Language, Profile } from "@/types";
import { Today } from "./ScheduleCard";
import { Tile, dateText, emojiOf, minutes, titleOf, useNames, useRecord } from "./LearningReportCard";

export default function ChildOverview({
  profile,
  language: lang,
  onChange,
  onCourse,
}: {
  profile: Profile;
  language: Language;
  onChange: (p: Profile) => void;
  /** Open the subjects tab, at this course when one is given. */
  onCourse: (id?: string) => void;
}) {
  const { rec } = useRecord(profile.id);
  const [save, setSave] = useState<BotopiaSave | null>(null);
  useEffect(() => {
    // localStorage only exists in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSave(peekSave(profile.id));
  }, [profile.id]);
  const courses = rec ? courseReports(rec) : [];
  const { index, topicName, what } = useNames(courses.map((c) => c.id), lang);
  if (!rec) return null;

  const w = weekSummary(rec);
  const last = activity(rec)[0];
  const weak = courses.flatMap((c) => c.weak.map((t) => ({ c: c.id, t })));
  const played = Array.from({ length: 7 }, (_, i) => dayKey(6 - i)).reduce((n, d) => n + Math.round((save?.log?.[d]?.ms ?? 0) / 60_000), 0);
  const card = "rounded-3xl bg-white p-5 shadow-sm";

  return (
    <>
      <Today profile={profile} lang={lang} onChange={onChange} />
      <section className={card}>
        <h3 className="text-xl font-extrabold text-navy">
          {w.activeDays > 0
            ? tx(lang, `7 วันนี้ ${profile.name} เรียน ${w.activeDays} วัน`, `${profile.name} studied on ${w.activeDays} of the last 7 days`)
            : tx(lang, `7 วันนี้ ${profile.name} ยังไม่ได้เรียน`, `${profile.name} has not studied in the last 7 days`)}
        </h3>
        {w.activeDays > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Tile label={tx(lang, "เวลาเรียน", "Study time")} value={w.secs ? minutes(w.secs, lang) : "–"} />
            <Tile label={tx(lang, "แบบฝึกหัดที่ทำ", "Practice sets")} value={tx(lang, `${w.tries} ชุด`, String(w.tries))} />
            <Tile label={tx(lang, "ตอบถูก", "Right answers")} value={w.average === null ? "–" : `${w.average}%`} />
          </div>
        )}
        {last && (
          <p className="mt-3 text-sm text-navy">
            <b>{tx(lang, "เรียนล่าสุด", "Latest")}:</b> {what(last)} ({titleOf(last.c, lang)}) {last.s[0]}/{last.s[1]} · {dateText(last.at, lang)}
          </p>
        )}
        {played > 0 && (
          <p className="mt-1 text-sm text-muted">{tx(lang, `เล่นเกม Botopia ${played} นาทีใน 7 วันนี้`, `Played the Botopia game for ${played} minutes in the last 7 days`)}</p>
        )}
      </section>

      {courses.length > 0 && (
        <section className={card}>
          <h3 className="text-lg font-extrabold text-navy">{tx(lang, "ช่วยลูกตรงไหนดี", "Where to help")}</h3>
          {weak.length === 0 ? (
            <p className="mt-1 text-sm text-navy">✅ {tx(lang, "ยังไม่มีบทที่ต้องฝึกเพิ่ม ทุกบทที่ทำได้คะแนน 60% ขึ้นไป", "Nothing needs extra practice: every topic so far is at 60% or more.")}</p>
          ) : (
            <>
              <p className="mt-1 text-sm text-muted">{tx(lang, "บทที่ตอบถูกไม่ถึง 60% แตะเพื่อดูข้อที่ผิด", "Topics under 60% right. Tap one to see the questions missed.")}</p>
              <ul className="mt-2 space-y-2">
                {weak.slice(0, 3).map((x) => (
                  <li key={x.c + x.t}>
                    <button type="button" onClick={() => onCourse(x.c)} className="flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl bg-[#fff8e1] px-4 py-2 text-left text-[#5c4300]">
                      <span>
                        <span className="block text-sm font-extrabold">{topicName(x.c, x.t)}</span>
                        <span className="block text-xs">{titleOf(x.c, lang)}</span>
                      </span>
                      <span aria-hidden>›</span>
                    </button>
                  </li>
                ))}
              </ul>
              {weak.length > 3 && <p className="mt-2 text-sm text-muted">{tx(lang, `และอีก ${weak.length - 3} บท ดูได้ในแท็บวิชาเรียน`, `and ${weak.length - 3} more in the Subjects tab`)}</p>}
            </>
          )}
        </section>
      )}

      <section className={card}>
        <h3 className="text-lg font-extrabold text-navy">{tx(lang, "วิชาที่กำลังเรียน", "Learning now")}</h3>
        {courses.length === 0 ? (
          <p className="mt-1 text-sm text-navy">
            {tx(lang, "ยังไม่ได้เริ่มเรียนใน Botopia School เมื่อเรียนจบบทแรก คะแนนจะแสดงที่นี่", "Botopia School is not started yet. Scores appear here after the first topic.")}
          </p>
        ) : (
          <ul className="mt-2 space-y-3">
            {courses.slice(0, 3).map((c) => {
              const total = index?.courses[c.id]?.topics;
              return (
                <li key={c.id}>
                  <button type="button" onClick={() => onCourse(c.id)} className="w-full py-1 text-left">
                    <span className="flex items-baseline justify-between gap-3 text-sm text-navy">
                      <span className="font-extrabold">
                        <span aria-hidden>{emojiOf(c.id)}</span> {titleOf(c.id, lang)}
                      </span>
                      <span className="shrink-0">
                        {tx(lang, `ผ่าน ${c.done}${total ? `/${total}` : ""} บท`, `${c.done}${total ? `/${total}` : ""} topics`)}
                        {c.average !== null && <b> · {tx(lang, `ถูก ${c.average}%`, `${c.average}% right`)}</b>}
                      </span>
                    </span>
                    <span className="mt-1.5 block h-2.5 overflow-hidden rounded-full bg-soft">
                      <span className="block h-full rounded-full bg-purple" style={{ width: `${total ? Math.min(100, (c.done / total) * 100) : 0}%` }} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {courses.length > 0 && (
          <button type="button" onClick={() => onCourse()} className="mt-3 min-h-11 rounded-xl bg-soft px-4 text-sm font-bold text-navy">
            {tx(lang, "ดูคะแนนทุกวิชา", "See every subject")}
          </button>
        )}
      </section>
    </>
  );
}
