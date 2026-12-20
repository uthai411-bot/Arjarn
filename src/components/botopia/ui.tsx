"use client";

// Shared Botopia UI: save hook, HUD, reward toasts, touch controls, break reminder, modal.

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import {
  type BotopiaSave,
  type Reward,
  MAX_STARS,
  motivationOf,
  addPlayTime,
  todayKey,
  totalStars,
  loadSave,
  rankOf,
  saveKey,
  writeSave,
} from "@/lib/botopia/save";
import { useFullLevels } from "./useFullLevels";
import { type Lang, tx, useGameLang } from "@/lib/botopia/lang";
import { scheduleOn } from "@/lib/schedule/events";
import { avatarPowers } from "@/lib/botopia/powers";
import { COACH_EVENT, type CoachLine, coach } from "@/lib/botopia/voice";
import { CAM_MODES, getCamMode, nextCamMode, onCamMode } from "@/lib/botopia/camera";
import { getArena } from "@/lib/botopia/arena";
import type { Theme } from "@/lib/botopia/levels";
import {
  type MusicId,
  type SfxName,
  type TalkMode,
  getSoundPrefs,
  installAudioUnlock,
  onSoundPrefs,
  setScene,
  setSoundPrefs,
  setTired,
  sfx,
} from "@/lib/botopia/sound";

/**
 * Picks this screen's music and ambience, starts audio on the first tap, gives every button a
 * soft click, and lets the music fade once the 20-minute break time is reached.
 */
export function useSoundScene(music: MusicId | null, theme: Theme | "hub", night: boolean, save: BotopiaSave | null) {
  useEffect(() => {
    installAudioUnlock();
    setScene(music, theme, night);
  }, [music, theme, night]);
  const tired = save ? playedEnough(save) : false;
  useEffect(() => setTired(tired), [tired]);
  useEffect(() => {
    const f = (e: PointerEvent) => {
      const el = e.target instanceof Element ? e.target.closest("button, a") : null;
      if (el && !el.hasAttribute("data-nosound")) sfx("tap");
    };
    window.addEventListener("pointerdown", f);
    return () => window.removeEventListener("pointerdown", f);
  }, []);
}

// Phones (small screens, portrait or landscape) get a compact layout: fewer buttons on top of the world.
const COMPACT_MQ = "(max-width: 639px), (max-height: 499px)";
function onCompact(f: () => void) {
  const mq = window.matchMedia(COMPACT_MQ);
  mq.addEventListener("change", f);
  return () => mq.removeEventListener("change", f);
}
/** True on a phone-sized screen (see COMPACT_MQ). */
export function useCompact(): boolean {
  return useSyncExternalStore(onCompact, () => window.matchMedia(COMPACT_MQ).matches, () => false);
}

const prefsSnapshot = () => getSoundPrefs();
const serverPrefs = { sfx: true, music: true, talk: "chirps" as TalkMode };
const TALK: Record<TalkMode, { icon: string; th: string; name: string; next: TalkMode }> = {
  chirps: { icon: "🤖", th: "นาโนส่งเสียงร้อง", name: "Nano chirps", next: "words" },
  words: { icon: "🗣️", th: "นาโนพูดได้", name: "Nano talks", next: "off" },
  off: { icon: "🤐", th: "นาโนเงียบอยู่", name: "Nano is quiet", next: "chirps" },
};
const CAM_TH: Record<string, { name: string; hint: string }> = {
  follow: { name: "ตามหลัง", hint: "กล้องตามอยู่ข้างหลังเธอ" },
  close: { name: "ใกล้", hint: "อยู่ใกล้ๆ เหนือไหล่" },
  far: { name: "ไกล", hint: "เห็นทั้งสถานที่เลย" },
  top: { name: "มุมสูง", hint: "มองจากฟ้า เหมาะกับการนับช่อง" },
  free: { name: "อิสระ", hint: "ลากเพื่อมองไปทางไหนก็ได้ กล้องจะอยู่ตรงนั้น" },
};

const TAG_TH: Record<string, string> = { Tutorial: "สอน", Practice: "ฝึกซ้อม", Twist: "พลิกแพลง", Debug: "แก้บั๊ก", Boss: "บอส" };
/** A level's tag (Tutorial, Practice, Twist, Debug, Boss) in the game language. */
export const tagLabel = (lang: Lang, tag: string): string => tx(lang, TAG_TH[tag] ?? tag, tag);

