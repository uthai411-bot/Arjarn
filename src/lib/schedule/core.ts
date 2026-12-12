// Family Schedule (the play ⇄ learn loop, docs/botopia-platform-plan.md section 2): the pure rules.
// No browser APIs and only relative imports, so scripts/verify-schedule.mjs runs this file in Node.
//
// A parent sets, per child, a list of blocks for weekdays and for weekends (play N minutes, learn
// N School levels or N minutes), a daily maximum and a bedtime. The engine (engine.ts) keeps one small
// "day" record per child per day: seconds used in each block, the levels counted in each learn block,
// total active seconds, bonus seconds used and which learn rewards were claimed. Two devices merge
// their day records by taking the larger number per block (never adding), so nothing is counted twice.

export type BlockKind = "play" | "learn";
export interface Block {
  kind: BlockKind;
  /** play: minutes; learn: levels or minutes (see `by`). */
  n: number;
  /** learn blocks only; default "levels". */
  by?: "levels" | "minutes";
}

export interface DayPlan {
  blocks: Block[];
  /** Most minutes in the app per day (play + learn); 0 = no limit. */
  max: number;
  /** "HH:MM" (24h) or "" for none. From then until WAKE_HOUR the app says good night. */
  bedtime: string;
}

export interface ScheduleRules {
  v: 1;
  enabled: boolean;
  weekday: DayPlan;
  weekend: DayPlan;
  /** School subjects (school/types Family ids) whose levels count in learn blocks; [] = every subject. */
  subjects: string[];
  /** Botopia coding levels (levels, practice, arenas, team and family levels) also count as learning. */
  botopia: boolean;
  preset?: PresetId;
}

/** Set by a parent from the parent area (never by the child's device): today's extras and pause. */
export interface ScheduleControl {
  /** The day `extra` and `homework` apply to (local YYYY-MM-DD). */
  date: string;
  /** Extra minutes granted today ("+15 min"). */
  extra: number;
  /** "Real homework done" ticks today: each one counts as the next unfinished learn block. */
  homework: number;
  /** "Pause now": nothing playable until the parent resumes. */
  paused: boolean;
  /** When the parent last changed this (ms). */
  at: number;
}

export interface DayState {
  date: string;
  /** Active seconds counted in each block (play blocks, and learn blocks measured in minutes). */
  used: number[];
  /** Level ids counted in each learn block ("school:g3-math/t2", "botopia:level:12"). */
  done: string[][];
  /** All active seconds today (play + learn + bonus), for the daily maximum. */
  total: number;
  /** Bonus ("+15 min") seconds used today. */
  extra: number;
  /** Learn blocks whose reward (Bits, Smart Streak) was already given. */
  claimed: number[];
}

export type Kind = "off" | "play" | "learn" | "bonus" | "done" | "bedtime" | "max" | "paused";

export interface Stop {
  kind: BlockKind | "bed";
  /** English label ("15 min", "2 levels", "20:30"); the UI words it from n/unit in the child's language. */
  label: string;
  n?: number;
  unit?: "min" | "level";
  state: "done" | "now" | "next";
}

export interface Status {
  kind: Kind;
  /** The current block (or -1 when no block applies). */
  index: number;
  /** play/bonus: seconds left before the next change; learn by minutes: seconds still to learn. */
  left: number;
  /** learn blocks: progress. */
  learn?: { got: number; need: number; by: "levels" | "minutes" };
  /** What comes when a play/bonus block runs out. */
  next: Kind;
  weekend: boolean;
  train: Stop[];
  /** Learn blocks that are finished but whose reward is not claimed yet. */
  unclaimed: number[];
  /** Set by the engine while a level is being finished after time ran out (max +3 minutes). */
  grace?: boolean;
}

