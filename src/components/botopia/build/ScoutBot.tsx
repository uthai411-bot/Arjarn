"use client";

// Build Lab — the Scout Bot: program a little robot with blocks to fetch crates on a small map
// and bring the items home. Tap a block to add it; tap a Repeat/While/Until/If block's "inside"
// to put the next blocks inside it. Run shows each step, with the running block lit up.

import { useEffect, useRef, useState } from "react";
import { MISSIONS, countScout, parseScout, runScout, type ScoutBlock, type ScoutKind, type ScoutMission, type ScoutResult } from "@/lib/botopia/build/scout";
import type { BuildState } from "@/lib/botopia/build/state";
import { itemDef } from "@/lib/botopia/build/items";
import { sfx } from "@/lib/botopia/sound";
import { tx, useGameLang } from "@/lib/botopia/lang";
import { bt, scoutMsg } from "@/lib/botopia/build/th";
import { BigButton, Say } from "./parts";

const LABEL: Record<ScoutKind, { icon: string; text: string; th: string; color: string }> = {
  nearest: { icon: "🔍", text: "Find nearest crate", th: "หาลังที่ใกล้สุด", color: "#2f6fe0" },
  next: { icon: "📋", text: "Find next on the list", th: "หาลังถัดไปในรายการ", color: "#5b6ee1" },
  go: { icon: "🚶", text: "Go there", th: "เดินไปที่นั่น", color: "#12a689" },
  pick: { icon: "✋", text: "Pick up", th: "เก็บขึ้นมา", color: "#e0761f" },
  home: { icon: "🏠", text: "Go home", th: "กลับบ้าน", color: "#c2410c" },
  act: { icon: "", text: "", th: "", color: "#000" },
  rep: { icon: "🔁", text: "Repeat", th: "ทำซ้ำ", color: "#7c4dff" },
  while: { icon: "🔁", text: "While crates are left", th: "ทำซ้ำขณะที่ยังมีลัง", color: "#7c4dff" },
  until: { icon: "🎒", text: "Until the bag is full", th: "ทำซ้ำจนกระเป๋าเต็ม", color: "#a3369a" },
  if: { icon: "❓", text: "If the bag is full", th: "ถ้ากระเป๋าเต็ม", color: "#d63384" },
};

const kindOf = (b: ScoutBlock): ScoutKind => (b.k === "act" ? b.a : b.k);
const newBlock = (k: ScoutKind): ScoutBlock =>
  k === "rep" ? { k: "rep", n: 2, body: [] } : k === "while" || k === "until" || k === "if" ? { k, body: [] } : { k: "act", a: k as "go" };

/** the list a path points at ("" = the program, "1" = inside block 1, "1/0" = inside block 0 of it) */
function listAt(prog: ScoutBlock[], path: string): ScoutBlock[] | null {
  let list = prog;
  for (const i of path ? path.split("/").map(Number) : []) {
    const b = list[i];
    if (!b || b.k === "act") return null;
    list = b.body;
  }
  return list;
}

