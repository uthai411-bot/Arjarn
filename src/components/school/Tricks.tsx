"use client";

import { useState } from "react";
import { tx } from "@/lib/i18n";
import type { Trick } from "@/lib/school/types";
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

/** Beside a practice question: a button that opens the topic's tricks. It stays open from one question to the next. */
export function TrickButton({ tricks, lang, ui }: { tricks: Trick[] } & Props) {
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
        </div>
      )}
    </div>
  );
}

/** The course's trick book: tricks from the topics the child has learned, to read again before a test. */
export function TrickBook({ topics, doneIds, lang, ui }: { topics: { id: string; title: string; tricks?: Trick[] }[]; doneIds: string[] } & Props) {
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
      {mine.map((x) => (
        <details key={x.id} className="mt-3 rounded-2xl bg-soft px-4 py-3">
          <summary className="min-h-8 cursor-pointer font-extrabold text-navy">
            <Rich text={x.title} lang={lang} /> · {x.tricks!.map((k) => k.emoji).join(" ")}
          </summary>
          <div className="mt-3 space-y-3">
            {x.tricks!.map((k) => (
              <TrickCard key={k.name} k={k} lang={lang} ui={ui} />
            ))}
          </div>
        </details>
      ))}
    </section>
  );
}