/** Bedtime lasts until this hour in the morning. */
export const WAKE_HOUR = 6;
/** No input for this long = not active (time stops counting). */
export const IDLE_MS = 3 * 60_000;
/** A level in progress may run this long after time is up. */
export const GRACE_MS = 3 * 60_000;
/** After a level is finished during the grace time, the win screen stays this long. */
export const AFTER_WIN_MS = 4_000;
export const WARN_AT = [300, 60] as const;
/** Fixed bonus for every finished learn block, and the streak that earns the Smart Streak badge. */
export const SMART_BITS = 20;
export const STREAK_DAYS = 3;
export const SMART_BADGE = "smart-streak";
export const MAX_BLOCKS = 12;

// ------------------------------------------------------------------ dates

const pad = (n: number) => String(n).padStart(2, "0");
/** Local calendar day, YYYY-MM-DD (bedtime and "today" follow the device's clock, not UTC). */
export const localDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const isWeekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;
export function daysBefore(date: string, back: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return localDate(new Date(y, m - 1, d - back, 12));
}

function minutesOf(hhmm: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm ?? "");
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h < 24 && min < 60 ? h * 60 + min : null;
}

/** Seconds until bedtime starts (Infinity if none or already past), and whether it is bedtime now. */
export function bedtimeInfo(bedtime: string, now: Date): { locked: boolean; until: number } {
  const bed = minutesOf(bedtime);
  if (bed === null) return { locked: false, until: Infinity };
  const nowMin = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  if (nowMin >= bed || nowMin < WAKE_HOUR * 60) return { locked: true, until: 0 };
  return { locked: false, until: Math.round((bed - nowMin) * 60) };
}

// ------------------------------------------------------------------ rules: presets, defaults, cleaning

export type PresetId = "little" | "middle" | "big";
const P = (n: number): Block => ({ kind: "play", n });
const L = (n: number, by: "levels" | "minutes" = "levels"): Block => ({ kind: "learn", n, by });

export const PRESETS: Record<PresetId, { th: string; en: string; ages: string; weekday: DayPlan; weekend: DayPlan }> = {
  little: {
    th: "เด็กเล็ก (5–6)",
    en: "Little (5–6)",
    ages: "5–6",
    weekday: { blocks: [P(20), L(1), P(15), L(1)], max: 60, bedtime: "19:30" },
    weekend: { blocks: [P(25), L(1), P(20), L(1), P(15)], max: 90, bedtime: "20:00" },
  },
  middle: {
    th: "วัยกลาง (7–9)",
    en: "Middle (7–9)",
    ages: "7–9",
    weekday: { blocks: [P(30), L(2), P(20), L(2)], max: 90, bedtime: "20:00" },
    weekend: { blocks: [P(30), L(2), P(30), L(2), P(20)], max: 150, bedtime: "20:30" },
  },
  big: {
    th: "วัยโต (10–12)",
    en: "Big (10–12)",
    ages: "10–12",
    weekday: { blocks: [P(30), L(3), P(30), L(2)], max: 120, bedtime: "21:00" },
    weekend: { blocks: [P(40), L(3), P(40), L(3), P(30)], max: 180, bedtime: "21:30" },
  },
};

export const presetForAge = (age: number): PresetId => (age <= 6 ? "little" : age <= 9 ? "middle" : "big");

export function presetRules(id: PresetId, enabled = true): ScheduleRules {
  const p = PRESETS[id];
  return { v: 1, enabled, weekday: structuredCopy(p.weekday), weekend: structuredCopy(p.weekend), subjects: [], botopia: false, preset: id };
}

const structuredCopy = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const int = (v: unknown, lo: number, hi: number, dflt: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : dflt);

function cleanBlock(raw: unknown): Block | null {
  const b = raw as Partial<Block> | null;
  if (!b || typeof b !== "object") return null;
  if (b.kind === "play") return { kind: "play", n: int(b.n, 1, 240, 20) };
  if (b.kind === "learn") {
    const by = b.by === "minutes" ? "minutes" : "levels";
    return { kind: "learn", n: by === "levels" ? int(b.n, 1, 10, 2) : int(b.n, 1, 120, 15), by };
  }
  return null;
}

