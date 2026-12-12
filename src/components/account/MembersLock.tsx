"use client";

// The gentle "Members get this" card, shown instead of gated content ONLY when membership is switched on
// and the family's plan doesn't include it. No prices for children, no countdowns, no pressure, no ads:
// it says what is free to play instead, and where a grown-up can look. See docs/membership.md.

import Link from "next/link";
import { isGuardian } from "@/lib/account/access";

const tx = (lang: "th" | "en", th: string, en: string) => (lang === "th" ? th : en);

export default function MembersLock({ what, lang = "en", onBack, backLabel, compact = false }: {
  /** what is locked, e.g. "Loop Mines" or "this level" */
  what: string;
  lang?: "th" | "en";
  onBack?: () => void;
  backLabel?: string;
  compact?: boolean;
}) {
  const grownUp = isGuardian();
  return (
    <div role="note" className={`mx-auto w-full max-w-md rounded-3xl bg-white text-center shadow-lg ${compact ? "p-4" : "p-6"}`} data-members-lock>
      <p className="text-4xl" aria-hidden>
        ⭐
      </p>
      <h2 className="mt-1 text-xl font-extrabold text-[#1d2a36]">{tx(lang, "สำหรับครอบครัวสมาชิก", "Members get this")}</h2>
      <p className="mt-2 text-base font-bold text-[#4a5966]">
        {tx(lang, `${what} เป็นส่วนหนึ่งของสมาชิก Botopia`, `${what} is part of Botopia membership.`)}{" "}
        {tx(lang, "ส่วนที่เล่นฟรีก็ยังเล่นได้ตามเดิม ความคืบหน้าทั้งหมดยังอยู่ครบ", "Everything free is still yours to play, and all your progress is kept.")}
      </p>
      <p className="mt-2 text-sm font-bold text-[#6b7a88]">
        {grownUp
          ? tx(lang, "ดูแผนสมาชิกได้ที่หน้าผู้ปกครอง แท็บบัญชี", "You can look at membership in the parent area, Account tab.")
          : tx(lang, "ถ้าอยากรู้เพิ่ม ถามผู้ใหญ่ในบ้านได้นะ", "If you'd like to know more, you can ask a grown-up.")}
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {onBack && (
          <button type="button" onClick={onBack} className="min-h-12 rounded-2xl bg-[#43c463] px-5 font-extrabold text-white shadow-[0_3px_0_#2c8c45]">
            {backLabel ?? tx(lang, "← กลับ", "← Back")}
          </button>
        )}
        {grownUp && (
          <Link href="/parent/" className="flex min-h-12 items-center rounded-2xl bg-[#eef2f6] px-5 font-extrabold text-[#1d2a36]">
            {tx(lang, "หน้าผู้ปกครอง", "Parent area")}
          </Link>
        )}
      </div>
    </div>
  );
}
