// Botopia — progress, rewards and the shop. Stored per child profile in localStorage.
//
// Engagement rules (see docs/botopia-design.html, "Roblox analysis"):
//   - every action gives visible progress: XP bar, rank titles, Bits, stars, badges
//   - rewards are earned by playing and learning, never bought, never random (no loot boxes)
//   - the daily quest is a bonus only: missing a day costs nothing (no streak loss, no FOMO timers)
//   - there is always a clear next goal on screen

import { ALL_LEVELS, ISLANDS, islandOf } from "./world";
import { ARENAS } from "./arena";
import { CHIPS, type Chip } from "./chips";
import { storageKey } from "@/lib/mode";
import { getActiveProfileId } from "@/lib/storage";

export interface Look {
  skin: string;
  hair: string;
  shirt: string;
  pants: string;
  hat: string;
  nano: string;
  eyes: string;
}

export interface LevelRecord {
  done: boolean;
  stars: number; // best of: [reached flag, within par, AI card right]
  flag: boolean;
  parStar: boolean;
  quizStar: boolean;
  /** code levels: fewest blocks used; labs: best accuracy in % */
  bestBlocks: number | null;
  lostGear: boolean;
}

/** Best result in one Arena. */
export interface ArenaRecord {
  done: boolean;
  rivalStar: boolean;
  mysteryStar: boolean;
  stars: number;
  /** least energy used */
  best: number | null;
}

export interface BotopiaSave {
  v: 1;
  xp: number;
  bits: number;
  levels: Record<number, LevelRecord>;
  arena: Record<number, ArenaRecord>;
  badges: string[];
  owned: string[];
  look: Look;
  skyBest: number | null; // seconds
  skyGear: boolean;
  daily: { date: string; done: boolean };
  minutesToday: { date: string; ms: number };
}

export const DEFAULT_LOOK: Look = {
  skin: "#f1c27d",
  hair: "#3b2a20",
  shirt: "#ff8a1f",
  pants: "#2f5fb8",
  hat: "helmet",
  nano: "#d8e4ef",
  eyes: "#26e6ff",
};

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function fresh(): BotopiaSave {
  return {
    v: 1,
    xp: 0,
    bits: 0,
    levels: {},
    arena: {},
    badges: [],
    owned: ["hat-helmet", "hat-none"],
    look: { ...DEFAULT_LOOK },
    skyBest: null,
    skyGear: false,
    daily: { date: today(), done: false },
    minutesToday: { date: today(), ms: 0 },
  };
}

const key = () => storageKey(`ajarn.botopia.v1.${getActiveProfileId() ?? "guest"}`);

export function loadSave(): BotopiaSave {
  if (typeof window === "undefined") return fresh();
  try {
    const raw = window.localStorage.getItem(key());
    const s = raw ? ({ ...fresh(), ...JSON.parse(raw) } as BotopiaSave) : fresh();
    if (s.daily.date !== today()) s.daily = { date: today(), done: false };
    if (s.minutesToday.date !== today()) s.minutesToday = { date: today(), ms: 0 };
    return s;
  } catch {
    return fresh();
  }
}

export function writeSave(s: BotopiaSave): void {
  try {
    window.localStorage.setItem(key(), JSON.stringify(s));
  } catch {
    /* storage full or blocked: progress stays for this visit only */
  }
}

// ---------- ranks

export const RANKS = [
  { xp: 0, title: "Rookie Builder" },
  { xp: 120, title: "Junior Tinkerer" },
  { xp: 280, title: "Bot Mechanic" },
  { xp: 480, title: "Circuit Crafter" },
  { xp: 720, title: "Code Captain" },
  { xp: 1000, title: "Sensor Scout" },
  { xp: 1350, title: "Data Detective" },
  { xp: 1750, title: "Robot Engineer" },
  { xp: 2200, title: "AI Trainer" },
  { xp: 2750, title: "Systems Architect" },
  { xp: 3400, title: "Chief Inventor" },
  { xp: 4200, title: "Master Inventor" },
];