export function cleanPlan(raw: unknown, fallback: DayPlan): DayPlan {
  const p = raw as Partial<DayPlan> | null;
  if (!p || typeof p !== "object") return structuredCopy(fallback);
  const blocks = (Array.isArray(p.blocks) ? p.blocks : []).map(cleanBlock).filter((b): b is Block => b !== null).slice(0, MAX_BLOCKS);
  return {
    blocks,
    max: int(p.max, 0, 24 * 60, 0),
    bedtime: typeof p.bedtime === "string" && minutesOf(p.bedtime) !== null ? p.bedtime.padStart(5, "0") : "",
  };
}

/** Accepts anything (an old or hand-edited save) and returns valid rules, or null. */
export function cleanRules(raw: unknown): ScheduleRules | null {
  const r = raw as Partial<ScheduleRules> | null;
  if (!r || typeof r !== "object") return null;
  const base = PRESETS.middle;
  return {
    v: 1,
    enabled: r.enabled === true,
    weekday: cleanPlan(r.weekday, base.weekday),
    weekend: cleanPlan(r.weekend, base.weekend),
    subjects: Array.isArray(r.subjects) ? r.subjects.filter((s): s is string => typeof s === "string" && /^[a-z]{2,12}$/.test(s)).slice(0, 12) : [],
    botopia: r.botopia === true,
    ...(r.preset && r.preset in PRESETS ? { preset: r.preset } : {}),
  };
}

export function cleanControl(raw: unknown): ScheduleControl | null {
  const c = raw as Partial<ScheduleControl> | null;
  if (!c || typeof c !== "object") return null;
  return {
    date: typeof c.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(c.date) ? c.date : "",
    extra: int(c.extra, 0, 600, 0),
    homework: int(c.homework, 0, 10, 0),
    paused: c.paused === true,
    at: int(c.at, 0, 8.64e15, 0),
  };
}

/** The old screen-time feature (learn first, then free minutes): the same idea as one learn block + one play block. */
export interface OldScreenTime {
  enabled?: boolean;
  dailyFreeMinutes?: number;
  prerequisites?: { type?: string; requiredCount?: number; durationMinutes?: number }[];
}
export function fromScreenTime(old: OldScreenTime | null | undefined): ScheduleRules | null {
  if (!old || old.enabled !== true) return null;
  const pre = Array.isArray(old.prerequisites) ? old.prerequisites : [];
  const levels = pre.filter((p) => p?.type === "ajarn_mission").reduce((t, p) => t + (p.requiredCount ?? 1), 0);
  const minutes = pre.filter((p) => p?.type === "timed_activity").reduce((t, p) => t + (p.durationMinutes ?? 0), 0);
  const blocks: Block[] = [];
  if (levels > 0) blocks.push(L(Math.min(10, levels)));
  if (minutes > 0) blocks.push(L(Math.min(120, minutes), "minutes"));
  blocks.push(P(int(old.dailyFreeMinutes, 5, 240, 60)));
  const plan: DayPlan = { blocks, max: 0, bedtime: "" };
  return { v: 1, enabled: true, weekday: plan, weekend: structuredCopy(plan), subjects: [], botopia: false };
}

// ------------------------------------------------------------------ the day record

export const emptyDay = (date: string): DayState => ({ date, used: [], done: [], total: 0, extra: 0, claimed: [] });

export function cleanDay(raw: unknown, date: string): DayState {
  const d = raw as Partial<DayState> | null;
  if (!d || typeof d !== "object" || d.date !== date) return emptyDay(date);
  const nums = (a: unknown) => (Array.isArray(a) ? a.slice(0, MAX_BLOCKS).map((x) => (typeof x === "number" && Number.isFinite(x) && x > 0 ? x : 0)) : []);
  return {
    date,
    used: nums(d.used),
    done: Array.isArray(d.done) ? d.done.slice(0, MAX_BLOCKS).map((l) => (Array.isArray(l) ? l.filter((x): x is string => typeof x === "string").slice(0, 50) : [])) : [],
    total: typeof d.total === "number" && d.total > 0 ? d.total : 0,
    extra: typeof d.extra === "number" && d.extra > 0 ? d.extra : 0,
    claimed: Array.isArray(d.claimed) ? [...new Set(d.claimed.filter((x): x is number => Number.isInteger(x) && x >= 0 && x < MAX_BLOCKS))] : [],
  };
}