/** "Grade 4" / "ชั้น 4" ("Uni Year 1" / "ปีมหาวิทยาลัย 1") by the game language. */
export function gradeLabel(lang: Lang, g: string): string {
  return g.startsWith("Y") ? tx(lang, `มหาวิทยาลัย ปี ${g.slice(1)}`, `Uni Year ${g.slice(1)}`) : tx(lang, `ชั้น ${g.slice(1)}`, `Grade ${g.slice(1)}`);
}
const camSnapshot = () => getCamMode();

/** Switches in the top bar: sound effects, music, how Nano talks, and the camera view. */
export function SoundToggles({ compact = false }: { compact?: boolean }) {
  const lang = useGameLang();
  const p = useSyncExternalStore(onSoundPrefs, prefsSnapshot, () => serverPrefs);
  const [gear, setGear] = useState(false);
  const cam = useSyncExternalStore(onCamMode, camSnapshot, () => "follow" as const);
  const [tip, setTip] = useState<{ text: string; n: number } | null>(null);
  useEffect(() => {
    if (!tip) return;
    const id = window.setTimeout(() => setTip(null), 1800);
    return () => window.clearTimeout(id);
  }, [tip]);
  const btn = "flex h-11 w-11 items-center justify-center rounded-2xl bg-white/92 text-xl shadow-lg";
  const camInfo = CAM_MODES.find((m) => m.id === cam) ?? CAM_MODES[0];
  const talk = TALK[p.talk];
  const camName = (m: (typeof CAM_MODES)[number]) => tx(lang, CAM_TH[m.id].name, m.name);
  const camHint = (m: (typeof CAM_MODES)[number]) => tx(lang, CAM_TH[m.id].hint, m.hint);
  const talkName = (t: (typeof TALK)[TalkMode]) => tx(lang, t.th, t.name);
  return (
    <div className="relative flex gap-1.5">
      {tip && (
        <div key={tip.n} role="status" className="absolute right-0 top-13 z-40 whitespace-nowrap rounded-xl bg-[#1d2a36] px-3 py-2 text-sm font-extrabold text-white shadow-xl">
          {tip.text}
        </div>
      )}
      <button
        type="button"
        aria-label={tx(lang, `กล้อง: มุม${camName(camInfo)} (แตะเพื่อเปลี่ยนมุม หรือกดปุ่ม V)`, `Camera: ${camName(camInfo)} view (tap for the next view, or press V)`)}
        onClick={() => {
          const next = nextCamMode();
          const m = CAM_MODES.find((c) => c.id === next) ?? CAM_MODES[0];
          setTip({ text: tx(lang, `${m.icon} มุม${camName(m)} · ${camHint(m)}`, `${m.icon} ${camName(m)} view · ${camHint(m)}`), n: Date.now() });
        }}
        className={btn}
      >
        <span aria-hidden>{camInfo.icon}</span>
      </button>
      {compact && (
        <button type="button" aria-label={tx(lang, "ตั้งค่าเสียง", "Sound settings")} aria-expanded={gear} onClick={() => setGear((g) => !g)} className={btn}>
          <span aria-hidden>⚙️</span>
        </button>
      )}
      {(!compact || gear) && (
        <div className={compact ? "absolute right-0 top-13 z-40 flex gap-1.5 rounded-2xl bg-[#1d2a36]/85 p-1.5 shadow-xl" : "contents"}>
      <button
        type="button"
        aria-label={tx(lang, `${talkName(talk)} (แตะเพื่อเปลี่ยน)`, `${talkName(talk)} (tap to change)`)}
        onClick={() => {
          setSoundPrefs({ talk: talk.next });
          const n = TALK[talk.next];
          setTip({ text: `${n.icon} ${talkName(n)}`, n: Date.now() });
        }}
        className={btn}
      >
        <span aria-hidden>{talk.icon}</span>
      </button>
      <button
        type="button"
        data-nosound
        aria-pressed={p.sfx}
        aria-label={p.sfx ? tx(lang, "เสียงเอฟเฟกต์เปิดอยู่ (แตะเพื่อปิด)", "Sound effects on (tap to turn off)") : tx(lang, "เสียงเอฟเฟกต์ปิดอยู่ (แตะเพื่อเปิด)", "Sound effects off (tap to turn on)")}
        onClick={() => setSoundPrefs({ sfx: !p.sfx })}
        className={btn}
      >
        <span aria-hidden>{p.sfx ? "🔊" : "🔇"}</span>
      </button>
      <button
        type="button"
        data-nosound
        aria-pressed={p.music}
        aria-label={p.music ? tx(lang, "เพลงเปิดอยู่ (แตะเพื่อปิด)", "Music on (tap to turn off)") : tx(lang, "เพลงปิดอยู่ (แตะเพื่อเปิด)", "Music off (tap to turn on)")}
        onClick={() => setSoundPrefs({ music: !p.music })}
        className={`${btn} relative`}
      >
        <span aria-hidden className={p.music ? "" : "opacity-35"}>
          🎵
        </span>
        {!p.music && <span aria-hidden className="absolute h-0.5 w-7 rotate-45 rounded bg-[#e5383b]" />}
      </button>
        </div>
      )}
    </div>
  );
}

