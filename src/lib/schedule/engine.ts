// Family Schedule, browser side: the Session Engine. One instance for the whole app (started by
// ScheduleProvider in the root layout). It works out today's blocks for the child using this device,
// counts active time once a second (only while the page is visible and the child touched something in
// the last 3 minutes), counts finished levels (events.ts), lets a level in progress finish (+3 minutes
// at most), and keeps today's record in localStorage ("ajarn.schedule.<child>.<day>"), which cloud sync
// sends to the child's other devices. Rules and the parent's +15 / pause / homework arrive in the
// child's profile ("schedule", "scheduleControl"), written by the parent area.
//
// Demo mode: the same, with ".demo" keys and no syncing.

import type { Profile } from "@/types";
import { getMode, storageKey } from "@/lib/mode";
import { getActiveProfileId, loadProfiles, saveProfile } from "@/lib/storage";
import { localAccount } from "@/lib/account/client";
import { flush, schedule as syncSoon, subscribeSync, syncVersion } from "@/lib/account/sync";
import {
  GRACE_MS,
  OFF,
  SMART_BADGE,
  SMART_BITS,
  STREAK_DAYS,
  WARN_AT,
  addTime,
  areaOf,
  cleanControl,
  cleanDay,
  cleanRules,
  countDone,
  emptyDay,
  fromScreenTime,
  flow,
  isActive,
  localDate,
  mergeDays,
  playable,
  sameDay,
  status,
  streakOf,
  type DayState,
  type DoneEvent,
  type Grace,
  type Kind,
  type ScheduleControl,
  type ScheduleRules,
  type Status,
} from "./core";
import { DONE_EVENT, setScheduleOn } from "./events";

// ------------------------------------------------------------------ storage

export const dayKey = (childId: string, date: string) => storageKey(`ajarn.schedule.${childId}.${date}`);
/** This device only (never synced): where to return after a learn block. */
const localKey = (childId: string) => storageKey(`ajarn.schedule.local.${childId}`);
/** This tab only (survives reloads): unsaved seconds, the grace time, warnings already shown. */
const tabKey = (childId: string) => storageKey(`ajarn.schedule.tab.${childId}`);

export function readDay(childId: string, date: string): DayState {
  try {
    return cleanDay(JSON.parse(window.localStorage.getItem(dayKey(childId, date)) ?? "null"), date);
  } catch {
    return emptyDay(date);
  }
}

function readJson<T>(store: Storage, k: string): T | null {
  try {
    return JSON.parse(store.getItem(k) ?? "null") as T | null;
  } catch {
    return null;
  }
}

/** Rules for a profile: its own, else the old screen-time rules turned into a schedule, else none. */
export function rulesOf(p: Profile | null | undefined): ScheduleRules | null {
  if (!p) return null;
  return cleanRules(p.schedule) ?? fromScreenTime(p.screenTime);
}
export const controlOf = (p: Profile | null | undefined): ScheduleControl | null => cleanControl(p?.scheduleControl);

// ------------------------------------------------------------------ parent side (parent area, My settings)

function writeProfile(profileId: string, patch: Partial<Profile>) {
  const p = loadProfiles().find((x) => x.id === profileId);
  if (!p) return;
  saveProfile({ ...p, ...patch });
  // real mode: send it now, so the child's devices get it at their next pull (within about a minute)
  if (getMode() === "real") syncSoon(300);
}

export function saveRules(profileId: string, rules: ScheduleRules) {
  writeProfile(profileId, { schedule: cleanRules(rules) ?? undefined });
}

/** +15 min, homework done, pause/resume: today's extras for one child. */
export function changeControl(profileId: string, f: (c: ScheduleControl) => void) {
  const p = loadProfiles().find((x) => x.id === profileId);
  const today = localDate(new Date());
  const old = controlOf(p);
  const c: ScheduleControl = old && old.date === today ? { ...old } : { date: today, extra: 0, homework: 0, paused: old?.paused ?? false, at: 0 };
  f(c);
  c.at = Date.now();
  writeProfile(profileId, { scheduleControl: c });
}

/** Today's status of one child, for the parent's view (from the child's synced day record). */
export function childStatus(p: Profile): { st: Status; day: DayState } {
  const today = localDate(new Date());
  const day = readDay(p.id, today);
  return { st: status(rulesOf(p), controlOf(p), day, new Date()), day };
}

// ------------------------------------------------------------------ the engine

