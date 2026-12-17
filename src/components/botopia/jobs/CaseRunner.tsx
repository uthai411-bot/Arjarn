"use client";

// One case: it arrives (a short story), the child plays the case's mini-game engine, then a funny
// happy result with a one-line "why", stars and a "Try what-if" button. Unlimited retries, no penalty.

import { useEffect, useRef, useState } from "react";
import Celebration from "@/components/mission/Celebration";
import { StarRow } from "../ui";
import { txt, type Job, type JobCase, type Tier } from "@/lib/botopia/jobs/types";
import { starsFor } from "@/lib/botopia/jobs/engines";
import { TIER_NAME } from "@/lib/botopia/jobs/state";
import { jt } from "@/lib/botopia/jobs/th";
import { sfx } from "@/lib/botopia/sound";
import { tx, useGameLang } from "@/lib/botopia/lang";
import Critter from "./Critter";
import ClueDetective from "./ClueDetective";
import MixMeasure from "./MixMeasure";
import StepSequence from "./StepSequence";
import SliderSim from "./SliderSim";
import { GoButton, Say, useReadAloud } from "./bits";

type Phase = "intro" | "play" | "win" | "whatif";

export interface CaseRunnerProps {
  job: Job;
  c: JobCase;
  tier: Tier;
  onTier: (t: Tier) => void;
  /** saves the result; returns nothing (rewards are shown by the screen) */
  onFinish: (stars: number) => void;
  onBack: () => void;
  /** the next thing to play after a win (next case, next taster), if any */
  next: { label: string; go: () => void } | null;
}

export function SafetyNote({ c, job }: { c: JobCase; job: Job }) {
  const lang = useGameLang();
  // the job's own make-believe line (clinic: tell an adult; Wild Lab: watch gently, put back) and,
  // for anything a child could try at home, the "with an adult" line
  if (!c.adult && !job.safety) return null;
  return (
    <>
      {job.safety && (
        <p className="mt-3 flex items-center gap-2 rounded-2xl bg-[#eef4ff] p-3 text-sm font-extrabold text-[#1d3d7a]">
          <Say text={jt(lang, job.safety)} /> 🙋 {jt(lang, job.safety)}
        </p>
      )}
      {c.adult && (
        <p className="mt-3 flex items-center gap-2 rounded-2xl bg-[#fff4e0] p-3 text-sm font-extrabold text-[#8a4b00]">
          <Say text={tx(lang, "ทดลองของจริงต้องทำกับผู้ใหญ่เท่านั้นนะ", "Do real experiments only with an adult.")} /> 🧑‍🔬 {tx(lang, "ทดลองของจริงต้องทำกับผู้ใหญ่เท่านั้นนะ", "Do real experiments only with an adult.")}
        </p>
      )}
    </>
  );
}