const REWARD_SFX: Record<Reward["kind"], SfxName> = { xp: "xp", bits: "bits", badge: "badge", rank: "rank", quest: "quest", star: "star", power: "rank" };

/** Loads the save after mount; `update` mutates a copy, persists it and returns its result. */
export function useBotopiaSave() {
  const [save, setSave] = useState<BotopiaSave | null>(null);
  const ref = useRef<BotopiaSave | null>(null);
  // the key this save came from: every write goes back to exactly this key
  const keyRef = useRef("");
  useEffect(() => {
    // localStorage only exists in the browser, so the save loads after mount.
    const s = loadSave();
    keyRef.current = saveKey();
    ref.current = s;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSave(s);
  }, []);
  const update = useCallback(<T,>(fn: (s: BotopiaSave) => T): T | undefined => {
    if (!ref.current) return undefined;
    const copy = structuredClone(ref.current);
    const out = fn(copy);
    if (!writeSave(copy, keyRef.current)) {
      // demo mode or the active child changed under this page: reload with the right save
      ref.current = null;
      window.location.reload();
      return undefined;
    }
    ref.current = copy;
    setSave(copy);
    return out;
  }, []);
  return { save, update };
}

/** Counts play time while the tab is visible (for the gentle 20-minute break reminder). */
export function usePlayClock(update: ReturnType<typeof useBotopiaSave>["update"]) {
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") update((s) => addPlayTime(s, 15000));
    }, 15000);
    return () => window.clearInterval(id);
  }, [update]);
}

export function Hud({ save, children }: { save: BotopiaSave; children?: ReactNode }) {
  const r = rankOf(save.xp);
  const compact = useCompact();
  const lang = useGameLang();
  if (compact)
    return (
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-1.5 p-2 pl-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))] pt-[max(0.5rem,env(safe-area-inset-top))]">
        <div className="pointer-events-auto flex items-center gap-1.5">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[3px] border-white bg-[#7c4dff] text-lg font-extrabold text-white shadow-lg"
            aria-label={`${r.title}, ${save.xp} XP`}
            title={r.title}
          >
            {r.level}
          </div>
          <div className="flex h-11 items-center gap-2 rounded-2xl bg-white/92 px-3 text-base font-extrabold tabular-nums text-[#1d2a36] shadow-lg" aria-label={tx(lang, `ดาว ${totalStars(save)} บิต ${save.bits}`, `Stars ${totalStars(save)}, Bits ${save.bits}`)}>
            <span>
              <span className="text-[#ffb020]">★</span>
              {totalStars(save)}
            </span>
            <span>
              <span className="text-[#2ec4a0]">◆</span>
              {save.bits.toLocaleString("en-US")}
            </span>
          </div>
        </div>
        <div className="pointer-events-auto">
          <SoundToggles compact />
        </div>
        {children}
        <CoachBubble />
      </div>
    );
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
            {save.xp} XP{r.next ? tx(lang, ` · อีก ${r.next.xp - save.xp} ถึง ${r.next.title}`, ` · ${r.next.xp - save.xp} to ${r.next.title}`) : tx(lang, " · ระดับสูงสุดแล้ว", " · max rank")}
          </div>
        </div>
      </div>
      {children}
      <CoachBubble />
      <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
        <SoundToggles />
        <Stat color="#ffb020" label={tx(lang, "ดาว", "Stars")} value={`${totalStars(save)}/${MAX_STARS}`} icon="★" />
        <Stat color="#2ec4a0" label={tx(lang, "บิต", "Bits")} value={save.bits.toLocaleString("en-US")} icon="◆" />
      </div>
    </div>
  );
}

