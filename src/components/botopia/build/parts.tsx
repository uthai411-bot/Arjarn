"use client";

// Build Lab — small shared pieces: item chips, stat bars, a read-aloud button, big buttons.

import type { ReactNode } from "react";
import { itemDef, whereFound, ZONE_TEXT, type ItemId } from "@/lib/botopia/build/items";
import { STAT_MAX, type Blueprint } from "@/lib/botopia/build/blueprints";
import type { Bag } from "@/lib/botopia/build/state";
import { sayAloud } from "@/lib/botopia/voice";
import { sfx } from "@/lib/botopia/sound";
import { tx, useGameLang } from "@/lib/botopia/lang";
import { bt } from "@/lib/botopia/build/th";

/** 🔊 reads a sentence aloud (for the children who can't read yet). */
export function Say({ text, light = false }: { text: string; light?: boolean }) {
  const lang = useGameLang();
  return (
    <button
      type="button"
      aria-label={tx(lang, "อ่านออกเสียง", "Read aloud")}
      onClick={(e) => {
        e.stopPropagation();
        sayAloud(text);
      }}
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg ${light ? "bg-white/25 text-white" : "bg-[#eef2f6] text-[#1d2a36]"}`}
    >
      🔊
    </button>
  );
}

/** One item with how many you have (and need, when `need` is set). */
export function ItemChip({ id, have, need, big = false }: { id: ItemId; have: number; need?: number; big?: boolean }) {
  const lang = useGameLang();
  const d = itemDef(id);
  if (!d) return null;
  const short = need !== undefined && have < need;
  return (
    <span
      title={bt(lang, d.name)}
      className={`inline-flex items-center gap-1 rounded-xl px-2 py-1 font-extrabold tabular-nums ${big ? "text-base" : "text-sm"} ${
        short ? "bg-[#ffe3e3] text-[#c92a2a] ring-2 ring-[#ffb3b3]" : need !== undefined ? "bg-[#e7f7ea] text-[#2c8c45]" : "bg-[#eef2f6] text-[#1d2a36]"
      }`}
    >
      <span aria-hidden className={big ? "text-xl" : "text-base"}>
        {d.icon}
      </span>
      <span className="sr-only">{bt(lang, d.name)}</span>
      {need !== undefined ? `${Math.min(have, need)}/${need}` : have}
    </span>
  );
}

/** "Find 1 more ⚙️ in the Plaza" lines for what is missing. */
export function MissingHint({ missing }: { missing: Bag }) {
  const lang = useGameLang();
  const ids = Object.keys(missing) as ItemId[];
  if (!ids.length) return null;
  return (
    <ul className="mt-1 space-y-0.5 text-xs font-bold text-[#8a4b00]">
      {ids.map((id) => {
        const d = itemDef(id)!;
        const where = whereFound(id)
          .map((z) => `${ZONE_TEXT[z].icon} ${bt(lang, ZONE_TEXT[z].name)}`)
          .join(", ");
        return (
          <li key={id}>
            {tx(lang, `หาอีก ${missing[id]} ชิ้น ${d.icon} ${bt(lang, d.name)}: ${where}`, `Find ${missing[id]} more ${d.icon} ${d.name}: ${where}`)}
          </li>
        );
      })}
    </ul>
  );
}

/** Stat bars 1-10; `next` shows how a part would change them (green up, red down). */
export function StatBars({ bp, stats, next, compact = false }: { bp: Blueprint; stats: Record<string, number>; next?: Record<string, number> | null; compact?: boolean }) {
  const lang = useGameLang();
  return (
    <div className={compact ? "space-y-1" : "space-y-1.5"}>
      {bp.stats.map((st) => {
        const v = stats[st.id] ?? 1;
        const n = next?.[st.id] ?? v;
        const lo = Math.min(v, n),
          hi = Math.max(v, n);
        return (
          <div key={st.id} className="flex items-center gap-2" title={bt(lang, st.hint)}>
            <span className="w-24 shrink-0 text-sm font-extrabold text-[#1d2a36]">
              <span aria-hidden>{st.icon}</span> {bt(lang, st.name)}
            </span>
            <span className="relative h-4 flex-1 overflow-hidden rounded-full bg-[#e6ebf0]" aria-label={tx(lang, `${bt(lang, st.name)} ${v} จาก ${STAT_MAX}`, `${st.name} ${v} of ${STAT_MAX}`)}>
              <span className="absolute inset-y-0 left-0 rounded-full bg-[#2f6fe0] transition-all" style={{ width: `${(lo / STAT_MAX) * 100}%` }} />
              {hi > lo && (
                <span
                  className={`absolute inset-y-0 rounded-full transition-all ${n > v ? "bg-[#43c463]" : "bg-[#ff6b6b]"}`}
                  style={{ left: `${(lo / STAT_MAX) * 100}%`, width: `${((hi - lo) / STAT_MAX) * 100}%` }}
                />
              )}
            </span>
            <span className={`w-10 text-right text-sm font-extrabold tabular-nums ${n > v ? "text-[#2c8c45]" : n < v ? "text-[#c92a2a]" : "text-[#1d2a36]"}`}>
              {n !== v ? `${n > v ? "+" : ""}${n - v}` : v}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** A big friendly button. */
export function BigButton({ children, onClick, color = "#43c463", shadow = "#2c8c45", disabled = false, className = "" }: { children: ReactNode; onClick: () => void; color?: string; shadow?: string; disabled?: boolean; className?: string }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        sfx("tap");
        onClick();
      }}
      style={{ background: disabled ? "#c9d3dc" : color, boxShadow: disabled ? "none" : `0 4px 0 ${shadow}` }}
      className={`min-h-12 rounded-2xl px-5 text-lg font-extrabold text-white active:translate-y-0.5 disabled:cursor-not-allowed ${className}`}
    >
      {children}
    </button>
  );
}