export default function CaseRunner({ job, c, tier, onTier, onFinish, onBack, next }: CaseRunnerProps) {
  const lang = useGameLang();
  const [phase, setPhase] = useState<Phase>("intro");
  const [stars, setStars] = useState(0);
  const [round, setRound] = useState(0);
  const T = (t: Parameters<typeof txt>[0]) => txt(t, tier);
  // a new phase starts at the top (on a phone the result would otherwise open half-way down)
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    top.current?.scrollIntoView({ block: "start" });
  }, [phase]);
  useReadAloud(phase === "intro" ? `${c.title}. ${T(c.story)}` : phase === "win" ? `${T(c.win)} ${T(c.why)}` : "", tier);

  const win = (r: { mistakes: number; hinted: boolean }) => {
    const s = starsFor(r.mistakes, r.hinted);
    setStars(s);
    sfx("win");
    onFinish(s);
    setPhase("win");
  };
  const replay = () => {
    sfx("open");
    setRound((x) => x + 1);
    setPhase("play");
  };

  const engine = (explore: boolean) => {
    const props = { tier, seed: c.id, explore, onWin: win };
    const p = c.puzzle;
    const key = `${c.id}-${tier}-${round}-${explore}`;
    if (p.engine === "clue") return <ClueDetective key={key} p={p} {...props} />;
    if (p.engine === "mix") return <MixMeasure key={key} p={p} {...props} />;
    if (p.engine === "step") return <StepSequence key={key} p={p} {...props} />;
    return <SliderSim key={key} p={p} {...props} />;
  };

  return (
    <div ref={top} className="mx-auto max-w-3xl scroll-mt-24">
      <div className="mb-3 flex items-center gap-3 rounded-3xl p-3 shadow" style={{ background: job.bg }}>
        <Critter look={c.who.look} mood={phase === "win" ? "happy" : job.id === "doctor" ? "sick" : "ok"} size={phase === "play" || phase === "whatif" ? 64 : 96} bounce={phase === "win"} />
        <div className="min-w-0 flex-1">
          <div className="text-xs font-extrabold uppercase" style={{ color: job.color }}>
            {job.icon} {jt(lang, job.district)} · {tx(lang, `เคส ${c.n}`, `Case ${c.n}`)}
            {c.boss ? tx(lang, " · บอส", " · BOSS") : ""}
          </div>
          <h2 className="text-2xl font-extrabold text-[#1d2a36]">
            {c.icon} {c.title}
          </h2>
          <div className="text-sm font-bold text-[#6b7a88]">{c.who.name}</div>
        </div>
      </div>

      {phase === "intro" && (
        <div className="rounded-3xl bg-white p-4 shadow">
          <div className="flex items-start gap-2">
            <Say text={T(c.story)} />
            <p className={`font-extrabold text-[#1d2a36] ${tier === 0 ? "text-2xl" : "text-lg"}`}>{T(c.story)}</p>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-[#6b7a88]">{tx(lang, "ระดับ:", "Level:")}</span>
            {([0, 1, 2] as Tier[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => onTier(t)}
                aria-pressed={t === tier}
                className={`min-h-11 rounded-2xl px-3 text-sm font-extrabold ${t === tier ? "bg-[#7c4dff] text-white" : "bg-[#eef2f6] text-[#1d2a36]"}`}
              >
                {TIER_NAME[t].icon} {jt(lang, TIER_NAME[t].name)}
              </button>
            ))}
          </div>
          <SafetyNote c={c} job={job} />
          <div className="mt-4 flex flex-wrap gap-2">
            <GoButton onClick={() => (sfx("levelStart"), setPhase("play"))} color={job.color} shadow="#00000055">
              {jt(lang, c.puzzle.engine === "clue" ? "🔍 Start the case" : c.puzzle.engine === "mix" ? (job.mixStart ?? "🧩 Start") : c.puzzle.engine === "step" ? "🧩 Start" : "🎚️ Start")}
            </GoButton>
            <button type="button" onClick={onBack} className="min-h-14 rounded-2xl bg-white px-5 text-lg font-extrabold text-[#1d2a36] shadow ring-2 ring-[#e3e9ef]">
              ← {tx(lang, "กลับ", "Back")}
            </button>
          </div>
        </div>
      )}

      {phase === "play" && (
        <>
          {engine(false)}
          <div className="mt-4 flex justify-center">
            <button type="button" onClick={onBack} className="min-h-12 rounded-2xl bg-white px-4 font-extrabold text-[#6b7a88] shadow">
              ← {tx(lang, "ออกจากเคส", "Leave case")}
            </button>
          </div>
        </>
      )}

      {phase === "win" && (
        <div className="botopia-pop rounded-3xl bg-white p-4 text-center shadow">
          <Celebration celebrationKey={round} />
          <div className="text-5xl" aria-hidden>
            🎉
          </div>
          <h3 className="mt-1 text-2xl font-extrabold text-[#1d2a36]">{tx(lang, "ไขคดีสำเร็จ!", "Case solved!")}</h3>
          <div className="my-2">
            <StarRow n={stars} size={40} />
          </div>
          <p className={`font-extrabold text-[#1d2a36] ${tier === 0 ? "text-2xl" : "text-lg"}`}>{T(c.win)}</p>
          <div className="mx-auto mt-3 flex max-w-xl items-center gap-2 rounded-2xl bg-[#eef4ff] p-3 text-left">
            <Say text={T(c.why)} />
            <p className="font-extrabold text-[#1d3d7a]">
              <span className="mr-1">💡 {tx(lang, "ทำไมนะ?", "Why?")}</span>
              {T(c.why)}
            </p>
          </div>
          <div className="mx-auto mt-2 flex max-w-xl items-center gap-2 rounded-2xl bg-[#fff8e1] p-3 text-left">
            <span className="text-3xl" aria-hidden>
              {c.discovery.icon}
            </span>
            <p className="text-sm font-extrabold text-[#8a6100]">📖 {tx(lang, "หน้าใหม่ในสมุดการค้นพบ", "New Discovery Book page")}: {c.discovery.title}</p>
          </div>
          {stars < 3 && <p className="mt-2 text-sm font-bold text-[#6b7a88]">{tx(lang, "เล่นอีกเมื่อไรก็ได้เพื่อเก็บดาวเพิ่ม ไม่ใช้คำใบ้และไม่พลาดเลย = 3 ดาว!", "Play again any time for more stars. No hints and no slips = 3 stars!")}</p>}
          <SafetyNote c={c} job={job} />
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <GoButton onClick={() => (sfx("open"), setPhase("whatif"))} color="#7c4dff" shadow="#5a32c8">
              🔮 {tx(lang, "ลองถ้า...", "Try what-if")}
            </GoButton>
            {next && (
              <GoButton onClick={next.go} color={job.color} shadow="#00000055">
                {next.label} →
              </GoButton>
            )}
            <button type="button" onClick={replay} className="min-h-14 rounded-2xl bg-white px-5 text-lg font-extrabold text-[#1d2a36] shadow ring-2 ring-[#e3e9ef]">
              🔁 {tx(lang, "เล่นอีกครั้ง", "Play again")}
            </button>
            <button type="button" onClick={onBack} className="min-h-14 rounded-2xl bg-white px-5 text-lg font-extrabold text-[#1d2a36] shadow ring-2 ring-[#e3e9ef]">
              🗺️ {tx(lang, "แผนที่", "Map")}
            </button>
          </div>
        </div>
      )}

      {phase === "whatif" && (
        <>
          <div className="mb-3 flex items-center gap-2 rounded-2xl bg-[#ece6ff] p-3 shadow">
            <Say text={T(c.whatIf)} />
            <p className="font-extrabold text-[#3a1f8a]">🔮 {T(c.whatIf)}</p>
          </div>
          {engine(true)}
          <div className="mt-4 flex justify-center gap-2">
            <GoButton onClick={() => setPhase("win")} color="#7c4dff" shadow="#5a32c8">
              {tx(lang, "✓ สำรวจเสร็จแล้ว", "✓ Done exploring")}
            </GoButton>
          </div>
        </>
      )}
    </div>
  );
}
