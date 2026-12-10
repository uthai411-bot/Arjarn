"use client";

// Play a level that someone in the family built in Creator Mode.
//   ★ reach the flag   ★ use no more blocks than the level's creator

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { BotopiaEngine } from "./engine";
import CodePanel from "./CodePanel";
import { Hud, Modal, Recap, RewardToasts, StopHere, TouchControls, nextClass, playedEnough, useBotopiaSave, usePlayClock, useSoundScene } from "./ui";
import { type Program, countBlocks } from "@/lib/botopia/program";
import { runProgram } from "@/lib/botopia/sim";
import { customCodeLevel, knownPalette, parseCustom } from "@/lib/botopia/custom";
import { family } from "@/lib/botopia/family";
import { type Reward, completeFamilyLevel, islandsCleared } from "@/lib/botopia/save";

export default function FamilyLevelScreen({ owner, id }: { owner: string; id: string }) {
  const { save, update } = useBotopiaSave();
  useSoundScene("hub", "meadow", false, save);
  usePlayClock(update);
  const hostRef = useRef<HTMLDivElement>(null);
  const engRef = useRef<BotopiaEngine | null>(null);
  const loaded = save !== null;

  // read the creator's save once, after this child's save has loaded (both live in localStorage)
  const found = useMemo(() => {
    if (!loaded) return undefined;
    const m = family().find((x) => x.profile.id === owner);
    const lv = m?.save?.made?.find((l) => l.id === id);
    return m && lv ? { member: m, lv } : null;
  }, [loaded, owner, id]);
  const mine = !!found?.member.me;
  const parsed = useMemo(() => (found ? parseCustom(found.lv) : null), [found]);
  const level = useMemo(
    () => (found && save ? customCodeLevel(found.lv, knownPalette(save.levels)) : null),
    // the palette only depends on finished levels, which can't change while playing here
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [found, loaded],
  );

  const [running, setRunning] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [fail, setFail] = useState<{ msg: string; path: string | null } | null>(null);
  const [fast, setFast] = useState(false);
  const [intro, setIntro] = useState(true);
  const [won, setWon] = useState<{ blocks: number; rewards: Reward[] } | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [recap, setRecap] = useState(false);

  useEffect(() => {
    if (!save || !parsed || !hostRef.current) return;
    const low = (navigator.hardwareConcurrency ?? 8) <= 4;
    const e = new BotopiaEngine(hostRef.current, {}, low);
    engRef.current = e;
    e.setParts(islandsCleared(save));
    e.loadLevel(parsed, save.look, { placed: new Set(), mined: new Set(), lostTaken: true, theme: "meadow" });
    return () => {
      e.dispose();
      engRef.current = null;
    };
    // built once the save and the level are ready
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, parsed]);

  useEffect(() => {
    if (engRef.current) engRef.current.paused = intro || won !== null;
  }, [intro, won]);

  if (found === null)
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#8fd3ff] p-4" lang="en">
        <div className="max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl">
          <h1 className="text-2xl font-extrabold text-[#1d2a36]">Level not found</h1>
          <p className="mt-2 font-bold text-[#6b7a88]">Its builder may have deleted it.</p>
          <Link href="/botopia#family" className="mt-4 inline-block rounded-2xl bg-[#00a6a6] px-5 py-3 font-extrabold text-white">
            Back to Family Island
          </Link>
        </div>
      </div>
    );

  const who = found?.member.profile;
  const rec = save?.played?.[`${owner}/${id}`];

  const runCode = async (prog: Program) => {
    const e = engRef.current;
    if (!e || running || !parsed || !found) return;
    setFail(null);
    const r = runProgram(parsed, prog);
    if (!r.steps.length) return setFail({ msg: r.message, path: null });
    setRunning(true);
    e.resetNano();
    const finished = await e.play([r.reason === "loop" ? r.steps.slice(0, 40) : r.steps], fast ? 240 : 480, setActive);
    setActive(null);
    setRunning(false);
    if (!finished) return;
    if (!r.win) return setFail({ msg: r.message, path: r.failPath ?? null });
    const blocks = countBlocks(prog);
    const out = update((s) => completeFamilyLevel(s, owner, id, blocks, found.lv.par)) ?? [];
    setRewards((x) => [...x, ...out]);
    window.setTimeout(() => setWon({ blocks, rewards: out }), 600);
  };

  const stop = () => {
    engRef.current?.resetNano();
    setRunning(false);
    setActive(null);
  };

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-[#8fd3ff] select-none lg:flex-row" lang="en">
      <div className="relative min-h-0 flex-1">
        <div ref={hostRef} className="absolute inset-0" />
        {save && found && (
          <>
            <Hud save={save}>
              <div className="pointer-events-auto order-last flex w-full justify-center gap-2 sm:order-none sm:w-auto">
                <Link href="/botopia#family" className="rounded-2xl bg-white/92 px-4 py-2 text-sm font-extrabold text-[#1d2a36] shadow-lg">
                  ← Family Island
                </Link>
                <button type="button" onClick={() => setIntro(true)} className="rounded-2xl bg-[#00a6a6]/95 px-4 py-2 text-sm font-extrabold text-white shadow-lg">
                  {found.lv.name}
                </button>
              </div>
            </Hud>
            <TouchControls
              onMove={(x, y) => {
                if (engRef.current) Object.assign(engRef.current.input, { x, y });
              }}
              onJump={(d) => {
                if (engRef.current) engRef.current.input.jump = d;
              }}
            />
            <RewardToasts rewards={rewards} />
          </>
        )}
      </div>

      <section
        aria-label="Nano's program"
        className="flex h-[52%] w-full shrink-0 flex-col gap-3 overflow-y-auto border-t-4 border-[#1d2a36] bg-[#f4f7fb] p-3 lg:h-full lg:w-[420px] lg:border-l-4 lg:border-t-0 lg:p-4"
      >
        {level && (
          <CodePanel
            key={id}
            level={level}
            running={running}
            active={active}
            failPath={fail?.path ?? null}
            onRun={runCode}
            onStop={stop}
            onEdit={() => {
              setFail(null);
              if (!running) engRef.current?.resetNano();
            }}
            fast={fast}
            setFast={setFast}
            myBlocks={save?.myBlocks}
          />
        )}
        {fail && (
          <div className="rounded-2xl border-2 border-[#e5383b] bg-[#fff0f0] p-3 text-sm font-bold text-[#8c1d1f]" role="status">
            {fail.msg}
          </div>
        )}
        {rec?.done && (
          <p className="text-xs font-bold text-[#6b7a88]">
            Your best: {"★".repeat(rec.stars)}
            {"☆".repeat(2 - rec.stars)} · {rec.best} blocks
          </p>
        )}
      </section>

      {save && found && intro && (
        <Modal label="Family level" onClose={() => setIntro(false)}>
          <span className="inline-block rounded-lg bg-[#00a6a6] px-2 py-0.5 text-xs font-extrabold uppercase text-white">Family Island</span>
          <h1 className="mt-2 text-3xl font-extrabold text-[#1d2a36]">{found.lv.name}</h1>
          <p className="mt-1 font-bold text-[#6b7a88]">
            Built by {who?.avatarEmoji} {mine ? "you" : who?.name}
          </p>
          {mine ? (
            <p className="mt-3 rounded-2xl bg-[#fff6e5] p-3 font-bold text-[#9a6b00]">
              This is your level! Test it as much as you like. Your family plays it from Family Island.
            </p>
          ) : (
            <ul className="mt-3 space-y-1 font-bold text-[#1d2a36]">
              <li>★ Get Nano to the flag</li>
              <li>
                ★ Use {found.lv.par} blocks or fewer ({who?.name}&apos;s score)
              </li>
            </ul>
          )}
          <button type="button" onClick={() => setIntro(false)} className="mt-4 w-full rounded-2xl bg-[#00a6a6] py-3 text-xl font-extrabold text-white shadow-[0_4px_0_#007a7a]">
            Let&apos;s go!
          </button>
        </Modal>
      )}

      {save && found && won && (
        <Modal label="Level finished">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-[#1d2a36]">{mine ? "Your level works!" : "You did it!"}</h2>
            {!mine && (
              <div className="mt-2 flex justify-center gap-2 text-6xl">
                {[true, won.blocks <= found.lv.par].map((ok, i) => (
                  <span key={i} className="botopia-star" style={{ color: ok ? "#ffb020" : "#d5dde5", animationDelay: `${i * 0.25}s` }} aria-hidden>
                    ★
                  </span>
                ))}
              </div>
            )}
            <p className="mt-2 font-bold text-[#1d2a36]">
              You used {won.blocks} blocks.{" "}
              {!mine &&
                (won.blocks < found.lv.par
                  ? `That's fewer than ${who?.name}'s ${found.lv.par}! Tell them!`
                  : won.blocks === found.lv.par
                    ? `Same as ${who?.name}!`
                    : `${who?.name} used ${found.lv.par}. Can you find a shorter way?`)}
            </p>
          </div>
          {won.rewards.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {won.rewards.map((r, i) => (
                <span key={i} className="rounded-xl bg-[#f0ebff] px-3 py-1 text-sm font-extrabold text-[#5530c4]">
                  {r.kind === "badge" ? `Badge: ${r.text}` : r.text}
                </span>
              ))}
            </div>
          )}
          <StopHere save={save} onStop={() => setRecap(true)} />
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Link href="/botopia#family" className={nextClass(playedEnough(save))}>
              Family Island
            </Link>
            <button
              type="button"
              onClick={() => {
                setWon(null);
                stop();
              }}
              className="rounded-2xl bg-white py-3 text-lg font-extrabold text-[#1d2a36] shadow ring-2 ring-[#e3e9ef]"
            >
              Try fewer blocks
            </button>
          </div>
        </Modal>
      )}
      {recap && save && <Recap save={save} onClose={() => setRecap(false)} />}
    </div>
  );
}
