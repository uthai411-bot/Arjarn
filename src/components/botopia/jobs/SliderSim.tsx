"use client";

// Slider Sim engine: move the sliders, watch the result (a town of little critters, or a meter), and
// find a setting that reaches the goal. Big − / + buttons beside every slider for small fingers.

import { useState } from "react";
import { txt, type SimSlider, type SliderPuzzle } from "@/lib/botopia/jobs/types";
import { simHint, simHits, simResult, simSliders, simStart, type Settings } from "@/lib/botopia/jobs/engines";
import { sfx } from "@/lib/botopia/sound";
import { tx, useGameLang } from "@/lib/botopia/lang";
import { GoButton, HintButton, NoteBubble, Prompt, type EngineProps, type Note } from "./bits";

export default function SliderSim({ p, tier, explore, onWin }: EngineProps<SliderPuzzle>) {
  const lang = useGameLang();
  const [v, setV] = useState<Settings>(() => simStart(p, tier));
  const [mistakes, setMistakes] = useState(0);
  const [hinted, setHinted] = useState(false);
  const [glow, setGlow] = useState<string | null>(null);
  const [note, setNote] = useState<Note>(null);
  const sliders = simSliders(p, tier);
  const T = (t: Parameters<typeof txt>[0]) => txt(t, tier);
  const r = simResult(p, v);
  const goal = p.goals[tier];
  const band = p.show.kind === "meter" ? (p.show.bands.find((b) => r <= b.upTo) ?? p.show.bands[p.show.bands.length - 1]) : null;

  const valueText = (s: SimSlider, x: number) => {
    const mark = s.marks?.[String(x)];
    if (tier === 0 && mark) return mark;
    return `${x}${s.unit ? ` ${s.unit}` : ""}${mark && tier < 2 ? ` · ${mark}` : ""}`;
  };
  const set = (s: SimSlider, x: number) => {
    const c = Math.max(s.min, Math.min(s.max, Math.round(x / s.step) * s.step));
    if (c === v[s.id]) return;
    sfx("tap");
    setGlow(null);
    setV((o) => ({ ...o, [s.id]: c }));
    setNote(null);
  };
  const tryIt = () => {
    if (explore) return;
    if (simHits(p, tier, v)) {
      sfx("correct");
      onWin({ mistakes, hinted });
      return;
    }
    sfx("wrong");
    setMistakes((m) => m + 1);
    setNote({ text: tx(lang, `ยังไม่ใช่! เป้าหมายคือ: ${T(goal.text)} ลองปรับต่อไปนะ`, `Not yet! The goal is: ${T(goal.text)}. Keep changing things.`), tone: "oops" });
  };
  const hint = () => {
    setHinted(true);
    const h = simHint(p, tier, v);
    if (!h) {
      setNote({ text: tx(lang, "ดูถูกต้องแล้ว! กดลองเลย", "That looks right! Press Try it."), tone: "info" });
      return;
    }
    const s = sliders.find((x) => x.id === h.id)!;
    setGlow(h.id);
    setNote({ text: tx(lang, `ลองเลื่อน "${T(s.name)}" ${h.dir > 0 ? "ขึ้น" : "ลง"}ดูสิ`, `Try moving "${T(s.name)}" ${h.dir > 0 ? "up" : "down"}.`), tone: "info" });
  };

  return (
    <div>
      <Prompt text={explore ? tx(lang, "เลื่อนแถบแล้วดูว่าอะไรเปลี่ยนไป!", "Move the sliders and watch what changes!") : T(p.ask)} tier={tier}>
        {!explore && <HintButton onClick={hint} />}
      </Prompt>
      {!explore && (
        <div className="mb-3 flex items-center gap-3 rounded-2xl bg-[#fff8e1] p-3 shadow">
          <span className="text-sm font-extrabold uppercase text-[#8a6100]">{tx(lang, "เป้าหมาย", "Goal")}</span>
          <span className="text-lg font-extrabold text-[#1d2a36]">{T(goal.text)}</span>
        </div>
      )}
      {/* the result */}
      <div className="mb-3 rounded-3xl bg-white p-3 shadow">
        {p.show.kind === "dots" ? (
          <>
            <div className="grid grid-cols-10 gap-1 text-2xl sm:text-3xl" aria-hidden>
              {Array.from({ length: p.show.total }, (_, i) => (
                <span key={i} className="text-center transition">
                  {p.show.kind === "dots" ? (i < Math.round(r) ? p.show.on : p.show.off) : ""}
                </span>
              ))}
            </div>
            <p className="mt-2 text-center text-lg font-extrabold text-[#1d2a36]">
              {Math.round(r)} {T(p.show.label)}
            </p>
          </>
        ) : (
          band && (
            <div className="flex items-center gap-3">
              <span className="text-5xl" aria-hidden>
                {band.icon}
              </span>
              <div className="flex-1">
                <div className="text-sm font-bold text-[#6b7a88]">{T(p.show.label)}</div>
                <div className="text-2xl font-extrabold text-[#1d2a36]">
                  {T(band.label)}
                  {tier > 0 && <span className="ml-2 tabular-nums text-[#7c4dff]">{r} {p.show.unit}</span>}
                </div>
                <div className="mt-1 h-4 overflow-hidden rounded-full bg-[#eef2f6]">
                  <div className="h-full rounded-full transition-all" style={{ background: band.color, width: `${Math.max(4, Math.min(100, ((r - p.model.lo) / (p.model.hi - p.model.lo)) * 100))}%`, boxShadow: "inset 0 0 0 1px rgba(0,0,0,.08)" }} />
                </div>
              </div>
            </div>
          )
        )}
      </div>
      <div className="space-y-2">
        {sliders.map((s) => (
          <div key={s.id} className={`rounded-2xl bg-white p-3 shadow ${glow === s.id ? "ring-4 ring-[#ffd23f]" : ""}`}>
            <div className="mb-1 flex items-center gap-2">
              <span className="text-3xl" aria-hidden>
                {s.icon}
              </span>
              <span className="flex-1 font-extrabold text-[#1d2a36]">{T(s.name)}</span>
              <span className="rounded-full bg-[#eef4ff] px-3 py-1 text-sm font-extrabold tabular-nums text-[#1d3d7a]">{valueText(s, v[s.id])}</span>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" aria-label={tx(lang, `ลด ${T(s.name)}`, `Less ${T(s.name)}`)} onClick={() => set(s, v[s.id] - s.step)} className="h-12 w-12 shrink-0 rounded-2xl bg-[#eef2f6] text-2xl font-extrabold text-[#1d2a36]">
                −
              </button>
              <input
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={v[s.id]}
                onChange={(e) => set(s, Number(e.target.value))}
                aria-label={T(s.name)}
                className="h-10 flex-1 accent-[#7c4dff]"
              />
              <button type="button" aria-label={tx(lang, `เพิ่ม ${T(s.name)}`, `More ${T(s.name)}`)} onClick={() => set(s, v[s.id] + s.step)} className="h-12 w-12 shrink-0 rounded-2xl bg-[#eef2f6] text-2xl font-extrabold text-[#1d2a36]">
                +
              </button>
            </div>
          </div>
        ))}
      </div>
      {!explore && (
        <div className="mt-3 flex justify-center">
          <GoButton onClick={tryIt}>{tx(lang, "▶ ลองเลย!", "▶ Try it!")}</GoButton>
        </div>
      )}
      <NoteBubble note={note} tier={tier} />
    </div>
  );
}
