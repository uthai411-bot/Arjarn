"use client";

// An Arena: equip Nano with Power Chips, win every round with ONE program, beat the rival's energy
// and survive the secret Mystery Round.

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { BotopiaEngine } from "./engine";
import CodePanel from "./CodePanel";
import { Hud, Modal, Recap, RewardToasts, StopHere, TouchControls, nextClass, playedEnough, useBotopiaSave, usePlayClock, useSoundScene } from "./ui";
import { type ParsedLevel } from "@/lib/botopia/levels";
import { type Program, getBlock, toPython } from "@/lib/botopia/program";
import { type SimResult, levelMaps, runAll, runProgram } from "@/lib/botopia/sim";
import { CHIPS, CHIP_TH, chipById, energyOf, parseWithChips, withChips } from "@/lib/botopia/chips";
import { ARENAS, ARENA_TH, arenaLevel, getArena, mysteryMap, rivalEnergy } from "@/lib/botopia/arena";
import { type Reward, arenaIslandsCleared, arenaOpen, beatFamily, completeArena, islandsCleared } from "@/lib/botopia/save";
import { arenaChallengers, family } from "@/lib/botopia/family";
import { ISLANDS } from "@/lib/botopia/world";
import { reportCoding } from "@/lib/schedule/events";
import { tx, useGameLang } from "@/lib/botopia/lang";

type RoundState = "wait" | "run" | "ok" | "bad";
interface Target {
  name: string;
  emoji: string;
  best: number;
  py?: string;
}
interface Result {
  energy: number;
  /** the family challenge, if the child picked one */
  target: Target | null;
  beatRival: boolean;
  mystery: boolean;
  rewards: Reward[];
}