export function rankOf(xp: number) {
  let i = 0;
  while (i + 1 < RANKS.length && xp >= RANKS[i + 1].xp) i++;
  const cur = RANKS[i];
  const next = RANKS[i + 1] ?? null;
  const pct = next ? (xp - cur.xp) / (next.xp - cur.xp) : 1;
  return { level: i + 1, title: cur.title, next, pct };
}

// ---------- badges

export const BADGES: Array<{ id: string; name: string; how: string; color: string }> = [
  { id: "first-steps", name: "First Steps", how: "Finish your first level", color: "#5fc24a" },
  { id: "turn-master", name: "Turn Master", how: "Finish Sprout Isle level 2", color: "#3d6fe0" },
  { id: "gear-getter", name: "Gear Getter", how: "Finish Sprout Isle level 3", color: "#f5b80f" },
  { id: "bug-buster", name: "Bug Buster", how: "Fix the bug in Sprout Isle level 4", color: "#e5383b" },
  ...ISLANDS.map((i) => ({ id: i.badge.id, name: i.badge.name, how: `Beat the boss of ${i.name}`, color: i.color })),
  { id: "perfect-isle", name: "Perfect Island", how: "Get all 15 stars on one island", color: "#ffc928" },
  { id: "explorer", name: "Explorer", how: "Find all 5 Lost Gears on one island", color: "#12b5c9" },
  { id: "gold-coder", name: "Gold Coder", how: "Solve 3 code levels in par (fewest blocks)", color: "#d4a017" },
  { id: "nano-friend", name: "Nano's Friend", how: "Answer 5 AI cards right", color: "#26c6da" },
  { id: "lab-scientist", name: "Lab Scientist", how: "Finish your first AI lab", color: "#2ec4a0" },
  { id: "python-pro", name: "Python Pro", how: "Finish a level with typed Python", color: "#3776ab" },
  { id: "star-collector", name: "Star Collector", how: "Collect 60 stars", color: "#ffb020" },
  { id: "gear-hunter", name: "Gear Hunter", how: "Find 20 Lost Gears", color: "#c99a00" },
  { id: "arena-rookie", name: "Arena Rookie", how: "Win your first Arena", color: "#ff5d8f" },
  { id: "arena-champ", name: "Arena Champion", how: "Win all 8 Arenas", color: "#e08a00" },
  { id: "rival-buster", name: "Rival Buster", how: "Beat a rival's energy in 3 Arenas", color: "#8e44ec" },
  { id: "botopia-master", name: "Botopia Master", how: "Finish all 40 levels", color: "#7c4dff" },
  { id: "sky-runner", name: "Sky Runner", how: "Finish the Sky Run", color: "#7c4dff" },
  { id: "speedster", name: "Speedster", how: "Finish the Sky Run in under 40 seconds", color: "#ff5ca8" },
  { id: "stylish", name: "Stylish", how: "Buy something in the Workshop", color: "#ff8a1f" },
  { id: "daily-doer", name: "Daily Doer", how: "Complete a daily quest", color: "#43a047" },
];

// ---------- daily quests (one per day, bonus only)

export type QuestEvent = "stars3" | "lostGear" | "skyRun" | "par" | "aiRight";
const QUESTS: Array<{ ev: QuestEvent; text: string }> = [
  { ev: "stars3", text: "Get 3 stars on any level" },
  { ev: "lostGear", text: "Find a Lost Gear" },
  { ev: "skyRun", text: "Finish the Sky Run" },
  { ev: "par", text: "Earn a bonus star (par or lab goal)" },
  { ev: "aiRight", text: "Answer an AI card correctly" },
];

export function todaysQuest() {
  const d = new Date();
  const start = new Date(d.getFullYear(), 0, 0);
  const day = Math.floor((d.getTime() - start.getTime()) / 86400000);
  return QUESTS[day % QUESTS.length];
}

export const QUEST_REWARD = { xp: 40, bits: 30 };

