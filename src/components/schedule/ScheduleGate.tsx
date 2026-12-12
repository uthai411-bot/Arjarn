"use client";

// Family Schedule, what the child sees (mounted once around every page in the root layout):
// - a small pill at the top (🎮 Play 23:10 / 📚 Learn 1/2 / 🌙 Bedtime) that opens today's plan as a train;
// - gentle warnings 5 and 1 minutes before play time ends;
// - "Brain break!" instead of the Botopia game during a learn block, with a big button straight to
//   the right School level (School, Trophies and the Journey stay open);
// - a celebration with a small fixed bonus when a learn block is done, then back to the exact page;
// - "Good night" at bedtime or the daily maximum (only a parent's +15 min opens it again), and
//   "Pause" when a parent paused from their phone.
// Off (renders the page untouched) unless the child using this device has a schedule switched on.

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { areaOf, clock, keepsOut, type Kind, type Status, type Stop } from "@/lib/schedule/core";
import { claimRewards, getSnap, serverSnap, setPath, start, subscribe, type Claimed, type Snap } from "@/lib/schedule/engine";
import { suggestLevel, type Suggestion } from "@/lib/schedule/suggest";

export default function ScheduleGate({ children }: { children: ReactNode }) {
  const path = usePathname() ?? "/";
  const snap = useSyncExternalStore(subscribe, getSnap, serverSnap);
  const [plan, setPlan] = useState(false);
  const [claimed, setClaimed] = useState<Claimed | null>(null);

  useEffect(() => start(), []);
  useEffect(() => setPath(path), [path]);

  const st = snap.st;
  const on = st.kind !== "off" && areaOf(path) !== "none";
  const blocked = on && keepsOut(st, path, snap.rules);
  const celebrate = on && !st.grace && st.kind !== "paused" && st.unclaimed.some((i) => i < st.index || st.index < 0);
  // the game waits behind the celebration: it loads its save only after the bonus Bits are in it
  const hold = (celebrate || !!claimed) && path.startsWith("/botopia");

  useEffect(() => {
    // the game is put away: stop its music (the module is only loaded if Botopia already was)
    if (blocked && path.startsWith("/botopia"))
      void import("@/lib/botopia/sound").then((m) => m.hush()).catch(() => undefined);
  }, [blocked, path]);

  return (
    <>
      {blocked ? <BlockCard snap={snap} /> : hold ? <main className="min-h-screen flex-1 bg-gradient-to-b from-[#c9b8ff] to-[#ffe0f0]" /> : children}
      {on && <Pill st={st} onClick={() => setPlan((p) => !p)} />}
      {on && plan && <PlanSheet snap={snap} onClose={() => setPlan(false)} />}
      {on && snap.warn && !blocked && <WarnToast secs={snap.warn.secs} next={snap.warn.next} />}
      {(celebrate || claimed) && <Celebration st={st} claimed={claimed} setClaimed={setClaimed} />}
    </>
  );
}

// ------------------------------------------------------------------ pill and plan

function pillText(st: Status): { icon: string; text: string; tone: string } {
  if (st.grace) return { icon: "🏁", text: `Finish up! ${clock(st.left)}`, tone: "bg-[#fff1d6] text-[#8a5a00]" };
  switch (st.kind) {
    case "play":
      return { icon: "🎮", text: `Play ${clock(st.left)}`, tone: st.left <= 60 ? "bg-[#fff1d6] text-[#8a5a00]" : "bg-white text-navy" };
    case "bonus":
      return { icon: "⭐", text: `Bonus ${clock(st.left)}`, tone: "bg-[#fff6c8] text-[#7a5a00]" };
    case "learn":
      return {
        icon: "📚",
        text: st.learn?.by === "minutes" ? `Learn ${clock(st.left)}` : `Learn ${st.learn?.got ?? 0}/${st.learn?.need ?? 0}`,
        tone: "bg-[#e9e4ff] text-[#4b3aa8]",
      };
    case "done":
      return { icon: "🌟", text: "All done today", tone: "bg-[#e6f7ea] text-[#23703a]" };
    case "paused":
      return { icon: "⏸️", text: "Paused", tone: "bg-[#eef2f6] text-navy" };
    default:
      return { icon: "🌙", text: "Good night", tone: "bg-[#1f2a50] text-white" };
  }
}

