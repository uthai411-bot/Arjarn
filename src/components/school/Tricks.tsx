"use client";

import { useState } from "react";
import { tx } from "@/lib/i18n";
import { EXAM_MOVES } from "@/lib/school/tricks";
import type { ExamCoach, Trick } from "@/lib/school/types";
import type { Language } from "@/types";
import { Rich } from "./shared";

type Props = { lang: "en" | "th"; ui: Language };

/** One trick: the line to remember, the steps, a worked example, and when to use it in a test. */
export function TrickCard({ k, lang, ui }: { k: Trick } & Props) {
  return (
    <article className="rounded-3xl border-2 border-[#f2c94c] bg-[#fffbea] p-5 text-navy shadow-sm">
      <p className="text-lg font-extrabold">
        <span aria-hidden>{k.emoji}</span> <Rich text={k.name} lang={lang} />
      </p>
      <p className="mt-2 rounded-2xl bg-white px-4 py-3 text-[17px] font-extrabold leading-relaxed text-[#8a5200]">
        “<Rich text={k.say} lang={lang} />”
      </p>
      {k.figure && (
        <figure className="mt-3 rounded-2xl bg-white p-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`data:image/svg+xml;utf8,${encodeURIComponent(k.figure.svg)}`} alt={k.figure.alt} className="mx-auto max-h-96" />
        </figure>
      )}
      <ol className="mt-3 list-decimal space-y-1 pl-5 text-[15px]">
        {k.steps.map((s, i) => (
          <li key={i}>
            <Rich text={s} lang={lang} />
          </li>
        ))}
      </ol>
      <div className="mt-3 rounded-2xl bg-white px-4 py-3 text-[15px]">
        <p className="font-extrabold">
          {tx(ui, "ตัวอย่าง", "Example")}: <Rich text={k.example.q} lang={lang} />
        </p>
        {k.example.steps.map((s, i) => (
          <p key={i} className="mt-1">
            <Rich text={s} lang={lang} />
          </p>
        ))}
      </div>
      <p className="mt-3 text-[15px]">
        <span className="font-extrabold">🎯 {tx(ui, "ใช้ในข้อสอบเมื่อ", "Use it in a test when")}</span> <Rich text={k.when} lang={lang} />
      </p>
      <p className="mt-1 text-[15px] text-muted">
        <span className="font-extrabold">{tx(ui, "ทำไมถึงได้ผล", "Why it works")}:</span> <Rich text={k.why} lang={lang} />
      </p>
    </article>
  );
}