export interface Warn {
  at: number;
  secs: number;
  next: Kind;
}
export interface Snap {
  childId: string | null;
  name: string;
  /** The child's language: the schedule pill and cards follow it. */
  lang: "th" | "en";
  age: number;
  rules: ScheduleRules | null;
  st: Status;
  warn: Warn | null;
  path: string;
}

const EMPTY: Snap = { childId: null, name: "", lang: "th", age: 10, rules: null, st: OFF, warn: null, path: "/" };
let snap: Snap = EMPTY;
const listeners = new Set<() => void>();
export const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
export const getSnap = () => snap;
export const serverSnap = () => EMPTY;

interface TabState {
  day?: DayState;
  grace?: Grace | null;
  warned?: string[];
}

let started = false;
let path = "/";
let childId: string | null = null;
let profile: Profile | null = null;
let rules: ScheduleRules | null = null;
let control: ScheduleControl | null = null;
let day: DayState = emptyDay("");
let grace: Grace | null = null;
let prev: Status | null = null;
let eff: Status = OFF;
let warned = new Set<string>();
let warn: Warn | null = null;
let lastTick = 0;
let lastInput = 0;
let lastLoad = 0;
let lastLocal = 0;
let lastTab = 0;
let dirty = true;
const now = () => Date.now();

/** Who is using this device: the signed-in child (real mode) or the picked profile (demo mode). */
function whoIsPlaying(): string | null {
  if (getMode() === "demo") return getActiveProfileId();
  const me = localAccount();
  return me?.role === "child" ? me.user.id : null;
}

function load() {
  lastLoad = now();
  dirty = false;
  const id = whoIsPlaying();
  const today = localDate(new Date(now()));
  if (id !== childId) {
    childId = id;
    grace = null;
    prev = null;
    warned = new Set();
    day = emptyDay(today);
    if (id) {
      const tab = readJson<TabState>(window.sessionStorage, tabKey(id));
      day = mergeDays(cleanDay(tab?.day, today), readDay(id, today));
      grace = tab?.grace && now() - tab.grace.start < GRACE_MS ? tab.grace : null;
      warned = new Set(tab?.warned ?? []);
    }
  }
  profile = id ? (loadProfiles().find((p) => p.id === id) ?? null) : null;
  rules = rulesOf(profile);
  control = controlOf(profile);
  setScheduleOn(!!rules?.enabled);
  if (id) day = mergeDays(day.date === today ? day : emptyDay(today), readDay(id, today));
}

/** Writes today's record (merged with whatever another device sent meanwhile). */
function saveDay() {
  if (!childId || !day.date) return;
  lastLocal = now();
  const stored = readDay(childId, day.date);
  day = mergeDays(day, stored);
  if (!sameDay(day, stored)) {
    try {
      window.localStorage.setItem(dayKey(childId, day.date), JSON.stringify(day));
    } catch {
      /* storage full: today's time stays in this tab */
    }
  }
}

function saveTab() {
  if (!childId) return;
  lastTab = now();
  try {
    window.sessionStorage.setItem(tabKey(childId), JSON.stringify({ day, grace, warned: [...warned].slice(-20) } satisfies TabState));
  } catch {
    /* ignore */
  }
}

function fullPath() {
  return window.location.pathname + window.location.search + window.location.hash;
}

/** Time is up on this page: remember where to come back to, and save everything now. */
function onBreak(next: Status) {
  if (!childId) return;
  const a = areaOf(path);
  if ((next.kind === "learn" || next.kind === "done") && (a === "game" || a === "code")) {
    try {
      window.localStorage.setItem(localKey(childId), JSON.stringify({ resume: fullPath(), at: now() }));
    } catch {
      /* ignore */
    }
  }
  saveDay();
  saveTab();
  if (getMode() === "real") void flush();
}

function withGrace(raw: Status, t: number): Status {
  const r = flow({ grace, prev }, raw, path, rules, t);
  const changed = r.flow.grace !== grace;
  grace = r.flow.grace;
  prev = r.flow.prev;
  if (r.brk) onBreak(raw);
  if (changed) saveTab();
  return r.eff;
}

function warnings(st: Status, t: number) {
  if (warn && t - warn.at > 10_000) warn = null;
  if (st.grace || (st.kind !== "play" && st.kind !== "bonus") || playable(st.next)) return;
  for (const secs of WARN_AT) {
    const k = `${day.date}:${st.kind}:${st.index}:${secs}`;
    if (st.left <= secs && st.left > secs - 30 && !warned.has(k)) {
      warned.add(k);
      warn = { at: t, secs, next: st.next };
      saveTab();
    }
  }
}

