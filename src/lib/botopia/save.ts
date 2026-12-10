// Botopia — progress, rewards and the shop. Stored per child profile in localStorage.
//
// Engagement rules (see docs/botopia-design.html, "Roblox analysis"):
//   - every action gives visible progress: XP bar, rank titles, Bits, stars, badges
//   - rewards are earned by playing and learning, never bought, never random (no loot boxes)
//   - the daily quest is a bonus only: missing a day costs nothing (no streak loss, no FOMO timers)
//   - there is always a clear next goal on screen

import { ALL_LEVELS, ISLANDS, LOST_LEVELS, WORLD1_COUNT, islandOf } from "./world";
import { ARENAS } from "./arena";
import { CHIPS, type Chip } from "./chips";
import { type SkillId, SKILLS, skillPct } from "./skills";
import { MAX_MADE } from "./custom";
import { EXPERT, type PracticeOutcome, type PracticeRecord, type Topic, type TopicId, adaptTier, blankPractice } from "./practice";
import { getMode, storageKey } from "@/lib/mode";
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
  /** score on the very first clear, to show growth ("Then vs Now") */
  first?: number | null;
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
  /** the winning program with the least energy (Python with chip calls), for family challenges */
  py?: string;
}

/** What happened on one day: feeds the stopping-point recap and the parent page. */
export interface DayLog {
  ms: number;
  levels: number[];
  arenas: number[];
  stars: number;
  made: number;
}

/** A level a child built in Creator Mode. The creator's own program proves it can be solved. */
export interface CustomLevel {
  id: string;
  name: string;
  /** the map without the player's island (pad() adds it) */
  heights: string[];
  objects: string[];
  /** blocks the creator used: the score to match for the second star */
  par: number;
  /** the creator's winning program (Python) */
  solution: string;
  created: string;
}

/** A family level this child has played. Key: "ownerProfileId/levelId". */
export interface PlayedRecord {
  done: boolean;
  stars: number;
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
  /** last 14 days, keyed YYYY-MM-DD */
  log: Record<string, DayLog>;
  made: CustomLevel[];
  played: Record<string, PlayedRecord>;
  /** Team Island levels by id (missing in saves from before Team Island) */
  team?: Record<number, PlayedRecord>;
  /** Practice Arcade per topic, and how many wins paid Bits today (missing in older saves) */
  practice?: { topics: Partial<Record<TopicId, PracticeRecord>>; today: { date: string; rewarded: number } };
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
    log: {},
    made: [],
    played: {},
  };
}

/** Today's log entry (created on first use). */
export function dayLog(s: BotopiaSave): DayLog {
  s.log ??= {};
  const d = today();
  s.log[d] ??= { ms: 0, levels: [], arenas: [], stars: 0, made: 0 };
  return s.log[d];
}

/** Add play time (called every 15 s while the game is visible). */
export function addPlayTime(s: BotopiaSave, ms: number) {
  if (s.minutesToday.date !== today()) s.minutesToday = { date: today(), ms: 0 };
  s.minutesToday.ms += ms;
  dayLog(s).ms += ms;
}

export const todayKey = today;

/** YYYY-MM-DD for `back` days ago. */
export function dayKey(back: number): string {
  const d = new Date();
  d.setDate(d.getDate() - back);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const keyFor = (profileId: string) => storageKey(`ajarn.botopia.v1.${profileId}`);
const key = () => keyFor(getActiveProfileId() ?? "guest");

export const activeProfile = () => getActiveProfileId() ?? "guest";

function parseSave(raw: string | null): BotopiaSave {
  const s = raw ? ({ ...fresh(), ...JSON.parse(raw) } as BotopiaSave) : fresh();
  if (s.daily.date !== today()) s.daily = { date: today(), done: false };
  if (s.minutesToday.date !== today()) s.minutesToday = { date: today(), ms: 0 };
  // practice records merge onto blank ones, so fields added later get their defaults
  if (s.practice) {
    const topics: Partial<Record<TopicId, PracticeRecord>> = {};
    for (const [id, rec] of Object.entries(s.practice.topics ?? {})) topics[id as TopicId] = { ...blankPractice(), ...rec };
    const t = s.practice.today;
    s.practice = { topics, today: t?.date === today() ? { date: t.date, rewarded: t.rewarded ?? 0 } : { date: today(), rewarded: 0 } };
  }
  // keep two weeks of daily logs
  const oldest = dayKey(13);
  for (const d of Object.keys(s.log)) if (d < oldest) delete s.log[d];
  return s;
}

export function loadSave(): BotopiaSave {
  if (typeof window === "undefined") return fresh();
  try {
    return parseSave(window.localStorage.getItem(key()));
  } catch {
    return fresh();
  }
}

/** Read another profile's save (read-only: family levels, team stars, parent page). Null if none. */
export function peekSave(profileId: string): BotopiaSave | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(keyFor(profileId));
    return raw ? parseSave(raw) : null;
  } catch {
    return null;
  }
}