/** Exam coach: which trick fits which question, the traps, a quick check and (not beside a practice question) three questions to try. */
export function ExamCard({ exam, questions = true, lang, ui }: { exam: ExamCoach; questions?: boolean } & Props) {
  return (
    <article className="rounded-3xl border-2 border-[#7b8be0] bg-[#f3f5ff] p-5 text-[15px] text-navy shadow-sm">
      <p className="text-lg font-extrabold">🎓 {tx(ui, "โค้ชสอบ", "Exam coach")}</p>
      <p className="mt-3 font-extrabold">👀 {tx(ui, "เห็นแบบนี้ ทำแบบนี้", "See this, do this")}</p>
      <ul className="mt-1 space-y-2">
        {exam.spot.map((x, i) => (
          <li key={i} className="rounded-2xl bg-white px-4 py-2">
            <Rich text={x.see} lang={lang} />
            <span className="mt-0.5 block font-bold text-[#3c4bb0]">
              → <Rich text={x.use} lang={lang} />
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 font-extrabold">⚠️ {tx(ui, "กับดักที่ทำให้เสียคะแนน", "Traps that lose marks")}</p>
      <ul className="mt-1 space-y-2">
        {exam.traps.map((x, i) => (
          <li key={i} className="rounded-2xl bg-white px-4 py-2">
            <span className="block text-[#b3261e]">
              ✗ <Rich text={x.wrong} lang={lang} />
            </span>
            <span className="mt-0.5 block text-[#1e6b3a]">
              ✓ <Rich text={x.fix} lang={lang} />
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 rounded-2xl bg-white px-4 py-3">
        <span className="font-extrabold">⏱️ {tx(ui, "ตรวจใน 10 วินาที", "10-second check")}:</span> <Rich text={exam.check} lang={lang} />
      </p>
      {questions && (
        <>
          <p className="mt-4 font-extrabold">✍️ {tx(ui, "ลองข้อสอบ 3 ข้อ", "Try 3 test questions")}</p>
          {exam.try.map((x, i) => (
            <TryQuestion key={i} n={i + 1} x={x} lang={lang} ui={ui} />
          ))}
        </>
      )}
    </article>
  );
}

/** One question to try. A wrong pick can be tried again; the fast way opens after the right answer or when the child asks. */
function TryQuestion({ n, x, lang, ui }: { n: number; x: ExamCoach["try"][number] } & Props) {
  const [picked, setPicked] = useState<number[]>([]);
  const [show, setShow] = useState(false);
  const right = picked.includes(x.answer);
  return (
    <div className="mt-2 rounded-2xl bg-white px-4 py-3">
      <p className="font-bold">
        {n}. <Rich text={x.q} lang={lang} />
      </p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {x.options.map((o, i) => {
          const seen = picked.includes(i);
          return (
            <button
              key={i}
              type="button"
              disabled={right || seen}
              onClick={() => setPicked([...picked, i])}
              className={`min-h-12 rounded-2xl border-2 px-4 py-2 text-left font-bold active:scale-95 ${seen ? (i === x.answer ? "border-[#2e9e5b] bg-[#e8f7ee]" : "border-[#e39a94] bg-[#fdf0ef]") : "border-[#d5daf5] bg-white"}`}
            >
              {seen && <span aria-label={i === x.answer ? tx(ui, "ถูก", "right") : tx(ui, "ยังไม่ใช่", "not this one")}>{i === x.answer ? "✓ " : "✗ "}</span>}
              <Rich text={o} lang={lang} />
            </button>
          );
        })}
      </div>
      <div role="status">
        {right && <p className="mt-2 font-extrabold text-[#1e6b3a]">🎉 {tx(ui, "ถูกต้อง", "Correct!")}</p>}
        {!right && picked.length > 0 && <p className="mt-2 font-bold text-[#8a5200]">{tx(ui, "ยังไม่ใช่ ลองอีกครั้งนะ", "Not yet. Try again!")}</p>}
      </div>
      {right || show ? (
        <div className="mt-2 border-t border-[#d5daf5] pt-2">
          <p className="font-extrabold">
            ⚡ {tx(ui, "วิธีเร็ว", "The fast way")}
            {x.trick ? ` · ${x.trick}` : ""}
          </p>
          {x.steps.map((s, i) => (
            <p key={i} className="mt-1">
              <Rich text={s} lang={lang} />
            </p>
          ))}
        </div>
      ) : (
        picked.length > 0 && (
          <button type="button" onClick={() => setShow(true)} className="mt-2 min-h-11 font-extrabold text-[#3c4bb0] underline underline-offset-4">
            {tx(ui, "ดูวิธีทำ", "Show me how")}
          </button>
        )
      )}
    </div>
  );
}

/** Beside a practice question: a button that opens the topic's tricks. It stays open from one question to the next. */
export function TrickButton({ tricks, exam, lang, ui }: { tricks: Trick[]; exam?: ExamCoach } & Props) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-4">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="min-h-12 rounded-2xl border-2 border-[#f2c94c] bg-[#fffbea] px-5 font-extrabold text-[#8a5200] active:scale-95"
      >
        🪄 {open ? tx(ui, "ซ่อนเคล็ดลับ", "Hide the tricks") : tx(ui, "ขอดูเคล็ดลับ", "Show me a trick")}
      </button>
      {open && (
        <div className="mt-3 space-y-3">
          {tricks.map((k) => (
            <TrickCard key={k.name} k={k} lang={lang} ui={ui} />
          ))}
          {exam && <ExamCard exam={exam} questions={false} lang={lang} ui={ui} />}
        </div>
      )}
    </div>
  );
}

/** The course's trick book: tricks from the topics the child has learned, to read again before a test. */
export function TrickBook({ topics, doneIds, lang, ui }: { topics: { id: string; title: string; tricks?: Trick[]; exam?: ExamCoach }[]; doneIds: string[] } & Props) {
  const all = topics.filter((x) => x.tricks?.length);
  if (!all.length) return null;
  const mine = all.filter((x) => doneIds.includes(x.id));
  const count = (list: typeof all) => list.reduce((n, x) => n + (x.tricks?.length ?? 0), 0);
  return (
    <section className="mt-4 rounded-3xl bg-white p-5 shadow-sm">
      <p className="text-lg font-extrabold text-navy">
        🪄 {tx(ui, "สมุดเคล็ดลับของฉัน", "My trick book")} · {count(mine)}/{count(all)}
      </p>
      <p className="mt-1 text-sm text-muted">
        {mine.length
          ? tx(ui, "เคล็ดลับจากบทที่เรียนแล้ว อ่านทวนก่อนสอบได้เลย", "Tricks from the topics you have learned. Read them again before a test.")
          : tx(ui, "เรียนจบบทที่มีเคล็ดลับ แล้วเคล็ดลับจะมาอยู่ที่นี่", "Finish a topic that has tricks and they will be kept here.")}
      </p>
      {lang === "en" && all.some((x) => x.exam) && (
        <details className="mt-3 rounded-2xl bg-[#f3f5ff] px-4 py-3">
          <summary className="min-h-8 cursor-pointer font-extrabold text-navy">🎓 {tx(ui, "6 นิสัยดีในห้องสอบ", "6 habits for any maths test")}</summary>
          <ul className="mt-2 space-y-2 text-[15px] text-navy">
            {EXAM_MOVES.map((m) => (
              <li key={m.name} className="rounded-2xl bg-white px-4 py-2">
                <span className="font-extrabold">
                  {m.emoji} {m.name}.
                </span>{" "}
                {m.text}
              </li>
            ))}
          </ul>
        </details>
      )}
      {mine.map((x) => (
        <details key={x.id} className="mt-3 rounded-2xl bg-soft px-4 py-3">
          <summary className="min-h-8 cursor-pointer font-extrabold text-navy">
            <Rich text={x.title} lang={lang} /> · {x.tricks!.map((k) => k.emoji).join(" ")}
          </summary>
          <div className="mt-3 space-y-3">
            {x.tricks!.map((k) => (
              <TrickCard key={k.name} k={k} lang={lang} ui={ui} />
            ))}
            {x.exam && <ExamCard exam={x.exam} lang={lang} ui={ui} />}
          </div>
        </details>
      ))}
    </section>
  );
}
