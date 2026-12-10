"use client";

// Shared Botopia UI: save hook, HUD, reward toasts, touch controls, break reminder, modal.

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  type BotopiaSave,
  type Reward,
  ISLAND_MAX_STARS,
  SESSION_BREAK_MS,
  islandStars,
  loadSave,
  rankOf,
  writeSave,
} from "@/lib/botopia/save";

/** Loads the save after mount; `update` mutates a copy, persists it and returns its result. */
export function useBotopiaSave() {
  const [save, setSave] = useState<BotopiaSave | null>(null);
  const ref = useRef<BotopiaSave | null>(null);
  useEffect(() => {
    // localStorage only exists in the browser, so the save loads after mount.
    const s = loadSave();
    ref.current = s;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSave(s);
  }, []);
  const update = useCallback(<T,>(fn: (s: BotopiaSave) => T): T | undefined => {
    if (!ref.current) return undefined;
    const copy = structuredClone(ref.current);
    const out = fn(copy);
    ref.current = copy;
    writeSave(copy);
    setSave(copy);
    return out;
  }, []);
  return { save, update };
}

/** Counts play time while the tab is visible (for the gentle 20-minute break reminder). */
export function usePlayClock(update: ReturnType<typeof useBotopiaSave>["update"]) {
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") update((s) => (s.minutesToday.ms += 15000));
    }, 15000);
    return () => window.clearInterval(id);
  }, [update]);
}

export function Hud({ save, children }: { save: BotopiaSave; children?: ReactNode }) {
  const r = rankOf(save.xp);
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-2 p-2 sm:p-3">
      <div className="pointer-events-auto flex items-center gap-2 rounded-2xl bg-white/92 px-3 py-2 shadow-lg">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#7c4dff] text-lg font-extrabold text-white">
          {r.level}
        </div>
        <div className="min-w-[128px]">
          <div className="text-sm font-extrabold leading-tight text-[#1d2a36]">{r.title}</div>
          <div className="mt-1 h-2.5 w-32 overflow-hidden rounded-full bg-[#e6e0ff]" aria-label={`XP ${save.xp}`}>
            <div className="h-full rounded-full bg-gradient-to-r from-[#7c4dff] to-[#b36bff]" style={{ width: `${Math.round(r.pct * 100)}%` }} />
          </div>
          <div className="mt-0.5 text-[11px] font-bold text-[#6b7a88]">
            {save.xp} XP{r.next ? ` · ${r.next.xp - save.xp} to ${r.next.title}` : " · max rank"}
          </div>
        </div>
      </div>
      {children}
      <div className="pointer-events-auto flex items-center gap-2">
        <Stat color="#ffb020" label="Stars" value={`${islandStars(save)}/${ISLAND_MAX_STARS}`} icon="★" />
        <Stat color="#2ec4a0" label="Bits" value={save.bits.toLocaleString("en-US")} icon="◆" />
      </div>
    </div>
  );
}

function Stat({ color, label, value, icon }: { color: string; label: string; value: string; icon: string }) {
  return (
    <div className="flex items-center gap-1.5 rounded-2xl bg-white/92 px-3 py-2 shadow-lg" aria-label={`${label}: ${value}`}>
      <span className="text-xl font-extrabold" style={{ color }} aria-hidden>
        {icon}
      </span>
      <span className="text-lg font-extrabold tabular-nums text-[#1d2a36]">{value}</span>
    </div>
  );
}

const TOAST_COLOR: Record<Reward["kind"], string> = {
  xp: "#7c4dff",
  bits: "#2ec4a0",
  badge: "#ff8a1f",
  rank: "#e5383b",
  quest: "#43a047",
  star: "#ffb020",
};
const TOAST_TAG: Record<Reward["kind"], string> = {
  xp: "XP",
  bits: "Bits",
  badge: "New badge",
  rank: "Rank up!",
  quest: "Quest",
  star: "Nice!",
};

/** Rewards slide in one after another on the right. Rank-ups get a big banner. */
export function RewardToasts({ rewards }: { rewards: Reward[] }) {
  const [shown, setShown] = useState<Array<Reward & { id: number }>>([]);
  const seen = useRef(0);
  useEffect(() => {
    const fresh = rewards.slice(seen.current);
    seen.current = rewards.length;
    fresh.forEach((r, i) => {
      const id = Math.random();
      window.setTimeout(() => setShown((s) => [...s, { ...r, id }]), i * 350);
      window.setTimeout(() => setShown((s) => s.filter((x) => x.id !== id)), i * 350 + 3200);
    });
  }, [rewards]);
  const rank = shown.find((r) => r.kind === "rank");
  return (
    <>
      <div className="pointer-events-none absolute right-2 top-20 z-[60] flex w-64 flex-col items-end gap-2 sm:right-3" aria-live="polite">
        {shown
          .filter((r) => r.kind !== "rank")
          .map((r) => (
            <div key={r.id} className="botopia-toast flex items-center gap-2 rounded-2xl bg-white px-3 py-2 shadow-xl">
              <span className="rounded-lg px-2 py-0.5 text-xs font-extrabold text-white" style={{ background: TOAST_COLOR[r.kind] }}>
                {TOAST_TAG[r.kind]}
              </span>
              <span className="text-sm font-extrabold text-[#1d2a36]">{r.text}</span>
            </div>
          ))}
      </div>
      {rank && (
        <div className="pointer-events-none absolute inset-x-0 top-[12%] z-[60] flex justify-center" aria-live="assertive">
          <div className="botopia-pop rounded-3xl bg-gradient-to-r from-[#7c4dff] to-[#ff5ca8] px-8 py-5 text-center text-white shadow-2xl">
            <div className="text-sm font-extrabold uppercase">Rank up!</div>
            <div className="text-3xl font-extrabold">{rank.text}</div>
          </div>
        </div>
      )}
    </>
  );
}