/**
 * Two copies of the same day (two devices, or this tab and the cloud): the larger number per block,
 * the union of counted levels and claimed rewards. Never adds, so time is never counted twice.
 * A copy for another day is ignored.
 */
export function mergeDays(a: DayState, b: DayState | null | undefined): DayState {
  if (!b || b.date !== a.date) return a;
  const n = Math.max(a.used.length, b.used.length);
  const m = Math.max(a.done.length, b.done.length);
  return {
    date: a.date,
    used: Array.from({ length: n }, (_, i) => Math.max(a.used[i] ?? 0, b.used[i] ?? 0)),
    done: Array.from({ length: m }, (_, i) => [...new Set([...(a.done[i] ?? []), ...(b.done[i] ?? [])])]),
    total: Math.max(a.total, b.total),
    extra: Math.max(a.extra, b.extra),
    claimed: [...new Set([...a.claimed, ...b.claimed])].sort((x, y) => x - y),
  };
}

export const sameDay = (a: DayState, b: DayState) => JSON.stringify(a) === JSON.stringify(b);

// ------------------------------------------------------------------ where the child is

/** none: sign-in and parent pages (never counted, never blocked); school: learning; code: Botopia coding levels; game: the rest of Botopia. */
export type Area = "none" | "school" | "code" | "game" | "other";