function Pill({ st, onClick }: { st: Status; onClick: () => void }) {
  const p = pillText(st);
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid="schedule-pill"
      aria-label={`Today's plan: ${p.text}`}
      className={`fixed left-1/2 top-2 z-[75] flex h-10 -translate-x-1/2 items-center gap-1.5 rounded-full px-4 text-sm font-extrabold tabular-nums shadow-lg ring-1 ring-black/5 print:hidden ${p.tone}`}
      style={{ top: "max(0.5rem, env(safe-area-inset-top))" }}
    >
      <span aria-hidden>{p.icon}</span>
      <span>{p.text}</span>
    </button>
  );
}

const STOP_ICON: Record<Stop["kind"], string> = { play: "🎮", learn: "📚", bed: "🌙" };

export function Train({ train }: { train: Stop[] }) {
  return (
    <ol className="flex flex-wrap items-center justify-center gap-1" aria-label="Today's plan">
      {train.map((s, i) => (
        <li key={i} className="flex items-center gap-1">
          {i > 0 && (
            <span aria-hidden className="text-sm font-extrabold text-navy/30">
              →
            </span>
          )}
          <span
            className={`flex min-w-14 flex-col items-center rounded-2xl px-2 py-1 text-center ${
              s.state === "now" ? "bg-white shadow-md ring-4 ring-[#7c4dff]" : s.state === "done" ? "bg-white/50 opacity-60" : "bg-white/80"
            }`}
            aria-label={`${s.kind === "bed" ? "Good night" : s.kind === "play" ? "Play" : "Learn"} ${s.label}${s.state === "done" ? ", done" : s.state === "now" ? ", now" : ""}`}
          >
            <span className="text-2xl" aria-hidden>
              {s.state === "done" ? "✅" : STOP_ICON[s.kind]}
            </span>
            {s.label && <span className="text-[11px] font-bold text-navy/70">{s.label}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

function nowLine(st: Status): string {
  if (st.grace) return "Time's up, but finish what you're doing first!";
  switch (st.kind) {
    case "play":
      return `Play time: ${clock(st.left)} left.`;
    case "bonus":
      return `Bonus time from a grown-up: ${clock(st.left)} left.`;
    case "learn":
      return st.learn?.by === "minutes" ? `Learning time: ${clock(st.left)} to go.` : `Learning: ${st.learn?.got ?? 0} of ${st.learn?.need ?? 0} School levels done.`;
    case "done":
      return "You did everything on today's plan. Amazing!";
    case "paused":
      return "A grown-up paused Botopia for now.";
    default:
      return "Botopia is resting until tomorrow.";
  }
}

function PlanSheet({ snap, onClose }: { snap: Snap; onClose: () => void }) {
  return (
    <div className="fixed inset-x-0 top-14 z-[76] flex justify-center px-3 print:hidden" role="dialog" aria-label="Today's plan">
      <div className="w-full max-w-md rounded-3xl bg-[#f3f0ff] p-4 shadow-2xl ring-1 ring-black/5">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-lg font-extrabold text-navy">Today&apos;s plan {snap.st.weekend ? "(weekend)" : ""}</p>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl font-extrabold text-navy">
            ×
          </button>
        </div>
        <Train train={snap.st.train} />
        <p className="mt-3 text-center text-base font-bold text-navy">{nowLine(snap.st)}</p>
        {snap.st.kind === "learn" && (
          <div className="mt-3 flex justify-center">
            <Link href="/school" onClick={onClose} className="min-h-12 rounded-2xl bg-[#7c4dff] px-6 py-3 text-base font-extrabold text-white shadow">
              📚 Go to School
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function WarnToast({ secs, next }: { secs: number; next: Kind }) {
  const then = next === "learn" ? "Then it's brain-break time 📚" : next === "done" ? "Then today's plan is all done 🌟" : "Then it's good night 🌙";
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-14 z-[74] flex justify-center px-3 print:hidden">
      <div className="botopia-pop rounded-2xl bg-white px-4 py-3 text-center shadow-2xl ring-2 ring-[#ffd166]">
        <p className="text-base font-extrabold text-navy">{secs >= 120 ? `⏰ ${Math.round(secs / 60)} minutes of play left!` : "⏰ 1 minute left! Nano is saving your game."}</p>
        <p className="text-sm font-bold text-navy/70">{then}. You can finish the level you&apos;re on.</p>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ the full-screen cards

function Nano({ face }: { face: string }) {
  return (
    <div className="relative mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-white text-6xl shadow-xl" aria-hidden>
      🤖<span className="absolute -right-1 -top-1 text-4xl">{face}</span>
    </div>
  );
}

function CardShell({ bg, children }: { bg: string; children: ReactNode }) {
  return (
    <main className={`flex min-h-screen flex-1 flex-col items-center justify-center px-4 pb-10 pt-16 ${bg}`} data-testid="schedule-card">
      <div className="botopia-pop flex w-full max-w-lg flex-col gap-4 rounded-[2rem] bg-white/95 p-6 text-center shadow-2xl">{children}</div>
    </main>
  );
}

const small = "flex min-h-12 items-center justify-center rounded-2xl bg-[#eef2f6] px-4 text-base font-extrabold text-navy";

function BlockCard({ snap }: { snap: Snap }) {
  const st = snap.st;
  if (st.kind === "learn") return <LearnCard snap={snap} />;
  if (st.kind === "done")
    return (
      <CardShell bg="bg-gradient-to-b from-[#bfe9ff] to-[#e6f7ea]">
        <Nano face="🌟" />
        <h1 className="text-3xl font-extrabold text-navy">Great day, {snap.name}!</h1>
        <p className="text-lg font-bold text-navy/80">You finished today&apos;s whole plan. The games are resting now, but School is always open if you&apos;re curious.</p>
        <Train train={st.train} />
        <div className="grid gap-2 sm:grid-cols-3">
          <Link href="/school" className={small}>📚 School</Link>
          <Link href="/trophies" className={small}>🏆 Trophies</Link>
          <Link href="/journey" className={small}>🗺️ Journey</Link>
        </div>
      </CardShell>
    );
  if (st.kind === "paused")
    return (
      <CardShell bg="bg-gradient-to-b from-[#dfe7f2] to-[#f5f7fb]">
        <Nano face="⏸️" />
        <h1 className="text-3xl font-extrabold text-navy">Time for a pause</h1>
        <p className="text-lg font-bold text-navy/80">A grown-up paused Botopia for now. Nano saved everything, so it&apos;ll all be here when you come back.</p>
        <Link href="/parent" className="text-sm font-bold text-navy/50 underline">For grown-ups</Link>
      </CardShell>
    );
  // bedtime or the daily maximum
  return (
    <CardShell bg="bg-gradient-to-b from-[#1f2a50] to-[#3b3f8f]">
      <Nano face="😴" />
      <h1 className="text-3xl font-extrabold text-navy">Good night, {snap.name}!</h1>
      <p className="text-lg font-bold text-navy/80">
        {st.kind === "bedtime" ? "It's bedtime. " : "That's all the screen time for today. "}
        Nano saved your game. Sweet dreams, and see you tomorrow! 🌙
      </p>
      <Train train={st.train} />
      <Link href="/parent" className="text-sm font-bold text-navy/50 underline">For grown-ups</Link>
    </CardShell>
  );
}

function LearnCard({ snap }: { snap: Snap }) {
  const st = snap.st;
  const [sug, setSug] = useState<Suggestion | null>(null);
  const subjects = snap.rules?.subjects.join(",") ?? "";
  useEffect(() => {
    if (!snap.childId) return;
    let live = true;
    void suggestLevel(snap.childId, snap.age, subjects ? subjects.split(",") : []).then((s) => live && setSug(s));
    return () => {
      live = false;
    };
  }, [snap.childId, snap.age, subjects]);
  const need = st.learn?.need ?? 0;
  const got = st.learn?.got ?? 0;
  const byMin = st.learn?.by === "minutes";
  const ask = byMin ? `${need} minutes of School` : `${need - got} School level${need - got === 1 ? "" : "s"}`;
  return (
    <CardShell bg="bg-gradient-to-b from-[#c9b8ff] to-[#ffe0f0]">
      <Nano face="⚡" />
      <h1 className="text-3xl font-extrabold text-navy">Brain break!</h1>
      <p className="text-lg font-bold text-navy/80">
        Let&apos;s power up with {ask}. Then play time comes right back, and Nano will be waiting exactly where you left off.
      </p>
      {!byMin && need > 1 && (
        <p className="text-base font-extrabold text-[#4b3aa8]" aria-label={`${got} of ${need} levels done`}>
          {Array.from({ length: need }, (_, i) => (i < got ? "⭐" : "☆")).join(" ")} {got}/{need}
        </p>
      )}
      <Link
        href={sug?.href ?? "/school"}
        className="flex min-h-16 flex-col items-center justify-center rounded-3xl bg-[#7c4dff] px-6 py-3 text-xl font-extrabold text-white shadow-[0_5px_0_#5a35c9] active:translate-y-0.5"
        data-testid="brain-break-go"
      >
        📚 Let&apos;s power up!
        {sug && <span className="mt-1 text-sm font-bold text-white/85">{sug.weak ? "Let's try again: " : "Next: "}{sug.title}</span>}
      </Link>
      {snap.rules?.botopia && (
        <Link href="/botopia/practice" className={small}>
          🤖 Coding levels count too!
        </Link>
      )}
      <Train train={st.train} />
      <div className="grid grid-cols-2 gap-2">
        <Link href="/trophies" className={small}>🏆 Trophies</Link>
        <Link href="/journey" className={small}>🗺️ Journey</Link>
      </div>
    </CardShell>
  );
}

function Celebration({ st, claimed, setClaimed }: { st: Status; claimed: Claimed | null; setClaimed: (c: Claimed | null) => void }) {
  // the bonus is given as soon as the celebration shows (once per learn block)
  useEffect(() => {
    if (!claimed) {
      const c = claimRewards();
      if (c) setClaimed(c);
    }
  }, [claimed, setClaimed]);
  if (!claimed) return null;
  const canPlay = st.kind === "play" || st.kind === "bonus";
  const big = "min-h-16 rounded-3xl bg-[#43c463] text-xl font-extrabold text-white shadow-[0_5px_0_#2c8c45]";
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0d1b2a]/55 p-4" role="dialog" aria-modal="true" aria-label="Learning done">
      <div className="botopia-pop flex w-full max-w-md flex-col gap-3 rounded-[2rem] bg-white p-6 text-center shadow-2xl">
        <div className="text-6xl" aria-hidden>
          🎉🤖🎉
        </div>
        <h2 className="text-3xl font-extrabold text-navy">Brain power: full!</h2>
        <p className="text-lg font-bold text-navy/80">Awesome learning! Here&apos;s your Smart bonus:</p>
        <p className="text-2xl font-extrabold text-[#12a689]" data-testid="smart-bits">◆ +{claimed.bits} Bits</p>
        {claimed.streak >= 2 && <p className="text-lg font-extrabold text-[#e0662b]">🔥 {claimed.streak}-day Smart Streak!</p>}
        {claimed.badge && <p className="text-base font-extrabold text-[#7c4dff]">🏅 New badge: Smart Streak</p>}
        <Train train={st.train} />
        {canPlay ? (
          <>
            <button
              type="button"
              data-testid="celebrate-play"
              onClick={() => {
                // a fresh page load: the game reads the save with the bonus in it
                if (claimed.resume === window.location.pathname + window.location.search + window.location.hash) window.location.reload();
                else window.location.assign(claimed.resume);
              }}
              className={big}
            >
              🎮 Let&apos;s play!
            </button>
            <button type="button" onClick={() => setClaimed(null)} className={small}>
              📚 Keep learning first
            </button>
          </>
        ) : (
          <button type="button" data-testid="celebrate-ok" onClick={() => setClaimed(null)} className={big}>
            Yay! 🌟
          </button>
        )}
      </div>
    </div>
  );
}