function publish() {
  const next: Snap = { childId, name: profile?.name ?? "", lang: profile?.language === "en" ? "en" : "th", age: profile?.age ?? 10, rules, st: eff, warn, path };
  if (JSON.stringify(next) === JSON.stringify(snap)) return;
  snap = next;
  listeners.forEach((l) => l());
}

export function tick() {
  const t = now();
  const dt = lastTick ? Math.min(2, Math.max(0, (t - lastTick) / 1000)) : 0;
  lastTick = t;
  if (dirty || t - lastLoad > 5000) load();
  if (!childId || !rules?.enabled) {
    eff = OFF;
    grace = null;
    prev = null;
    warn = null;
    publish();
    return;
  }
  const today = localDate(new Date(t));
  if (day.date !== today) {
    saveDay();
    day = readDay(childId, today);
  }
  const before = eff;
  eff = withGrace(status(rules, control, day, new Date(t)), t);
  const active = isActive(document.visibilityState === "visible", lastInput, t);
  if (active && dt > 0) day = addTime(rules, day, eff, dt, areaOf(path));
  warnings(eff, t);
  if (before.kind !== eff.kind || before.index !== eff.index || t - lastLocal > 30_000) saveDay();
  if (t - lastTab > 5000) saveTab();
  publish();
}

function onDone(e: Event) {
  const ev = (e as CustomEvent<DoneEvent>).detail;
  if (!ev || !childId || !rules?.enabled) return;
  if (grace) {
    grace.doneAt = now();
    saveTab();
  }
  const counted = countDone(rules, day, eff, ev);
  if (counted) {
    day = counted;
    saveDay();
    saveTab();
    tick();
  }
}

export function setPath(p: string) {
  path = p;
  if (started) tick();
}

export function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  lastInput = now();
  const input = () => {
    lastInput = now();
  };
  for (const ev of ["pointerdown", "keydown", "touchstart", "wheel", "pointermove"]) window.addEventListener(ev, input, { passive: true, capture: true });
  window.addEventListener(DONE_EVENT, onDone);
  const leave = () => {
    if (!childId) return;
    saveDay();
    saveTab();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") leave();
    else {
      lastInput = now();
      dirty = true;
      lastTick = now(); // time while hidden never counts
      tick();
    }
  });
  window.addEventListener("pagehide", leave);
  // another device (or the parent) changed something: read it again
  let v = syncVersion();
  subscribeSync(() => {
    if (syncVersion() !== v) {
      v = syncVersion();
      dirty = true;
    }
  });
  window.addEventListener("storage", () => {
    dirty = true;
  });
  window.setInterval(tick, 1000);
  tick();
}

/** Reload rules now (e.g. after the child's own settings changed on this device). */
export function refresh() {
  dirty = true;
  if (started) tick();
}

// ------------------------------------------------------------------ rewards

export interface Claimed {
  blocks: number;
  bits: number;
  streak: number;
  badge: boolean;
  resume: string;
}

/**
 * The child tapped "Let's play!" (or "Keep learning") on the celebration: gives the fixed bonus for
 * each finished learn block (Bits, and the Smart Streak badge on a streak), once per block.
 */
export function claimRewards(): Claimed | null {
  if (!childId || !eff.unclaimed.length) return null;
  const n = eff.unclaimed.length;
  day = { ...day, claimed: [...new Set([...day.claimed, ...eff.unclaimed])].sort((a, b) => a - b) };
  saveDay();
  saveTab();
  const id = childId;
  const streak = streakOf(day.date, (d) => (d === day.date ? day : readDay(id, d)));
  const bits = SMART_BITS * n;
  let badge = false;
  // the Botopia save: only Bits and the badge change, everything else is written back as it was
  try {
    const k = storageKey(`ajarn.botopia.v1.${id}`);
    const s = (JSON.parse(window.localStorage.getItem(k) ?? "null") ?? {}) as { bits?: number; badges?: string[] };
    s.bits = (typeof s.bits === "number" ? s.bits : 0) + bits;
    if (streak >= STREAK_DAYS) {
      const list = Array.isArray(s.badges) ? s.badges : [];
      if (!list.includes(SMART_BADGE)) {
        s.badges = [...list, SMART_BADGE];
        badge = true;
      }
    }
    window.localStorage.setItem(k, JSON.stringify(s));
  } catch {
    /* storage blocked: no bonus this time */
  }
  const local = readJson<{ resume?: string }>(window.localStorage, localKey(id));
  tick();
  return { blocks: n, bits, streak, badge, resume: typeof local?.resume === "string" && local.resume.startsWith("/") ? local.resume : "/botopia" };
}
