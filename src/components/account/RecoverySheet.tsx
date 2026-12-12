"use client";

// A printable recovery sheet: the family's usernames and a NEW recovery code (the old one stops
// working; codes are stored only as a hash, so the old one can't be shown). Printing shows only this
// sheet (globals.css: body.print-sheet).

import { useEffect } from "react";
import { createPortal } from "react-dom";
import type { Language } from "@/types";
import type { Me } from "@/lib/account/client";
import { tx } from "./ui";

export default function RecoverySheet({ me, code, lang, onClose }: { me: Me; code: string; lang: Language; onClose: () => void }) {
  useEffect(() => {
    document.body.classList.add("print-sheet");
    return () => document.body.classList.remove("print-sheet");
  }, []);
  const site = typeof window === "undefined" ? "" : window.location.host;
  return createPortal(
    <div id="print-sheet" className="fixed inset-0 z-[70] overflow-y-auto bg-white p-6 text-navy print:static print:p-0">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex gap-2 print:hidden">
          <button type="button" onClick={() => window.print()} className="min-h-12 flex-1 rounded-2xl bg-purple px-4 text-lg font-extrabold text-white">
            🖨️ {tx(lang, "พิมพ์ / บันทึกเป็น PDF", "Print / save as PDF")}
          </button>
          <button type="button" onClick={onClose} className="min-h-12 rounded-2xl bg-soft px-5 text-lg font-bold">
            {tx(lang, "ปิด", "Close")}
          </button>
        </div>
        <h1 className="text-3xl font-extrabold">🔑 {tx(lang, "แผ่นกู้คืนบัญชีครอบครัว", "Family account recovery sheet")}</h1>
        <p className="mt-1 text-sm">
          {site} · {new Date().toLocaleDateString(lang === "th" ? "th-TH" : "en-GB", { day: "numeric", month: "long", year: "numeric" })}
        </p>
        <p className="mt-4 rounded-xl bg-[#FFF4D6] p-3 text-sm font-semibold print:border print:border-black">
          {tx(lang, "เก็บแผ่นนี้ไว้ในที่ปลอดภัย ห้ามให้เด็กๆ หรือคนอื่นเห็น ใครมีรหัสนี้ตั้งรหัสผ่านใหม่ให้บัญชีของคุณได้", "Keep this sheet somewhere safe, away from children and visitors. Anyone with this code can set a new password for your account.")}
        </p>
        <h2 className="mt-6 text-xl font-extrabold">{tx(lang, "รหัสกู้คืนของ", "Recovery code for")} @{me.user.username}</h2>
        <p className="mt-2 rounded-2xl border-4 border-dashed border-navy p-5 text-center font-mono text-4xl font-extrabold tracking-wider">{code}</p>
        <p className="mt-2 text-sm">{tx(lang, "รหัสเก่าทั้งหมดใช้ไม่ได้แล้ว", "Any older code no longer works.")}</p>
        <h2 className="mt-6 text-xl font-extrabold">{tx(lang, "ถ้าลืมรหัสผ่าน", "If you forget your password")}</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-6 text-base">
          <li>{tx(lang, `เปิด ${site} แล้วเลือก "ผู้ปกครอง"`, `Open ${site} and choose "Parents".`)}</li>
          <li>{tx(lang, 'กด "ลืมรหัสผ่าน? ใช้รหัสกู้คืน"', 'Tap "Forgot your password? Use your recovery code".')}</li>
          <li>{tx(lang, "ใส่ชื่อผู้ใช้ รหัสด้านบน และรหัสผ่านใหม่ แล้วจะได้รหัสกู้คืนใหม่ (พิมพ์แผ่นใหม่เก็บไว้)", "Type your username, the code above and a new password. You get a new recovery code (print a new sheet).")}</li>
          <li>{tx(lang, "ไม่มีรหัสนี้? ผู้ปกครองอีกคนในครอบครัวตั้งรหัสผ่านใหม่ให้ได้ หรือติดต่อเจ้าของเว็บ", "Lost this code too? Another guardian in your family can reset your password, or contact the site owner.")}</li>
        </ol>
        <h2 className="mt-6 text-xl font-extrabold">{tx(lang, "ชื่อผู้ใช้ในครอบครัว", "Usernames in your family")}</h2>
        <table className="mt-2 w-full border-collapse text-base">
          <tbody>
            {me.guardians.map((g) => (
              <tr key={g.id} className="border-b">
                <td className="py-2">🧑 {g.name}</td>
                <td className="py-2 font-mono">@{g.username}</td>
                <td className="py-2 text-sm">{tx(lang, "ผู้ปกครอง", "guardian")}</td>
              </tr>
            ))}
            {me.children.map((c) => (
              <tr key={c.id} className="border-b">
                <td className="py-2">
                  {c.avatar} {c.name}
                </td>
                <td className="py-2 font-mono">@{c.username}</td>
                <td className="py-2 text-sm">{tx(lang, "เด็ก (ผู้ปกครองตั้งรหัสผ่านใหม่ให้ได้)", "child (a parent can reset the password)")}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-sm">{tx(lang, "แผ่นนี้ไม่มีรหัสผ่านของใครเลย", "This sheet contains nobody's password.")}</p>
      </div>
    </div>,
    document.body,
  );
}
