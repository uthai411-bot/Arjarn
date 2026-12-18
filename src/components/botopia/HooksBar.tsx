"use client";

// Optional extras the parent turned on: the days-in-a-row flame and one daily treasure chest in the plaza.
// Shows nothing at all when the parent's "stronger rewards" switch is off.

import { useEffect, useState } from "react";
import { type Reward, motivationOf } from "@/lib/botopia/save";
import type { BotopiaSave } from "@/lib/botopia/save";
import { chainDays, chestReady, openChest, touchChain } from "@/lib/botopia/motivation";
import { tx, useGameLang } from "@/lib/botopia/lang";
import { sfx } from "@/lib/botopia/sound";
import { Modal } from "./ui";

export default function HooksBar({ save, update }: { save: BotopiaSave; update: <T>(fn: (s: BotopiaSave) => T) => T | undefined }) {
  const lang = useGameLang();
  const on = motivationOf(save).hooks;
  const [won, setWon] = useState<Reward[] | null>(null);
  const [bonus, setBonus] = useState<Reward[]>([]);

  useEffect(() => {
    if (!on) return;
    const out: Reward[] = [];
    update((s) => touchChain(s, out));
    if (out.length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setBonus(out);
      sfx("win");
    }
    // once per mount is enough: touchChain ignores a second call on the same day
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on]);

  if (!on) return null;
  const days = chainDays(save);
  const ready = chestReady(save);
  const open = () => {
    const out: Reward[] = [];
    update((s) => openChest(s, out));
    sfx("win");
    setWon(out);
  };
  return (
    <>
      <div className="pointer-events-none absolute left-3 top-28 z-30 flex flex-col items-start gap-2 sm:top-24">
        {days > 0 && (
          <div className="rounded-full bg-white/90 px-3 py-1 text-sm font-extrabold text-[#c2410c] shadow">
            🔥 {tx(lang, `${days} วันติดกัน`, `${days} day${days > 1 ? "s" : ""} in a row`)}
          </div>
        )}
        <button
          type="button"
          onClick={ready ? open : undefined}
          disabled={!ready}
          className={`pointer-events-auto min-h-11 rounded-full px-4 py-1 text-sm font-extrabold shadow ${ready ? "animate-bounce bg-[#ffd23f] text-[#1d2a36] active:scale-95" : "bg-white/70 text-[#6b7a88]"}`}
        >
          {ready ? tx(lang, "🎁 เปิดหีบสมบัติวันนี้", "🎁 Open today's chest") : tx(lang, "🎁 เปิดแล้ว พรุ่งนี้มีใหม่", "🎁 Opened. A new one tomorrow")}
        </button>
      </div>
      {(won || bonus.length > 0) && (
        <Modal
          label={tx(lang, "หีบสมบัติ", "Treasure chest")}
          onClose={() => {
            setWon(null);
            setBonus([]);
          }}
        >
          <div className="text-center">
            <div className="text-6xl" aria-hidden>
              {won ? "🎉" : "🔥"}
            </div>
            <h2 className="mt-1 text-3xl font-extrabold text-[#1d2a36]">
              {won ? tx(lang, "เปิดหีบแล้ว!", "Chest opened!") : tx(lang, `${days} วันติดกัน เก่งมาก!`, `${days} days in a row. Wow!`)}
            </h2>
            <ul className="mt-3 space-y-1 text-xl font-extrabold text-[#2c8c45]">
              {[...(won ?? []), ...bonus].map((r, i) => (
                <li key={i}>{r.text}</li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                setWon(null);
                setBonus([]);
              }}
              className="mt-4 w-full rounded-2xl bg-[#43c463] py-3 text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45]"
            >
              {tx(lang, "เยี่ยม!", "Great!")}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