// ---------- shop

export type ShopKind = "shirt" | "pants" | "hat" | "nano" | "eyes" | "hair";
export interface ShopItem {
  id: string;
  kind: ShopKind;
  name: string;
  price: number;
  value: string;
}

export const SHOP: ShopItem[] = [
  { id: "hat-helmet", kind: "hat", name: "Safety helmet", price: 0, value: "helmet" },
  { id: "hat-none", kind: "hat", name: "No hat", price: 0, value: "none" },
  { id: "hat-cap", kind: "hat", name: "Coder cap", price: 40, value: "cap" },
  { id: "hat-phones", kind: "hat", name: "Headphones", price: 70, value: "phones" },
  { id: "hat-antenna", kind: "hat", name: "Antenna hat", price: 90, value: "antenna" },
  { id: "hat-visor", kind: "hat", name: "VR visor", price: 140, value: "visor" },
  { id: "hat-crown", kind: "hat", name: "Inventor crown", price: 260, value: "crown" },
  ...[
    ["Orange", "#ff8a1f", 0],
    ["Sky blue", "#29a8e8", 20],
    ["Mint", "#2ec4a0", 20],
    ["Purple", "#7c4dff", 25],
    ["Red", "#e5383b", 25],
    ["Lab white", "#f2f4f7", 35],
  ].map(([n, v, p]) => ({ id: `shirt-${n}`, kind: "shirt" as const, name: `${n} shirt`, price: p as number, value: v as string })),
  ...[
    ["Denim", "#2f5fb8", 0],
    ["Black", "#26292e", 20],
    ["Khaki", "#b59a63", 20],
    ["Green", "#3c8f3a", 25],
  ].map(([n, v, p]) => ({ id: `pants-${n}`, kind: "pants" as const, name: `${n} pants`, price: p as number, value: v as string })),
  ...[
    ["Brown", "#3b2a20", 0],
    ["Black", "#151515", 0],
    ["Blonde", "#e2b84d", 15],
    ["Blue", "#3d7bff", 45],
    ["Pink", "#ff6fb5", 45],
  ].map(([n, v, p]) => ({ id: `hair-${n}`, kind: "hair" as const, name: `${n} hair`, price: p as number, value: v as string })),
  ...[
    ["Silver", "#d8e4ef", 0],
    ["Sunny yellow", "#ffd23f", 30],
    ["Robot red", "#ef4b4b", 30],
    ["Ocean teal", "#1fb5a8", 40],
    ["Midnight", "#3a3f5c", 50],
    ["Gold", "#f0c24b", 180],
  ].map(([n, v, p]) => ({ id: `nano-${n}`, kind: "nano" as const, name: `${n} paint`, price: p as number, value: v as string })),
  ...[
    ["Cyan", "#26e6ff", 0],
    ["Green", "#6bff6b", 35],
    ["Pink", "#ff7ad9", 35],
    ["Amber", "#ffb020", 35],
  ].map(([n, v, p]) => ({ id: `eyes-${n}`, kind: "eyes" as const, name: `${n} eyes`, price: p as number, value: v as string })),
];

export const SKIN_TONES = ["#f6d5b0", "#f1c27d", "#d9a066", "#b57a4a", "#8d5a3b", "#5c3a28"];

export function isOwned(s: BotopiaSave, item: ShopItem): boolean {
  return item.price === 0 || s.owned.includes(item.id);
}

// ---------- rewards

export interface Reward {
  kind: "xp" | "bits" | "badge" | "rank" | "quest" | "star";
  text: string;
  amount?: number;
}

function giveBadge(s: BotopiaSave, id: string, out: Reward[]) {
  if (s.badges.includes(id)) return;
  s.badges.push(id);
  const b = BADGES.find((x) => x.id === id);
  if (b) out.push({ kind: "badge", text: b.name });
}

