// Botopia — progress, rewards and the shop. Stored per child profile in localStorage.
//
// Engagement rules (see docs/botopia-design.html, "Roblox analysis"):
//   - every action gives visible progress: XP bar, rank titles, Bits, stars, badges
//   - rewards are earned by playing and learning, never bought, never random (no loot boxes)
//   - the daily quest is a bonus only: missing a day costs nothing (no streak loss, no FOMO timers)
//   - there is always a clear next goal on screen

import { ALL_LEVELS, ISLANDS, LOST_LEVELS, READY_COUNT, WORLD1_COUNT, getLevel, islandOf, islandReady } from "./world";
import { ARENAS } from "./arena";
import { CHIPS, type Chip } from "./chips";
import { SKILLS, skillPct } from "./skills";
import { MAX_MADE } from "./custom";
import { BLOCK_COLORS, MAX_MY_BLOCKS, type MyBlock, blockLabel, checkBlockName, renameInCode } from "./myblocks";
import { EXPERT, type PracticeOutcome, type PracticeRecord, type Topic, type TopicId, adaptTier, blankPractice } from "./practice";
import { getMode, storageKey } from "@/lib/mode";
import { getActiveProfileId } from "@/lib/storage";
import { DEFAULT_LOOK, SHOP, SKIN_TONES, cleanLook, itemFor, type Look, type ShopItem, type ShopKind } from "./looks";

export { DEFAULT_LOOK, SHOP, SKIN_TONES, type Look, type ShopItem, type ShopKind };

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
  /** Avatar Studio outfit slots: whole looks saved by the child (null = empty slot) */
  outfits?: Array<Look | null>;
  /** My Blocks: the child's own saved functions (missing in saves from before My Blocks) */
  myBlocks?: MyBlock[];
  /** Practice Arcade per topic, and how many wins paid Bits today (missing in older saves) */
  practice?: { topics: Partial<Record<TopicId, PracticeRecord>>; today: { date: string; rewarded: number } };
}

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
  if (s.myBlocks !== undefined)
    s.myBlocks = (Array.isArray(s.myBlocks) ? s.myBlocks : [])
      .filter((b) => b && typeof b.name === "string" && typeof b.code === "string")
      .map((b, i) => ({
        ...b,
        id: typeof b.id === "string" ? b.id : `B${i}`,
        icon: typeof b.icon === "string" ? b.icon : "🧩",
        color: typeof b.color === "string" ? b.color : BLOCK_COLORS[0],
        params: Array.isArray(b.params) ? b.params : [],
      }))
      .slice(0, MAX_MY_BLOCKS);
  if (s.daily.date !== today()) s.daily = { date: today(), done: false };
  if (s.minutesToday.date !== today()) s.minutesToday = { date: today(), ms: 0 };
  // older saves have no style fields yet: fill in defaults (and drop anything unknown)
  s.look = cleanLook(s.look);
  if (s.outfits) {
    const o: unknown[] = Array.isArray(s.outfits) ? s.outfits : [];
    s.outfits = Array.from({ length: OUTFIT_SLOTS }, (_, i) => (o[i] && typeof o[i] === "object" ? cleanLook(o[i]) : null));
  }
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
  // university ranks (Worlds 5-8)
  { xp: 17600, title: "Junior Researcher" },
  { xp: 19900, title: "Research Scientist" },
  { xp: 22300, title: "Lab Lead" },
  { xp: 24800, title: "Professor Bot" },
  { xp: 27400, title: "Botopia Dean" },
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

/** University world badges: earned by finishing every level of that world. */
const WORLD_BADGES = [
  { world: 5, id: "year1-grad", name: "Year 1 Graduate", color: "#4cc9f0" },
  { world: 6, id: "year2-grad", name: "Year 2 Graduate", color: "#6a4c93" },
  { world: 7, id: "year3-grad", name: "Year 3 Graduate", color: "#9d4edd" },
  { world: 8, id: "year4-grad", name: "Year 4 Graduate", color: "#d00000" },
];