/** Nano's little speech bubble at big moments (voice.ts decides when; it fades by itself). */
export function CoachBubble() {
  const [line, setLine] = useState<(CoachLine & { n: number }) | null>(null);
  useEffect(() => {
    const f = (e: Event) => setLine({ ...(e as CustomEvent<CoachLine>).detail, n: Date.now() });
    window.addEventListener(COACH_EVENT, f);
    return () => window.removeEventListener(COACH_EVENT, f);
  }, []);
  useEffect(() => {
    if (!line) return;
    const id = window.setTimeout(() => setLine(null), 3200);
    return () => window.clearTimeout(id);
  }, [line]);
  if (!line) return null;
  return (
    <div key={line.n} role="status" className="pointer-events-none absolute inset-x-0 top-24 z-40 flex justify-center px-3 sm:top-20">
      <div className="botopia-pop flex items-center gap-2 rounded-3xl border-4 border-white bg-[#fff8e1] px-4 py-2 shadow-xl">
        <span className="text-3xl" aria-hidden>
          🤖
        </span>
        <span className="text-lg font-extrabold text-[#1d2a36]">{line.text}</span>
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
  power: "#d6457a",
};
const TOAST_TAG: Record<Reward["kind"], { th: string; en: string }> = {
  xp: { th: "XP", en: "XP" },
  bits: { th: "บิต", en: "Bits" },
  badge: { th: "เหรียญตรา ใหม่", en: "New badge" },
  rank: { th: "เลื่อนระดับ!", en: "Rank up!" },
  quest: { th: "ภารกิจ", en: "Quest" },
  star: { th: "เยี่ยม!", en: "Nice!" },
  power: { th: "พลังเพิ่ม!", en: "Power up!" },
};

/** Rewards slide in one after another on the right. Rank-ups get a big banner. */
export function RewardToasts({ rewards }: { rewards: Reward[] }) {
  const lang = useGameLang();
  const [shown, setShown] = useState<Array<Reward & { id: number }>>([]);
  const seen = useRef(0);
  useEffect(() => {
    const fresh = rewards.slice(seen.current);
    seen.current = rewards.length;
    fresh.forEach((r, i) => {
      const id = Math.random();
      window.setTimeout(() => {
        sfx(REWARD_SFX[r.kind]);
        setShown((s) => [...s, { ...r, id }]);
        if (r.kind === "power") {
          // the 3D avatar picks up its new power straight away
          window.dispatchEvent(new Event("botopia-powers"));
          coach("power", r.text);
        } else if (r.kind === "rank") coach("rank", r.text);
        else if (r.kind === "badge") coach("badge", r.text);
      }, i * 350);
      window.setTimeout(() => setShown((s) => s.filter((x) => x.id !== id)), i * 350 + 3200);
    });
  }, [rewards]);
  const rank = shown.find((r) => r.kind === "rank");
  const power = shown.find((r) => r.kind === "power");
  return (
    <>
      <div className="pointer-events-none absolute right-2 top-20 z-[60] flex w-64 flex-col items-end gap-2 sm:right-3" aria-live="polite">
        {shown
          .filter((r) => r.kind !== "rank" && r.kind !== "power")
          .map((r) => (
            <div key={r.id} className="botopia-toast flex items-center gap-2 rounded-2xl bg-white px-3 py-2 shadow-xl">
              <span className="rounded-lg px-2 py-0.5 text-xs font-extrabold text-white" style={{ background: TOAST_COLOR[r.kind] }}>
                {tx(lang, TOAST_TAG[r.kind].th, TOAST_TAG[r.kind].en)}
              </span>
              <span className="text-sm font-extrabold text-[#1d2a36]">{r.text}</span>
            </div>
          ))}
      </div>
      {power && !rank && (
        <div className="pointer-events-none absolute inset-x-0 top-[12%] z-[60] flex justify-center" aria-live="assertive">
          <div className="botopia-pop rounded-3xl bg-gradient-to-r from-[#d6457a] to-[#ffb020] px-8 py-5 text-center text-white shadow-2xl">
            <div className="text-sm font-extrabold uppercase">{tx(lang, "พลังเพิ่ม! โค้ดของเธอทำให้แข็งแกร่งขึ้น", "Power up! Your code made you stronger")}</div>
            <div className="text-3xl font-extrabold">{power.text}</div>
          </div>
        </div>
      )}
      {rank && (
        <div className="pointer-events-none absolute inset-x-0 top-[12%] z-[60] flex justify-center" aria-live="assertive">
          <div className="botopia-pop rounded-3xl bg-gradient-to-r from-[#7c4dff] to-[#ff5ca8] px-8 py-5 text-center text-white shadow-2xl">
            <div className="text-sm font-extrabold uppercase">{tx(lang, "เลื่อนระดับ!", "Rank up!")}</div>
            <div className="text-3xl font-extrabold">{rank.text}</div>
          </div>
        </div>
      )}
    </>
  );
}

/** A button held down by one or more fingers: on while any finger is on it, off when the last lets go.
 *  Each finger is tracked by its own pointer id and captured, so sliding off the button or pressing
 *  another control with a second finger never leaves it stuck on (or lets it go too early). */
function HoldButton({ onChange, className, style, label, children }: { onChange: (down: boolean) => void; className: string; style?: CSSProperties; label: string; children: ReactNode }) {
  const fingers = useRef(new Set<number>());
  const cb = useRef(onChange);
  useEffect(() => {
    cb.current = onChange;
  });
  useEffect(
    () => () => {
      if (fingers.current.size) cb.current(false);
      fingers.current.clear();
    },
    [],
  );
  const up = (e: ReactPointerEvent) => {
    if (!fingers.current.delete(e.pointerId)) return;
    if (!fingers.current.size) onChange(false);
  };
  return (
    <button
      type="button"
      aria-label={label}
      className={`${className} touch-none select-none`}
      style={{ ...style, WebkitTouchCallout: "none", WebkitUserSelect: "none" }}
      onPointerDown={(e) => {
        e.preventDefault();
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // capture can be refused (e.g. the finger already lifted): the control still works without it
        }
        fingers.current.add(e.pointerId);
        if (fingers.current.size === 1) onChange(true);
      }}
      onPointerUp={up}
      onPointerCancel={up}
      onLostPointerCapture={up}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  );
}

