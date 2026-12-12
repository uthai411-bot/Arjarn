"use client";

// Today's plan (the old "Free Time" page's address, kept for bookmarks): the Family Schedule train.
import { useSyncExternalStore } from "react";
import Link from "next/link";
import { clock } from "@/lib/schedule/core";
import { getSnap, serverSnap, subscribe } from "@/lib/schedule/engine";
import { Train } from "@/components/schedule/ScheduleGate";
import { tx } from "@/lib/i18n";

export default function TodayPlanPage() {
  const snap = useSyncExternalStore(subscribe, getSnap, serverSnap);
  const st = snap.st;
  const lang = snap.lang; // the child's language (Thai until a child is known)
  return (
    <main className="flex min-h-screen flex-1 flex-col items-center gap-5 bg-gradient-to-b from-[#c9b8ff] to-[#ffe0f0] px-4 pb-10 pt-20">
      <h1 className="text-3xl font-extrabold text-navy">{tx(lang, "แผนวันนี้", "Today's plan")}</h1>
      {st.kind === "off" ? (
        <p className="max-w-md text-center text-lg font-bold text-navy/80">{tx(lang, "วันนี้ไม่มีตาราง สนุกให้เต็มที่ แล้วพักเมื่ออยากพักนะ!", "No schedule today. Have fun, and take a break when you feel like it!")}</p>
      ) : (
        <div className="flex w-full max-w-lg flex-col items-center gap-4 rounded-[2rem] bg-white/90 p-6 shadow-xl">
          <Train train={st.train} lang={lang} />
          <p className="text-center text-lg font-bold text-navy">
            {st.kind === "play" || st.kind === "bonus"
              ? tx(lang, `เวลาเล่นที่เหลือ: ${clock(st.left)}`, `Play time left: ${clock(st.left)}`)
              : st.kind === "learn"
                ? st.learn?.by === "minutes"
                  ? tx(lang, `เวลาเรียน: อีก ${clock(st.left)}`, `Learning: ${clock(st.left)} to go`)
                  : tx(lang, `เรียนแล้ว ${st.learn?.got ?? 0} จาก ${st.learn?.need ?? 0} ด่าน`, `Learning: ${st.learn?.got ?? 0} of ${st.learn?.need ?? 0} levels`)
                : st.kind === "done"
                  ? tx(lang, "วันนี้ทำครบทุกอย่างในแผนแล้ว!", "Everything on today's plan is done!")
                  : st.kind === "paused"
                    ? tx(lang, "ผู้ใหญ่ให้หยุดพักไว้ก่อน", "Paused by a grown-up")
                    : tx(lang, "ฝันดีนะ! เจอกันพรุ่งนี้ 🌙", "Good night! See you tomorrow 🌙")}
          </p>
        </div>
      )}
      <div className="flex gap-2">
        <Link href="/" className="min-h-12 rounded-2xl bg-white px-5 py-3 font-extrabold text-navy shadow">{tx(lang, "🏠 หน้าแรก", "🏠 Home")}</Link>
        <Link href="/school" className="min-h-12 rounded-2xl bg-[#7c4dff] px-5 py-3 font-extrabold text-white shadow">{tx(lang, "📚 โรงเรียน", "📚 School")}</Link>
      </div>
    </main>
  );
}
