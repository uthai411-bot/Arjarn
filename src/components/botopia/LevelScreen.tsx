"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { BotopiaEngine } from "./engine";
import { BreakReminder, Hud, Modal, RewardToasts, StarRow, TouchControls, useBotopiaSave, usePlayClock } from "./ui";
import { CMD_LABEL, ISLAND1, type Cmd, parseLevel } from "@/lib/botopia/levels";
import { runBot } from "@/lib/botopia/sim";
import { type Reward, collectLostGear, completeLevel, levelOpen } from "@/lib/botopia/save";

const CMD_STYLE: Record<Cmd, { bg: string; icon: string }> = {
  F: { bg: "#3d6fe0", icon: "↑" },
  L: { bg: "#7c4dff", icon: "↺" },
  R: { bg: "#7c4dff", icon: "↻" },
  J: { bg: "#ef7d14", icon: "⤴" },
};

type Flow = null | "card" | "quiz" | "stars";

export default function LevelScreen({ n }: { n: number }) {
  const router = useRouter();
  const level = ISLAND1[n - 1];
  const parsed = useMemo(() => parseLevel(level), [level]);
  const { save, update } = useBotopiaSave();
  usePlayClock(update);
  const hostRef = useRef<HTMLDivElement>(null);
  const engRef = useRef<BotopiaEngine | null>(null);
  const loaded = save !== null;

  const [program, setProgram] = useState<Cmd[]>(level.starter ?? []);
  const [cursor, setCursor] = useState((level.starter ?? []).length);
  const [running, setRunning] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [fail, setFail] = useState<{ msg: string; idx: number | null } | null>(null);
  const [placed, setPlaced] = useState<string[]>([]);
  const [mined, setMined] = useState<string[]>([]);
  const [hints, setHints] = useState(0);
  const [intro, setIntro] = useState(true);
  const [flow, setFlow] = useState<Flow>(null);
  const [pick, setPick] = useState<number | null>(null);
  const [won, setWon] = useState<{ blocks: number; right: boolean; rewards: Reward[] } | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [toast, setToast] = useState("");
  const [fast, setFast] = useState(false);
  const inv = mined.length - placed.length;
  const isBoss = parsed.build.length > 0;

  const say = (t: string) => {
    setToast(t);
    window.setTimeout(() => setToast((x) => (x === t ? "" : x)), 2600);
  };

  // Engine events always see the latest state through this ref.
  const evRef = useRef<{ pick: (kind: string, key: string, dist: number) => void; lost: () => void; splash: () => void }>({
    pick: () => {},
    lost: () => {},
    splash: () => {},
  });
  useEffect(() => {
    evRef.current = {
      pick: (kind, key, dist) => {
        const e = engRef.current;
        if (!e || running) return;
        if (kind === "nano") return say(`Nano: "${level.learn}"`);
        if (kind === "ore") {
          if (dist > 6) return say("Walk closer to mine that ore!");
          e.mineOre(key);
          setMined((m) => [...m, key]);
          say("+1 ore block in your bag");
        }
        if (kind === "build") {
          if (inv <= 0) return say("Mine a glowing ore block first!");
          if (dist > 7) return say("Walk closer to build there!");
          e.placeBlock(key);
          setPlaced((p) => [...p, key]);
        }
      },
      lost: () => {
        const r = update((s) => collectLostGear(s, n));
        if (r) setRewards((x) => [...x, ...r]);
      },
      splash: () => say("Splash! Back to the start."),
    };
  });

  useEffect(() => {
    if (!save || !hostRef.current) return;
    const low = (navigator.hardwareConcurrency ?? 8) <= 4;
    const e = new BotopiaEngine(
      hostRef.current,
      {
        onPick: (k, key, d) => evRef.current.pick(k, key, d),
        onLostGear: () => evRef.current.lost(),
        onSplash: () => evRef.current.splash(),
      },
      low,
    );
    e.loadLevel(parsed, save.look, { placed: new Set(), mined: new Set(), lostTaken: !!save.levels[n]?.lostGear });
    engRef.current = e;
    if (process.env.NODE_ENV !== "production") (window as unknown as { __botopia?: BotopiaEngine }).__botopia = e;
    return () => {
      e.dispose();
      engRef.current = null;
    };
    // built once per level after the save loads
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, parsed]);

  useEffect(() => {
    if (engRef.current) engRef.current.paused = intro || flow !== null;
  }, [intro, flow]);

  const edit = (p: Cmd[], c: number) => {
    setProgram(p);
    setCursor(Math.max(0, Math.min(c, p.length)));
    setFail(null);
    if (!running) engRef.current?.resetNano();
  };
  const add = (c: Cmd) => {
    if (running) return;
    edit([...program.slice(0, cursor), c, ...program.slice(cursor)], cursor + 1);
  };
  const remove = (i: number) => !running && edit(program.filter((_, j) => j !== i), i <= cursor ? cursor - 1 : cursor);

  const run = async () => {
    const e = engRef.current;
    if (!e || running) return;
    e.resetNano();
    setFail(null);
    const res = runBot(parsed, program, { placed: new Set(placed), mined: new Set(mined) });
    if (!res.steps.length) return setFail({ msg: res.message, idx: null });
    setRunning(true);
    const finished = await e.play(res.steps, fast ? 280 : 560, setActive);
    setRunning(false);
    setActive(null);
    if (!finished) return;
    if (res.win) {
      setPick(null);
      setWon({ blocks: program.length, right: false, rewards: [] });
      window.setTimeout(() => setFlow("card"), 900);
    } else {
      let msg = res.message;
      if (res.reason === "fall" && isBoss && placed.length < parsed.build.length)
        msg = "The bridge isn't finished! Mine ore and build on every glowing spot first.";
      setFail({ msg, idx: res.failIndex ?? null });
    }
  };
  const stop = () => {
    engRef.current?.resetNano();
    setRunning(false);
    setActive(null);
  };

  const answer = (i: number) => {
    if (pick !== null || !won) return;
    setPick(i);
    setWon({ ...won, right: i === level.ai.answer });
  };
  const finish = () => {
    if (!won) return;
    const r = update((s) => completeLevel(s, n, won.blocks, level.par, won.right)) ?? [];
    setWon({ ...won, rewards: r });
    setRewards((x) => [...x, ...r]);
    setFlow("stars");
  };
  const replay = () => {
    setFlow(null);
    setWon(null);
    stop();
  };

  if (save && !levelOpen(save, n))
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#8fd3ff] p-4" lang="en">
        <div className="max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl">
          <h1 className="text-2xl font-extrabold text-[#1d2a36]">Locked</h1>
          <p className="mt-2 font-bold text-[#6b7a88]">Finish level {n - 1} first to open this level.</p>
          <Link href="/botopia" className="mt-4 inline-block rounded-2xl bg-[#ff8a1f] px-5 py-3 font-extrabold text-white">
            Back to the plaza
          </Link>
        </div>
      </div>
    );

  const rec = save?.levels[n];
  const parOk = program.length > 0 && program.length <= level.par;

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
                <button type="button" onClick={() => setIntro(true)} className="rounded-2xl bg-[#1d2a36]/85 px-4 py-2 text-sm font-extrabold text-white shadow-lg">
                  {n}. {level.title}
                </button>
              </div>
            </Hud>
            {isBoss && (
              <div className="absolute left-1/2 top-[124px] z-20 -translate-x-1/2 rounded-2xl bg-white/95 px-4 py-2 text-sm font-extrabold text-[#1d2a36] shadow-lg sm:top-20">
                Ore in bag: <span className="text-[#12866c]">{inv}</span> · Bridge: {placed.length}/{parsed.build.length}
              </div>
            )}
            {toast && (
              <div className="pointer-events-none absolute inset-x-0 bottom-6 z-30 flex justify-center px-3 sm:bottom-10">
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

      {/* code panel */}
      <section
        aria-label="Nano's program"
        className="flex h-[46%] w-full shrink-0 flex-col gap-3 overflow-y-auto border-t-4 border-[#1d2a36] bg-[#f4f7fb] p-3 lg:h-full lg:w-[380px] lg:border-l-4 lg:border-t-0 lg:p-4"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-[#1d2a36]">Nano&apos;s program</h2>
          <span className={`rounded-xl px-2.5 py-1 text-sm font-extrabold ${parOk ? "bg-[#fff1c7] text-[#9a6b00]" : "bg-white text-[#1d2a36]"}`}>
            {program.length} blocks · par {level.par} {parOk && "★"}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {level.palette.map((c) => (
            <button
              key={c}
              type="button"
              disabled={running}
              onClick={() => add(c)}
              className="flex min-h-12 items-center gap-2 rounded-xl px-3 py-2 font-extrabold text-white shadow-[0_3px_0_rgba(0,0,0,.25)] active:translate-y-0.5 disabled:opacity-50"
              style={{ background: CMD_STYLE[c].bg }}
            >
              <span className="text-xl leading-none">{CMD_STYLE[c].icon}</span>
              {CMD_LABEL[c]}
            </button>
          ))}
        </div>

        <ol className="min-h-24 flex-1 space-y-1 overflow-y-auto rounded-2xl bg-white p-2 shadow-inner" aria-label="Program blocks">
          {program.length === 0 && <li className="p-3 text-center text-sm font-bold text-[#8a97a4]">Tap the coloured blocks above to build Nano&apos;s program.</li>}
          {program.map((c, i) => (
            <li key={i}>
              {cursor === i && program.length > 0 && <div className="mx-2 h-1 rounded-full bg-[#ff8a1f]" aria-hidden />}
              <div
                className={`flex items-center gap-2 rounded-xl px-2 py-1.5 ${
                  active === i ? "bg-[#ffe58a]" : fail?.idx === i ? "bg-[#ffd9d9] ring-2 ring-[#e5383b]" : ""
                }`}
              >
                <span className="w-6 text-right text-sm font-extrabold tabular-nums text-[#8a97a4]">{i + 1}</span>
                <button
                  type="button"
                  onClick={() => setCursor(i + 1)}
                  className="flex flex-1 items-center gap-2 rounded-lg px-2 py-1.5 text-left font-extrabold text-white"
                  style={{ background: CMD_STYLE[c].bg }}
                  aria-label={`Block ${i + 1}: ${CMD_LABEL[c]}. Tap to add new blocks after it.`}
                >
                  <span className="text-lg leading-none">{CMD_STYLE[c].icon}</span>
                  {CMD_LABEL[c]}
                </button>
                <button
                  type="button"
                  disabled={running}
                  onClick={() => remove(i)}
                  aria-label={`Remove block ${i + 1}`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#eef2f6] text-lg font-extrabold text-[#6b7a88] disabled:opacity-40"
                >
                  ×
                </button>
              </div>
            </li>
          ))}
          {cursor === program.length && program.length > 0 && <li className="mx-2 h-1 rounded-full bg-[#ff8a1f]" aria-hidden />}
        </ol>

        {fail && (
          <div className="rounded-2xl border-2 border-[#e5383b] bg-[#fff0f0] p-3 text-sm font-bold text-[#8c1d1f]" role="status">
            {fail.msg}
            {fail.idx !== null && <span className="block text-xs text-[#b04345]">Look at block {fail.idx + 1}.</span>}
          </div>
        )}

        {hints > 0 && (
          <ol className="space-y-1 rounded-2xl bg-[#eef9ff] p-3 text-sm font-bold text-[#0b5f86]">
            {level.hints.slice(0, hints).map((h, i) => (
              <li key={i}>
                Hint {i + 1}: {h}
              </li>
            ))}
          </ol>
        )}

        <div className="flex flex-wrap gap-2">
          {running ? (
            <button type="button" onClick={stop} className="min-h-12 flex-1 rounded-2xl bg-[#e5383b] px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#a52628]">
              ■ Stop
            </button>
          ) : (
            <button type="button" onClick={run} className="min-h-12 flex-1 rounded-2xl bg-[#43c463] px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45] active:translate-y-0.5">
              ▶ Run
            </button>
          )}
          <button type="button" onClick={() => setFast((f) => !f)} className="min-h-12 rounded-2xl bg-white px-3 text-sm font-extrabold text-[#1d2a36] shadow">
            {fast ? "Fast" : "Normal"} speed
          </button>
          <button
            type="button"
            disabled={running || hints >= 3}
            onClick={() => setHints((h) => h + 1)}
            className="min-h-12 rounded-2xl bg-white px-3 text-sm font-extrabold text-[#0b5f86] shadow disabled:opacity-40"
          >
            Hint {hints}/3
          </button>
          <button
            type="button"
            disabled={running}
            onClick={() => edit(level.starter ? [...level.starter] : [], (level.starter ?? []).length)}
            className="min-h-12 rounded-2xl bg-white px-3 text-sm font-extrabold text-[#6b7a88] shadow disabled:opacity-40"
          >
            {level.starter ? "Reset code" : "Clear"}
          </button>
        </div>
        {rec?.done && (
          <p className="text-xs font-bold text-[#6b7a88]">
            Your best: <StarRow n={rec.stars} size={14} /> · {rec.bestBlocks} blocks
          </p>
        )}
      </section>

      {save && intro && (
        <Modal label="Mission" onClose={() => setIntro(false)}>
          <span className={`inline-block rounded-lg px-2 py-0.5 text-xs font-extrabold uppercase text-white ${level.tag === "Boss" ? "bg-[#e5383b]" : "bg-[#43c463]"}`}>
            Level {n} · {level.tag}
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-[#1d2a36]">{level.title}</h1>
          <p className="mt-2 text-lg font-bold text-[#1d2a36]">{level.mission}</p>
          <p className="mt-3 rounded-2xl bg-[#eef9ff] p-3 text-sm font-bold text-[#0b5f86]">You&apos;ll learn: {level.learn}</p>
          {parsed.lost && !rec?.lostGear && <p className="mt-2 text-sm font-bold text-[#9a6b00]">Secret: a golden Lost Gear is hidden somewhere on this island. Jump to find it!</p>}
          {n === 1 && (
            <p className="mt-2 text-sm font-bold text-[#6b7a88]">Walk with WASD or the joystick, jump with Space, drag to look around.</p>
          )}
          <button type="button" onClick={() => setIntro(false)} className="mt-4 w-full rounded-2xl bg-[#ff8a1f] py-3 text-xl font-extrabold text-white shadow-[0_4px_0_#c0620c]">
            Let&apos;s go!
          </button>
        </Modal>
      )}

      {flow === "card" && (
        <Modal label="Level complete">
          <div className="text-center">
            <div className="text-sm font-extrabold uppercase text-[#43c463]">Level complete!</div>
            <h2 className="text-3xl font-extrabold text-[#1d2a36]">Nano made it!</h2>
          </div>
          <div className="mt-4 rounded-2xl bg-gradient-to-br from-[#e8fbff] to-[#f0ebff] p-4">
            <div className="text-xs font-extrabold uppercase text-[#0a8fa3]">Nano&apos;s AI card</div>
            <h3 className="text-xl font-extrabold text-[#1d2a36]">{level.ai.title}</h3>
            <p className="mt-1 font-bold text-[#1d2a36]">{level.ai.body}</p>
          </div>
          <button type="button" onClick={() => setFlow("quiz")} className="mt-4 w-full rounded-2xl bg-[#7c4dff] py-3 text-lg font-extrabold text-white shadow-[0_4px_0_#5530c4]">
            Answer Nano&apos;s question →
          </button>
        </Modal>
      )}

      {flow === "quiz" && (
        <Modal label="AI question">
          <div className="text-xs font-extrabold uppercase text-[#0a8fa3]">Question for the third star</div>
          <h2 className="mt-1 text-2xl font-extrabold text-[#1d2a36]">{level.ai.question}</h2>
          <div className="mt-3 space-y-2">
            {level.ai.options.map((o, i) => {
              const state = pick === null ? "" : i === level.ai.answer ? "right" : i === pick ? "wrong" : "";
              return (
                <button
                  key={i}
                  type="button"
                  disabled={pick !== null}
                  onClick={() => answer(i)}
                  className={`w-full rounded-2xl border-4 p-3 text-left font-extrabold ${
                    state === "right" ? "border-[#43c463] bg-[#e7f7ea]" : state === "wrong" ? "border-[#e5383b] bg-[#fff0f0]" : "border-[#e3e9ef] bg-white hover:border-[#7c4dff]"
                  } text-[#1d2a36]`}
                >
                  {o}
                </button>
              );
            })}
          </div>
          {pick !== null && (
            <>
              <p className={`mt-3 font-extrabold ${pick === level.ai.answer ? "text-[#2c8c45]" : "text-[#b04345]"}`}>
                {pick === level.ai.answer ? "Correct!" : "Not quite."} <span className="font-bold text-[#1d2a36]">{level.ai.why}</span>
              </p>
              <button type="button" onClick={finish} className="mt-3 w-full rounded-2xl bg-[#ff8a1f] py-3 text-lg font-extrabold text-white shadow-[0_4px_0_#c0620c]">
                See my stars →
              </button>
            </>
          )}
        </Modal>
      )}

      {flow === "stars" && won && save && (
        <Modal label="Your stars">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-[#1d2a36]">{n === 5 ? "Boss defeated!" : "Great work!"}</h2>
            <div className="mt-2 flex justify-center gap-2 text-6xl">
              {[true, won.blocks <= level.par, won.right].map((ok, i) => (
                <span key={i} className="botopia-star" style={{ color: ok ? "#ffb020" : "#d5dde5", animationDelay: `${i * 0.25}s` }} aria-hidden>
                  ★
                </span>
              ))}
            </div>
          </div>
          <ul className="mt-3 space-y-1 font-bold text-[#1d2a36]">
            <li>✓ Nano reached the flag</li>
            <li className={won.blocks <= level.par ? "" : "text-[#8a97a4]"}>
              {won.blocks <= level.par ? "✓" : "○"} Used {won.blocks} blocks (par {level.par})
              {won.blocks > level.par && ` — try ${level.par} or fewer for this star`}
            </li>
            <li className={won.right ? "" : "text-[#8a97a4]"}>{won.right ? "✓" : "○"} Answered the AI card</li>
          </ul>
          {won.rewards.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {won.rewards.map((r, i) => (
                <span key={i} className="rounded-xl bg-[#f0ebff] px-3 py-1 text-sm font-extrabold text-[#5530c4]">
                  {r.kind === "badge" ? `Badge: ${r.text}` : r.kind === "rank" ? `New rank: ${r.text}` : r.text}
                </span>
              ))}
            </div>
          )}
          {won.rewards.length === 0 && <p className="mt-3 text-sm font-bold text-[#6b7a88]">No new stars this time. Beat your best to earn more!</p>}
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {n < ISLAND1.length ? (
              <button
                type="button"
                onClick={() => router.push(`/botopia/level/${n + 1}`)}
                className="rounded-2xl bg-[#43c463] py-3 text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45]"
              >
                Next level →
              </button>
            ) : (
              <Link href="/botopia" className="rounded-2xl bg-[#43c463] py-3 text-center text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45]">
                Back to the plaza
              </Link>
            )}
            <button type="button" onClick={replay} className="rounded-2xl bg-white py-3 text-lg font-extrabold text-[#1d2a36] shadow ring-2 ring-[#e3e9ef]">
              Improve my score
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