/** On-screen joystick and jump button for tablets and phones. */
export function TouchControls({ onMove, onJump, jumpRight = 16 }: { onMove: (x: number, y: number) => void; onJump: (down: boolean) => void; jumpRight?: number }) {
  const [coarse, setCoarse] = useState(false);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const id = useRef<number | null>(null);
  const origin = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCoarse(mq.matches);
    const f = () => setCoarse(mq.matches);
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);
  if (!coarse) return null;
  const R = 46;
  const move = (cx: number, cy: number) => {
    let dx = cx - origin.current.x,
      dy = cy - origin.current.y;
    const l = Math.hypot(dx, dy);
    if (l > R) {
      dx = (dx / l) * R;
      dy = (dy / l) * R;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / R, -dy / R);
  };
  const end = () => {
    id.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };
  return (
    <>
      <div
        className="absolute bottom-6 left-6 z-30 h-32 w-32 touch-none rounded-full border-4 border-white/70 bg-black/20"
        aria-label="Move"
        onPointerDown={(e) => {
          id.current = e.pointerId;
          const r = e.currentTarget.getBoundingClientRect();
          origin.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => e.pointerId === id.current && move(e.clientX, e.clientY)}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <div
          className="absolute left-1/2 top-1/2 h-14 w-14 rounded-full bg-white/90 shadow-lg"
          style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
        />
      </div>
      <button
        type="button"
        aria-label="Jump"
        className="absolute bottom-8 z-30 h-20 w-20 touch-none rounded-full border-4 border-white/80 bg-[#ff8a1f]/90 text-lg font-extrabold text-white shadow-xl active:scale-95"
        style={{ right: jumpRight }}
        onPointerDown={() => onJump(true)}
        onPointerUp={() => onJump(false)}
        onPointerCancel={() => onJump(false)}
        onPointerLeave={() => onJump(false)}
      >
        Jump
      </button>
    </>
  );
}

/** After 20 minutes of play today, a friendly (never blocking) break suggestion. */
export function BreakReminder({ save }: { save: BotopiaSave }) {
  const [dismissedAt, setDismissedAt] = useState(0);
  const ms = save.minutesToday.ms;
  if (ms < SESSION_BREAK_MS || ms - dismissedAt < SESSION_BREAK_MS / 2) return null;
  return (
    <div className="absolute inset-x-0 bottom-28 z-40 flex justify-center px-3">
      <div className="flex max-w-md items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-2xl">
        <p className="text-sm font-bold text-[#1d2a36]">
          You&apos;ve built for {Math.round(ms / 60000)} minutes today. Great stopping point! Stretch, drink some water, and Nano
          will be here when you come back.
        </p>
        <a href="/journey" className="shrink-0 rounded-xl bg-[#43a047] px-3 py-2 text-sm font-extrabold text-white">
          Take a break
        </a>
        <button type="button" className="shrink-0 rounded-xl px-2 py-2 text-sm font-extrabold text-[#6b7a88]" onClick={() => setDismissedAt(ms)}>
          Later
        </button>
      </div>
    </div>
  );
}

export function Modal({ children, onClose, wide, label }: { children: ReactNode; onClose?: () => void; wide?: boolean; label: string }) {
  useEffect(() => {
    if (!onClose) return;
    const f = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [onClose]);
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#0d1b2a]/55 p-3" role="dialog" aria-modal="true" aria-label={label}>
      <div className={`botopia-pop relative max-h-full w-full overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-6 ${wide ? "max-w-3xl" : "max-w-lg"}`}>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#eef2f6] text-xl font-extrabold text-[#1d2a36]"
          >
            ×
          </button>
        )}
        {children}
      </div>
    </div>
  );
}

export function StarRow({ n, size = 22 }: { n: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${n} of 3 stars`}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{ fontSize: size, color: i < n ? "#ffb020" : "#d5dde5" }} aria-hidden>
          ★
        </span>
      ))}
    </span>
  );
}