export function ScoutList({ st, onPick }: { st: BuildState; onPick: (m: ScoutMission) => void }) {
  const lang = useGameLang();
  return (
    <div>
      <div className="mb-3 flex items-center gap-2 rounded-2xl bg-white p-3 shadow">
        <Say text={tx(lang, "เขียนโปรแกรมให้หุ่นสอดแนมไปเอาลังมาให้ ทุกภารกิจจะเอาของกลับบ้านวันละครั้ง", "Program the Scout Bot to fetch crates for you. Each mission brings items home once a day.")} />
        <p className="text-sm font-bold text-[#1d2a36]">{tx(lang, "🤖 เขียนโปรแกรมให้หุ่นสอดแนมไปเอาลัง ทุกภารกิจจะเอาของกลับบ้านวันละครั้ง!", "🤖 Program the Scout Bot to fetch crates. Each mission brings items home once a day!")}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {MISSIONS.map((m, i) => {
          const rec = st.scout[m.id];
          const locked = i > 0 && !st.scout[MISSIONS[i - 1].id]?.done;
          return (
            <button
              key={m.id}
              type="button"
              disabled={locked}
              onClick={() => onPick(m)}
              className={`flex items-center gap-3 rounded-3xl p-4 text-left shadow ${locked ? "bg-[#f4f6f8] opacity-70" : "bg-white hover:-translate-y-0.5"}`}
            >
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#e3f7f1] text-4xl" aria-hidden>
                {locked ? "🔒" : rec?.done ? "✅" : "🤖"}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xl font-extrabold text-[#1d2a36]">
                  {i + 1}. {bt(lang, m.title)}
                </span>
                <span className="block text-sm font-bold text-[#6b7a88]">{locked ? tx(lang, "ทำภารกิจก่อนหน้าให้จบก่อนนะ", "Finish the mission before first") : bt(lang, m.idea)}</span>
                <span className="mt-1 flex flex-wrap gap-1 text-sm font-extrabold">
                  {Object.entries(m.reward).map(([id, n]) => (
                    <span key={id} className="rounded-full bg-[#fff3e0] px-2">
                      {itemDef(id)?.icon} {n}
                    </span>
                  ))}
                  {rec?.best != null && <span className="text-[#7c4dff]">{tx(lang, `ดีที่สุด ${rec.best} บล็อก`, `Best ${rec.best} blocks`)}</span>}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function ScoutBot({ m, st, onWin, onBack }: { m: ScoutMission; st: BuildState; onWin: (blocks: number) => void; onBack: () => void }) {
  const lang = useGameLang();
  const [prog, setProg] = useState<ScoutBlock[]>([]);
  const [target, setTarget] = useState("");
  const [res, setRes] = useState<ScoutResult | null>(null);
  const [frame, setFrame] = useState(0);
  const [over, setOver] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const wd = parseScout(m.map);
  const rec = st.scout[m.id];

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);

  const edit = (fn: (p: ScoutBlock[]) => void) => {
    if (res) return;
    const p = structuredClone(prog);
    fn(p);
    setProg(p);
  };
  const add = (k: ScoutKind) => {
    if (countScout(prog) >= 20) return;
    sfx("tap");
    edit((p) => {
      const list = listAt(p, target) ?? p;
      list.push(newBlock(k));
      // a new container: the next blocks go inside it
      if (k === "rep" || k === "while" || k === "until" || k === "if") setTarget(target ? `${target}/${list.length - 1}` : `${list.length - 1}`);
    });
  };
  const remove = (path: string) =>
    edit((p) => {
      const parts = path.split("/");
      const i = Number(parts.pop());
      listAt(p, parts.join("/"))?.splice(i, 1);
      if (target === path || target.startsWith(path + "/")) setTarget(parts.join("/"));
      else if (target) setTarget("");
    });

  const run = () => {
    const r = runScout(m, prog);
    setRes(r);
    setFrame(0);
    setOver(false);
    sfx("run");
    const step = Math.max(1, Math.ceil(r.frames.length / 70));
    let f = 0;
    timer.current = setInterval(() => {
      f = Math.min(r.frames.length - 1, f + step);
      setFrame(f);
      if (r.frames[f].say === "Got it!") sfx("gear"); // compared in English: the sim's own text
      if (f >= r.frames.length - 1) {
        if (timer.current) clearInterval(timer.current);
        timer.current = null;
        setOver(true);
        sfx(r.win ? "win" : "oops");
        if (r.win) onWin(countScout(prog));
      }
    }, 140);
  };
  const reset = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setRes(null);
    setOver(false);
  };

  const fr = res?.frames[frame] ?? null;
  const crates = fr ? fr.crates : wd.crates;
  const bot = fr ? [fr.x, fr.y] : wd.home;

  const renderList = (list: ScoutBlock[], base: string): React.ReactNode => (
    <div className="flex flex-col gap-1.5">
      {list.map((b, i) => {
        const path = base ? `${base}/${i}` : `${i}`;
        const L = LABEL[kindOf(b)];
        const lit = fr?.at === path || (fr?.at ?? "").startsWith(path + "/");
        return (
          <div key={path} className={`rounded-2xl p-1.5 text-white shadow ${lit ? "ring-4 ring-[#ffd23f]" : ""}`} style={{ background: L.color }}>
            <div className="flex items-center gap-1.5">
              <span className="text-xl" aria-hidden>
                {L.icon}
              </span>
              <span className="flex-1 text-sm font-extrabold">{tx(lang, L.th, L.text)}</span>
              {b.k === "rep" && (
                <span className="flex items-center gap-1">
                  <button type="button" aria-label={tx(lang, "น้อยลง", "Fewer times")} disabled={!!res} onClick={() => edit((p) => { const x = listAt(p, base)![i]; if (x.k === "rep") x.n = Math.max(1, x.n - 1); })} className="h-8 w-8 rounded-full bg-white/25 font-extrabold">
                    −
                  </button>
                  <span className="w-6 text-center font-extrabold">{b.n}</span>
                  <button type="button" aria-label={tx(lang, "มากขึ้น", "More times")} disabled={!!res} onClick={() => edit((p) => { const x = listAt(p, base)![i]; if (x.k === "rep") x.n = Math.min(9, x.n + 1); })} className="h-8 w-8 rounded-full bg-white/25 font-extrabold">
                    +
                  </button>
                  <span className="text-xs font-bold">{tx(lang, "ครั้ง", "times")}</span>
                </span>
              )}
              {!res && (
                <button type="button" aria-label={tx(lang, "เอาบล็อกออก", "Remove block")} onClick={() => remove(path)} className="h-8 w-8 rounded-full bg-white/25 font-extrabold">
                  ✕
                </button>
              )}
            </div>
            {b.k !== "act" && (
              <div className="ml-4 mt-1.5 rounded-xl bg-white/90 p-1.5">
                {renderList(b.body, path)}
                {!res && (
                  <button type="button" onClick={() => setTarget(path)} className={`mt-1 w-full rounded-xl border-2 border-dashed px-2 py-1.5 text-xs font-extrabold ${target === path ? "border-[#ffb020] bg-[#fff6d6] text-[#8a4b00]" : "border-[#c5d0da] text-[#6b7a88]"}`}>
                    {target === path ? tx(lang, "👇 บล็อกใหม่จะเข้ามาตรงนี้", "👇 New blocks go in here") : tx(lang, "แตะเพื่อเพิ่มบล็อกตรงนี้", "Tap to add blocks in here")}
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="grid gap-3 lg:grid-cols-[1fr_1fr]">
      <div className="rounded-3xl bg-white p-3 shadow">
        <div className="mb-2 flex items-center gap-2">
          <button type="button" onClick={onBack} className="min-h-11 rounded-2xl bg-[#eef2f6] px-3 text-sm font-extrabold text-[#1d2a36]">
            ← {tx(lang, "ภารกิจ", "Missions")}
          </button>
          <h2 className="flex-1 text-xl font-extrabold text-[#1d2a36]">{bt(lang, m.title)}</h2>
          <Say text={bt(lang, m.story)} />
        </div>
        <p className="mb-2 text-sm font-bold text-[#1d2a36]">{bt(lang, m.story)}</p>
        <div className="grid gap-0.5 rounded-2xl bg-[#c9a66b] p-1" style={{ gridTemplateColumns: `repeat(${wd.w}, minmax(0, 1fr))` }}>
          {m.map.flatMap((row, y) =>
            [...row.padEnd(wd.w, "#")].map((c, x) => {
              const isBot = bot[0] === x && bot[1] === y;
              const crate = crates.some((k) => k[0] === x && k[1] === y);
              const tgt = fr?.target && fr.target[0] === x && fr.target[1] === y;
              return (
                <div
                  key={`${x},${y}`}
                  className={`relative flex aspect-square items-center justify-center rounded-md text-lg sm:text-2xl ${c === "#" ? "bg-[#6d5a43]" : "bg-[#e9d8b4]"} ${tgt ? "ring-4 ring-inset ring-[#2f6fe0]" : ""}`}
                >
                  {c === "H" && <span aria-hidden>🏠</span>}
                  {c === "#" && <span aria-hidden className="text-base opacity-60">🪨</span>}
                  {crate && !isBot && <span aria-hidden>📦</span>}
                  {isBot && (
                    <span aria-label={tx(lang, "หุ่นสอดแนม", "Scout Bot")} className="absolute">
                      🤖
                    </span>
                  )}
                </div>
              );
            }),
          )}
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2 text-center text-sm font-extrabold text-[#1d2a36]">
          <div className="rounded-xl bg-[#eef9ff] p-1.5">
            🎒 {fr?.bag ?? 0}/{m.bag}
          </div>
          <div className="rounded-xl bg-[#f3fbe0] p-1.5">
            🏠 {fr?.home ?? 0}/{wd.crates.length}
          </div>
          <div className={`rounded-xl p-1.5 ${(fr?.battery ?? m.battery) < m.battery * 0.2 ? "bg-[#ffe3e3]" : "bg-[#fff6e5]"}`}>
            🔋 {fr?.battery ?? m.battery}
          </div>
        </div>
        {fr?.say && <p className="mt-2 text-center text-sm font-extrabold text-[#12a689]">🤖 {scoutMsg(lang, fr.say)}</p>}
      </div>

      <div className="rounded-3xl bg-white p-3 shadow">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {m.palette.map((k) => (
            <button key={k} type="button" disabled={!!res} onClick={() => add(k)} className="flex min-h-12 items-center gap-1 rounded-2xl px-3 text-sm font-extrabold text-white shadow disabled:opacity-50" style={{ background: LABEL[k].color }}>
              <span className="text-lg" aria-hidden>
                {LABEL[k].icon}
              </span>
              {tx(lang, LABEL[k].th, LABEL[k].text)}
            </button>
          ))}
        </div>
        <div className="min-h-40 rounded-2xl bg-[#f4f6f8] p-2">
          {prog.length ? renderList(prog, "") : <p className="p-4 text-center text-sm font-bold text-[#6b7a88]">{tx(lang, "แตะบล็อกข้างบนเพื่อต่อโปรแกรมของเธอ", "Tap the blocks above to build your program.")}</p>}
          {!res && target && (
            <button type="button" onClick={() => setTarget("")} className="mt-2 w-full rounded-xl border-2 border-dashed border-[#c5d0da] px-2 py-1.5 text-xs font-extrabold text-[#6b7a88]">
              {tx(lang, "เพิ่มบล็อกถัดไปที่ด้านล่าง (ข้างนอก)", "Add the next blocks at the bottom (outside)")}
            </button>
          )}
        </div>
        <div className="mt-2 flex items-center justify-between text-sm font-extrabold text-[#6b7a88]">
          <span>
            🧱 {tx(lang, `${countScout(prog)} บล็อก · เป้าหมาย ${m.par} หรือน้อยกว่า`, `${countScout(prog)} blocks · goal ${m.par} or fewer`)}
          </span>
          {rec?.best != null && <span>{tx(lang, `ดีที่สุดของเธอ: ${rec.best}`, `Your best: ${rec.best}`)}</span>}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {!res ? (
            <>
              <BigButton onClick={run} disabled={!prog.length}>
                ▶ {tx(lang, "เริ่ม", "Run")}
              </BigButton>
              <BigButton onClick={() => { setProg([]); setTarget(""); }} color="#9aa7b4" shadow="#6b7a88">
                🗑️ {tx(lang, "ล้าง", "Clear")}
              </BigButton>
            </>
          ) : (
            <BigButton onClick={reset} color="#2f6fe0" shadow="#1d4fa8">
              ✏️ {tx(lang, "แก้โปรแกรม", "Change program")}
            </BigButton>
          )}
        </div>
        {over && res && (
          <div className={`botopia-pop mt-3 rounded-2xl p-3 text-center ${res.win ? "bg-[#e7f8ec]" : "bg-[#fff1e5]"}`}>
            <div className="flex items-center justify-center gap-2 text-xl font-extrabold text-[#1d2a36]">
              {res.win ? tx(lang, "🎉 ลังกลับบ้านครบแล้ว!", "🎉 Every crate is home!") : `🤔 ${scoutMsg(lang, res.reason ?? "")}`}
              <Say text={res.win ? tx(lang, "ลังกลับบ้านครบแล้ว! โปรแกรมเยี่ยมมาก", "Every crate is home! Great program.") : scoutMsg(lang, res.reason ?? "")} />
            </div>
            {res.win && countScout(prog) > m.par && <p className="mt-1 text-sm font-bold text-[#6b7a88]">{tx(lang, `ทำให้ได้ด้วย ${m.par} บล็อกไหม? ลองใช้ลูปสิ!`, `Can you do it with ${m.par} blocks? Try a loop!`)}</p>}
            {res.win && countScout(prog) <= m.par && <p className="mt-1 text-sm font-bold text-[#2c8c45]">⭐ {bt(lang, m.idea)}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
