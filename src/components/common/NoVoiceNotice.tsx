"use client";

// Shown once per visit on child pages when the browser has no read-aloud at all
// (e.g. Huawei Browser: no speechSynthesis). Tells the family the fix instead of silence.

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useChildLang } from "@/components/prep/usePrepText";
import { tx } from "@/lib/i18n";

const KEY = "ajarn.noVoiceNoticeSeen";
const CHILD = (p: string) => p.startsWith("/school") || p.startsWith("/home") || p.startsWith("/botopia") || p.startsWith("/journey") || p.startsWith("/mission") || p.startsWith("/prep");

export default function NoVoiceNotice() {
  const path = usePathname() ?? "/";
  const lang = useChildLang();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const hasVoice = typeof (window as { speechSynthesis?: unknown }).speechSynthesis !== "undefined";
    if (!CHILD(path) || hasVoice || window.sessionStorage.getItem(KEY)) return;
    const id = window.setTimeout(() => setShow(true), 0);
    return () => window.clearTimeout(id);
  }, [path]);
  if (!show) return null;
  const close = () => {
    window.sessionStorage.setItem(KEY, "1");
    setShow(false);
  };
  return (
    <div role="alert" className="fixed inset-x-3 top-3 z-[70] mx-auto max-w-lg rounded-2xl bg-[#FFF4D6] p-4 text-[#5a3d00] shadow-lg print:hidden">
      <p className="font-extrabold">{tx(lang, "🔇 เบราว์เซอร์นี้อ่านออกเสียงไม่ได้", "🔇 This browser can't read aloud")}</p>
      <p className="mt-1 text-sm">
        {tx(lang, "บทเรียนจะไม่มีเสียง ลองเปิด botopia.samud.ai ด้วย Google Chrome แทนนะ (Huawei Browser ไม่มีเสียงอ่าน)", "Lessons will be silent. Open botopia.samud.ai in Google Chrome instead (Huawei Browser has no read-aloud).")}
      </p>
      <button onClick={close} className="mt-3 min-h-11 rounded-xl bg-white px-4 font-bold">
        {tx(lang, "เข้าใจแล้ว", "Got it")}
      </button>
    </div>
  );
}
