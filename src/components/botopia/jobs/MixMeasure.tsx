"use client";

// Mix & Measure engine: pour ingredients into the flask to hit a recipe (colours, fizz) or a target
// on the meter (ml, sugar, the colour-change scale). Tap a bottle to pour, Empty to start again.

import { useState } from "react";
import { txt, type MixPuzzle } from "@/lib/botopia/jobs/types";
import { maxPours, mixHint, mixHits, mixIngredients, mixLook, mixValue, sameRatio, type Pours } from "@/lib/botopia/jobs/engines";
import { sfx } from "@/lib/botopia/sound";
import { tx, useGameLang } from "@/lib/botopia/lang";
import { jt } from "@/lib/botopia/jobs/th";
import { GoButton, HintButton, NoteBubble, Prompt, type EngineProps, type Note } from "./bits";

function Flask({ color, level, fizz }: { color: string; level: number; fizz: boolean }) {
  const h = Math.max(0, Math.min(1, level)) * 92;
  return (
    <svg viewBox="0 0 120 150" className="h-44 w-36 sm:h-52 sm:w-44" aria-hidden>
      <defs>
        <clipPath id="flask-in">
          <path d="M46 10 h28 v40 l34 74 a14 14 0 0 1 -12 20 h-72 a14 14 0 0 1 -12 -20 l34 -74 z" />
        </clipPath>
      </defs>
      <g clipPath="url(#flask-in)">
        <rect x="0" y="0" width="120" height="150" fill="#f4fbff" />
        <rect x="0" y={144 - h} width="120" height={h + 6} fill={color} style={{ transition: "y .35s, fill .35s" }} />
        {fizz &&
          [20, 38, 56, 74, 92, 30, 66, 84].map((x, i) => (
            <circle key={i} cx={x + 4} cy={130 - (i % 4) * 22} r={4 + (i % 3) * 2} fill="#ffffff" opacity=".8" className="float-slow" style={{ animationDelay: `${i * 0.2}s` }} />
          ))}
      </g>
      <path d="M46 10 h28 v40 l34 74 a14 14 0 0 1 -12 20 h-72 a14 14 0 0 1 -12 -20 l34 -74 z" fill="none" stroke="#1d2a36" strokeWidth="4" strokeLinejoin="round" />
      <rect x="40" y="4" width="40" height="10" rx="4" fill="#1d2a36" />
    </svg>
  );
}