/** The storage key the current save lives under (changes with the active child and with demo mode). */
export const saveKey = (): string => key();

/**
 * Writes the save under `k`, the key it was loaded from. If demo mode or the active child has changed
 * since (in /parent, another tab, or a test), nothing is written: a page still holding one save must
 * never write it over another child's progress. Returns false when the write was refused.
 */
export function writeSave(s: BotopiaSave, k: string): boolean {
  if (k !== key()) return false;
  try {
    window.localStorage.setItem(k, JSON.stringify(s));
  } catch {
    /* storage full or blocked: progress stays for this visit only */
  }
  return true;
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
  { xp: 5200, title: "Python Pilot" },
  { xp: 6400, title: "Neural Navigator" },
  { xp: 7800, title: "AI Architect" },
  { xp: 9400, title: "Algorithm Ace" },
  { xp: 11200, title: "Data Scientist" },
  { xp: 13200, title: "AI Engineer" },
  { xp: 15400, title: "Botopia Grand Master" },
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
  { id: "botopia-master", name: "Botopia Master", how: "Finish all 40 levels of World 1", color: "#7c4dff" },
  { id: "botopia-legend", name: "Botopia Legend", how: "Finish every level of World 2 (Python islands)", color: "#c13fe0" },
  { id: "algorithm-ace", name: "Algorithm Ace", how: "Finish every level of World 3 (Algorithms)", color: "#e0662b" },
  { id: "grand-master", name: "Botopia Grand Master", how: "Finish every level of World 4 (AI & Data)", color: "#d6336c" },
  { id: "sky-runner", name: "Sky Runner", how: "Finish the Sky Run", color: "#7c4dff" },
  { id: "speedster", name: "Speedster", how: "Finish the Sky Run in under 40 seconds", color: "#ff5ca8" },
  { id: "stylish", name: "Stylish", how: "Buy something in the Workshop", color: "#ff8a1f" },
  { id: "daily-doer", name: "Daily Doer", how: "Complete a daily quest", color: "#43a047" },
  { id: "level-maker", name: "Level Maker", how: "Build your own level in Creator Mode", color: "#ff7a45" },
  { id: "family-player", name: "Family Player", how: "Finish a level made by someone in your family", color: "#00a6a6" },
  { id: "team-player", name: "Team Player", how: "Finish a Team Island level", color: "#2f6fe0" },
  { id: "dream-team", name: "Dream Team", how: "Finish all 8 Team Island levels", color: "#e5383b" },
  { id: "family-challenger", name: "Family Challenger", how: "Beat a family member's energy in an Arena", color: "#c2185b" },
  ...([1, 2, 3, 4] as const).map((w) => ({ id: `practice-pro-${w}`, name: `Practice Pro: World ${w}`, how: `Reach Expert in a World ${w} Practice Arcade topic`, color: ["#ff8a1f", "#12a689", "#e0662b", "#d6336c"][w - 1] })),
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
  /** earned by skill, never bought: unlocks when this skill reaches pct % */
  skill?: { id: SkillId; pct: number };
  /** earned by the whole family together: unlocks at this many team stars */
  team?: number;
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

  // Earned by skill only: Bits can't buy these.
  ...([
    ["shirt", "Loop Legend shirt", "#f0a020", "loops", 100],
    ["eyes", "Sensor glow eyes", "#b6ff3b", "conditions", 100],
    ["hair", "Function pink hair", "#d6457a", "functions", 100],
    ["nano", "Bug Hunter paint", "#5a8f29", "debugging", 100],
    ["pants", "Short-code gold pants", "#d4a017", "efficiency", 50],
    ["shirt", "Data lab shirt", "#0f8b8d", "ai", 100],
    ["nano", "Step-by-step blue", "#4f7cff", "sequence", 100],
  ] as const).map(([kind, name, value, id, pct]) => ({ id: `skill-${id}`, kind, name, price: 0, value, skill: { id, pct } })),
  // Earned by the whole family's stars together.
  { id: "shirt-Team", kind: "shirt", name: "Team shirt", price: 0, value: "#00a6a6", team: 30 },
  { id: "eyes-Star", kind: "eyes", name: "Family star eyes", price: 0, value: "#fff35c", team: 80 },
  { id: "nano-Coral", kind: "nano", name: "Team coral paint", price: 0, value: "#ff7a5c", team: 160 },
  { id: "pants-Team", kind: "pants", name: "Team purple pants", price: 0, value: "#5b3cc4", team: 260 },
];