export function areaOf(path: string): Area {
  const p = path.split(/[?#]/)[0] || "/";
  if (p === "/" || p === "/parent" || p.startsWith("/parent/")) return "none";
  if (p === "/school" || p.startsWith("/school/")) return "school";
  if (/^\/botopia\/(level|practice|arena|team|play|game)(\/|$)/.test(p)) return "code";
  if (p === "/botopia" || p.startsWith("/botopia/")) return "game";
  return "other";
}

/** Pages where a level, race, case or test may be in progress (time running out there waits for it). */
export function inLevel(path: string): boolean {
  const p = path.split(/[?#]/)[0] || "/";
  if (/^\/school\/[^/]+\/(play|check)\/?$/.test(p)) return true;
  if (p.startsWith("/mission/")) return true;
  return areaOf(p) === "code" || /^\/botopia\/(jobs|build|create)(\/|$)/.test(p);
}

/** Does this status keep the child out of this page? */
export function keepsOut(st: Status, path: string, rules: ScheduleRules | null): boolean {
  const a = areaOf(path);
  if (a === "none" || st.kind === "off" || st.grace) return false;
  switch (st.kind) {
    case "paused":
    case "bedtime":
    case "max":
      return true;
    case "learn":
      return a === "game" || (a === "code" && !rules?.botopia);
    case "done":
      return a === "game" || a === "code";
    default:
      return false;
  }
}

// ------------------------------------------------------------------ the status

export function planFor(rules: ScheduleRules, now: Date): DayPlan {
  return isWeekend(now) ? rules.weekend : rules.weekday;
}

/** Which blocks are finished (homework ticks finish the earliest unfinished learn blocks). */
function finished(plan: DayPlan, day: DayState, homework: number): boolean[] {
  let credits = homework;
  return plan.blocks.map((b, i) => {
    if (b.kind === "play") return (day.used[i] ?? 0) >= b.n * 60;
    const self = b.by === "minutes" ? (day.used[i] ?? 0) >= b.n * 60 : (day.done[i]?.length ?? 0) >= b.n;
    if (self) return true;
    if (credits > 0) {
      credits--;
      return true;
    }
    return false;
  });
}

export const OFF: Status = { kind: "off", index: -1, left: 0, next: "off", weekend: false, train: [], unclaimed: [] };

export function status(rules: ScheduleRules | null, control: ScheduleControl | null, day0: DayState | null, now: Date): Status {
  if (!rules?.enabled) return OFF;
  const date = localDate(now);
  const day = day0 && day0.date === date ? day0 : emptyDay(date);
  const weekend = isWeekend(now);
  const plan = planFor(rules, now);
  const c = control && control.date === date ? control : null;
  const fin = finished(plan, day, c?.homework ?? 0);
  const current = fin.findIndex((f) => !f);
  const bed = bedtimeInfo(plan.bedtime, now);
  const maxLeft = plan.max > 0 ? plan.max * 60 - day.total : Infinity;
  const extraLeft = Math.max(0, (c?.extra ?? 0) * 60 - day.extra);
  const dayOver = bed.locked || maxLeft <= 0;

  const train: Stop[] = plan.blocks.map((b, i) => ({
    kind: b.kind,
    label: b.kind === "play" ? `${b.n} min` : b.by === "minutes" ? `${b.n} min` : `${b.n} level${b.n > 1 ? "s" : ""}`,
    n: b.n,
    unit: b.kind === "play" || b.by === "minutes" ? "min" : "level",
    state: fin[i] ? "done" : i === current && !dayOver ? "now" : "next",
  }));
  train.push({ kind: "bed", label: plan.bedtime || "", state: current < 0 || dayOver ? "now" : "next" });
  const unclaimed = plan.blocks.map((b, i) => (b.kind === "learn" && fin[i] && !day.claimed.includes(i) ? i : -1)).filter((i) => i >= 0);

  const base: Kind = control?.paused ? "paused" : bed.locked ? "bedtime" : maxLeft <= 0 ? "max" : current < 0 ? "done" : plan.blocks[current].kind;
  const out: Status = { kind: base, index: current, left: 0, next: "done", weekend, train, unclaimed };
  if (base !== "paused" && base !== "play" && extraLeft > 0) return { ...out, kind: "bonus", left: Math.ceil(extraLeft), next: base };
  if (base === "play") {
    const blockLeft = plan.blocks[current].n * 60 - (day.used[current] ?? 0);
    const left = Math.min(blockLeft, maxLeft, bed.until);
    let next: Kind;
    if (left === bed.until && bed.until <= blockLeft) next = "bedtime";
    else if (left === maxLeft && maxLeft <= blockLeft) next = "max";
    else {
      const after = fin.findIndex((f, i) => !f && i > current);
      next = after < 0 ? "done" : plan.blocks[after].kind;
    }
    return { ...out, left: Math.max(0, Math.ceil(left)), next };
  }
  if (base === "learn") {
    const b = plan.blocks[current];
    const by = b.by === "minutes" ? "minutes" : "levels";
    const got = by === "minutes" ? Math.floor((day.used[current] ?? 0) / 60) : (day.done[current]?.length ?? 0);
    return { ...out, left: by === "minutes" ? Math.max(0, Math.ceil(b.n * 60 - (day.used[current] ?? 0))) : 0, learn: { got, need: b.n, by }, next: "play" };
  }
  return out;
}

/** True when the child can play Botopia games now. */
export const playable = (k: Kind) => k === "play" || k === "bonus" || k === "off";

// ------------------------------------------------------------------ never cut a level in the middle

export interface Grace {
  start: number;
  /** The status before time ran out (time keeps counting there). */
  st: Status;
  /** When a level was finished during the grace time. */
  doneAt: number | null;
}
export interface Flow {
  grace: Grace | null;
  /** The last status shown outside a grace time. */
  prev: Status | null;
}

/**
 * From the raw status to what the child sees. When time runs out (the new status would keep the child
 * out of this page) on a page where a level may be in progress, the old status carries on until the
 * level is finished (+AFTER_WIN_MS for the win screen), the child leaves the page, or GRACE_MS passed.
 * A parent's pause never waits. `brk` = the break starts now (save, remember where to come back).
 */
export function flow(f: Flow, raw: Status, path: string, rules: ScheduleRules | null, t: number): { eff: Status; flow: Flow; brk: boolean } {
  const out = keepsOut(raw, path, rules);
  if (f.grace) {
    const g = f.grace;
    const over = t - g.start >= GRACE_MS || (g.doneAt !== null && t - g.doneAt >= AFTER_WIN_MS) || !inLevel(path) || raw.kind === "paused" || !out;
    if (!over) return { eff: { ...g.st, grace: true, left: Math.max(0, Math.ceil((g.start + GRACE_MS - t) / 1000)), unclaimed: [] }, flow: f, brk: false };
    return { eff: raw, flow: { grace: null, prev: raw }, brk: out };
  }
  if (f.prev && f.prev.kind !== "off" && !keepsOut(f.prev, path, rules) && out) {
    if (raw.kind !== "paused" && inLevel(path)) {
      const grace = { start: t, st: f.prev, doneAt: null };
      return { eff: { ...f.prev, grace: true, left: Math.ceil(GRACE_MS / 1000), unclaimed: [] }, flow: { grace, prev: f.prev }, brk: false };
    }
    return { eff: raw, flow: { grace: null, prev: raw }, brk: true };
  }
  return { eff: raw, flow: { grace: null, prev: raw }, brk: false };
}

/** Time counts only while the page is visible and the child did something in the last IDLE_MS. */
export const isActive = (visible: boolean, lastInput: number, t: number) => visible && t - lastInput < IDLE_MS;

// ------------------------------------------------------------------ counting time and levels

/** Adds `dt` active seconds to the day for the given status and page. Returns a new day. */
export function addTime(rules: ScheduleRules, day: DayState, st: Status, dt: number, area: Area): DayState {
  if (dt <= 0 || area === "none") return day;
  const d: DayState = { ...day, used: [...day.used] };
  const bump = (i: number) => {
    while (d.used.length <= i) d.used.push(0);
    d.used[i] += dt;
  };
  switch (st.kind) {
    case "play":
      d.total += dt;
      if (area === "game" || area === "code") bump(st.index);
      break;
    case "learn":
      d.total += dt;
      if (st.learn?.by === "minutes" && (area === "school" || (area === "code" && rules.botopia))) bump(st.index);
      break;
    case "bonus":
      d.total += dt;
      if (area !== "school") d.extra += dt;
      break;
    default:
      return day;
  }
  return d;
}

export interface DoneEvent {
  kind: "school" | "botopia";
  /** Unique per level, e.g. "school:g3-math/t2" or "botopia:level:12". */
  id: string;
  /** School: the subject (family). */
  family?: string;
  /** Botopia: a coding level (levels, practice, arenas, team/family levels) rather than a case or a race. */
  coding?: boolean;
}

/** A level was finished: counts it in the current learn block when it qualifies. Returns null if nothing changed. */
export function countDone(rules: ScheduleRules, day: DayState, st: Status, ev: DoneEvent): DayState | null {
  if (st.kind !== "learn" || st.learn?.by !== "levels" || st.index < 0) return null;
  const ok = ev.kind === "school" ? !rules.subjects.length || (!!ev.family && rules.subjects.includes(ev.family)) : ev.coding === true && rules.botopia;
  if (!ok) return null;
  if (day.done[st.index]?.includes(ev.id)) return null;
  const done = day.done.map((l) => [...l]);
  while (done.length <= st.index) done.push([]);
  done[st.index].push(ev.id);
  return { ...day, done };
}

/** Days in a row (ending today, or yesterday if today has none yet) with at least one finished learn block. */
export function streakOf(today: string, dayOn: (date: string) => DayState | null): number {
  const learned = (date: string) => (dayOn(date)?.claimed.length ?? 0) > 0;
  let n = 0;
  let back = learned(today) ? 0 : 1;
  while (n < 60 && learned(daysBefore(today, back))) {
    n++;
    back++;
  }
  return n;
}

/** "23:10" */
export function clock(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(r)}` : `${m}:${pad(r)}`;
}
