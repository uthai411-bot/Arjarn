"use client";

// Step Sequence engine: tap the cards in the right order (first aid, experiment steps). "path" cases
// draw the placed steps as a route joined by pipes (blood, signals, water through filters).

import { useMemo, useState } from "react";
import { txt, type Step, type StepPuzzle } from "@/lib/botopia/jobs/types";
import { shuffled, stepExtras, stepIsNext, stepList } from "@/lib/botopia/jobs/engines";
import { sfx } from "@/lib/botopia/sound";
import { tx, useGameLang } from "@/lib/botopia/lang";
import { HintButton, NoteBubble, Prompt, Say, type EngineProps, type Note } from "./bits";

export default function StepSequence({ p, tier, seed, explore, onWin }: EngineProps<StepPuzzle>) {
  const lang = useGameLang();
  const steps = stepList(p, tier);
  const deck = useMemo(() => shuffled([...stepList(p, tier), ...stepExtras(p, tier)], seed), [p, tier, seed]);
  const [placed, setPlaced] = useState<Step[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [hinted, setHinted] = useState(false);
  const [glow, setGlow] = useState<string | null>(null);
  const [shake, setShake] = useState<string | null>(null);
  const [note, setNote] = useState<Note>(null);
  const T = (t: Parameters<typeof txt>[0]) => txt(t, tier);
  const path = p.look === "path";

  if (explore)
    return (
      <div>
        <Prompt text={tx(lang, "นี่คือลำดับที่ถูกต้อง แตะการ์ดเพื่อฟังว่าทำไมถึงสำคัญ", "Here is the right order. Tap a card to hear why it matters.")} tier={tier} />
        <ol className="space-y-2">
          {steps.map((s, i) => (
            <li key={s.id}>
              <button type="button" onClick={() => setNote({ text: `${s.icon} ${T(s.why)}`, tone: "info" })} className="flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-left shadow">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#43c463] text-lg font-extrabold text-white">{i + 1}</span>
                <span className="text-3xl" aria-hidden>
                  {s.icon}
                </span>
                <span className="font-extrabold text-[#1d2a36]">{T(s.text)}</span>
              </button>
            </li>
          ))}
          {stepExtras(p, tier).map((s) => (
            <li key={s.id}>
              <button type="button" onClick={() => setNote({ text: `${s.icon} ${T(s.why)}`, tone: "oops" })} className="flex w-full items-center gap-3 rounded-2xl bg-[#fff4e0] p-3 text-left shadow">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ffb020] text-lg font-extrabold text-white">✗</span>
                <span className="text-3xl" aria-hidden>
                  {s.icon}
                </span>
                <span className="font-extrabold text-[#8a4b00]">{T(s.text)} {tx(lang, "(ไม่ใช่ขั้นตอน)", "(not a step)")}</span>
              </button>
            </li>
          ))}
        </ol>
        <NoteBubble note={note} tier={tier} />
      </div>
    );

  const tap = (s: Step) => {
    if (placed.includes(s)) return;
    setGlow(null);
    if (stepIsNext(p, tier, placed.length, s.id)) {
      sfx("correct");
      const next = [...placed, s];
      setPlaced(next);
      setNote({ text: `${s.icon} ${T(s.why)}`, tone: "good" });
      if (next.length === steps.length) window.setTimeout(() => onWin({ mistakes, hinted }), 700);
      return;
    }
    sfx("wrong");
    setMistakes((m) => m + 1);
    setShake(s.id);
    window.setTimeout(() => setShake(null), 400);
    const extra = !steps.some((x) => x.id === s.id);
    setNote({ text: extra ? `${s.icon} ${T(s.why)}` : placed.length === 0 ? tx(lang, "ไม่ใช่อันดับแรก! อะไรต้องทำก่อน?", "Not first! What do you do first?") : tx(lang, "ยังไม่ใช่! อะไรมาก่อนอันนั้น?", "Not yet! What comes before that?"), tone: "oops" });
  };
  const hint = () => {
    setHinted(true);
    const next = steps[placed.length];
    if (!next) return;
    setGlow(next.id);
    setNote({ text: placed.length === 0 ? tx(lang, "อันนี้มาก่อน!", "This one comes first!") : tx(lang, "อันนี้มาต่อไป!", "This one comes next!"), tone: "info" });
  };

  return (
    <div>
      <Prompt text={T(p.ask)} tier={tier}>
        <HintButton onClick={hint} />
      </Prompt>
      <ol className={`mb-3 ${path ? "flex flex-col items-stretch" : "space-y-2"}`} aria-label={tx(lang, "ลำดับของเธอ", "Your order")}>
        {steps.map((_, i) => {
          const s = placed[i];
          return (
            <li key={i} className="flex flex-col items-stretch">
              {path && i > 0 && <span className={`mx-auto block h-5 w-3 rounded ${s ? "bg-[#e5383b]" : "bg-[#d0d7de]"}`} aria-hidden />}
              <div className={`flex min-h-14 items-center gap-3 rounded-2xl p-2 ${s ? "bg-[#e7f7ea]" : "border-2 border-dashed border-[#c7d0d9] bg-white/60"}`}>
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-base font-extrabold text-white ${s ? "bg-[#43c463]" : "bg-[#c7d0d9]"}`}>{i + 1}</span>
                {s ? (
                  <>
                    <span className="text-2xl" aria-hidden>
                      {s.icon}
                    </span>
                    <span className="font-extrabold text-[#1d2a36]">{T(s.text)}</span>
                  </>
                ) : (
                  <span className="font-bold text-[#8a99a8]">{i === placed.length ? tx(lang, "แตะการ์ดใบต่อไป…", "Tap the next card…") : ""}</span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <div className="grid gap-2 sm:grid-cols-2">
        {deck
          .filter((s) => !placed.includes(s))
          .map((s) => (
            <div key={s.id} className={`flex items-center gap-2 rounded-2xl bg-white pr-2 shadow ${glow === s.id ? "ring-4 ring-[#ffd23f] animate-pulse" : ""} ${shake === s.id ? "shake" : ""}`}>
              <button type="button" onClick={() => tap(s)} className="flex min-h-16 flex-1 items-center gap-3 rounded-2xl p-3 text-left active:scale-[.98]">
                <span className="text-4xl" aria-hidden>
                  {s.icon}
                </span>
                <span className={`font-extrabold text-[#1d2a36] ${tier === 0 ? "text-xl" : "text-base"}`}>{T(s.text)}</span>
              </button>
              <Say text={T(s.text)} />
            </div>
          ))}
      </div>
      <NoteBubble note={note} tier={tier} />
    </div>
  );
}