export const SKIN_TONES = ["#f6d5b0", "#f1c27d", "#d9a066", "#b57a4a", "#8d5a3b", "#5c3a28"];

/** Why a skill or team item is still locked (null when it can be worn). */
export function itemLock(s: BotopiaSave, item: ShopItem, team = 0): string | null {
  if (item.skill) {
    const sk = SKILLS.find((k) => k.id === item.skill!.id)!;
    return skillPct(s.levels, item.skill.id) >= item.skill.pct ? null : `${sk.icon} ${sk.name} ${item.skill.pct}%`;
  }
  if (item.team) return team >= item.team ? null : `Team ★${item.team}`;
  return null;
}

export function isOwned(s: BotopiaSave, item: ShopItem, team = 0): boolean {
  if (item.skill || item.team) return itemLock(s, item, team) === null;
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
/** Demo mode (the parent's switch) opens every island, level and arena so a parent can try any of them. */
const demoOpen = () => getMode() === "demo";

export function islandsCleared(s: BotopiaSave): number {
  return ISLANDS.filter((i) => i.levels.length === 5 && s.levels[i.levels[4].n]?.done).length;
}

/** Island i opens once the boss of island i-1 is beaten. */
export function islandOpen(s: BotopiaSave, i: number): boolean {
  if (i === 1) return true;
  if (demoOpen()) return ISLANDS[i - 1]?.levels.length === 5;
  const prev = ISLANDS[i - 2];
  return !!prev && prev.levels.length === 5 && !!s.levels[prev.levels[4].n]?.done && ISLANDS[i - 1].levels.length === 5;
}

export const openIslandCount = (s: BotopiaSave) => ISLANDS.filter((i) => islandOpen(s, i.id)).length;

function progressChecks(s: BotopiaSave, out: Reward[]) {
  for (const isl of ISLANDS) {
    if (isl.levels.length !== 5) continue;
    if (islandStars(s, isl.id) === 15) giveBadge(s, "perfect-isle", out);
    if (isl.world === 1 && isl.levels.every((l) => s.levels[l.n]?.lostGear)) giveBadge(s, "explorer", out);
  }
  if (ALL_LEVELS.filter((l) => l.kind === "code" && s.levels[l.n]?.parStar).length >= 3) giveBadge(s, "gold-coder", out);
  if (ALL_LEVELS.filter((l) => s.levels[l.n]?.quizStar).length >= 5) giveBadge(s, "nano-friend", out);
  if (totalStars(s) >= 60) giveBadge(s, "star-collector", out);
  if (ALL_LEVELS.filter((l) => s.levels[l.n]?.lostGear).length >= 20) giveBadge(s, "gear-hunter", out);
  if (ALL_LEVELS.filter((l) => l.n <= WORLD1_COUNT).every((l) => s.levels[l.n]?.done)) giveBadge(s, "botopia-master", out);
  const worldDone = (w: number) => {
    const isl = ISLANDS.filter((i) => i.world === w);
    return isl.length > 0 && isl.every((i) => i.levels.every((l) => s.levels[l.n]?.done));
  };
  if (worldDone(2)) giveBadge(s, "botopia-legend", out);
  if (worldDone(3)) giveBadge(s, "algorithm-ace", out);
  if (worldDone(4)) giveBadge(s, "grand-master", out);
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
  if (firstClear) {
    rec.first = score;
    giveBadge(s, "first-steps", out);
  }
  const day = dayLog(s);
  if (!day.levels.includes(n)) day.levels.push(n);
  day.stars += newStars;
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
  if (item.skill || item.team) return null; // earned, never bought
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
  if (demoOpen()) return !!isl && isl.levels.length === 5;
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
export function completeArena(s: BotopiaSave, id: number, energy: number, beatRival: boolean, mystery: boolean, py?: string): Reward[] {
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
  if (rec.best === null || energy < rec.best || (energy === rec.best && !rec.py)) rec.py = py ?? rec.py;
  rec.best = rec.best === null ? energy : Math.min(rec.best, energy);
  s.arena[id] = rec;
  const day = dayLog(s);
  if (!day.arenas.includes(id)) day.arenas.push(id);
  day.stars += newStars;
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
  return n === 1 || demoOpen() || !!s.levels[n - 1]?.done;
}

/** The single next goal shown in the HUD. */
export function nextGoal(s: BotopiaSave): string {
  const open = ALL_LEVELS.find((l) => !s.levels[l.n]?.done && levelOpen(s, l.n));
  if (open) return `Next: ${islandOf(open.n).name} level ${open.idx} — ${open.title}`;
  const total = totalStars(s);
  const arena = ARENAS.find((a) => arenaOpen(s, a.id) && !s.arena?.[a.id]?.done);
  if (arena) return `Next: win the Arena "${arena.name}" on ${ISLANDS[arena.id - 1].name}`;
  const missing = ISLANDS.find((i) => islandStars(s, i.id) < 15);
  if (missing) return `Next: earn all 15 stars on ${missing.name} (${islandStars(s, missing.id)}/15)`;
  const lost = LOST_LEVELS.filter((l) => s.levels[l.n]?.lostGear).length;
  if (lost < LOST_LEVELS.length) return `Next: find the hidden Lost Gears (${lost}/${LOST_LEVELS.length})`;
  if (!s.skyGear) return "Next: climb the Sky Run";
  return `You are a Botopia Master! ${total}/${MAX_STARS} stars. Try to beat your Sky Run time!`;
}

export const SESSION_BREAK_MS = 20 * 60 * 1000;

// ---------------------------------------------------------------- Creator Mode and family levels

/** Save a level the child built (its creator already won on it). */
export function publishLevel(s: BotopiaSave, lv: Omit<CustomLevel, "id" | "created">): Reward[] | null {
  s.made ??= [];
  if (s.made.length >= MAX_MADE) return null;
  const out: Reward[] = [];
  s.made.push({ ...lv, id: `L${Date.now().toString(36)}`, created: today() });
  dayLog(s).made += 1;
  out.push({ kind: "star", text: `"${lv.name}" is on Family Island!` });
  // only the first 3 levels pay XP, so building is for fun, not for farming points
  if (s.made.length <= 3) addXp(s, 40, out);
  giveBadge(s, "level-maker", out);
  return out;
}

export function deleteLevel(s: BotopiaSave, id: string) {
  s.made = (s.made ?? []).filter((l) => l.id !== id);
}

/**
 * Record a finished family level. Stars: reach the flag, and use no more blocks than its creator.
 * Your own levels are for testing: they give no rewards.
 */
export function completeFamilyLevel(s: BotopiaSave, owner: string, id: string, blocks: number, par: number): Reward[] {
  const out: Reward[] = [];
  if (owner === activeProfile()) return out;
  s.played ??= {};
  const k = `${owner}/${id}`;
  const blank: PlayedRecord = { done: false, stars: 0, best: null };
  const rec: PlayedRecord = { ...blank, ...s.played[k] };
  const parStar = blocks <= par;
  const firstClear = !rec.done;
  const newPar = parStar && rec.stars < 2;
  rec.done = true;
  rec.stars = Math.max(rec.stars, parStar ? 2 : 1);
  rec.best = rec.best === null ? blocks : Math.min(rec.best, blocks);
  s.played[k] = rec;
  addXp(s, (firstClear ? 20 : 0) + (newPar ? 15 : 0), out);
  addBits(s, (firstClear ? 10 : 0) + (newPar ? 5 : 0), out);
  giveBadge(s, "family-player", out);
  return out;
}

/** Team Island opens after Sprout Isle (level 5); then each team level opens the next. */
export function teamOpen(s: BotopiaSave, id: number): boolean {
  if (demoOpen()) return true;
  if (id === 1) return !!s.levels[5]?.done;
  return !!s.team?.[id - 1]?.done;
}

export const teamStars = (s: BotopiaSave) => Object.values(s.team ?? {}).reduce((t, r) => t + r.stars, 0);

/** Finish a Team Island level: ★ both robots home, ★ both programs together use par blocks or fewer. */
export function completeTeamLevel(s: BotopiaSave, id: number, blocks: number, par: number, count: number): Reward[] {
  const out: Reward[] = [];
  s.team ??= {};
  const blank: PlayedRecord = { done: false, stars: 0, best: null };
  const rec: PlayedRecord = { ...blank, ...s.team[id] };
  const parStar = blocks <= par;
  const firstClear = !rec.done;
  const newStars = (firstClear ? 1 : 0) + (parStar && rec.stars < 2 ? 1 : 0);
  rec.done = true;
  rec.stars = Math.max(rec.stars, parStar ? 2 : 1);
  rec.best = rec.best === null ? blocks : Math.min(rec.best, blocks);
  s.team[id] = rec;
  if (newStars) out.push({ kind: "star", text: `+${newStars} star${newStars > 1 ? "s" : ""}`, amount: newStars });
  addXp(s, (firstClear ? 50 : 0) + newStars * 20, out);
  addBits(s, (firstClear ? 15 : 0) + newStars * 10, out);
  giveBadge(s, "team-player", out);
  if (Object.values(s.team).filter((r) => r.done).length >= count) giveBadge(s, "dream-team", out);
  progressChecks(s, out);
  return out;
}

/** Beat a family member's energy in an Arena. */
export function beatFamily(s: BotopiaSave): Reward[] {
  const out: Reward[] = [];
  giveBadge(s, "family-challenger", out);
  return out;
}

// ---------------------------------------------------------------- Practice Arcade

/** Bits are paid for this many practice wins a day; after that, wins still give XP. */
export const PRACTICE_BITS_PER_DAY = 10;
const PRACTICE_BITS = 4;

/** A practice topic opens once the island that teaches it is finished (its boss is beaten). */
export function practiceOpen(s: BotopiaSave, t: Topic): boolean {
  return demoOpen() || !!s.levels[t.island * 5]?.done;
}

export function practiceRec(s: BotopiaSave, id: TopicId): PracticeRecord {
  return { ...blankPractice(), ...s.practice?.topics[id] };
}

function practiceStore(s: BotopiaSave) {
  s.practice ??= { topics: {}, today: { date: today(), rewarded: 0 } };
  if (s.practice.today.date !== today()) s.practice.today = { date: today(), rewarded: 0 };
  return s.practice;
}

/** Practice wins today that still paid Bits. */
export const practicePaidToday = (s: BotopiaSave) => (s.practice?.today.date === today() ? s.practice.today.rewarded : 0);

/** The puzzle made from `seed` is done with ("Next puzzle"): the next one starts from the seed after it. */
export function practiceNext(s: BotopiaSave, id: TopicId, seed: number) {
  const p = practiceStore(s);
  p.topics[id] = { ...practiceRec(s, id), seed: seed + 1 };
}

/** The child picks a tier (any tier up to the highest reached, or one above it with "Harder"). */
export function practiceSetTier(s: BotopiaSave, id: TopicId, tier: number) {
  const p = practiceStore(s);
  const rec = practiceRec(s, id);
  rec.tier = Math.max(0, Math.min(EXPERT, tier));
  rec.top = Math.max(rec.top, rec.tier);
  rec.clean = rec.rough = 0;
  p.topics[id] = rec;
}

/**
 * A finished practice puzzle: a little XP every time (more on higher tiers), Bits only for the first
 * PRACTICE_BITS_PER_DAY wins of the day. Never a streak, never a penalty. Returns the rewards and the
 * tier change (adaptive difficulty).
 */
export function completePractice(s: BotopiaSave, t: Topic, o: PracticeOutcome, perfect: boolean): { rewards: Reward[]; moved: number } {
  const out: Reward[] = [];
  const p = practiceStore(s);
  const rec = practiceRec(s, t.id);
  rec.wins++;
  if (perfect) rec.perfect++;
  addXp(s, 6 + 3 * rec.tier, out);
  if (p.today.rewarded < PRACTICE_BITS_PER_DAY) {
    p.today.rewarded++;
    addBits(s, PRACTICE_BITS, out);
  }
  const moved = adaptTier(rec, o);
  if (rec.tier === EXPERT) giveBadge(s, `practice-pro-${t.world}`, out);
  p.topics[t.id] = rec;
  return { rewards: out, moved };
}

/** Skipping a puzzle after trying hard counts as a struggle (it can make the next ones easier). */
export function practiceSkipped(s: BotopiaSave, id: TopicId): number {
  const p = practiceStore(s);
  const rec = practiceRec(s, id);
  const moved = adaptTier(rec, "struggle");
  p.topics[id] = rec;
  return moved;
}
