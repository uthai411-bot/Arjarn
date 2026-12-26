"use client";

// The first page of a level the child has not started: test what you know (90% skips the level) or start the lesson.
import Link from "next/link";
import { tx } from "@/lib/i18n";
import { SHORT_TEST, needToSkip } from "@/lib/school/pretest";
import type { Language } from "@/types";

export default function PretestGate({ href, color, ui, onStart }: { href: string; color: string; ui: Language; onStart: () => void }) {
  return (
    <section className="rounded-3xl bg-white p-6 text-center shadow-sm">
      <p className="text-5xl" aria-hidden>
        📝
      </p>
      <h2 className="mt-2 text-xl font-extrabold text-navy">{tx(ui, "รู้เรื่องนี้แล้วหรือยัง?", "Do you know this already?")}</h2>
      <p className="mt-1 text-[15px] text-navy">
        {tx(
          ui,
          `ทำข้อสอบก่อนเรียน ${SHORT_TEST} ข้อ ถูก ${needToSkip(SHORT_TEST)} ข้อขึ้นไป ข้ามด่านนี้ได้เลย`,
          `Take a ${SHORT_TEST}-question pre-test. Get ${needToSkip(SHORT_TEST)} or more right and you can skip this level.`,
        )}
      </p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link href={href} className="flex min-h-14 items-center justify-center rounded-2xl px-7 text-lg font-extrabold text-white shadow-md" style={{ background: color }}>
          {tx(ui, "ทำข้อสอบก่อนเรียน", "Take the pre-test")}
        </Link>
        <button type="button" onClick={onStart} className="min-h-14 rounded-2xl bg-white px-7 text-lg font-extrabold text-navy ring-2 ring-[#e2e5ee]">
          {tx(ui, "เริ่มเรียนเลย →", "Start the lesson →")}
        </button>
      </div>
    </section>
  );
}