export default function MixMeasure({ p, tier, explore, onWin }: EngineProps<MixPuzzle>) {
  const lang = useGameLang();
  const [pours, setPours] = useState<Pours>({});
  const [mistakes, setMistakes] = useState(0);
  const [hinted, setHinted] = useState(false);
  const [glow, setGlow] = useState<string | null>(null);
  const [note, setNote] = useState<Note>(null);
  const [fizz, setFizz] = useState(false);
  const goal = p.goals[tier];
  const ings = mixIngredients(p, tier);
  const T = (t: Parameters<typeof txt>[0]) => txt(t, tier);
  const look0 = mixLook(p, goal, pours, tier);
  const look = { ...look0, name: look0.name ? jt(lang, look0.name) : look0.name };
  const total = Object.values(pours).reduce((t, n) => t + n, 0);
  const value = mixValue(p, goal, pours);
  const cap = maxPours(p);

  // how full the flask looks: by pours (recipes) or by the meter value (ml, spoons)
  const level =
    goal.kind === "range"
      ? goal.unit === "ml"
        ? value / (goal.max * 1.25)
        : 0.55 + Math.max(0, Math.min(0.35, (value - goal.start) * 0.02))
      : Math.min(1, total / (cap * 1.2));
  const target =
    goal.kind === "counts" ? p.looks?.find((l) => sameRatio(l.counts, goal.counts)) : goal.bands.find((b) => b.upTo >= goal.min);

  const pour = (id: string) => {
    if ((pours[id] ?? 0) >= cap) {
      setNote({ text: tx(lang, "ใส่อันนี้เยอะพอแล้ว! กดเทออกเพื่อเริ่มใหม่นะ", "That's plenty of that one! Press Empty to start again."), tone: "info" });
      return;
    }
    sfx("splash");
    setGlow(null);
    setFizz(false);
    setPours((x) => ({ ...x, [id]: (x[id] ?? 0) + 1 }));
    setNote(null);
  };
  const empty = () => {
    sfx("tap");
    setPours({});
    setFizz(false);
    setNote(null);
  };
  const check = () => {
    if (!total) {
      setNote({ text: tx(lang, "เทอะไรลงไปก่อนนะ!", "Pour something in first!"), tone: "info" });
      return;
    }
    const ok = mixHits(p, goal, pours);
    if (explore) {
      setFizz(true);
      sfx("sparkle");
      setNote({ text: look.name ? tx(lang, `เธอทำได้: ${look.name}!`, `You made: ${look.name}!`) : tx(lang, "น่าสนใจ! ลองผสมแบบอื่นดูสิ", "Interesting! Try another mix."), tone: ok ? "good" : "info" });
      return;
    }
    if (ok) {
      sfx("correct");
      setFizz(true);
      window.setTimeout(() => onWin({ mistakes, hinted }), 900);
      return;
    }
    sfx("wrong");
    setMistakes((m) => m + 1);
    if (goal.kind === "counts") setNote({ text: look.name ? tx(lang, `เธอทำได้ ${look.name} ยังไม่ใช่เลย! เทออกแล้วลองใหม่นะ`, `You made ${look.name}. Not quite! Empty it and try again.`) : tx(lang, "ยังไม่ใช่เลย! เทออกแล้วลองใหม่นะ", "Not quite! Empty it and try again."), tone: "oops" });
    else setNote({ text: `${look.name}. ${value < goal.min ? tx(lang, "เติมอีกนิดนะ", "Add a bit more.") : tx(lang, "มากไปแล้ว เทออกแล้วลองใหม่นะ", "That's too much. Empty it and try again.")}`, tone: "oops" });
  };
  const hint = () => {
    setHinted(true);
    const h = mixHint(p, goal, pours, tier);
    if (h === "reset") {
      setGlow("empty");
      setNote({ text: tx(lang, "ใส่อะไรบางอย่างมากไป เทออกแล้วเริ่มใหม่นะ", "Too much of something. Empty it and start again."), tone: "info" });
    } else if (h) {
      setGlow(h);
      const i = ings.find((x) => x.id === h)!;
      setNote({ text: tx(lang, `ลองเท ${T(i.name)} ดูสิ`, `Try pouring ${T(i.name).toLowerCase()}.`), tone: "info" });
    } else {
      setGlow("check");
      setNote({ text: tx(lang, "ดูถูกต้องแล้ว! กดปุ่มเพื่อตรวจนะ", "Looks right! Press the button to check."), tone: "info" });
    }
  };

  return (
    <div>
      <Prompt text={explore ? tx(lang, "ผสมอะไรก็ได้ตามใจชอบ แล้วดูว่าเกิดอะไรขึ้น!", "Mix anything you like and see what happens!") : T(p.ask)} tier={tier}>
        {!explore && <HintButton onClick={hint} />}
      </Prompt>
      {!explore && (
        <div className="mb-3 flex items-center gap-3 rounded-2xl bg-[#fff8e1] p-3 shadow">
          <span className="text-sm font-extrabold uppercase text-[#8a6100]">{tx(lang, "เป้าหมาย", "Goal")}</span>
          {target && <span className="h-8 w-8 shrink-0 rounded-full ring-2 ring-white" style={{ background: target.color }} aria-hidden />}
          <span className="text-lg font-extrabold text-[#1d2a36]">{T(goal.text)}</span>
        </div>
      )}
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
        <div className="flex flex-col items-center">
          <Flask color={look.color} level={level} fizz={fizz} />
          <div className="mt-1 min-h-7 text-center text-lg font-extrabold text-[#1d2a36]">
            {goal.kind === "range" && goal.numbers ? `${value} ${goal.unit}` : ""}
            {look.name ? <span className="block text-base text-[#6b7a88]">{look.name}</span> : null}
          </div>
        </div>
        <div className="grid w-full flex-1 grid-cols-2 gap-2">
          {ings.map((i) => (
            <button
              key={i.id}
              type="button"
              onClick={() => pour(i.id)}
              className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl bg-white p-2 shadow active:scale-95 ${glow === i.id ? "ring-4 ring-[#ffd23f] animate-pulse" : ""}`}
            >
              <span className="flex items-center gap-2">
                <span className="h-6 w-6 rounded-full ring-2 ring-[#d0d7de]" style={{ background: i.color }} aria-hidden />
                <span className="text-3xl" aria-hidden>
                  {i.icon}
                </span>
              </span>
              <span className="text-center text-sm font-extrabold text-[#1d2a36]">{T(i.name)}</span>
              <span className="text-xs font-extrabold tabular-nums text-[#6b7a88]">{"●".repeat(pours[i.id] ?? 0) || tx(lang, "แตะเพื่อเท", "tap to pour")}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={empty} className={`min-h-14 rounded-2xl bg-white px-5 text-lg font-extrabold text-[#1d2a36] shadow ${glow === "empty" ? "ring-4 ring-[#ffd23f]" : ""}`}>
          🫗 {tx(lang, "เทออก", "Empty")}
        </button>
        <span className={glow === "check" ? "rounded-2xl ring-4 ring-[#ffd23f]" : ""}>
          <GoButton onClick={check}>{goal.kind === "counts" ? tx(lang, "✨ ผสม!", "✨ Mix!") : tx(lang, "✅ ตรวจ", "✅ Check")}</GoButton>
        </span>
      </div>
      <NoteBubble note={note} tier={tier} />
    </div>
  );
}