function addXp(s: BotopiaSave, xp: number, out: Reward[]) {
  if (xp <= 0) return;
  const before = rankOf(s.xp).level;
  s.xp += xp;
  out.push({ kind: "xp", text: `+${xp} XP`, amount: xp });
  const after = rankOf(s.xp);
  if (after.level > before) out.push({ kind: "rank", text: after.title });
}

function addBits(s: BotopiaSave, bits: number, out: Reward[]) {
  if (bits <= 0) return;
  s.bits += bits;
  out.push({ kind: "bits", text: `+${bits} Bits`, amount: bits });
}

/** Mark the daily quest if this event matches it. */
export function questEvent(s: BotopiaSave, ev: QuestEvent, out: Reward[]) {
  if (s.daily.done || todaysQuest().ev !== ev) return;
  s.daily.done = true;
  out.push({ kind: "quest", text: `Daily quest done: ${todaysQuest().text}` });
  addXp(s, QUEST_REWARD.xp, out);
  addBits(s, QUEST_REWARD.bits, out);
  giveBadge(s, "daily-doer", out);
}

function blankRecord(): LevelRecord {
  return { done: false, stars: 0, flag: false, parStar: false, quizStar: false, bestBlocks: null, lostGear: false };
}

export const MAX_STARS = ALL_LEVELS.length * 3;

export function islandStars(s: BotopiaSave, island = 1): number {
  return (ISLANDS[island - 1]?.levels ?? []).reduce((t, l) => t + (s.levels[l.n]?.stars ?? 0), 0);
}

export function totalStars(s: BotopiaSave): number {
  return ALL_LEVELS.reduce((t, l) => t + (s.levels[l.n]?.stars ?? 0), 0);
}

/** Islands whose boss has been beaten = parts Nano has earned. */
export function islandsCleared(s: BotopiaSave): number {
  return ISLANDS.filter((i) => i.levels.length === 5 && s.levels[i.levels[4].n]?.done).length;
}

/** Island i opens once the boss of island i-1 is beaten. */
export function islandOpen(s: BotopiaSave, i: number): boolean {
  if (i === 1) return true;
  const prev = ISLANDS[i - 2];
  return !!prev && prev.levels.length === 5 && !!s.levels[prev.levels[4].n]?.done && ISLANDS[i - 1].levels.length === 5;
}

export const openIslandCount = (s: BotopiaSave) => ISLANDS.filter((i) => islandOpen(s, i.id)).length;

function progressChecks(s: BotopiaSave, out: Reward[]) {
  for (const isl of ISLANDS) {
    if (isl.levels.length !== 5) continue;
    if (islandStars(s, isl.id) === 15) giveBadge(s, "perfect-isle", out);
    if (isl.levels.every((l) => s.levels[l.n]?.lostGear)) giveBadge(s, "explorer", out);
  }
  if (ALL_LEVELS.filter((l) => l.kind === "code" && s.levels[l.n]?.parStar).length >= 3) giveBadge(s, "gold-coder", out);
  if (ALL_LEVELS.filter((l) => s.levels[l.n]?.quizStar).length >= 5) giveBadge(s, "nano-friend", out);
  if (totalStars(s) >= 60) giveBadge(s, "star-collector", out);
  if (ALL_LEVELS.filter((l) => s.levels[l.n]?.lostGear).length >= 20) giveBadge(s, "gear-hunter", out);
  if (ALL_LEVELS.length === 40 && ALL_LEVELS.every((l) => s.levels[l.n]?.done)) giveBadge(s, "botopia-master", out);
}

const LEVEL_BADGE: Record<number, string> = {
  1: "first-steps",
  2: "turn-master",
  3: "gear-getter",
  4: "bug-buster",
};

/**
 * Record a finished level. Only NEW stars pay out, so replaying is for improving.
 * bonus = the second star (within par for code, the lab's bonus goal for labs);
 * score = blocks used (code) or accuracy % (labs), for the "your best" line.
 */
