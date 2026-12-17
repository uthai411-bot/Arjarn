"use client";

// Clue Detective engine: use tools to collect clues, then choose the cause that fits every clue.
// Causes a clue rules out are crossed off as you go. Boss cases limit how many tools you may use.

import { useState } from "react";
import { txt, type CluePuzzle } from "@/lib/botopia/jobs/types";
import { clueCauses, clueHint, clueLimit, clueProved, clueTools, ruledOutBy } from "@/lib/botopia/jobs/engines";
import { sfx } from "@/lib/botopia/sound";
import { tx, useGameLang } from "@/lib/botopia/lang";
import { HintButton, NoteBubble, Prompt, Say, type EngineProps, type Note } from "./bits";

export default function ClueDetective({ p, tier, explore, onWin }: EngineProps<CluePuzzle>) {
  const lang = useGameLang();
  const [used, setUsed] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [hinted, setHinted] = useState(false);
  const [glow, setGlow] = useState<string | null>(null);
  const [note, setNote] = useState<Note>(null);
  const tools = clueTools(p, tier);
  const causes = clueCauses(p, tier);
  const limit = explore ? null : clueLimit(p, tier);
  const left = limit === null ? null : limit - used.length;
  const T = (t: Parameters<typeof txt>[0]) => txt(t, tier);

  const tryTool = (id: string) => {
    if (used.includes(id) || (left !== null && left <= 0)) return;
    sfx("tap");
    setGlow(null);
    setUsed((u) => [...u, id]);
    const tool = tools.find((t) => t.id === id)!;
    setNote({ text: `${tool.icon} ${T(tool.clue)}`, tone: "info" });
  };

  const pick = (id: string) => {
    const cause = causes.find((c) => c.id === id)!;
    const out = ruledOutBy(p, id, used);
    if (explore) {
      // what-if: say which clue rules each cause out (or that it fits them all)
      const all = tools.map((t) => t.id);
      const by = ruledOutBy(p, id, all);
      const tool = tools.find((t) => t.id === by);
      setNote(id === p.answer ? { text: tx(lang, `${cause.icon} ${T(cause.name)} ตรงกับทุกเบาะแส นั่นคือคำตอบ!`, `${cause.icon} ${T(cause.name)} fits every clue. That's the answer!`), tone: "good" } : { text: tx(lang, `${cause.icon} ${T(cause.name)}? ไม่ใช่: "${tool ? T(tool.clue) : ""}" ไม่ตรง`, `${cause.icon} ${T(cause.name)}? No: "${tool ? T(tool.clue) : ""}" doesn't fit.`), tone: "oops" });
      return;
    }
    if (id === p.answer) {
      sfx("correct");
      const proved = clueProved(p, tier, used);
      // a lucky guess still wins; from tier 1 up it is worth up to 2 stars (a real doctor checks first)
      onWin({ mistakes, hinted: hinted || (!proved && tier > 0) });
      return;
    }
    sfx("wrong");
    setMistakes((m) => m + 1);
    if (out) {
      const tool = tools.find((t) => t.id === out)!;
      setNote({ text: tx(lang, `${cause.icon} ${T(cause.name)}? ยังไม่ใช่นะ: เบาะแส "${T(tool.clue)}" ไม่ตรง`, `${cause.icon} ${T(cause.name)}? Not this time: the clue "${T(tool.clue)}" doesn't fit.`), tone: "oops" });
    } else setNote({ text: tx(lang, "อืม อาจจะ... ใช้เครื่องมือตรวจดูก่อนนะ!", "Hmm, maybe... use a tool to check first!"), tone: "oops" });
  };

  const hint = () => {
    setHinted(true);
    const h = clueHint(p, tier, used);
    if (h && (left === null || left > 0)) {
      setGlow(h);
      const t = tools.find((x) => x.id === h)!;
      setNote({ text: tx(lang, `ลองใช้ ${T(t.name)} ดูสิ มันช่วยตัดตัวเลือกออกได้`, `Try the ${T(t.name).toLowerCase()}. It can rule something out.`), tone: "info" });
    } else {
      const open = causes.filter((c) => !ruledOutBy(p, c.id, used));
      setGlow(p.answer);
      setNote({ text: open.length === 1 ? tx(lang, "มีสาเหตุเดียวที่ตรงกับทุกเบาะแส เลือกเลย!", "Only one cause fits all the clues. Pick it!") : tx(lang, "สาเหตุไหนตรงกับทุกเบาะแสที่เจอ?", "Which cause fits every clue you found?"), tone: "info" });
    }
  };

  return (
    <div>
      <Prompt text={explore ? tx(lang, "แตะสาเหตุไหนก็ได้ เพื่อดูว่าเบาะแสไหนตัดมันออก", "Tap any cause to see which clue rules it out.") : T(p.ask)} tier={tier}>
        {!explore && <HintButton onClick={hint} />}
      </Prompt>
      <div className="mb-1 flex items-center justify-between">
        <h3 className="text-lg font-extrabold text-[#1d2a36]">🧰 {tx(lang, "เครื่องมือ", "Tools")}</h3>
        {left !== null && (
          <span className={`rounded-full px-3 py-1 text-sm font-extrabold ${left > 0 ? "bg-[#e3eeff] text-[#1d3d7a]" : "bg-[#ffe3e3] text-[#a12a2a]"}`}>
            {tx(lang, `ทดสอบได้อีก: ${left}`, `Tests left: ${left}`)}
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {tools.map((t) => {
          const done = used.includes(t.id) || explore;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => tryTool(t.id)}
              disabled={!explore && !used.includes(t.id) && left !== null && left <= 0}
              className={`flex min-h-20 flex-col items-start gap-1 rounded-2xl p-3 text-left shadow transition disabled:opacity-40 ${done ? "bg-[#eef4ff]" : "bg-white"} ${glow === t.id ? "ring-4 ring-[#ffd23f] animate-pulse" : ""}`}
            >
              <span className="flex items-center gap-2">
                <span className="text-3xl" aria-hidden>
                  {t.icon}
                </span>
                <span className="font-extrabold text-[#1d2a36]">{T(t.name)}</span>
              </span>
              {done && <span className="text-sm font-bold text-[#1d3d7a]">{T(t.clue)}</span>}
            </button>
          );
        })}
      </div>
      <h3 className="mb-1 mt-4 text-lg font-extrabold text-[#1d2a36]">🤔 {tx(lang, "คืออะไรนะ?", "What is it?")}</h3>
      <div className="grid gap-2 sm:grid-cols-2">
        {causes.map((c) => {
          const out = !explore && ruledOutBy(p, c.id, used) !== null;
          return (
            <div key={c.id} className={`flex items-center gap-2 rounded-2xl pr-2 shadow ${out ? "bg-[#f1f3f5] opacity-60" : "bg-white"} ${glow === c.id ? "ring-4 ring-[#ffd23f]" : ""}`}>
            <button
              type="button"
              onClick={() => pick(c.id)}
              className="flex min-h-16 flex-1 items-center gap-3 rounded-2xl p-3 text-left transition active:scale-[.98]"
            >
              <span className="text-4xl" aria-hidden>
                {c.icon}
              </span>
              <span className={`flex-1 text-lg font-extrabold text-[#1d2a36] ${out ? "line-through" : ""}`}>{T(c.name)}</span>
              {out && (
                <span className="text-2xl text-[#c92a2a]" aria-label={tx(lang, "ตัดออกแล้ว", "ruled out")}>
                  ✗
                </span>
              )}
            </button>
            <Say text={T(c.name)} />
            </div>
          );
        })}
      </div>
      <NoteBubble note={note} tier={tier} />
    </div>
  );
}
