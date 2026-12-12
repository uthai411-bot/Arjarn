"use client";

// Today's plan (the old "Free Time" page's address, kept for bookmarks): the Family Schedule train.
import { useSyncExternalStore } from "react";
import Link from "next/link";
import { clock } from "@/lib/schedule/core";
import { getSnap, serverSnap, subscribe } from "@/lib/schedule/engine";
import { Train } from "@/components/schedule/ScheduleGate";

export default function TodayPlanPage() {
  const snap = useSyncExternalStore(subscribe, getSnap, serverSnap);
  const st = snap.st;
  return (
    <main className="flex min-h-screen flex-1 flex-col items-center gap-5 bg-gradient-to-b from-[#c9b8ff] to-[#ffe0f0] px-4 pb-10 pt-20">
      <h1 className="text-3xl font-extrabold text-navy">Today&apos;s plan</h1>
      {st.kind === "off" ? (
        <p className="max-w-md text-center text-lg font-bold text-navy/80">No schedule today. Have fun, and take a break when you feel like it!</p>
      ) : (
        <div className="flex w-full max-w-lg flex-col items-center gap-4 rounded-[2rem] bg-white/90 p-6 shadow-xl">
          <Train train={st.train} />
          <p className="text-center text-lg font-bold text-navy">
            {st.kind === "play" || st.kind === "bonus"
              ? `Play time left: ${clock(st.left)}`
              : st.kind === "learn"
                ? st.learn?.by === "minutes"
                  ? `Learning: ${clock(st.left)} to go`
                  : `Learning: ${st.learn?.got ?? 0} of ${st.learn?.need ?? 0} levels`
                : st.kind === "done"
                  ? "Everything on today's plan is done!"
                  : st.kind === "paused"
                    ? "Paused by a grown-up"
                    : "Good night! See you tomorrow 🌙"}
          </p>
        </div>
      )}
      <div className="flex gap-2">
        <Link href="/" className="min-h-12 rounded-2xl bg-white px-5 py-3 font-extrabold text-navy shadow">🏠 Home</Link>
        <Link href="/school" className="min-h-12 rounded-2xl bg-[#7c4dff] px-5 py-3 font-extrabold text-white shadow">📚 School</Link>
      </div>
    </main>
  );
}
