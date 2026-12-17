"use client";

// Dream Jobs City: small shared pieces for the engine screens (read-aloud prompt, message bubble,
// hint button). Big touch targets everywhere: phones and tablets first.

import { useEffect, type ReactNode } from "react";
import { sayAloud } from "@/lib/botopia/voice";
import { tx, useGameLang } from "@/lib/botopia/lang";
import type { Tier } from "@/lib/botopia/jobs/types";
import { Say } from "../build/parts";

export { Say };

/** What every engine screen gets. `explore` = "Try what-if": free play, no score. */
export interface EngineProps<P> {
  p: P;
  tier: Tier;
  /** the case id (fixed card shuffles) */
  seed: string;
  explore: boolean;
  onWin: (r: { mistakes: number; hinted: boolean }) => void;
}

/** Little children (tier 0) hear the text as it appears. */
export function useReadAloud(text: string, tier: Tier, on = true) {
  useEffect(() => {
    if (on && tier === 0 && text) sayAloud(text);
  }, [text, tier, on]);
}

export function Prompt({ text, tier, children }: { text: string; tier: Tier; children?: ReactNode }) {
  useReadAloud(text, tier);
  return (
    <div className="mb-3 flex items-center gap-2 rounded-2xl bg-white p-3 shadow">
      <Say text={text} />
      <p className={`min-w-0 flex-1 font-extrabold text-[#1d2a36] ${tier === 0 ? "text-xl" : "text-base"}`}>{text}</p>
      {children}
    </div>
  );
}

export type Note = { text: string; tone: "good" | "oops" | "info" } | null;

/** A friendly message under the puzzle (never a scolding: wrong answers are "not yet"). */
export function NoteBubble({ note, tier }: { note: Note; tier: Tier }) {
  useReadAloud(note?.text ?? "", tier, !!note);
  if (!note) return null;
  const cls = note.tone === "good" ? "bg-[#e7f7ea] text-[#1f6b35]" : note.tone === "oops" ? "bg-[#fff4e0] text-[#8a4b00]" : "bg-[#eef4ff] text-[#1d3d7a]";
  return (
    <div role="status" aria-live="polite" className={`bubble-in mt-3 flex items-center gap-2 rounded-2xl p-3 font-extrabold ${cls}`}>
      <Say text={note.text} />
      <span>{note.text}</span>
    </div>
  );
}

export function HintButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  const lang = useGameLang();
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="min-h-12 rounded-2xl bg-[#fff4c2] px-4 text-base font-extrabold text-[#8a6100] shadow-[0_3px_0_#e8cf6a] disabled:opacity-50"
    >
      💡 {tx(lang, "คำใบ้", "Hint")}
    </button>
  );
}

export function GoButton({ children, onClick, color = "#43c463", shadow = "#2c8c45", disabled }: { children: ReactNode; onClick: () => void; color?: string; shadow?: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{ background: color, boxShadow: `0 4px 0 ${shadow}` }}
      className="min-h-14 rounded-2xl px-6 text-lg font-extrabold text-white active:translate-y-0.5 disabled:opacity-50"
    >
      {children}
    </button>
  );
}
