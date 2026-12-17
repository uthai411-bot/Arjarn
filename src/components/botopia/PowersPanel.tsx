"use client";

// Code Powers: what each kind of code has taught the avatar to do, and how to charge it more.

import { POWER_MAX, POWER_STEPS, powerStates } from "@/lib/botopia/powers";
import { tx, useGameLang } from "@/lib/botopia/lang";
import type { BotopiaSave } from "@/lib/botopia/save";

export function PowersPanel({ save }: { save: BotopiaSave }) {
  const lang = useGameLang();
  const states = powerStates(save.levels);
  return (
    <div lang={lang}>
      <p className="mb-3 text-sm font-bold text-[#6b7a88]">
        {tx(
          lang,
          "ทุกด่านที่ผ่านจะชาร์จพลังของเธอ โค้ดที่ใช้เป็นตัวกำหนดว่าพลังไหนเพิ่ม ลูปทำให้กระโดดสูงขึ้น ถ้า/ไม่งั้นให้กระโดดสองชั้น ฟังก์ชันให้พุ่งไปข้างหน้า!",
          "Every level you solve charges your powers. The code you use decides which power grows: loops make you jump higher, if/else gives you a double jump, functions give you a dash!",
        )}
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {states.map(({ def, charge, level, next }) => {
          const prev = level === 0 ? 0 : POWER_STEPS[level - 1];
          const pct = next === null ? 100 : Math.round(((charge - prev) / (next - prev)) * 100);
          return (
            <div key={def.id} className={`rounded-2xl border-2 p-3 ${level ? "bg-white" : "bg-[#f4f6f8] opacity-90"}`} style={{ borderColor: level ? def.color : "#dde3e9" }}>
              <div className="flex items-center gap-2">
                <span className="text-3xl" aria-hidden>
                  {def.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-extrabold text-[#1d2a36]">{tx(lang, def.nameTh, def.name)}</div>
                  <div className="text-xs font-bold text-[#6b7a88]">{level ? tx(lang, def.doesTh, def.does) : tx(lang, `ล็อกอยู่: ${def.doesTh}`, `Locked: ${def.does.toLowerCase()}`)}</div>
                </div>
                <div className="rounded-xl px-2 py-1 text-sm font-extrabold text-white" style={{ background: level ? def.color : "#9aa6b2" }}>
                  {level ? `${tx(lang, "เลเวล", "Lv")} ${level}${level === POWER_MAX ? tx(lang, " สูงสุด", " MAX") : ""}` : "🔒"}
                </div>
              </div>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-[#e8edf2]" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={tx(lang, `พลังที่ชาร์จของ${def.nameTh}`, `${def.name} charge`)}>
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: def.color }} />
              </div>
              <div className="mt-1.5 text-xs font-bold text-[#1d2a36]">
                <span aria-hidden>🔋 </span>{tx(lang, "ชาร์จจาก:", "Charged by:")} {tx(lang, def.fuelTh, def.fuel)}
              </div>
              {next !== null && (
                <div className="text-xs font-bold text-[#6b7a88]">
                  {tx(lang, `อีก ${next - charge} ด่านจะ${level ? `ถึงเลเวล ${level + 1}` : "ปลดล็อก"}`, `${next - charge} more ${next - charge === 1 ? "level" : "levels"} to ${level ? `level ${level + 1}` : "unlock"}`)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
