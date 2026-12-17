"use client";

// Pick the park next to the Plaza (parks.ts), like picking a track in a racing game. New parks open
// as the child solves levels; the camera button in the top bar changes how you see it.

import type { BotopiaSave } from "@/lib/botopia/save";
import { tx, useGameLang } from "@/lib/botopia/lang";
import { PARKS, type ParkId, parkOf } from "@/lib/botopia/parks";

export function solvedCount(save: BotopiaSave): number {
  return Object.values(save.levels).filter((r) => r?.done).length;
}

export function ParksPanel({ save, onPick }: { save: BotopiaSave; onPick: (id: ParkId) => void }) {
  const lang = useGameLang();
  const solved = solvedCount(save);
  const current = parkOf(save.park).id;
  return (
    <div>
      <h2 className="text-2xl font-extrabold text-[#1d2a36]">{tx(lang, "เลือกสวนของเธอ", "Pick your park")}</h2>
      <p className="mt-1 text-sm font-bold text-[#516170]">
        {tx(lang, "สวนของเธออยู่หลังลานกลาง เลยประตูมิติไป เดินข้ามสะพานไปเล่นได้เลย! แล้วยังมองเห็นไกลๆ ในทุกด่านด้วย", "Your park is the land behind the Plaza, past the portals. Walk over the bridge to play in it! It also shows far away on every level.")}
      </p>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {PARKS.map((p) => {
          const open = solved >= p.need;
          const on = p.id === current;
          return (
            <button
              key={p.id}
              type="button"
              disabled={!open}
              aria-pressed={on}
              onClick={() => onPick(p.id)}
              className={`flex min-h-24 items-center gap-3 rounded-2xl border-4 p-3 text-left shadow ${on ? "border-[#1d2a36]" : "border-transparent"} ${open ? "bg-white active:scale-[0.98]" : "bg-[#eef2f6] opacity-70"}`}
            >
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-4xl" style={{ background: open ? p.color : "#9aa5b1" }} aria-hidden>
                {open ? p.icon : "🔒"}
              </span>
              <span>
                <span className="block text-lg font-extrabold text-[#1d2a36]">
                  {tx(lang, p.nameTh, p.name)}
                  {on && <span className="ml-2 rounded-lg bg-[#1d2a36] px-2 py-0.5 text-xs text-white">{tx(lang, "อยู่ที่นี่", "Here now")}</span>}
                </span>
                <span className="block text-sm font-bold text-[#516170]">
                  {open ? tx(lang, p.blurbTh, p.blurb) : tx(lang, `ผ่านอีก ${p.need - solved} ด่านเพื่อเปิด`, `Solve ${p.need - solved} more level${p.need - solved === 1 ? "" : "s"} to open it.`)}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-4 rounded-2xl bg-[#eef6ff] p-3 text-sm font-bold text-[#1d2a36]">
        {tx(lang, "🎥 เคล็ดลับ: แตะปุ่มกล้องด้านบนเพื่อเปลี่ยนมุมมอง ตามหลัง ใกล้ ไกล มองจากบน หรืออิสระ", "🎥 Tip: tap the camera button at the top to change your view: Follow, Close, Far, Top (bird's eye) or Free.")}
      </p>
    </div>
  );
}