export default function ArenaScreen({ id }: { id: number }) {
  const lang = useGameLang();
  const arena = getArena(id)!;
  const at = ARENA_TH[id];
  const level = useMemo(() => arenaLevel(arena), [arena]);
  const rival = useMemo(() => rivalEnergy(arena), [arena]);
  const chips = useMemo(() => arena.chips.map((c) => chipById(c)!).filter(Boolean), [arena]);
  const maps = useMemo<ParsedLevel[]>(() => [...levelMaps(level), mysteryMap(arena)], [level, arena]);
  const rounds = maps.length - 1; // the last map is the Mystery Round
  const island = ISLANDS[id - 1];
  const { save, update } = useBotopiaSave();
  useSoundScene(ISLANDS[id - 1]?.world ?? 1, arena.theme ?? "meadow", false, save);
  usePlayClock(update);
  const hostRef = useRef<HTMLDivElement>(null);
  const engRef = useRef<BotopiaEngine | null>(null);
  const loaded = save !== null;
  const shown = useRef(0);

  const [running, setRunning] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [fail, setFail] = useState<{ msg: string; path: string | null } | null>(null);
  const [states, setStates] = useState<RoundState[]>(() => maps.map(() => "wait"));
  const [hints, setHints] = useState(0);
  const [intro, setIntro] = useState(true);
  const [result, setResult] = useState<Result | null>(null);
  const [showRival, setShowRival] = useState(false);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [toast, setToast] = useState("");
  const [fast, setFast] = useState(false);
  const [recap, setRecap] = useState(false);
  const [target, setTarget] = useState<Target | null>(null);
  const [showFam, setShowFam] = useState(false);
  // family members who already won this Arena (read once from this device's saves)
  const challengers = useMemo(
    () =>
      loaded
        ? arenaChallengers(family(), id).map((c) => ({ name: c.member.profile.name, emoji: c.member.profile.avatarEmoji, best: c.best, py: c.py }))
        : [],
    [loaded, id],
  );

  const say = (t: string) => {
    setToast(t);
    window.setTimeout(() => setToast((x) => (x === t ? "" : x)), 2800);
  };

  const showMap = (i: number, keepAvatar = true) => {
    const e = engRef.current;
    if (!e || !save) return;
    shown.current = i;
    e.loadLevel(maps[i], save.look, {
      placed: new Set(),
      mined: new Set(),
      lostTaken: true,
      theme: arena.theme,
      night: arena.night,
      keepAvatar,
    });
  };

  const evRef = useRef<{ pick: (kind: string) => void; splash: () => void }>({ pick: () => {}, splash: () => {} });
  useEffect(() => {
    evRef.current = {
      pick: (kind) => {
        if (kind === "nano" && !running) say(tx(lang, `นาโน: "${at.learnTh}"`, `Nano: "${arena.learn}"`));
      },
      splash: () => say(tx(lang, "ตูม! กลับไปที่จุดเริ่มต้น", "Splash! Back to the start.")),
    };
  });

  useEffect(() => {
    if (!save || !hostRef.current) return;
    const low = (navigator.hardwareConcurrency ?? 8) <= 4;
    const e = new BotopiaEngine(
      hostRef.current,
      { onPick: (k) => evRef.current.pick(k), onSplash: () => evRef.current.splash() },
      low,
    );
    engRef.current = e;
    e.setParts(islandsCleared(save));
    showMap(0, false);
    if (process.env.NODE_ENV !== "production") (window as unknown as { __botopia?: BotopiaEngine }).__botopia = e;
    return () => {
      e.dispose();
      engRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, maps]);

  useEffect(() => {
    if (engRef.current) engRef.current.paused = intro || result !== null;
  }, [intro, result]);

  const onEdit = () => {
    setFail(null);
    if (running) return;
    setStates(maps.map(() => "wait"));
    if (shown.current !== 0) showMap(0);
    else engRef.current?.resetNano();
  };

  const wait = (ms: number) => new Promise((res) => window.setTimeout(res, ms));

  /** A stuck loop can run for hundreds of steps: show the first few, then stop. */
  const replaySteps = (r: SimResult) => (r.reason === "loop" ? r.steps.slice(0, 40) : r.steps);

  /** If Nano stopped inside a chip, remind the child of that chip's weakness. */
  const failText = (r: SimResult, prog: Program, prefix: string) => {
    const b = r.failPath ? getBlock(prog, r.failPath) : null;
    const chip = b?.k === "call" ? chipById(b.f) : undefined;
    const cth = chip ? CHIP_TH[chip.id] : undefined;
    return `${prefix}${r.message}${chip ? tx(lang, ` ${chip.icon} จุดอ่อนของ${cth?.name ?? chip.name}: ${cth?.weak ?? chip.weak}`, ` ${chip.icon} ${chip.name}'s weak spot: ${chip.weak}`) : ""}`;
  };

  const runCode = async (raw: Program) => {
    const e = engRef.current;
    if (!e || running) return;
    setFail(null);
    const prog = withChips(raw);
    const energy = energyOf(raw);
    const results = runAll(level, prog);
    if (!results[0].steps.length) return setFail({ msg: results[0].message, path: null });
    const ms = fast ? 240 : 480;
    setRunning(true);
    const st: RoundState[] = maps.map(() => "wait");
    for (let i = 0; i < results.length; i++) {
      if (i !== shown.current) showMap(i);
      else e.resetNano();
      st[i] = "run";
      setStates([...st]);
      const finished = await e.play([replaySteps(results[i])], ms, setActive);
      setActive(null);
      if (!finished) {
        setRunning(false);
        setStates(maps.map(() => "wait"));
        return;
      }
      const r = results[i];
      st[i] = r.win ? "ok" : "bad";
      setStates([...st]);
      if (!r.win) {
        setRunning(false);
        setFail({ msg: failText(r, raw, `${tx(lang, "รอบ", "Round")} ${i + 1}: `), path: r.failPath ?? null });
        return;
      }
      await wait(600);
    }
    // every round won: now the secret Mystery Round
    say(tx(lang, "รอบปริศนา! แผนที่ที่ไม่มีใครเคยเห็น...", "Mystery Round! A map nobody has seen..."));
    await wait(900);
    const m = runProgram(maps[rounds], prog);
    showMap(rounds);
    st[rounds] = "run";
    setStates([...st]);
    const finished = await e.play([replaySteps(m)], ms, setActive);
    setActive(null);
    setRunning(false);
    if (!finished) {
      setStates(maps.map(() => "wait"));
      return;
    }
    st[rounds] = m.win ? "ok" : "bad";
    setStates([...st]);
    const beatRival = energy < rival;
    const r =
      update((s) => [...completeArena(s, id, energy, beatRival, m.win, toPython(raw)), ...(target && energy < target.best ? beatFamily(s) : [])]) ?? [];
    reportCoding(`arena:${id}`);
    setRewards((x) => [...x, ...r]);
    window.setTimeout(() => setResult({ energy, target, beatRival, mystery: m.win, rewards: r }), 700);
  };

  const stop = () => {
    engRef.current?.resetNano();
    setRunning(false);
    setActive(null);
  };

  if (save && !arenaOpen(save, id))
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#8fd3ff] p-4" lang={lang}>
        <div className="max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl">
          <h1 className="text-2xl font-extrabold text-[#1d2a36]">{tx(lang, "สนามประลองยังล็อกอยู่", "Arena locked")}</h1>
          <p className="mt-2 font-bold text-[#6b7a88]">{tx(lang, `ชนะบอสของ ${island.name} เพื่อเปิดสนามประลองนี้`, `Beat the boss of ${island.name} to open this Arena.`)}</p>
          <Link href="/botopia" className="mt-4 inline-block rounded-2xl bg-[#ff8a1f] px-5 py-3 font-extrabold text-white">
            {tx(lang, "กลับไปลานกลาง", "Back to the plaza")}
          </Link>
        </div>
      </div>
    );

  const rec = save?.arena?.[id];
  const lockedChips = save ? CHIPS.filter((c) => c.unlock > arenaIslandsCleared(save) && c.unlock <= 8).length : 0;
  const next = ARENAS.find((a) => a.id === id + 1);

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-[#8fd3ff] select-none lg:flex-row" lang={lang}>
      <div className="relative min-h-0 flex-1">
        <div ref={hostRef} className="absolute inset-0" />
        {save && (
          <>
            <Hud save={save}>
              <div className="pointer-events-auto order-last flex w-full justify-center gap-2 sm:order-none sm:w-auto">
                <Link href="/botopia" className="rounded-2xl bg-white/92 px-4 py-2 text-sm font-extrabold text-[#1d2a36] shadow-lg">
                  {tx(lang, "← ลานกลาง", "← Plaza")}
                </Link>
                <button type="button" onClick={() => setIntro(true)} className="rounded-2xl bg-[#e5383b]/90 px-4 py-2 text-sm font-extrabold text-white shadow-lg">
                  {tx(lang, `⚔ สนามประลอง ${id}. ${at.nameTh}`, `⚔ Arena ${id}. ${arena.name}`)}
                </button>
              </div>
            </Hud>
            <div className="absolute bottom-2 left-1/2 z-20 flex max-w-[44%] -translate-x-1/2 flex-wrap items-center justify-center gap-1 rounded-2xl bg-white/95 px-2 py-1.5 sm:max-w-[92%] sm:gap-2 sm:px-3 text-sm font-extrabold text-[#1d2a36] shadow-lg sm:bottom-auto sm:top-20">
              {maps.map((_, i) => {
                const s = states[i];
                const mystery = i === rounds;
                const bg = s === "ok" ? "#43c463" : s === "bad" ? "#e5383b" : s === "run" ? "#ffb020" : "#d5dde5";
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={running || mystery}
                    onClick={() => showMap(i)}
                    className="rounded-xl px-2 py-0.5 text-xs font-extrabold"
                    style={{ background: mystery && s === "wait" ? "#1d2a36" : bg, color: s === "wait" && !mystery ? "#1d2a36" : "white" }}
                    aria-label={mystery ? tx(lang, "รอบปริศนา (ความลับ)", "Mystery Round (secret)") : `${tx(lang, "รอบ", "Round")} ${i + 1}`}
                  >
                    {mystery ? "❓" : <span className="sm:hidden">{tx(lang, "ร", "R")}{i + 1}</span>}
                    <span className="hidden sm:inline">{mystery ? tx(lang, " ปริศนา", " Mystery") : `${tx(lang, "รอบ", "Round")} ${i + 1}`}</span> {s === "ok" ? "✓" : s === "bad" ? "✗" : ""}
                  </button>
                );
              })}
            </div>
            {toast && (
              <div className="pointer-events-none absolute inset-x-0 bottom-14 z-30 flex justify-center px-3 sm:bottom-10">
                <div className="botopia-pop rounded-2xl bg-white px-4 py-2 text-center font-extrabold text-[#1d2a36] shadow-xl">{toast}</div>
              </div>
            )}
            <TouchControls
              onMove={(x, y) => {
                if (engRef.current) Object.assign(engRef.current.input, { x, y });
              }}
              onJump={(d) => {
                if (engRef.current) engRef.current.input.jump = d;
              }}
              onDash={(d) => {
                if (engRef.current) engRef.current.input.dash = d;
              }}
            />
            <RewardToasts rewards={rewards} />
          </>
        )}
      </div>

      <section
        aria-label={tx(lang, "ชุดอุปกรณ์ของนาโน", "Nano's loadout")}
        className="flex h-[52%] w-full shrink-0 flex-col gap-3 overflow-y-auto border-t-4 border-[#1d2a36] bg-[#f4f7fb] p-3 lg:h-full lg:w-[420px] lg:border-l-4 lg:border-t-0 lg:p-4"
      >
        <CodePanel
          key={id}
          level={level}
          running={running}
          active={active}
          failPath={fail?.path ?? null}
          onRun={runCode}
          onStop={stop}
          onEdit={onEdit}
          fast={fast}
          setFast={setFast}
          arena={{ chips, battery: arena.battery, rival }}
        />
        {fail && (
          <div className="rounded-2xl border-2 border-[#e5383b] bg-[#fff0f0] p-3 text-sm font-bold text-[#8c1d1f]" role="status">
            {fail.msg}
            {fail.path && <span className="block text-xs text-[#b04345]">{tx(lang, "บล็อกสีแดงคือจุดที่นาโนหยุด ลองเช็กจุดอ่อนของชิปนั้นดู!", "The red block is where Nano stopped. Check that chip's weakness!")}</span>}
          </div>
        )}
        {target && (
          <p className="rounded-2xl bg-[#fde7f0] p-2 text-sm font-extrabold text-[#9c1458]">
            {tx(lang, `🎯 ภารกิจครอบครัว: ใช้พลังงานน้อยกว่า ⚡${target.best} ของ ${target.emoji} ${target.name}`, `🎯 Family challenge: use less than ${target.emoji} ${target.name}'s ⚡${target.best}`)}
          </p>
        )}
        {hints > 0 && (
          <ol className="space-y-1 rounded-2xl bg-[#eef9ff] p-3 text-sm font-bold text-[#0b5f86]">
            {arena.hints.slice(0, hints).map((h, i) => (
              <li key={i}>
                {tx(lang, "คำใบ้", "Hint")} {i + 1}: {tx(lang, at.hintsTh[i], h)}
              </li>
            ))}
          </ol>
        )}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={running || hints >= 3}
            onClick={() => setHints((h) => h + 1)}
            className="min-h-11 rounded-2xl bg-white px-3 text-sm font-extrabold text-[#0b5f86] shadow disabled:opacity-40"
          >
            💡 {tx(lang, "คำใบ้", "Hint")} {hints}/3
          </button>
          {rec?.done && (
            <p className="text-xs font-bold text-[#6b7a88]">
              {tx(lang, "ดีที่สุดของเธอ:", "Your best:")} {"★".repeat(rec.stars)}
              {"☆".repeat(3 - rec.stars)} · ⚡{rec.best}
            </p>
          )}
        </div>
      </section>

      {save && intro && (
        <Modal label={tx(lang, "สนามประลอง", "Arena")} onClose={() => setIntro(false)}>
          <span className="inline-block rounded-lg bg-[#e5383b] px-2 py-0.5 text-xs font-extrabold uppercase text-white">
            {island.name} · {tx(lang, "สนามประลอง", "Arena")} {id}
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-[#1d2a36]">{tx(lang, at.nameTh, arena.name)}</h1>
          <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-2xl bg-gradient-to-r from-[#e8fbff] via-white to-[#fff0f0] p-3 text-center">
            <div>
              <div className="text-4xl" aria-hidden>
                🤖
              </div>
              <div className="font-extrabold text-[#1d2a36]">{tx(lang, "นาโน", "Nano")}</div>
              <div className="text-xs font-bold text-[#6b7a88]">{tx(lang, "แบตเตอรี่", "Battery")} ⚡{arena.battery}</div>
            </div>
            <div className="text-2xl font-extrabold text-[#e5383b]">VS</div>
            <div>
              <div className="text-4xl" aria-hidden>
                {arena.rival.icon}
              </div>
              <div className="font-extrabold text-[#1d2a36]">{arena.rival.name}</div>
              <div className="text-xs font-bold text-[#6b7a88]">{tx(lang, "ใช้ไป", "Used")} ⚡{rival}</div>
            </div>
          </div>
          <p className="mt-2 text-sm font-bold italic text-[#6b7a88]">
            {arena.rival.name}: &quot;{tx(lang, at.rivalLineTh, arena.rival.line)}&quot;
          </p>
          <p className="mt-2 text-lg font-bold text-[#1d2a36]">{tx(lang, at.missionTh, arena.mission)}</p>
          <p className="mt-2 text-sm font-bold text-[#9a6b00]">
            {tx(lang, `โปรแกรมเดียวของเธอต้องชนะทั้ง ${rounds} รอบ เลือกชิปพลังเหมือนเลือกอุปกรณ์ ชิปทุกอันมีจุดแข็งและจุดอ่อน`, `Your ONE program must win all ${rounds} rounds. Pick Power Chips like gear: every chip has a strength and a weakness.`)}
          </p>
          {arena.night && <p className="mt-2 text-sm font-bold text-[#5530c4]">{tx(lang, "ตอนนี้กลางคืน! นาโนเดินได้เฉพาะบนทางเรืองแสง", "It's night! Nano can only walk on the glowing path.")}</p>}
          <ul className="mt-2 space-y-0.5 text-sm font-bold text-[#1d2a36]">
            <li>{tx(lang, "★ ชนะทุกรอบ", "★ Win every round")}</li>
            <li>{tx(lang, `★ ใช้พลังงานน้อยกว่า ${arena.rival.name} (น้อยกว่า ⚡${rival})`, `★ Use less energy than ${arena.rival.name} (less than ⚡${rival})`)}</li>
            <li>{tx(lang, "★ ชนะรอบปริศนาลับด้วย", "★ Win the secret Mystery Round too")}</li>
          </ul>
          {challengers.length > 0 && (
            <div className="mt-3 rounded-2xl bg-[#fde7f0] p-3">
              <div className="text-sm font-extrabold text-[#9c1458]">{tx(lang, "🎯 ภารกิจครอบครัว (เล่นถ้าอยากเล่นเท่านั้น!)", "🎯 Family challenge (only if you want!)")}</div>
              <div className="mt-1 space-y-1">
                {challengers.map((c) => {
                  const on = target?.name === c.name;
                  return (
                    <div key={c.name} className="flex items-center justify-between gap-2 text-sm font-bold text-[#1d2a36]">
                      <span>
                        {c.emoji} {c.name} {tx(lang, "ชนะด้วย", "won with")} ⚡{c.best}
                      </span>
                      <button
                        type="button"
                        onClick={() => setTarget(on ? null : c)}
                        aria-pressed={on}
                        className={`min-h-10 rounded-xl px-3 text-sm font-extrabold ${on ? "bg-[#c2185b] text-white" : "bg-white text-[#c2185b] shadow"}`}
                      >
                        {on ? tx(lang, "กำลังท้าทาย ✓", "Challenging ✓") : tx(lang, "ท้าทาย", "Challenge")}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {lockedChips > 0 && <p className="mt-2 text-xs font-bold text-[#6b7a88]">{tx(lang, `ชนะบอสเกาะเพิ่มเพื่อปลดล็อกชิปอีก ${lockedChips} อันสำหรับคอลเลกชันของเธอ`, `Beat more island bosses to unlock ${lockedChips} more chips for your collection.`)}</p>}
          <button type="button" onClick={() => setIntro(false)} className="mt-4 w-full rounded-2xl bg-[#e5383b] py-3 text-xl font-extrabold text-white shadow-[0_4px_0_#a52628]">
            {tx(lang, "ติดอุปกรณ์ให้นาโน!", "Equip Nano!")}
          </button>
        </Modal>
      )}

      {result && save && (
        <Modal label={tx(lang, "ผลสนามประลอง", "Arena result")}>
          <div className="text-center">
            <div className="text-sm font-extrabold uppercase text-[#43c463]">{tx(lang, "ชนะสนามประลองแล้ว!", "Arena won!")}</div>
            <h2 className="text-3xl font-extrabold text-[#1d2a36]">{result.beatRival ? tx(lang, `เธอชนะ ${arena.rival.name}!`, `You beat ${arena.rival.name}!`) : tx(lang, "นาโนทำได้แล้ว!", "Nano made it!")}</h2>
            <div className="mt-2 flex justify-center gap-2 text-6xl">
              {[true, result.beatRival, result.mystery].map((ok, i) => (
                <span key={i} className="botopia-star" style={{ color: ok ? "#ffb020" : "#d5dde5", animationDelay: `${i * 0.25}s` }} aria-hidden>
                  ★
                </span>
              ))}
            </div>
          </div>
          <ul className="mt-3 space-y-1 font-bold text-[#1d2a36]">
            <li>{tx(lang, `✓ ชนะครบทั้ง ${rounds} รอบ`, `✓ Won all ${rounds} rounds`)}</li>
            <li className={result.beatRival ? "" : "text-[#8a97a4]"}>
              {result.beatRival ? "✓" : "○"} {tx(lang, "พลังงาน", "Energy")} ⚡{result.energy} {tx(lang, "เทียบกับ", "vs")} {arena.rival.name} ⚡{rival}
            </li>
            <li className={result.mystery ? "" : "text-[#8a97a4]"}>
              {result.mystery ? tx(lang, "✓ ผ่านรอบปริศนาแล้ว!", "✓ Survived the Mystery Round!") : tx(lang, "○ รอบปริศนาชนะนาโน ชิปที่ฉลาดกว่าจะรับมือเรื่องเซอร์ไพรส์ได้!", "○ The Mystery Round beat Nano. Smarter chips handle surprises!")}
            </li>
          </ul>
          {result.target && (
            <p className={`mt-3 rounded-2xl p-3 text-sm font-extrabold ${result.energy < result.target.best ? "bg-[#fde7f0] text-[#9c1458]" : "bg-[#f4f6f8] text-[#6b7a88]"}`}>
              {result.energy < result.target.best
                ? tx(lang, `🎯 เธอชนะ ⚡${result.target.best} ของ ${result.target.emoji} ${result.target.name}! เอาชุดอุปกรณ์ไปให้เขาดูเลย`, `🎯 You beat ${result.target.emoji} ${result.target.name}'s ⚡${result.target.best}! Show them your loadout.`)
                : tx(lang, `🎯 ⚡${result.target.best} ของ ${result.target.name} ยังไม่มีใครชนะ หาชุดอุปกรณ์ที่ประหยัดกว่านี้ได้ไหม?`, `🎯 ${result.target.name}'s ⚡${result.target.best} still stands. Can you find a cheaper loadout?`)}
            </p>
          )}
          {challengers.some((c) => c.py) && (
            <>
              <button type="button" onClick={() => setShowFam(!showFam)} className="mt-3 w-full rounded-2xl bg-[#fde7f0] p-2 text-sm font-extrabold text-[#9c1458]">
                {showFam ? tx(lang, "ซ่อนโปรแกรมของครอบครัว", "Hide your family's programs") : tx(lang, "เทียบกับโปรแกรมของครอบครัว", "Compare with your family's programs")}
              </button>
              {showFam &&
                challengers
                  .filter((c) => c.py)
                  .map((c) => (
                    <div key={c.name} className="mt-2">
                      <div className="text-xs font-extrabold text-[#1d2a36]">
                        {c.emoji} {c.name} · ⚡{c.best}
                      </div>
                      <pre className="mt-1 max-h-40 overflow-auto rounded-2xl bg-[#1d2a36] p-3 text-xs font-bold leading-relaxed text-[#ffd1e6]">
                        {toPython(parseWithChips(c.py!))}
                      </pre>
                    </div>
                  ))}
            </>
          )}
          <button type="button" onClick={() => setShowRival(!showRival)} className="mt-3 w-full rounded-2xl bg-[#f4f7fb] p-2 text-sm font-extrabold text-[#1d2a36]">
            {tx(lang, `${showRival ? "ซ่อน" : "ดู"}โปรแกรมของ ${arena.rival.name} (⚡${rival})`, `${showRival ? "Hide" : "See"} ${arena.rival.name}'s program (⚡${rival})`)}
          </button>
          {showRival && (
            <pre className="mt-2 max-h-48 overflow-auto rounded-2xl bg-[#1d2a36] p-3 text-xs font-bold leading-relaxed text-[#bde8ff]">
              {toPython(parseWithChips(arena.rival.program))}
            </pre>
          )}
          {result.rewards.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {result.rewards.map((r, i) => (
                <span key={i} className="rounded-xl bg-[#f0ebff] px-3 py-1 text-sm font-extrabold text-[#5530c4]">
                  {r.kind === "badge" ? `${tx(lang, "เหรียญตรา", "Badge")}: ${r.text}` : r.kind === "rank" ? `${tx(lang, "ระดับใหม่", "New rank")}: ${r.text}` : r.text}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm font-bold text-[#6b7a88]">{tx(lang, "ครั้งนี้ยังไม่ได้ดาวใหม่ ลองชุดอุปกรณ์ที่ประหยัดกว่าหรือฉลาดกว่านะ!", "No new stars this time. Try a cheaper or smarter loadout!")}</p>
          )}
          <StopHere save={save} onStop={() => setRecap(true)} />
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Link href="/botopia" className={nextClass(playedEnough(save))}>
              {next ? tx(lang, "กลับไปลานกลาง", "Back to the plaza") : tx(lang, "กลับไปลานกลาง 🏆", "Back to the plaza 🏆")}
            </Link>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setShowRival(false);
                stop();
                showMap(0);
                setStates(maps.map(() => "wait"));
              }}
              className="rounded-2xl bg-white py-3 text-lg font-extrabold text-[#1d2a36] shadow ring-2 ring-[#e3e9ef]"
            >
              {tx(lang, "ปรับชุดอุปกรณ์ของฉัน", "Improve my loadout")}
            </button>
          </div>
        </Modal>
      )}
      {recap && save && <Recap save={save} onClose={() => setRecap(false)} />}
    </div>
  );
}
