"use client";

// Shown once per visit on child pages when the browser has no read-aloud at all
// (e.g. Huawei Browser: no speechSynthesis). Thai still has the server voice (/api/tts); English is silent.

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
      <p className="font-extrabold">{tx(lang, "🔇 เบราว์เซอร์นี้อ่านภาษาอังกฤษออกเสียงไม่ได้", "🔇 This browser can't read English aloud")}</p>
      <p className="mt-1 text-sm">
        {tx(lang, "ภาษาไทยยังมีเสียงอ่านจากเซิร์ฟเวอร์ (เมื่อเข้าสู่ระบบแล้ว) แต่บทเรียนภาษาอังกฤษจะไม่มีเสียง ถ้าอยากได้เสียงครบ ลองเปิด botopia.samud.ai ด้วย Google Chrome นะ", "Thai is still read aloud by our server (once signed in), but English lessons will be silent. For sound everywhere, open botopia.samud.ai in Google Chrome.")}
      </p>
      <button onClick={close} className="mt-3 min-h-11 rounded-xl bg-white px-4 font-bold">
        {tx(lang, "เข้าใจแล้ว", "Got it")}
      </button>
    </div>
  );
}
