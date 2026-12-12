"use client";

// Shows a new recovery code once (it is stored only as a hash, so it can never be shown again).

import { useState } from "react";
import type { Language } from "@/types";
import { Big, Check, tx } from "./ui";

export default function RecoveryCodeCard({ lang, code, onDone, who }: { lang: Language; code: string; onDone: () => void; who?: string }) {
  const [saved, setSaved] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-2xl font-extrabold text-navy">🔑 {tx(lang, "รหัสกู้คืน", "Recovery code")}{who ? ` · ${who}` : ""}</h2>
      <p className="text-base text-navy">
        {tx(
          lang,
          "จดรหัสนี้ไว้ในที่ปลอดภัย (หรือพิมพ์เก็บไว้) ถ้าลืมรหัสผ่าน รหัสนี้ใช้ตั้งรหัสผ่านใหม่ได้ เราจะแสดงรหัสนี้แค่ครั้งเดียว",
          "Write this down somewhere safe (or print it). If you forget your password, this code lets you set a new one. It is shown only this once.",
        )}
      </p>
      <p data-testid="recovery-code" className="select-all rounded-2xl border-2 border-dashed border-purple bg-[#F4F1FF] px-4 py-5 text-center font-mono text-2xl font-extrabold tracking-wider text-navy sm:text-3xl">
        {code}
      </p>
      <div className="grid grid-cols-2 gap-2 print:hidden">
        <button type="button" onClick={() => window.print()} className="min-h-12 rounded-2xl bg-soft text-base font-bold text-navy">
          🖨️ {tx(lang, "พิมพ์", "Print")}
        </button>
        <button type="button" onClick={() => void navigator.clipboard?.writeText(code).catch(() => undefined)} className="min-h-12 rounded-2xl bg-soft text-base font-bold text-navy">
          📋 {tx(lang, "คัดลอก", "Copy")}
        </button>
      </div>
      <div className="print:hidden">
        <Check checked={saved} onChange={setSaved}>
          {tx(lang, "ฉันจดหรือเก็บรหัสนี้ไว้แล้ว", "I wrote it down or saved it")}
        </Check>
      </div>
      <div className="print:hidden">
        <Big type="button" disabled={!saved} onClick={onDone}>
          {tx(lang, "ต่อไป", "Continue")}
        </Big>
      </div>
    </div>
  );
}
