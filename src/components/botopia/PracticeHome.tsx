"use client";

// The Practice Arcade's front door: every topic grouped by world, with its tier, wins and a big
// Play button. Topics open when the island that teaches them is finished.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSoundScene, useBotopiaSave } from "./ui";
import { EXPERT, TIERS, TIERS_TH, TOPICS, TOPIC_TH } from "@/lib/botopia/practice-topics";
import { PRACTICE_BITS_PER_DAY, practiceOpen, practicePaidToday, practiceRec, practiceSetTier } from "@/lib/botopia/save";
import { ISLANDS } from "@/lib/botopia/world";
import { tx, useGameLang } from "@/lib/botopia/lang";

const WORLDS = [
  { n: 0, name: "Grades 1-3: Little Bots", nameTh: "ชั้น 1-3: บอทตัวน้อย", color: "#e0457b" },
  { n: 1, name: "Grades 4-6: Blocks & first Python", nameTh: "ชั้น 4-6: บล็อกและไพทอนเบื้องต้น", color: "#ff8a1f" },
  { n: 2, name: "Grades 7-8: Real Python", nameTh: "ชั้น 7-8: ไพทอนตัวจริง", color: "#12a689" },
  { n: 3, name: "Grades 9-10: Algorithms", nameTh: "ชั้น 9-10: อัลกอริทึม", color: "#e0662b" },
  { n: 4, name: "Grades 11-12: Data & AI", nameTh: "ชั้น 11-12: ข้อมูลและเอไอ", color: "#d6336c" },
] as const;

export default function PracticeHome() {
  const { save, update } = useBotopiaSave();
  const router = useRouter();
  const lang = useGameLang();
  useSoundScene("hub", "hub", false, save);
  if (!save) return <div className="fixed inset-0 bg-[#8fd3ff]" />;
  const paid = practicePaidToday(save);

  return (
    <main className="fixed inset-0 overflow-y-auto bg-gradient-to-b from-[#8fd3ff] to-[#d9f1ff] p-3 sm:p-6" lang={lang}>
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/botopia" className="flex min-h-11 items-center rounded-2xl bg-white/92 px-4 text-sm font-extrabold text-[#1d2a36] shadow-lg">
            {tx(lang, "← ลานกลาง", "← Plaza")}
          </Link>
          <h1 className="text-3xl font-extrabold text-[#1d2a36]">{tx(lang, "🎯 ห้องฝึกซ้อม", "🎯 Practice Arcade")}</h1>
        </div>
        <p className="mt-2 rounded-2xl bg-white/80 p-3 text-sm font-bold text-[#1d2a36]">
          {tx(
            lang,
            `ปริศนาใหม่เอี่ยมทุกครั้ง สำหรับทุกเรื่องที่เธอเรียนมา ชนะ 3 ครั้งติดโดยไม่สะดุด ปริศนาจะยากขึ้น ถ้าเริ่มยากเกินไป ก็จะง่ายลง ชนะทุกครั้งได้ XP ส่วนบิตได้จาก ${PRACTICE_BITS_PER_DAY} ครั้งแรกของแต่ละวัน (วันนี้ ${Math.min(paid, PRACTICE_BITS_PER_DAY)}/${PRACTICE_BITS_PER_DAY}) หลังจากนั้นได้แค่ XP`,
            `A brand-new puzzle every time, for every idea you have learned. Win 3 in a row smoothly and the puzzles get harder; if they get tough, they get easier. Every win gives XP. Bits for the first ${PRACTICE_BITS_PER_DAY} wins each day (${Math.min(paid, PRACTICE_BITS_PER_DAY)}/${PRACTICE_BITS_PER_DAY} today), then XP only.`,
          )}
        </p>

        {WORLDS.map((w) => (
          <section key={w.n} className="mt-5" aria-label={tx(lang, w.nameTh, w.name)}>
            <h2 className="mb-2 text-xl font-extrabold" style={{ color: w.color }}>
              {tx(lang, w.nameTh, w.name)}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {TOPICS.filter((t) => (w.n === 0 ? !!t.little : !t.little && t.world === w.n)).map((t) => {
                const open = practiceOpen(save, t);
                const rec = practiceRec(save, t.id);
                return (
                  <div key={t.id} className={`flex flex-col rounded-3xl bg-white p-4 shadow-lg ${open ? "" : "opacity-70"}`}>
                    <div className="flex items-start gap-3">
                      <span className="text-4xl" aria-hidden>
                        {open ? t.icon : "🔒"}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-extrabold text-[#1d2a36]">{tx(lang, TOPIC_TH[t.id].nameTh, t.name)}</h3>
                        <p className="text-sm font-bold text-[#6b7a88]">{tx(lang, TOPIC_TH[t.id].whatTh, t.what)}</p>
                      </div>
                    </div>
                    {open ? (
                      <>
                        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label={tx(lang, `ระดับความยากของ ${TOPIC_TH[t.id].nameTh}`, `${t.name} difficulty`)}>
                          {TIERS.map((name, i) => (
                            <button
                              key={name}
                              type="button"
                              disabled={i > rec.top}
                              aria-pressed={i === rec.tier}
                              onClick={() => update((s) => practiceSetTier(s, t.id, i))}
                              className="min-h-11 rounded-xl px-2.5 text-xs font-extrabold disabled:opacity-35"
                              style={i === rec.tier ? { background: w.color, color: "white" } : { background: "#eef2f6", color: "#1d2a36" }}
                            >
                              {i > rec.top ? "🔒 " : ""}
                              {tx(lang, TIERS_TH[i], name)}
                              {i === EXPERT && rec.top === EXPERT ? " 🏅" : ""}
                            </button>
                          ))}
                        </div>
                        <p className="mt-2 text-sm font-bold text-[#6b7a88]">
                          🏆 {tx(lang, `ชนะ ${rec.wins} ครั้ง`, `${rec.wins} ${rec.wins === 1 ? "win" : "wins"}`)}
                          {rec.perfect > 0 && tx(lang, ` · ⚡ วิ่งแข่งเวลาเป๊ะ ${rec.perfect} ครั้ง`, ` · ⚡ ${rec.perfect} perfect speed ${rec.perfect === 1 ? "run" : "runs"}`)}
                        </p>
                        <button
                          type="button"
                          onClick={() => router.push(`/botopia/practice/${t.id}`)}
                          className="mt-3 min-h-14 w-full rounded-2xl py-3 text-xl font-extrabold text-white shadow-[0_4px_0_rgba(0,0,0,0.25)] active:translate-y-0.5"
                          style={{ background: w.color }}
                        >
                          {tx(lang, "▶ เล่น", "▶ Play")}
                        </button>
                      </>
                    ) : (
                      <p className="mt-3 rounded-2xl bg-[#eef2f6] p-3 text-sm font-bold text-[#6b7a88]">{tx(lang, `ผ่าน ${ISLANDS[t.island - 1].name} เพื่อเปิดหัวข้อนี้`, `Finish ${ISLANDS[t.island - 1].name} to open this one.`)}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
