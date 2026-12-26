"use client";

// The child's own dashboard: a small card for the front page and the full page behind it (/trophies).
import Link from "next/link";
import { useEffect, useState } from "react";
import { careersData } from "@/lib/careers";
import { BADGES, type BotopiaSave, peekSave } from "@/lib/botopia/save";
import { tx } from "@/lib/i18n";
import { allStars, learnedDays, moreStars, myCourses, schoolStars } from "@/lib/my-progress";
import { isStageComplete } from "@/lib/progress";
import { courseHref, playHref, topicHref } from "@/lib/school/catalog";
import { deriveTierKey } from "@/lib/tiers";
import { emojiOf, titleOf, useNames, useRecord } from "@/components/parent/LearningReportCard";
import { pointsOf } from "@/lib/school/points";
import type { Language, Profile } from "@/types";
import { FamilyRanking, LevelBar } from "./Points";

const card = "rounded-3xl bg-white p-5 shadow-sm";

/** Seven circles: a filled one for every day with some learning. */
function Week({ profile, lang, days }: { profile: Profile; lang: Language; days: { date: Date; on: boolean }[] }) {
  const n = days.filter((d) => d.on).length;
  return (
    <div>
      <p className="font-extrabold text-navy">
        {n === 0
          ? tx(lang, "พร้อมเรียนรู้เรื่องใหม่หรือยัง?", "Ready to learn something new?")
          : tx(lang, `7 วันนี้ ${profile.name} เรียนรู้ไป ${n} วัน เยี่ยมเลย!`, `You learned on ${n} of the last 7 days. Great!`)}
      </p>
      <ul className="mt-2 flex justify-between gap-1">
        {days.map(({ date, on }, i) => (
          <li key={i} className="flex flex-1 flex-col items-center gap-1">
            <span className={`flex h-9 w-9 items-center justify-center rounded-full text-lg ${on ? "bg-[#FFE9A8]" : "bg-soft"}`} aria-hidden>
              {on ? "🌟" : ""}
            </span>
            <span className={`text-xs ${i === 6 ? "font-extrabold text-navy" : "text-muted"}`}>
              {i === 6 ? tx(lang, "วันนี้", "Today") : date.toLocaleDateString(lang === "th" ? "th-TH" : "en-GB", { weekday: "short" })}
              <span className="sr-only">{on ? tx(lang, " เรียนแล้ว", ", learned") : ""}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Front page: the week, all stars, and one button back into the last subject. */
export function ProgressCard({ profile }: { profile: Profile }) {
  const lang = profile.language;
  const { rec } = useRecord(profile.id);
  const courses = rec ? myCourses(profile, rec) : [];
  const { index } = useNames([], lang);
  if (!rec) return null;
  // the latest subject that still has something to learn
  const next = courses.find((c) => c.done < (index?.courses[c.id]?.topics ?? Infinity));
  return (
    <section className={card} aria-label={tx(lang, "ความก้าวหน้าของฉัน", "My progress")}>
      <div className="mb-4">
        <LevelBar points={pointsOf(rec)} lang={lang} />
      </div>
      <Week profile={profile} lang={lang} days={learnedDays(profile.id, rec)} />
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        {next && (
          <Link href={playHref(next.id)} className="flex min-h-12 items-center sm:flex-1 justify-center rounded-2xl bg-purple px-4 text-center font-extrabold text-white">
            ▶ {tx(lang, "เรียนต่อ", "Go on with")} {titleOf(next.id, lang)}
          </Link>
        )}
        <Link href="/trophies" className="flex min-h-12 items-center sm:flex-1 justify-center rounded-2xl bg-[#FFF4D6] px-4 text-center font-extrabold text-[#7a5a00]">
          ⭐ {allStars(profile).total} · {tx(lang, "ความก้าวหน้าของฉัน", "My progress")}
        </Link>
      </div>
    </section>
  );
}

/** The full page. `solo`: a learner who only has the English course (no game, no missions). */
export default function MyProgress({ profile, solo }: { profile: Profile; solo: boolean }) {
  const lang = profile.language;
  const { rec } = useRecord(profile.id);
  const [save, setSave] = useState<BotopiaSave | null>(null);
  useEffect(() => {
    // localStorage only exists in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSave(peekSave(profile.id));
  }, [profile.id]);
  const courses = rec ? myCourses(profile, rec) : [];
  const { index, topicName } = useNames(courses.map((c) => c.id), lang);
  if (!rec) return null;

  const st = allStars(profile);
  const more = moreStars(profile, rec);
  const stages = careersData[profile.career].tiers[deriveTierKey(profile.age)].stages.filter((s) => isStageComplete(profile, profile.career, s));
  const trophies = [
    ...courses.filter((c) => c.check?.passed || (index && c.done >= (index.courses[c.id]?.topics ?? Infinity))).map((c) => ({ id: c.id, icon: emojiOf(c.id), name: titleOf(c.id, lang) })),
    ...stages.map((s) => ({ id: s.id, icon: s.emoji, name: lang === "th" ? s.title_th : s.title_en })),
    // badge names stay in English, as in the game
    ...(save?.badges ?? []).flatMap((id) => {
      const b = BADGES.find((x) => x.id === id);
      return b ? [{ id: `b-${id}`, icon: "🤖", name: b.name }] : [];
    }),
  ];
  const parts: [string, number, string][] = [
    ["🏫", st.school, tx(lang, "โรงเรียน", "School")],
    ["🤖", st.game, "Botopia"],
    ["🗺️", st.missions, tx(lang, "อาชีพในฝัน", "My Dream Job")],
  ];

  return (
    <div className="flex flex-col gap-4">
      <section className={card}>
        <LevelBar points={pointsOf(rec)} lang={lang} />
        <details className="mt-1">
          <summary className="min-h-11 cursor-pointer py-2.5 text-sm font-bold text-purple">{tx(lang, "ได้แต้มจากอะไรบ้าง", "How to earn points")}</summary>
          <ul className="list-disc space-y-1 pl-5 text-sm text-navy">
            <li>{tx(lang, "ทำแบบฝึกหัดจบหนึ่งชุด: 10 แต้ม และตอบถูกได้อีกถึง 20", "Finish a set: 10 points, and up to 20 more for right answers")}</li>
            <li>{tx(lang, "ดาวดวงใหม่: ดวงละ 10", "Each new star: 10")}</li>
            <li>{tx(lang, "⚡ Extra: ฝึกเพิ่มหรือทบทวน 15 · ดีกว่าเดิม 10 · ถูกทุกข้อ 10 · ชุดแรกของวัน 10", "⚡ Extra: more practice or review 15 · better than before 10 · all right 10 · first set today 10")}</li>
            <li>{tx(lang, "ผ่านแบบทดสอบประจำชั้นครั้งแรก: 50", "Pass a grade check for the first time: 50")}</li>
            <li>{tx(lang, "แต้มไม่มีวันลด ทำชุดเดิมซ้ำในวันเดียวกันได้แต้มเฉพาะเมื่อทำได้ดีขึ้น", "Points never go down. The same set again on the same day pays only when you do better.")}</li>
          </ul>
        </details>
      </section>

      <FamilyRanking selfId={profile.id} lang={lang} />

      <section className={card}>
        <Week profile={profile} lang={lang} days={learnedDays(profile.id, rec)} />
      </section>

      <section className="rounded-3xl bg-[#FFF4D6] p-5 text-[#7a5a00]">
        <p className="text-3xl font-extrabold">⭐ {st.total}</p>
        <p className="font-bold">{tx(lang, "ดาวทั้งหมดที่เก็บได้", "Stars you have collected")}</p>
        {!solo && (
          <ul className="mt-3 grid grid-cols-3 gap-2">
            {parts.map(([icon, n, name]) => (
              <li key={name} className="rounded-2xl bg-white/70 p-2 text-center">
                <span aria-hidden>{icon}</span> <b>{n}</b>
                <span className="block text-xs">{name}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={card}>
        <h2 className="text-lg font-extrabold text-navy">📚 {tx(lang, "วิชาของฉัน", "My subjects")}</h2>
        {courses.length === 0 ? (
          <p className="mt-2 text-navy">
            {tx(lang, "ยังไม่ได้เริ่มเรียนวิชาไหน เลือกวิชาแรกกันเลย!", "Nothing started yet. Pick your first subject!")}{" "}
            <Link href={solo ? "/english" : "/school"} className="font-extrabold text-purple underline underline-offset-4">
              {tx(lang, "ไปเลือกวิชา", "Choose a subject")}
            </Link>
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {courses.map((c) => {
              const total = index?.courses[c.id]?.topics;
              return (
                <li key={c.id}>
                  <Link href={courseHref(c.id)} className="block rounded-2xl bg-soft p-3">
                    <span className="flex items-baseline justify-between gap-3 text-navy">
                      <span className="font-extrabold">
                        <span aria-hidden>{emojiOf(c.id)}</span> {titleOf(c.id, lang)}
                      </span>
                      <span className="shrink-0 text-sm font-bold">⭐ {schoolStars(rec, c.id)}</span>
                    </span>
                    <span className="mt-2 block h-3 overflow-hidden rounded-full bg-white">
                      <span className="block h-full rounded-full bg-purple" style={{ width: `${total ? Math.min(100, (c.done / total) * 100) : 0}%` }} />
                    </span>
                    <span className="mt-1 block text-sm text-navy">{tx(lang, `ผ่านแล้ว ${c.done}${total ? ` จาก ${total}` : ""} บท`, `${c.done}${total ? ` of ${total}` : ""} topics done`)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {more.length > 0 && (
        <section className={card}>
          <h2 className="text-lg font-extrabold text-navy">✨ {tx(lang, "เก็บดาวเพิ่มได้ที่นี่", "More stars to collect")}</h2>
          <ul className="mt-2 space-y-2">
            {more.slice(0, 3).map((x) => (
              <li key={x.c + x.t}>
                <Link href={x.why === "review" ? `${courseHref(x.c)}/review` : topicHref(x.c, x.t)} className="flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-soft px-4 py-2 text-navy">
                  <span>
                    <span className="block font-extrabold">{topicName(x.c, x.t)}</span>
                    <span className="block text-sm text-muted">
                      {titleOf(x.c, lang)} · {x.why === "review" ? tx(lang, "ทบทวนให้จำได้นาน", "review to remember") : tx(lang, "ลองอีกครั้ง", "have another go")}
                    </span>
                  </span>
                  <span aria-hidden>▶</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={card}>
        <h2 className="text-lg font-extrabold text-navy">🏆 {tx(lang, "ถ้วยรางวัล", "Trophies")}</h2>
        {trophies.length === 0 ? (
          <p className="mt-2 text-navy">
            {solo
              ? tx(lang, "เรียนจบทั้งระดับ จะได้ถ้วยรางวัลใบแรก", "Finish a whole level to win your first trophy.")
              : tx(lang, "ถ้วยใบแรกรออยู่! เรียนจบหนึ่งวิชา ชนะบอสในเกม หรือทำภารกิจครบหนึ่งวงก็ได้ถ้วย", "Your first trophy is waiting! Finish a subject, beat a boss in the game, or complete one circle of missions.")}
          </p>
        ) : (
          <ul className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
            {trophies.map((b) => (
              <li key={b.id} className="flex flex-col items-center gap-1 text-center text-sm font-bold text-navy">
                <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-soft text-3xl" aria-hidden>
                  {b.icon}
                  <span className="absolute -right-1 -top-1 text-xl">🏅</span>
                </span>
                {b.name}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
