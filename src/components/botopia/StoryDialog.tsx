"use client";

// Comic-style story pieces: StoryDialog plays an arc's lines one by one, CardReveal celebrates a new card and
// EndingFlow chains the island ending, its card and (after the last island) the finale and finale card.

import { useEffect, useState } from "react";
import { Confetti } from "./Little";
import { type Arc, type IslandStory, type Line, type StoryCard, castOf } from "@/lib/botopia/story";
import { sayAloud, stopVoice, voiceOn } from "@/lib/botopia/voice";
import { sfx } from "@/lib/botopia/sound";
import { tx, useGameLang } from "@/lib/botopia/lang";

export function StoryDialog({ arc, lines, onDone }: { arc: Arc; lines: Line[]; onDone: () => void }) {
  const lang = useGameLang();
  const [i, setI] = useState(0);
  const line = lines[Math.min(i, lines.length - 1)];
  const last = i >= lines.length - 1;

  useEffect(() => {
    if (lines.length === 0) onDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines.length]);
  useEffect(() => {
    if (!line || !voiceOn()) return;
    sayAloud(lang === "th" ? line.th : line.en);
  }, [line, lang]);
  useEffect(() => () => stopVoice(), []);

  if (!line) return null;
  const who = castOf(arc, line.who);
  const next = () => {
    sfx("open");
    if (last) onDone();
    else setI(i + 1);
  };
  return (
    <div className="fixed inset-0 z-[60] flex flex-col justify-end bg-[#0d1b2a]/60 p-3 sm:items-center sm:justify-center" role="dialog" aria-modal="true" aria-label={tx(lang, "เรื่องราว", "Story")} lang={lang}>
      <div className="botopia-pop relative w-full max-w-xl rounded-3xl bg-white p-4 shadow-2xl sm:p-6" style={{ borderTop: `8px solid ${arc.color}` }}>
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-extrabold" style={{ color: arc.color }}>
            {arc.emoji} {tx(lang, arc.title.th, arc.title.en)}
          </p>
          <button type="button" onClick={onDone} className="min-h-11 rounded-2xl bg-[#eef2f6] px-4 text-sm font-extrabold text-[#1d2a36]">
            {tx(lang, "ข้าม ⏭", "Skip ⏭")}
          </button>
        </div>
        <button type="button" onClick={next} className="mt-3 flex w-full items-start gap-3 text-left" aria-label={tx(lang, "ต่อไป", "Next")}>
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full text-5xl shadow-inner" style={{ background: `${who.color}33` }} aria-hidden>
            {who.emoji}
          </span>
          <span className="flex-1">
            <span className="block text-sm font-extrabold" style={{ color: who.color }}>
              {tx(lang, who.name.th, who.name.en)}
            </span>
            <span className="mt-1 block rounded-2xl rounded-tl-sm px-4 py-3 text-lg font-bold leading-snug text-white" style={{ background: who.color }}>
              {tx(lang, line.th, line.en)}
            </span>
          </span>
        </button>
        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="flex gap-1.5" aria-hidden>
            {lines.map((_, k) => (
              <span key={k} className="h-2.5 w-2.5 rounded-full" style={{ background: k <= i ? arc.color : "#d5dde5" }} />
            ))}
          </span>
          <button type="button" onClick={next} className="min-h-12 rounded-2xl px-6 text-lg font-extrabold text-white shadow-[0_4px_0_rgba(0,0,0,0.25)]" style={{ background: arc.color }}>
            {last ? tx(lang, "เข้าใจแล้ว ✓", "Got it ✓") : tx(lang, "ต่อไป ▶", "Next ▶")}
          </button>
        </div>
      </div>
    </div>
  );
}

export function CardReveal({ card, arc, finale, onDone }: { card: StoryCard; arc: Arc; finale?: boolean; onDone: () => void }) {
  const lang = useGameLang();
  useEffect(() => {
    sfx("win");
  }, []);
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0d1b2a]/65 p-3" role="dialog" aria-modal="true" aria-label={tx(lang, "การ์ดใหม่", "New card")} lang={lang}>
      <Confetti />
      <div className="botopia-pop relative w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl" style={{ borderTop: `8px solid ${arc.color}` }}>
        <p className="text-sm font-extrabold uppercase" style={{ color: arc.color }}>
          {finale ? tx(lang, "การ์ดตอนจบ!", "Finale card!") : tx(lang, "ได้การ์ดใหม่!", "New card!")}
        </p>
        <div className="mx-auto mt-3 flex h-36 w-36 items-center justify-center rounded-3xl text-8xl shadow-lg" style={{ background: `${arc.color}22`, border: `4px solid ${arc.color}` }} aria-hidden>
          {card.emoji}
        </div>
        <h2 className="mt-3 text-2xl font-extrabold text-[#1d2a36]">{tx(lang, card.name.th, card.name.en)}</h2>
        <p className="mt-1 font-bold text-[#4a5b6a]">{tx(lang, card.blurb.th, card.blurb.en)}</p>
        <button type="button" onClick={onDone} className="mt-4 min-h-12 w-full rounded-2xl text-lg font-extrabold text-white shadow-[0_4px_0_rgba(0,0,0,0.25)]" style={{ background: arc.color }}>
          {tx(lang, "เก็บเข้าสมุด 📖", "Add to my Story Book 📖")}
        </button>
      </div>
    </div>
  );
}

export interface EndingResult {
  arc: Arc;
  story: IslandStory;
  card: StoryCard;
  finale: boolean;
  finaleCard: StoryCard | null;
}

/** outro lines -> card -> (finale lines -> finale card) */
export function EndingFlow({ res, onDone }: { res: EndingResult; onDone: () => void }) {
  const [step, setStep] = useState(0);
  const go = () => setStep((s) => s + 1);
  const steps: Array<"outro" | "card" | "finale" | "fcard"> = ["outro", "card", ...(res.finale ? (res.finaleCard ? (["finale", "fcard"] as const) : (["finale"] as const)) : [])];
  const cur = steps[step];
  useEffect(() => {
    if (!cur) onDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur]);
  if (cur === "outro") return <StoryDialog key="o" arc={res.arc} lines={res.story.outro} onDone={go} />;
  if (cur === "card") return <CardReveal key="c" arc={res.arc} card={res.card} onDone={go} />;
  if (cur === "finale") return <StoryDialog key="f" arc={res.arc} lines={res.arc.finale} onDone={go} />;
  if (cur === "fcard" && res.finaleCard) return <CardReveal key="fc" arc={res.arc} card={res.finaleCard} finale onDone={go} />;
  return null;
}