export function completeLevel(s: BotopiaSave, n: number, bonus: boolean, quizRight: boolean, score: number): Reward[] {
  const out: Reward[] = [];
  const lv = ALL_LEVELS.find((l) => l.n === n);
  const rec = { ...blankRecord(), ...s.levels[n] };
  const firstClear = !rec.done;
  const newStars = (!rec.flag ? 1 : 0) + (bonus && !rec.parStar ? 1 : 0) + (quizRight && !rec.quizStar ? 1 : 0);
  rec.done = true;
  rec.flag = true;
  rec.parStar ||= bonus;
  rec.quizStar ||= quizRight;
  rec.stars = 1 + (rec.parStar ? 1 : 0) + (rec.quizStar ? 1 : 0);
  const lowerIsBetter = lv?.kind === "code";
  rec.bestBlocks = rec.bestBlocks === null ? score : lowerIsBetter ? Math.min(rec.bestBlocks, score) : Math.max(rec.bestBlocks, score);
  s.levels[n] = rec;
  if (newStars) out.push({ kind: "star", text: `+${newStars} star${newStars > 1 ? "s" : ""}`, amount: newStars });
  const boss = lv?.idx === 5;
  addXp(s, (firstClear ? (boss ? 100 : 60) : 0) + newStars * 25, out);
  addBits(s, newStars * 15 + (firstClear ? (boss ? 40 : 10) : 0), out);
  if (firstClear) giveBadge(s, "first-steps", out);
  if (LEVEL_BADGE[n]) giveBadge(s, LEVEL_BADGE[n], out);
  if (lv && boss) {
    const isl = islandOf(n);
    giveBadge(s, isl.badge.id, out);
    if (firstClear) out.push({ kind: "star", text: `New part for Nano: ${isl.part}!` });
  }
  if (lv && lv.kind !== "code") giveBadge(s, "lab-scientist", out);
  if (lv?.kind === "code" && lv.python) giveBadge(s, "python-pro", out);
  if (rec.stars === 3) questEvent(s, "stars3", out);
  if (bonus) questEvent(s, "par", out);
  if (quizRight) questEvent(s, "aiRight", out);
  progressChecks(s, out);
  return out;
}

export function collectLostGear(s: BotopiaSave, n: number): Reward[] {
  const out: Reward[] = [];
  const rec = { ...blankRecord(), ...s.levels[n] };
  if (rec.lostGear) return out;
  rec.lostGear = true;
  s.levels[n] = rec;
  out.push({ kind: "star", text: "Lost Gear found!" });
  addXp(s, 30, out);
  addBits(s, 25, out);
  questEvent(s, "lostGear", out);
  progressChecks(s, out);
  return out;
}

export function finishSkyRun(s: BotopiaSave, seconds: number): Reward[] {
  const out: Reward[] = [];
  const first = s.skyBest === null;
  const better = first || seconds < (s.skyBest as number);
  if (better) s.skyBest = Math.round(seconds * 10) / 10;
  if (first) {
    addXp(s, 50, out);
    addBits(s, 40, out);
  } else if (better) {
    out.push({ kind: "star", text: "New personal best!" });
    addBits(s, 10, out);
  }
  if (!s.skyGear) {
    s.skyGear = true;
    out.push({ kind: "star", text: "Sky Gear collected!" });
  }
  giveBadge(s, "sky-runner", out);
  if (seconds < 40) giveBadge(s, "speedster", out);
  questEvent(s, "skyRun", out);
  return out;
}

export function buyItem(s: BotopiaSave, item: ShopItem): Reward[] | null {
  if (isOwned(s, item)) return [];
  if (s.bits < item.price) return null;
  s.bits -= item.price;
  s.owned.push(item.id);
  const out: Reward[] = [];
  giveBadge(s, "stylish", out);
  return out;
}

// ---------------------------------------------------------------- arenas and power chips

export const ARENA_MAX_STARS = ARENAS.length * 3;

/** Arena i opens once the boss of island i is beaten. */
export function arenaOpen(s: BotopiaSave, id: number): boolean {
  const isl = ISLANDS[id - 1];
  return !!isl && isl.levels.length === 5 && !!s.levels[isl.levels[4].n]?.done;
}

