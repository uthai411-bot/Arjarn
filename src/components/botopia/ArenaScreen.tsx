"use client";

// An Arena: equip Nano with Power Chips, win every round with ONE program, beat the rival's energy
// and survive the secret Mystery Round.

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { BotopiaEngine } from "./engine";
import CodePanel from "./CodePanel";
import { BreakReminder, Hud, Modal, RewardToasts, TouchControls, useBotopiaSave, usePlayClock } from "./ui";
import { type ParsedLevel } from "@/lib/botopia/levels";
import { type Program, getBlock, toPython } from "@/lib/botopia/program";
import { type SimResult, levelMaps, runAll, runProgram } from "@/lib/botopia/sim";
import { CHIPS, chipById, energyOf, parseWithChips, withChips } from "@/lib/botopia/chips";
import { ARENAS, arenaLevel, getArena, mysteryMap, rivalEnergy } from "@/lib/botopia/arena";
import { type Reward, arenaOpen, completeArena, islandsCleared } from "@/lib/botopia/save";
import { ISLANDS } from "@/lib/botopia/world";

type RoundState = "wait" | "run" | "ok" | "bad";
interface Result {
  energy: number;
  beatRival: boolean;
  mystery: boolean;
  rewards: Reward[];
}

export default function ArenaScreen({ id }: { id: number }) {
  const arena = getArena(id)!;
  const level = useMemo(() => arenaLevel(arena), [arena]);
  const rival = useMemo(() => rivalEnergy(arena), [arena]);
  const chips = useMemo(() => arena.chips.map((c) => chipById(c)!).filter(Boolean), [arena]);
  const maps = useMemo<ParsedLevel[]>(() => [...levelMaps(level), mysteryMap(arena)], [level, arena]);
  const rounds = maps.length - 1; // the last map is the Mystery Round
  const island = ISLANDS[id - 1];
  const { save, update } = useBotopiaSave();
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
        if (kind === "nano" && !running) say(`Nano: "${arena.learn}"`);
      },
      splash: () => say("Splash! Back to the start."),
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
    return `${prefix}${r.message}${chip ? ` ${chip.icon} ${chip.name}'s weak spot: ${chip.weak}` : ""}`;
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
        setFail({ msg: failText(r, raw, `Round ${i + 1}: `), path: r.failPath ?? null });
        return;
      }
      await wait(600);
    }
    // every round won: now the secret Mystery Round
    say("Mystery Round! A map nobody has seen...");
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
    const r = update((s) => completeArena(s, id, energy, beatRival, m.win)) ?? [];
    setRewards((x) => [...x, ...r]);
    window.setTimeout(() => setResult({ energy, beatRival, mystery: m.win, rewards: r }), 700);
  };

  const stop = () => {
    engRef.current?.resetNano();
    setRunning(false);
    setActive(null);
  };

  if (save && !arenaOpen(save, id))
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#8fd3ff] p-4" lang="en">
        <div className="max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl">
          <h1 className="text-2xl font-extrabold text-[#1d2a36]">Arena locked</h1>
          <p className="mt-2 font-bold text-[#6b7a88]">Beat the boss of {island.name} to open this Arena.</p>
          <Link href="/botopia" className="mt-4 inline-block rounded-2xl bg-[#ff8a1f] px-5 py-3 font-extrabold text-white">
            Back to the plaza
          </Link>
        </div>
      </div>
    );

  const rec = save?.arena?.[id];
  const lockedChips = save ? CHIPS.filter((c) => c.unlock > islandsCleared(save) && c.unlock <= 8).length : 0;
  const next = ARENAS.find((a) => a.id === id + 1);

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-[#8fd3ff] select-none lg:flex-row" lang="en">
      <div className="relative min-h-0 flex-1">
        <div ref={hostRef} className="absolute inset-0" />
        {save && (
          <>
            <Hud save={save}>
              <div className="pointer-events-auto order-last flex w-full justify-center gap-2 sm:order-none sm:w-auto">
                <Link href="/botopia" className="rounded-2xl bg-white/92 px-4 py-2 text-sm font-extrabold text-[#1d2a36] shadow-lg">
                  ← Plaza
                </Link>
                <button type="button" onClick={() => setIntro(true)} className="rounded-2xl bg-[#e5383b]/90 px-4 py-2 text-sm font-extrabold text-white shadow-lg">
                  ⚔ Arena {id}. {arena.name}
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
                    aria-label={mystery ? "Mystery Round (secret)" : `Round ${i + 1}`}
                  >
                    {mystery ? "❓" : <span className="sm:hidden">R{i + 1}</span>}
                    <span className="hidden sm:inline">{mystery ? " Mystery" : `Round ${i + 1}`}</span> {s === "ok" ? "✓" : s === "bad" ? "✗" : ""}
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
            />
            <RewardToasts rewards={rewards} />
            <BreakReminder save={save} />
          </>
        )}
      </div>

      <section
        aria-label="Nano's loadout"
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
            {fail.path && <span className="block text-xs text-[#b04345]">The red block is where Nano stopped. Check that chip&apos;s weakness!</span>}
          </div>
        )}
        {hints > 0 && (
          <ol className="space-y-1 rounded-2xl bg-[#eef9ff] p-3 text-sm font-bold text-[#0b5f86]">
            {arena.hints.slice(0, hints).map((h, i) => (
              <li key={i}>
                Hint {i + 1}: {h}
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
            💡 Hint {hints}/3
          </button>
          {rec?.done && (
            <p className="text-xs font-bold text-[#6b7a88]">
              Your best: {"★".repeat(rec.stars)}
              {"☆".repeat(3 - rec.stars)} · ⚡{rec.best}
            </p>
          )}
        </div>
      </section>

      {save && intro && (
        <Modal label="Arena" onClose={() => setIntro(false)}>
          <span className="inline-block rounded-lg bg-[#e5383b] px-2 py-0.5 text-xs font-extrabold uppercase text-white">
            {island.name} · Arena {id}
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-[#1d2a36]">{arena.name}</h1>
          <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-2xl bg-gradient-to-r from-[#e8fbff] via-white to-[#fff0f0] p-3 text-center">
            <div>
              <div className="text-4xl" aria-hidden>
                🤖
              </div>
              <div className="font-extrabold text-[#1d2a36]">Nano</div>
              <div className="text-xs font-bold text-[#6b7a88]">Battery ⚡{arena.battery}</div>
            </div>
            <div className="text-2xl font-extrabold text-[#e5383b]">VS</div>
            <div>
              <div className="text-4xl" aria-hidden>
                {arena.rival.icon}
              </div>
              <div className="font-extrabold text-[#1d2a36]">{arena.rival.name}</div>
              <div className="text-xs font-bold text-[#6b7a88]">Used ⚡{rival}</div>
            </div>
          </div>
          <p className="mt-2 text-sm font-bold italic text-[#6b7a88]">
            {arena.rival.name}: &quot;{arena.rival.line}&quot;
          </p>
          <p className="mt-2 text-lg font-bold text-[#1d2a36]">{arena.mission}</p>
          <p className="mt-2 text-sm font-bold text-[#9a6b00]">
            Your ONE program must win all {rounds} rounds. Pick Power Chips like gear: every chip has a strength and a weakness.
          </p>
          {arena.night && <p className="mt-2 text-sm font-bold text-[#5530c4]">It&apos;s night! Nano can only walk on the glowing path.</p>}
          <ul className="mt-2 space-y-0.5 text-sm font-bold text-[#1d2a36]">
            <li>★ Win every round</li>
            <li>★ Use less energy than {arena.rival.name} (less than ⚡{rival})</li>
            <li>★ Win the secret Mystery Round too</li>
          </ul>
          {lockedChips > 0 && <p className="mt-2 text-xs font-bold text-[#6b7a88]">Beat more island bosses to unlock {lockedChips} more chips for your collection.</p>}
          <button type="button" onClick={() => setIntro(false)} className="mt-4 w-full rounded-2xl bg-[#e5383b] py-3 text-xl font-extrabold text-white shadow-[0_4px_0_#a52628]">
            Equip Nano!
          </button>
        </Modal>
      )}

      {result && save && (
        <Modal label="Arena result">
          <div className="text-center">
            <div className="text-sm font-extrabold uppercase text-[#43c463]">Arena won!</div>
            <h2 className="text-3xl font-extrabold text-[#1d2a36]">{result.beatRival ? `You beat ${arena.rival.name}!` : "Nano made it!"}</h2>
            <div className="mt-2 flex justify-center gap-2 text-6xl">
              {[true, result.beatRival, result.mystery].map((ok, i) => (
                <span key={i} className="botopia-star" style={{ color: ok ? "#ffb020" : "#d5dde5", animationDelay: `${i * 0.25}s` }} aria-hidden>
                  ★
                </span>
              ))}
            </div>
          </div>
          <ul className="mt-3 space-y-1 font-bold text-[#1d2a36]">
            <li>✓ Won all {rounds} rounds</li>
            <li className={result.beatRival ? "" : "text-[#8a97a4]"}>
              {result.beatRival ? "✓" : "○"} Energy ⚡{result.energy} vs {arena.rival.name} ⚡{rival}
            </li>
            <li className={result.mystery ? "" : "text-[#8a97a4]"}>
              {result.mystery ? "✓ Survived the Mystery Round!" : "○ The Mystery Round beat Nano. Smarter chips handle surprises!"}
            </li>
          </ul>
          <button type="button" onClick={() => setShowRival(!showRival)} className="mt-3 w-full rounded-2xl bg-[#f4f7fb] p-2 text-sm font-extrabold text-[#1d2a36]">
            {showRival ? "Hide" : "See"} {arena.rival.name}&apos;s program (⚡{rival})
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
                  {r.kind === "badge" ? `Badge: ${r.text}` : r.kind === "rank" ? `New rank: ${r.text}` : r.text}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm font-bold text-[#6b7a88]">No new stars this time. Try a cheaper or smarter loadout!</p>
          )}
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Link href="/botopia" className="rounded-2xl bg-[#43c463] py-3 text-center text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45]">
              {next ? "Back to the plaza" : "Back to the plaza 🏆"}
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
              Improve my loadout
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
