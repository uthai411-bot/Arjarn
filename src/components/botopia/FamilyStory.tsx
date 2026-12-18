"use client";

// Family Story: a board of every sibling's story progress, the family trophies, and "Relay" (pass the
// tablet, each child solves one route puzzle for their own age, the team celebrates together).
// Relay Bits are handed out through a small per-child inbox: this screen only ever writes the ACTIVE
// child's save (through `update`); a brother or sister's Bits wait in their inbox until they open this panel.

import { useEffect, useMemo, useRef, useState } from "react";
import { storageKey } from "@/lib/mode";
import { type BotopiaSave, type Reward, activeProfile, addBits, todayKey } from "@/lib/botopia/save";
import { family, type Member } from "@/lib/botopia/family";
import { ARCS } from "@/lib/botopia/story";
import {
  type Dir, type Puzzle, type RunResult, type Turn, RELAY_BITS, RELAY_BITS_PER_DAY, awardRelay, arcStatus, claimInbox,
  collectedTrophies, familyArcs, familyTrophies, makeRelay, runRoute,
} from "@/lib/botopia/familystory";
import { tx, useGameLang } from "@/lib/botopia/lang";
import type { useBotopiaSave } from "./ui";

type Update = ReturnType<typeof useBotopiaSave>["update"];