export function arenaStars(s: BotopiaSave): number {
  return ARENAS.reduce((t, a) => t + (s.arena?.[a.id]?.stars ?? 0), 0);
}

/** A chip unlocks when Nano has earned enough parts (island bosses beaten). */
export function chipUnlocked(s: BotopiaSave, c: Chip): boolean {
  return islandsCleared(s) >= c.unlock;
}

export const unlockedChips = (s: BotopiaSave) => CHIPS.filter((c) => chipUnlocked(s, c));

/**
 * Record an Arena win. Stars: won every round, beat the rival's energy, won the Mystery Round.
 * Only new stars pay out, like levels.
 */
export function completeArena(s: BotopiaSave, id: number, energy: number, beatRival: boolean, mystery: boolean): Reward[] {
  const out: Reward[] = [];
  s.arena ??= {};
  const blank: ArenaRecord = { done: false, rivalStar: false, mysteryStar: false, stars: 0, best: null };
  const rec: ArenaRecord = { ...blank, ...s.arena[id] };
  const firstClear = !rec.done;
  const newStars = (firstClear ? 1 : 0) + (beatRival && !rec.rivalStar ? 1 : 0) + (mystery && !rec.mysteryStar ? 1 : 0);
  rec.done = true;
  rec.rivalStar ||= beatRival;
  rec.mysteryStar ||= mystery;
  rec.stars = 1 + (rec.rivalStar ? 1 : 0) + (rec.mysteryStar ? 1 : 0);
  rec.best = rec.best === null ? energy : Math.min(rec.best, energy);
  s.arena[id] = rec;
  if (newStars) out.push({ kind: "star", text: `+${newStars} Arena star${newStars > 1 ? "s" : ""}`, amount: newStars });
  addXp(s, (firstClear ? 80 : 0) + newStars * 25, out);
  addBits(s, newStars * 15 + (firstClear ? 30 : 0), out);
  giveBadge(s, "arena-rookie", out);
  if (ARENAS.every((a) => s.arena[a.id]?.done)) giveBadge(s, "arena-champ", out);
  if (ARENAS.filter((a) => s.arena[a.id]?.rivalStar).length >= 3) giveBadge(s, "rival-buster", out);
  if (rec.stars === 3) questEvent(s, "stars3", out);
  return out;
}

/** Level n is open when the level before it has been finished. */
export function levelOpen(s: BotopiaSave, n: number): boolean {
  return n === 1 || !!s.levels[n - 1]?.done;
}

/** The single next goal shown in the HUD. */
export function nextGoal(s: BotopiaSave): string {
  const open = ALL_LEVELS.find((l) => !s.levels[l.n]?.done && levelOpen(s, l.n));
  if (open) return `Next: ${islandOf(open.n).name} level ${open.idx} — ${open.title}`;
  const total = totalStars(s);
  const arena = ARENAS.find((a) => arenaOpen(s, a.id) && !s.arena?.[a.id]?.done);
  if (arena) return `Next: win the Arena "${arena.name}" on ${ISLANDS[arena.id - 1].name}`;
  if (ALL_LEVELS.length < 40) return "More islands are on the way!";
  const missing = ISLANDS.find((i) => islandStars(s, i.id) < 15);
  if (missing) return `Next: earn all 15 stars on ${missing.name} (${islandStars(s, missing.id)}/15)`;
  const lost = ALL_LEVELS.filter((l) => s.levels[l.n]?.lostGear).length;
  if (lost < ALL_LEVELS.length) return `Next: find the hidden Lost Gears (${lost}/${ALL_LEVELS.length})`;
  if (!s.skyGear) return "Next: climb the Sky Run";
  return `You are a Botopia Master! ${total}/${MAX_STARS} stars. Try to beat your Sky Run time!`;
}

export const SESSION_BREAK_MS = 20 * 60 * 1000;