/** Every island of world w exists and can be played (none is "Coming soon"). */
const worldReady = (w: number) => {
  const isl = ISLANDS.filter((i) => i.world === w);
  return isl.length > 0 && isl.every((i) => islandReady(i.id));
};

export const BADGES: Array<{ id: string; name: string; how: string; color: string }> = [
  { id: "first-steps", name: "First Steps", how: "Finish your first level", color: "#5fc24a" },
  { id: "turn-master", name: "Turn Master", how: "Finish Sprout Isle level 2", color: "#3d6fe0" },
  { id: "gear-getter", name: "Gear Getter", how: "Finish Sprout Isle level 3", color: "#f5b80f" },
  { id: "bug-buster", name: "Bug Buster", how: "Fix the bug in Sprout Isle level 4", color: "#e5383b" },
  ...ISLANDS.map((i) => ({ id: i.badge.id, name: i.badge.name, how: `Beat the boss of ${i.name}${islandReady(i.id) ? "" : " (coming soon)"}`, color: i.color })),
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
  ...WORLD_BADGES.map((b) => ({ id: b.id, name: b.name, how: `Finish every level of World ${b.world} (University Year ${b.world - 4})${worldReady(b.world) ? "" : " (coming soon)"}`, color: b.color })),
  { id: "bachelor", name: "Bachelor of Botopia", how: `Finish every level on all ${ISLANDS.length} islands${READY_COUNT < ISLANDS.length ? " (coming soon)" : ""}`, color: "#ffb703" },
  { id: "sky-runner", name: "Sky Runner", how: "Finish the Sky Run", color: "#7c4dff" },
  { id: "speedster", name: "Speedster", how: "Finish the Sky Run in under 40 seconds", color: "#ff5ca8" },
  { id: "stylish", name: "Stylish", how: "Buy something in the Avatar Studio", color: "#ff8a1f" },
  { id: "daily-doer", name: "Daily Doer", how: "Complete a daily quest", color: "#43a047" },
  { id: "level-maker", name: "Level Maker", how: "Build your own level in Creator Mode", color: "#ff7a45" },
  { id: "family-player", name: "Family Player", how: "Finish a level made by someone in your family", color: "#00a6a6" },
  { id: "team-player", name: "Team Player", how: "Finish a Team Island level", color: "#2f6fe0" },
  { id: "dream-team", name: "Dream Team", how: "Finish all 8 Team Island levels", color: "#e5383b" },
  { id: "family-challenger", name: "Family Challenger", how: "Beat a family member's energy in an Arena", color: "#c2185b" },
  { id: "block-maker", name: "Block Maker", how: "Save your own block to My Blocks", color: "#d6457a" },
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

/** Why a skill, badge or team item is still locked (null when it can be worn). */
export function itemLock(s: BotopiaSave, item: ShopItem, team = 0): string | null {
  if (item.badge) return s.badges.includes(item.badge) ? null : `🏅 ${BADGES.find((b) => b.id === item.badge)?.name ?? "Badge"}`;
  if (item.skill) {
    const sk = SKILLS.find((k) => k.id === item.skill!.id)!;
    return skillPct(s.levels, item.skill.id) >= item.skill.pct ? null : `${sk.icon} ${sk.name} ${item.skill.pct}%`;
  }
  if (item.team) return team >= item.team ? null : `Team ★${item.team}`;
  return null;
}

export function isOwned(s: BotopiaSave, item: ShopItem, team = 0): boolean {
  if (item.skill || item.team || item.badge) return itemLock(s, item, team) === null;
  return item.price === 0 || s.owned.includes(item.id);
}

/** Can this child wear this value for this part of the look? (Skin tones are all free.) */
export function canWear(s: BotopiaSave, kind: ShopKind | "skin", value: string, team = 0): boolean {
  if (kind === "skin") return SKIN_TONES.includes(value);
  const item = itemFor(kind, value);
  return !!item && isOwned(s, item, team);
}

/** The Avatar Studio's "Surprise me": a random mix of things the child already owns (skin stays). */
export function surpriseLook(s: BotopiaSave, team = 0): Look {
  const look: Look = { ...s.look };
  const kinds: ShopKind[] = ["hairStyle", "face", "top", "bottom", "shoes", "back", "held", "hat", "hair", "shirt", "pants"];
  for (const k of kinds) {
    const mine = SHOP.filter((i) => i.kind === k && isOwned(s, i, team));
    if (mine.length) look[k] = mine[Math.floor(Math.random() * mine.length)].value;
  }
  return look;
}

export const OUTFIT_SLOTS = 3;

export function saveOutfit(s: BotopiaSave, slot: number) {
  s.outfits = Array.from({ length: OUTFIT_SLOTS }, (_, i) => (i === slot ? { ...s.look } : (s.outfits?.[i] ?? null)));
}

/** Put on a saved outfit. Anything that can't be worn (yet) keeps what is worn now. */
export function wearOutfit(s: BotopiaSave, slot: number, team = 0) {
  const o = s.outfits?.[slot];
  if (!o) return;
  const look = { ...s.look };
  for (const k of Object.keys(o) as Array<keyof Look>) {
    const v = o[k];
    if (v !== undefined && canWear(s, k, v, team)) look[k] = v;
  }
  s.look = look;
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
  return ISLANDS.filter((i) => islandReady(i.id) && s.levels[i.levels[4].n]?.done).length;
}

/** Island i opens once the boss of island i-1 is beaten. "Coming soon" islands never open. */
export function islandOpen(s: BotopiaSave, i: number): boolean {
  if (!islandReady(i)) return false;
  if (i === 1 || demoOpen()) return true;
  return !!s.levels[ISLANDS[i - 2].levels[4].n]?.done;
}

export const openIslandCount = (s: BotopiaSave) => ISLANDS.filter((i) => islandOpen(s, i.id)).length;

function progressChecks(s: BotopiaSave, out: Reward[]) {
  for (const isl of ISLANDS) {
    if (!islandReady(isl.id)) continue;
    if (islandStars(s, isl.id) === 15) giveBadge(s, "perfect-isle", out);
    if (isl.world === 1 && isl.levels.every((l) => s.levels[l.n]?.lostGear)) giveBadge(s, "explorer", out);
  }
  if (ALL_LEVELS.filter((l) => l.kind === "code" && s.levels[l.n]?.parStar).length >= 3) giveBadge(s, "gold-coder", out);
  if (ALL_LEVELS.filter((l) => s.levels[l.n]?.quizStar).length >= 5) giveBadge(s, "nano-friend", out);
  if (totalStars(s) >= 60) giveBadge(s, "star-collector", out);
  if (ALL_LEVELS.filter((l) => s.levels[l.n]?.lostGear).length >= 20) giveBadge(s, "gear-hunter", out);
  if (ALL_LEVELS.filter((l) => l.n <= WORLD1_COUNT).every((l) => s.levels[l.n]?.done)) giveBadge(s, "botopia-master", out);
  // a world badge needs every island of that world to exist (none "Coming soon") and be finished
  const worldDone = (w: number) => worldReady(w) && ISLANDS.filter((i) => i.world === w).every((i) => i.levels.every((l) => s.levels[l.n]?.done));
  if (worldDone(2)) giveBadge(s, "botopia-legend", out);
  if (worldDone(3)) giveBadge(s, "algorithm-ace", out);
  if (worldDone(4)) giveBadge(s, "grand-master", out);
  for (const b of WORLD_BADGES) if (worldDone(b.world)) giveBadge(s, b.id, out);
  if (READY_COUNT === ISLANDS.length && ALL_LEVELS.every((l) => s.levels[l.n]?.done)) giveBadge(s, "bachelor", out);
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
  const lowerIsBetter = lv?.kind === "code" || lv?.kind === "testlab";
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
  if (item.skill || item.team || item.badge) return null; // earned, never bought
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
  if (!islandReady(id)) return false;
  return demoOpen() || !!s.levels[ISLANDS[id - 1].levels[4].n]?.done;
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

/** Level n is open when its island is open and the level before it has been finished. */
export function levelOpen(s: BotopiaSave, n: number): boolean {
  const lv = getLevel(n);
  if (!lv || !islandOpen(s, lv.island)) return false;
  return lv.idx === 1 || demoOpen() || !!s.levels[n - 1]?.done;
}

/** The single next goal shown in the HUD. */
export function nextGoal(s: BotopiaSave): string {
  const open = ALL_LEVELS.find((l) => !s.levels[l.n]?.done && levelOpen(s, l.n));
  if (open) return `Next: ${islandOf(open.n).name} level ${open.idx} — ${open.title}`;
  const total = totalStars(s);
  const arena = ARENAS.find((a) => arenaOpen(s, a.id) && !s.arena?.[a.id]?.done);
  if (arena) return `Next: win the Arena "${arena.name}" on ${ISLANDS[arena.id - 1].name}`;
  const missing = ISLANDS.find((i) => islandReady(i.id) && islandStars(s, i.id) < 15);
  if (missing) return `Next: earn all 15 stars on ${missing.name} (${islandStars(s, missing.id)}/15)`;
  const lost = LOST_LEVELS.filter((l) => s.levels[l.n]?.lostGear).length;
  if (lost < LOST_LEVELS.length) return `Next: find the hidden Lost Gears (${lost}/${LOST_LEVELS.length})`;
  if (!s.skyGear) return "Next: climb the Sky Run";
  if (READY_COUNT < ISLANDS.length) return `You finished every island so far! ${total}/${MAX_STARS} stars. New university islands are being built. Try to beat your Sky Run time!`;
  return `You are a Bachelor of Botopia! ${total}/${MAX_STARS} stars. Build your own levels or beat your Sky Run time!`;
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

// ---------------------------------------------------------------- My Blocks (the child's own functions)

/**
 * Save a block from a won level. A block with the same name is updated. Only the very first save
 * pays (a badge and a little XP), so saving is for reuse, not for farming points. Null when full.
 */
export function saveMyBlock(s: BotopiaSave, b: Omit<MyBlock, "id">): Reward[] | null {
  s.myBlocks ??= [];
  const out: Reward[] = [];
  const i = s.myBlocks.findIndex((x) => x.name === b.name);
  if (i >= 0) s.myBlocks[i] = { ...b, id: s.myBlocks[i].id };
  else if (s.myBlocks.length >= MAX_MY_BLOCKS) return null;
  else s.myBlocks.push({ ...b, id: `B${Date.now().toString(36)}${s.myBlocks.length}` });
  out.push({ kind: "star", text: `${b.icon} ${blockLabel(b.name)} is in My Blocks!` });
  if (!s.badges.includes("block-maker")) {
    giveBadge(s, "block-maker", out);
    addXp(s, 30, out);
  }
  return out;
}

export function deleteMyBlock(s: BotopiaSave, id: string) {
  s.myBlocks = (s.myBlocks ?? []).filter((b) => b.id !== id);
}

/** Rename a saved block (its code too). Returns why the name can't be used, or null when done. */
export function renameMyBlock(s: BotopiaSave, id: string, name: string): string | null {
  const b = s.myBlocks?.find((x) => x.id === id);
  if (!b || b.name === name) return null;
  // its helper blocks travel inside its code, so their names are taken too
  const helpers = [...b.code.matchAll(/^def\s+(\w+)/gm)].map((m) => m[1]);
  const err = checkBlockName(name, [...(s.myBlocks ?? []).map((x) => x.name), ...helpers]);
  if (err) return err;
  try {
    b.code = renameInCode(b.code, b.name, name);
  } catch {
    return `${b.name} can't be read any more. Delete it from My Blocks.`;
  }
  b.name = name;
  return null;
}

export function setMyBlockLook(s: BotopiaSave, id: string, look: { icon?: string; color?: string }) {
  const b = s.myBlocks?.find((x) => x.id === id);
  if (b) Object.assign(b, look);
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