/** On-screen joystick and jump button for tablets and phones. Every control owns its own finger, so
 *  two fingers work: move with one thumb while the other jumps or turns the camera. */
export function TouchControls({
  onMove,
  onJump,
  onDash,
  jumpRight = 16,
}: {
  onMove: (x: number, y: number) => void;
  onJump: (down: boolean) => void;
  /** shown once the child has the Dash power (powers.ts) */
  onDash?: (down: boolean) => void;
  jumpRight?: number;
}) {
  const lang = useGameLang();
  const [coarse, setCoarse] = useState(false);
  // phones: smaller, see-through controls so they cover less of the world
  const small = useCompact();
  const [canDash] = useState(() => {
    try {
      return avatarPowers(loadSave().levels).dash > 0;
    } catch {
      return false;
    }
  });
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  /** the stick's base follows the thumb when it drifts past the rim, so a child never runs out of stick */
  const [baseOff, setBaseOff] = useState({ x: 0, y: 0 });
  const home = useRef({ x: 0, y: 0 });
  /** the one finger that owns the joystick (other fingers on it are ignored) */
  const id = useRef<number | null>(null);
  const origin = useRef({ x: 0, y: 0 });
  const moveCb = useRef(onMove);
  useEffect(() => {
    moveCb.current = onMove;
  });
  useEffect(() => {
    // any touch screen, also a laptop with one (its main pointer is the mouse)
    const mq = window.matchMedia("(any-pointer: coarse)");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCoarse(mq.matches);
    const f = () => setCoarse(mq.matches);
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);
  // leaving the page (or the app) while a thumb is on the stick: stop, don't keep running
  useEffect(() => {
    const stop = () => {
      if (id.current === null) return;
      id.current = null;
      setKnob({ x: 0, y: 0 });
      setBaseOff({ x: 0, y: 0 });
      moveCb.current(0, 0);
    };
    const vis = () => document.hidden && stop();
    window.addEventListener("blur", stop);
    document.addEventListener("visibilitychange", vis);
    return () => {
      window.removeEventListener("blur", stop);
      document.removeEventListener("visibilitychange", vis);
      if (id.current !== null) moveCb.current(0, 0);
    };
  }, []);
  if (!coarse) return null;
  // big, thumb-sized controls, like a console pad
  const BASE = small ? 132 : 184;
  const JUMP = small ? 84 : 116;
  const DASH = small ? 62 : 84;
  const R = Math.round(BASE * 0.34);
  const move = (cx: number, cy: number) => {
    let dx = cx - origin.current.x,
      dy = cy - origin.current.y;
    let l = Math.hypot(dx, dy);
    if (l > R * 1.1) {
      // drag the base along with the thumb
      const pull = l - R * 1.1;
      // the stick follows the thumb, but never off the screen and never past the middle (the Jump button and the menu live on the right)
      const pad = BASE / 2 + 12;
      const nx = Math.min(Math.max(origin.current.x + (dx / l) * pull, pad), Math.max(pad, window.innerWidth * 0.45));
      const ny = Math.min(Math.max(origin.current.y + (dy / l) * pull, pad), Math.max(pad, window.innerHeight - pad));
      origin.current = { x: nx, y: ny };
      setBaseOff({ x: origin.current.x - home.current.x, y: origin.current.y - home.current.y });
      dx = cx - origin.current.x;
      dy = cy - origin.current.y;
      l = Math.hypot(dx, dy);
    }
    if (l > R) {
      dx = (dx / l) * R;
      dy = (dy / l) * R;
    }
    setKnob({ x: dx, y: dy });
    // dead zone (so a resting thumb's jitter doesn't move or turn the avatar), then full speed quickly:
    // a child's thumb doesn't need to reach the rim. The direction is exactly where the knob points.
    const m = Math.min(1, Math.max(0, (Math.min(l, R) / R - 0.1) / 0.4));
    if (m === 0) return onMove(0, 0);
    onMove((dx / Math.min(l, R)) * m, (-dy / Math.min(l, R)) * m);
  };
  const end = (e: ReactPointerEvent) => {
    if (e.pointerId !== id.current) return;
    id.current = null;
    setKnob({ x: 0, y: 0 });
    setBaseOff({ x: 0, y: 0 });
    onMove(0, 0);
  };
  return (
    <>
      <div
        className="absolute z-30 touch-none select-none rounded-full border-[3px] border-white/60 bg-black/30 shadow-lg"
        style={{ WebkitTouchCallout: "none", WebkitUserSelect: "none", width: BASE, height: BASE, left: `calc(${small ? 16 : 28}px + env(safe-area-inset-left))`, bottom: `calc(${small ? 16 : 72}px + env(safe-area-inset-bottom))`, transform: `translate(${baseOff.x}px, ${baseOff.y}px)` }}
        aria-label={tx(lang, "เคลื่อนที่", "Move")}
        onPointerDown={(e) => {
          e.preventDefault();
          // a second finger landing on the stick must not take it over
          if (id.current !== null) return;
          id.current = e.pointerId;
          const r = e.currentTarget.getBoundingClientRect();
          origin.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
          home.current = { x: origin.current.x - baseOff.x, y: origin.current.y - baseOff.y };
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // capture can be refused (e.g. the finger already lifted): the control still works without it
          }
          move(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => e.pointerId === id.current && move(e.clientX, e.clientY)}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
        onContextMenu={(e) => e.preventDefault()}
      >
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 rounded-full border-2 border-white bg-white/80 shadow-lg"
          style={{ width: BASE * 0.42, height: BASE * 0.42, transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
        />
      </div>
      <HoldButton
        label={tx(lang, "กระโดด", "Jump")}
        onChange={onJump}
        className="absolute z-30 rounded-full border-[3px] border-white/70 bg-black/35 font-extrabold uppercase tracking-wide text-white shadow-xl active:scale-95 active:bg-[#ff8a1f]/90"
        style={{ right: `calc(${jumpRight + (small ? 4 : 16)}px + env(safe-area-inset-right))`, bottom: `calc(${small ? 20 : 36}px + env(safe-area-inset-bottom))`, width: JUMP, height: JUMP, fontSize: small ? 15 : 20 }}
      >
        {tx(lang, "กระโดด", "Jump")}
      </HoldButton>
      {onDash && canDash && (
        <HoldButton
          label={tx(lang, "พุ่ง", "Dash")}
          onChange={onDash}
          className="absolute z-30 rounded-full border-[3px] border-white/70 bg-black/35 font-extrabold uppercase text-white shadow-xl active:scale-95 active:bg-[#d6457a]/90"
          style={{ right: `calc(${jumpRight + (small ? 4 : 16) + JUMP + 10}px + env(safe-area-inset-right))`, bottom: `calc(${small ? 30 : 56}px + env(safe-area-inset-bottom))`, width: DASH, height: DASH, fontSize: small ? 11 : 14 }}
        >
          ⚡ {tx(lang, "พุ่ง", "Dash")}
        </HoldButton>
      )}
    </>
  );
}

/** The gentle 20-minute stopping point. Quiet while a Family Schedule is on: then the schedule is the one timer. */
export const breakMs = (save: BotopiaSave) => {
  const m = motivationOf(save).breakMin;
  return m > 0 ? m * 60000 : Infinity;
};
export const playedEnough = (save: BotopiaSave) => !scheduleOn() && save.minutesToday.ms >= breakMs(save);

/** In the plaza only (never in the middle of a level): after 20 minutes, a friendly break suggestion. */
export function BreakReminder({ save }: { save: BotopiaSave }) {
  const lang = useGameLang();
  const [dismissedAt, setDismissedAt] = useState(0);
  const [recap, setRecap] = useState(false);
  const ms = save.minutesToday.ms;
  if (recap) return <Recap save={save} onClose={() => setRecap(false)} />;
  const limit = breakMs(save);
  if (scheduleOn() || ms < limit || ms - dismissedAt < limit / 2) return null;
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-28 z-40 flex justify-center px-3">
      <div className="pointer-events-auto flex max-w-md flex-col gap-2 rounded-2xl bg-white px-4 py-3 shadow-2xl sm:flex-row sm:items-center sm:gap-3">
        <p className="text-sm font-bold text-[#1d2a36]">
          {tx(
            lang,
            `วันนี้เธอสร้างมา ${Math.round(ms / 60000)} นาทีแล้ว หยุดตรงนี้กำลังดีเลย! ยืดเส้นยืดสาย ดื่มน้ำหน่อย แล้วนาโนจะรอเธออยู่นะ`,
            `You've built for ${Math.round(ms / 60000)} minutes today. Great stopping point! Stretch, drink some water, and Nano will be here when you come back.`,
          )}
        </p>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={() => setRecap(true)} className="min-h-11 flex-1 rounded-xl bg-[#43a047] px-3 text-sm font-extrabold text-white">
            {tx(lang, "พักก่อน", "Take a break")}
          </button>
          <button type="button" className="min-h-11 rounded-xl px-3 text-sm font-extrabold text-[#6b7a88]" onClick={() => setDismissedAt(ms)}>
            {tx(lang, "ไว้ก่อน", "Later")}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * The end of a session, like the last page of a chapter: what you did and learned today.
 * Shown when the child picks "Stop here" (on every win screen) or "Take a break".
 */
export function Recap({ save, onClose }: { save: BotopiaSave; onClose?: () => void }) {
  const lang = useGameLang();
  const day = save.log?.[todayKey()] ?? { ms: 0, levels: [], arenas: [], stars: 0, made: 0 };
  const mins = Math.max(1, Math.round(save.minutesToday.ms / 60000));
  const levels = useFullLevels(day.levels);
  const learned = [...new Set(levels.map((l) => l.learn))].slice(-4);
  const arenas = day.arenas.map((id) => getArena(id)).filter((a) => a !== null);
  return (
    <Modal label={tx(lang, "วันนี้ใน Botopia", "Today in Botopia")} onClose={onClose}>
      <div className="text-center">
        <div className="text-5xl" aria-hidden>
          🌙
        </div>
        <h2 className="mt-1 text-3xl font-extrabold text-[#1d2a36]">{tx(lang, "เล่นได้เยี่ยมเลย!", "Great session!")}</h2>
        <p className="font-bold text-[#6b7a88]">{tx(lang, `วันนี้เธอทำอะไรไปบ้างใน ${mins} นาที`, `Here's what you did today in ${mins} minute${mins > 1 ? "s" : ""}.`)}</p>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        {[
          [tx(lang, "ด่าน", "Levels"), levels.length],
          [tx(lang, "ดาวใหม่", "New stars"), day.stars],
          [tx(lang, "สนามประลอง", "Arenas"), arenas.length],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-[#eef2f6] p-2">
            <div className="text-2xl font-extrabold text-[#1d2a36]">{v}</div>
            <div className="text-xs font-bold text-[#6b7a88]">{k}</div>
          </div>
        ))}
      </div>
      {learned.length > 0 ? (
        <div className="mt-3 rounded-2xl bg-[#e7f7ea] p-3">
          <div className="text-sm font-extrabold uppercase text-[#2c8c45]">{tx(lang, "สิ่งที่เธอได้เรียนรู้", "What you learned")}</div>
          <ul className="mt-1 space-y-1 text-sm font-bold text-[#1d2a36]">
            {learned.map((t) => (
              <li key={t}>💡 {t}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-3 rounded-2xl bg-[#eef9ff] p-3 text-sm font-bold text-[#0b5f86]">{tx(lang, "วันนี้เธอสำรวจ Botopia นักสร้างทุกคนเริ่มจากการมองไปรอบๆ นี่แหละ!", "You explored Botopia today. Every builder starts by looking around!")}</p>
      )}
      {day.made > 0 && <p className="mt-2 text-sm font-extrabold text-[#ff7a45]">{tx(lang, `🛠 เธอสร้าง ${day.made} ด่านให้ครอบครัวแล้ว!`, `🛠 You built ${day.made} level${day.made > 1 ? "s" : ""} for your family!`)}</p>}
      <p className="mt-3 text-sm font-bold text-[#6b7a88]">{tx(lang, "ลองเล่าให้คนที่บ้านฟังสักเรื่องที่เธอได้เรียนรู้นะ นาโนจะเก็บความก้าวหน้าของเธอไว้ให้", "Tell someone at home one thing you learned. Nano will keep your progress safe.")}</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <a href="/journey" className="rounded-2xl bg-[#43c463] py-3 text-center text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45]">
          {tx(lang, "แล้วเจอกัน 👋", "Bye for now 👋")}
        </a>
        {onClose && (
          <button type="button" onClick={onClose} className="rounded-2xl bg-white py-3 text-lg font-extrabold text-[#1d2a36] shadow ring-2 ring-[#e3e9ef]">
            {tx(lang, "กลับ", "Back")}
          </button>
        )}
      </div>
    </Modal>
  );
}

/**
 * "Stop here" for win screens: always offered next to "Next". After 20 minutes it becomes the
 * main button, so the game itself suggests a natural ending instead of an endless "play again".
 */
export function StopHere({ save, onStop }: { save: BotopiaSave; onStop: () => void }) {
  const lang = useGameLang();
  const tired = playedEnough(save);
  return (
    <>
      {tired && (
        <p className="mt-3 rounded-2xl bg-[#fff6e5] p-3 text-sm font-bold text-[#9a6b00]">
          {tx(lang, `วันนี้เธอเล่นมา ${Math.round(save.minutesToday.ms / 60000)} นาทีแล้ว หยุดตรงนี้กำลังดีเลย!`, `You've played ${Math.round(save.minutesToday.ms / 60000)} minutes today. This is a perfect place to stop!`)}
        </p>
      )}
      <button
        type="button"
        onClick={onStop}
        className={
          tired
            ? "mt-2 w-full rounded-2xl bg-[#43c463] py-3 text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45]"
            : "mt-2 w-full rounded-2xl bg-[#eef2f6] py-2.5 font-extrabold text-[#1d2a36]"
        }
      >
        {tx(lang, "หยุดแค่นี้ 🌙", "Stop here 🌙")}
      </button>
    </>
  );
}

export function Modal({ children, onClose, wide, label }: { children: ReactNode; onClose?: () => void; wide?: boolean; label: string }) {
  const lang = useGameLang();
  useEffect(() => sfx("open"), []);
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
            aria-label={tx(lang, "ปิด", "Close")}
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
  const lang = useGameLang();
  return (
    <span className="inline-flex gap-0.5" aria-label={tx(lang, `${n} จาก 3 ดาว`, `${n} of 3 stars`)}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{ fontSize: size, color: i < n ? "#ffb020" : "#d5dde5" }} aria-hidden>
          ★
        </span>
      ))}
    </span>
  );
}

/** "Next" is the main button, until 20 minutes have passed: then "Stop here" is. */
export const nextClass = (tired: boolean) =>
  tired
    ? "rounded-2xl bg-white py-3 text-center text-lg font-extrabold text-[#1d2a36] shadow ring-2 ring-[#e3e9ef]"
    : "rounded-2xl bg-[#43c463] py-3 text-center text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45]";