const inboxKey = (id: string) => storageKey(`ajarn.botopia.relay.v1.${id}`);
function readInbox(id: string): unknown {
  try {
    const raw = window.localStorage.getItem(inboxKey(id));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
function writeInbox(id: string, v: unknown) {
  try {
    window.localStorage.setItem(inboxKey(id), JSON.stringify(v));
  } catch {
    /* storage blocked: the Bits are simply not paid */
  }
}

const ARROW: Record<Dir, string> = { U: "⬆️", D: "⬇️", L: "⬅️", R: "➡️" };

function Grid({ p, shown, at }: { p: Puzzle; shown: Array<[number, number]>; at: [number, number] }) {
  return (
    <div className="mx-auto grid w-full max-w-sm gap-1" style={{ gridTemplateColumns: `repeat(${p.size}, minmax(0, 1fr))` }} role="img" aria-label="route puzzle">
      {Array.from({ length: p.size * p.size }, (_, i) => {
        const x = i % p.size;
        const y = Math.floor(i / p.size);
        const rock = p.rocks.some((c) => c[0] === x && c[1] === y);
        const goal = p.goal[0] === x && p.goal[1] === y;
        const robot = at[0] === x && at[1] === y;
        const trail = shown.some((c) => c[0] === x && c[1] === y);
        return (
          <div key={i} className={`flex aspect-square items-center justify-center rounded-xl text-2xl sm:text-3xl ${rock ? "bg-[#c9d3dc]" : trail ? "bg-[#cdeccd]" : "bg-[#e6fafa]"}`}>
            {robot ? "🤖" : goal ? "🏁" : rock ? "🪨" : ""}
          </div>
        );
      })}
    </div>
  );
}

function Solve({ turn, member, onDone }: { turn: Turn; member: Member; onDone: (solved: boolean) => void }) {
  const lang = useGameLang();
  const p = turn.puzzle;
  const [moves, setMoves] = useState<Dir[]>([]);
  const [res, setRes] = useState<RunResult | null>(null);
  const [tries, setTries] = useState(0);
  const add = (d: Dir) => {
    if (res?.ok || moves.length >= p.maxCommands) return;
    setRes(null);
    setMoves([...moves, d]);
  };
  const go = () => {
    const r = runRoute(p, moves);
    setRes(r);
    if (!r.ok) setTries(tries + 1);
  };
  return (
    <>
      <h3 className="text-xl font-extrabold text-[#1d2a36]">
        {member.profile.avatarEmoji} {member.profile.name}
      </h3>
      <p className="text-sm font-bold text-[#6b7a88]">{tx(lang, "พาหุ่นยนต์ 🤖 ไปที่ธง 🏁 กดลูกศรเรียงทีละก้าว แล้วกด ไป!", "Guide the robot 🤖 to the flag 🏁. Tap arrows one step at a time, then press Go!")}</p>
      <div className="mt-3">
        <Grid p={p} shown={res?.path ?? []} at={res ? res.at : p.start} />
      </div>
      <div className="mt-3 flex min-h-12 flex-wrap items-center justify-center gap-1 rounded-2xl bg-white p-2 shadow" aria-label={tx(lang, "ลำดับก้าว", "your steps")}>
        {moves.length === 0 ? <span className="text-sm font-bold text-[#8a97a4]">{tx(lang, "ยังไม่มีก้าว", "No steps yet")}</span> : moves.map((m, i) => <span key={i} className="text-2xl">{ARROW[m]}</span>)}
      </div>
      <div className="mx-auto mt-3 grid max-w-xs grid-cols-3 gap-2">
        <span />
        <button type="button" onClick={() => add("U")} aria-label={tx(lang, "ขึ้น", "up")} className="min-h-14 rounded-2xl bg-[#3d6fe0] text-2xl shadow-[0_3px_0_#2447a0]">⬆️</button>
        <span />
        <button type="button" onClick={() => add("L")} aria-label={tx(lang, "ซ้าย", "left")} className="min-h-14 rounded-2xl bg-[#3d6fe0] text-2xl shadow-[0_3px_0_#2447a0]">⬅️</button>
        <button type="button" onClick={() => add("D")} aria-label={tx(lang, "ลง", "down")} className="min-h-14 rounded-2xl bg-[#3d6fe0] text-2xl shadow-[0_3px_0_#2447a0]">⬇️</button>
        <button type="button" onClick={() => add("R")} aria-label={tx(lang, "ขวา", "right")} className="min-h-14 rounded-2xl bg-[#3d6fe0] text-2xl shadow-[0_3px_0_#2447a0]">➡️</button>
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => { setRes(null); setMoves(moves.slice(0, -1)); }} disabled={!moves.length || res?.ok} className="min-h-11 rounded-2xl bg-[#eef2f6] px-4 font-extrabold text-[#1d2a36] disabled:opacity-40">
          {tx(lang, "↩ ถอยหนึ่งก้าว", "↩ Undo")}
        </button>
        <button type="button" onClick={() => { setRes(null); setMoves([]); }} disabled={!moves.length || res?.ok} className="min-h-11 rounded-2xl bg-[#eef2f6] px-4 font-extrabold text-[#1d2a36] disabled:opacity-40">
          {tx(lang, "เริ่มใหม่", "Clear")}
        </button>
        {!res?.ok && (
          <button type="button" onClick={go} disabled={!moves.length} className="min-h-11 rounded-2xl bg-[#2c8c45] px-6 font-extrabold text-white shadow-[0_3px_0_#1c6430] disabled:opacity-40">
            {tx(lang, "ไป! ▶", "Go! ▶")}
          </button>
        )}
      </div>
      {res && !res.ok && (
        <p className="mt-3 rounded-2xl bg-[#fff4d6] p-3 text-center text-sm font-bold text-[#8a5a00]" role="status">
          {res.bumped >= 0 ? tx(lang, "อุ๊ย หุ่นยนต์ชนเข้าแล้ว ไม่เป็นไร ลองแก้ก้าวแล้วไปใหม่!", "Oops, the robot bumped into something. No worries, change a step and go again!") : tx(lang, "ยังไม่ถึงธง ลองเพิ่มก้าวอีกนิด!", "Not at the flag yet. Try adding a step!")}
        </p>
      )}
      {res?.ok && (
        <div className="mt-3 rounded-2xl bg-[#e7f7ea] p-3 text-center" role="status">
          <p className="text-lg font-extrabold text-[#2c8c45]">{tx(lang, "🎉 ถึงธงแล้ว! เก่งมาก!", "🎉 You reached the flag! Great job!")}</p>
          <button type="button" onClick={() => onDone(true)} className="mt-2 min-h-12 rounded-2xl bg-[#ff8a1f] px-6 font-extrabold text-white shadow-[0_3px_0_#c0501f]">
            {tx(lang, "ส่งต่อ ▶", "Pass it on ▶")}
          </button>
        </div>
      )}
      {!res?.ok && tries >= 3 && (
        <button type="button" onClick={() => onDone(false)} className="mt-3 block w-full min-h-11 rounded-2xl px-4 text-sm font-extrabold text-[#6b7a88]">
          {tx(lang, "ข้ามข้อนี้ ไม่เป็นไร ทีมยังได้เล่นต่อ", "Skip this one, that's fine: the team plays on")}
        </button>
      )}
    </>
  );
}

type Stage = { k: "board" } | { k: "setup" } | { k: "pass"; i: number } | { k: "solve"; i: number } | { k: "result" };

export function FamilyStoryPanel({ onClose, save, update }: { onClose: () => void; save: BotopiaSave; update: Update }) {
  const lang = useGameLang();
  const members = useMemo(() => family(save), [save]);
  const children = useMemo(() => members.map((m) => ({ id: m.profile.id, name: m.profile.name, emoji: m.profile.avatarEmoji, age: m.profile.age, story: m.save?.story ?? { cards: [], seen: [], done: [] } })), [members]);
  const fam = useMemo(() => familyArcs(children), [children]);
  const trophies = useMemo(() => familyTrophies(), []);
  const got = useMemo(() => new Set(collectedTrophies(children)), [children]);

  const [stage, setStage] = useState<Stage>({ k: "board" });
  const [picked, setPicked] = useState<string[]>([]);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [solved, setSolved] = useState<boolean[]>([]);
  const [paid, setPaid] = useState<Record<string, number>>({});
  const paidOnce = useRef(false);
  const claimed = useRef(false);

  // Bits that brothers and sisters earned for this child while someone else held the tablet
  useEffect(() => {
    if (claimed.current) return;
    claimed.current = true;
    const me = activeProfile();
    const { inbox, bits } = claimInbox(readInbox(me), todayKey());
    if (bits > 0) {
      writeInbox(me, inbox);
      update((s) => addBits(s, bits, [] as Reward[]));
    }
  }, [update]);

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < 4 ? [...p, id] : p));
  const start = () => {
    const players = picked.map((id) => members.find((m) => m.profile.id === id)!).filter(Boolean);
    if (players.length < 2) return;
    setTurns(makeRelay(players.map((m) => ({ id: m.profile.id, age: m.profile.age })), Date.now() % 100000));
    setSolved([]);
    setPaid({});
    paidOnce.current = false;
    setStage({ k: "pass", i: 0 });
  };
  const finish = (res: boolean[]) => {
    if (!paidOnce.current) {
      paidOnce.current = true;
      const day = todayKey();
      const me = activeProfile();
      const got: Record<string, number> = {};
      let mine = 0;
      for (const t of turns) {
        const a = awardRelay(readInbox(t.childId), day);
        got[t.childId] = a.bits;
        if (t.childId === me) {
          // the active child's own Bits go straight into their save; the inbox only records today's cap
          writeInbox(t.childId, { ...a.inbox, pending: 0 });
          mine = a.bits;
        } else writeInbox(t.childId, a.inbox);
      }
      if (mine > 0) update((s) => addBits(s, mine, [] as Reward[]));
      setPaid(got);
    }
    setSolved(res);
    setStage({ k: "result" });
  };
  const memberOf = (id: string) => members.find((m) => m.profile.id === id)!;

  return (
    <>
      <h2 className="pr-12 text-2xl font-extrabold text-[#1d2a36]">{tx(lang, "📖 เรื่องราวของครอบครัว", "📖 Family Story")}</h2>

      {stage.k === "board" && (
        <>
          <p className="text-sm font-bold text-[#6b7a88]">{tx(lang, "ทุกคนในบ้านอ่านเรื่องของตัวเอง ถ้ามีสองคนขึ้นไปจบเรื่องเดียวกัน ครอบครัวจะได้ถ้วยรางวัลร่วมกัน!", "Everyone reads their own story. When two or more of you finish the same story, the family wins a trophy together!")}</p>

          <h3 className="mt-3 font-extrabold text-[#1d2a36]">{tx(lang, "พี่น้องของเรา", "Our family")}</h3>
          <div className="mt-2 space-y-2">
            {members.map((m) => (
              <div key={m.profile.id} className="rounded-2xl bg-white p-3 shadow">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-[#1d2a36]">
                    {m.profile.avatarEmoji} {m.me ? tx(lang, "เธอ", "You") : m.profile.name}
                  </span>
                  <span className="text-xs font-bold text-[#6b7a88]">🃏 {m.save?.story?.cards.length ?? 0}</span>
                </div>
                {ARCS.length === 0 ? (
                  <p className="mt-1 text-xs font-bold text-[#8a97a4]">{tx(lang, "เรื่องราวกำลังมาเร็วๆ นี้", "Stories are coming soon")}</p>
                ) : (
                  <div className="mt-2 space-y-1">
                    {ARCS.map((arc) => {
                      const st = arcStatus(m.save?.story, arc);
                      if (st.done === 0 && !st.finished) return null;
                      return (
                        <div key={arc.id} className="flex items-center gap-2 text-xs font-bold text-[#1d2a36]">
                          <span aria-hidden>{arc.emoji}</span>
                          <span className="min-w-0 flex-1 truncate">{tx(lang, arc.title.th, arc.title.en)}</span>
                          <span className={st.finished ? "text-[#2c8c45]" : "text-[#6b7a88]"}>{st.finished ? "✓" : `${st.done}/${st.total}`}</span>
                          <span className="text-[#6b7a88]">🃏 {st.cards}/{st.cardTotal}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>

          <h3 className="mt-4 font-extrabold text-[#1d2a36]">{tx(lang, "🏆 สมบัติของครอบครัว", "🏆 Family treasure")}</h3>
          {trophies.length === 0 ? (
            <p className="mt-1 text-sm font-bold text-[#8a97a4]">{tx(lang, "ถ้วยรางวัลจะปรากฏเมื่อมีเรื่องราวเข้ามา", "Trophies will show up as stories arrive.")}</p>
          ) : (
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {trophies.map((t) => {
                const ok = got.has(t.id);
                const by = fam.find((f) => f.arc.id === t.arcId)?.by ?? [];
                return (
                  <div key={t.id} className={`rounded-2xl p-3 text-center ${ok ? "bg-[#fff4d6] shadow" : "bg-[#f4f6f8]"}`}>
                    <div className={`text-4xl ${ok ? "" : "opacity-25 grayscale"}`} aria-hidden>{t.emoji}</div>
                    <div className={`mt-1 text-xs font-extrabold ${ok ? "text-[#1d2a36]" : "text-[#8a97a4]"}`}>{ok ? tx(lang, t.name.th, t.name.en) : tx(lang, "ยังไม่ได้ถ้วยนี้", "Not yet")}</div>
                    {ok && <div className="mt-0.5 text-xs font-bold text-[#8a5a00]">{by.map((c) => c.emoji).join(" ")}</div>}
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-5 rounded-2xl bg-[#e6fafa] p-3">
            <h3 className="font-extrabold text-[#007a7a]">{tx(lang, "🏃 วิ่งผลัดหุ่นยนต์", "🏃 Robot Relay")}</h3>
            <p className="text-sm font-bold text-[#1d2a36]">{tx(lang, "ส่งแท็บเล็ตต่อกัน 2–4 คน แต่ละคนแก้ปัญหาเส้นทางที่พอดีกับวัยของตัวเอง แล้วทีมได้คะแนนด้วยกัน ไม่มีคนแพ้ ไม่มีจับเวลา!", "Pass the tablet between 2 to 4 of you. Everyone solves a route puzzle made for their own age and the team scores together. Nobody loses and there is no timer!")}</p>
            <button type="button" disabled={members.length < 2} onClick={() => { setPicked(members.slice(0, 4).map((m) => m.profile.id)); setStage({ k: "setup" }); }} className="mt-2 min-h-12 rounded-2xl bg-[#00a6a6] px-5 font-extrabold text-white shadow-[0_3px_0_#007a7a] disabled:opacity-40">
              {tx(lang, "เริ่มวิ่งผลัด ▶", "Start a Relay ▶")}
            </button>
            {members.length < 2 && <p className="mt-1 text-xs font-bold text-[#6b7a88]">{tx(lang, "ต้องมีเด็กอย่างน้อยสองคนในเครื่องนี้", "You need at least two children on this device.")}</p>}
          </div>
        </>
      )}

      {stage.k === "setup" && (
        <>
          <p className="text-sm font-bold text-[#6b7a88]">{tx(lang, "เลือกคนที่จะเล่น (2–4 คน)", "Choose who plays (2 to 4)")}</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {members.map((m) => {
              const on = picked.includes(m.profile.id);
              return (
                <button key={m.profile.id} type="button" onClick={() => toggle(m.profile.id)} aria-pressed={on} className={`min-h-14 rounded-2xl border-2 p-3 text-left font-extrabold ${on ? "border-[#00a6a6] bg-[#e6fafa]" : "border-[#e3e9ef] bg-white"}`}>
                  {on ? "✓ " : ""}
                  {m.profile.avatarEmoji} {m.profile.name}
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex gap-2">
            <button type="button" disabled={picked.length < 2} onClick={start} className="min-h-12 rounded-2xl bg-[#2c8c45] px-5 font-extrabold text-white shadow-[0_3px_0_#1c6430] disabled:opacity-40">
              {tx(lang, "ไปกันเลย!", "Let's go!")}
            </button>
            <button type="button" onClick={() => setStage({ k: "board" })} className="min-h-12 rounded-2xl px-4 font-extrabold text-[#6b7a88]">
              {tx(lang, "ย้อนกลับ", "Back")}
            </button>
          </div>
        </>
      )}

      {stage.k === "pass" && turns[stage.i] && (
        <div className="mt-4 rounded-3xl bg-[#fff4d6] p-6 text-center">
          <div className="text-6xl" aria-hidden>{memberOf(turns[stage.i].childId).profile.avatarEmoji}</div>
          <p className="mt-2 text-sm font-bold text-[#8a5a00]">{tx(lang, `ด่านที่ ${stage.i + 1} จาก ${turns.length}`, `Turn ${stage.i + 1} of ${turns.length}`)}</p>
          <p className="text-2xl font-extrabold text-[#1d2a36]">{tx(lang, `ส่งแท็บเล็ตให้ ${memberOf(turns[stage.i].childId).profile.name}`, `Pass the tablet to ${memberOf(turns[stage.i].childId).profile.name}`)}</p>
          <button type="button" onClick={() => setStage({ k: "solve", i: stage.i })} className="mt-4 min-h-14 rounded-2xl bg-[#ff8a1f] px-8 text-lg font-extrabold text-white shadow-[0_3px_0_#c0501f]">
            {tx(lang, "ฉันพร้อมแล้ว ▶", "I'm ready ▶")}
          </button>
        </div>
      )}

      {stage.k === "solve" && turns[stage.i] && (
        <div className="mt-2">
          <Solve
            key={stage.i}
            turn={turns[stage.i]}
            member={memberOf(turns[stage.i].childId)}
            onDone={(ok) => {
              const res = [...solved, ok];
              setSolved(res);
              if (stage.i + 1 < turns.length) setStage({ k: "pass", i: stage.i + 1 });
              else finish(res);
            }}
          />
        </div>
      )}

      {stage.k === "result" && (
        <div className="mt-3 rounded-3xl bg-[#e7f7ea] p-5 text-center">
          <div className="text-6xl" aria-hidden>🎊</div>
          <p className="text-2xl font-extrabold text-[#1d2a36]">{tx(lang, "ทีมทำได้เยี่ยมมาก!", "What a team!")}</p>
          <p className="mt-1 text-lg font-extrabold text-[#2c8c45]">
            {tx(lang, `ทีมได้ ${solved.filter(Boolean).length} คะแนนจาก ${turns.length}`, `Team score: ${solved.filter(Boolean).length} of ${turns.length}`)} {"⭐".repeat(solved.filter(Boolean).length)}
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {turns.map((t, i) => {
              const m = memberOf(t.childId);
              return (
                <span key={t.childId} className="rounded-xl bg-white px-3 py-2 text-sm font-extrabold text-[#1d2a36] shadow">
                  {m.profile.avatarEmoji} {m.profile.name} {solved[i] ? "✓" : "💪"} · +{paid[t.childId] ?? 0} Bits
                </span>
              );
            })}
          </div>
          <p className="mt-3 text-xs font-bold text-[#6b7a88]">
            {tx(lang, `ทุกคนได้ Bits เล็กๆ จากการเล่นด้วยกัน (วันละไม่เกิน ${RELAY_BITS_PER_DAY} Bits ต่อคน) คนอื่นจะได้รับตอนเปิดหน้านี้ด้วยโปรไฟล์ของตัวเอง`, `Everyone gets a few Bits for playing together (up to ${RELAY_BITS_PER_DAY} a day each, ${RELAY_BITS} per Relay). A sibling gets theirs when they open this page on their own profile.`)}
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => setStage({ k: "setup" })} className="min-h-12 rounded-2xl bg-[#00a6a6] px-5 font-extrabold text-white shadow-[0_3px_0_#007a7a]">
              {tx(lang, "เล่นอีกรอบ", "Play again")}
            </button>
            <button type="button" onClick={() => setStage({ k: "board" })} className="min-h-12 rounded-2xl bg-white px-5 font-extrabold text-[#1d2a36] shadow">
              {tx(lang, "กลับไปที่กระดาน", "Back to the board")}
            </button>
          </div>
        </div>
      )}

      <button type="button" onClick={onClose} className="mt-4 min-h-11 rounded-2xl px-4 font-extrabold text-[#6b7a88]">
        {tx(lang, "← กลับเกาะครอบครัว", "← Back to Family Island")}
      </button>
    </>
  );
}
