// Botopia — progress, rewards and the shop. Stored per child profile in localStorage.
//
// Engagement rules (see docs/botopia-design.html, "Roblox analysis"):
//   - every action gives visible progress: XP bar, rank titles, Bits, stars, badges
//   - rewards are earned by playing and learning, never bought, never random (no loot boxes)
//   - the daily quest is a bonus only: missing a day costs nothing (no streak loss, no FOMO timers)
//   - there is always a clear next goal on screen

import { ALL_LEVELS, ISLANDS, LOST_LEVELS, PLAY_ORDER, WORLD1_COUNT, getLevel, gradeName, islandOf, islandReady } from "./world";
import { BANDS, GRADES, type GradeId } from "./curriculum";
import { getLang } from "./langstate";
import { type StoryState, cleanStory } from "./story.ts";
import { type Path, computePath, defaultStartGrade, gradeIdx, isGradeId, levelOpenIn, nextAfter } from "./progress";
import { ARENAS } from "./arena";
import { CHIPS, type Chip } from "./chips";
import { SKILLS, skillPct } from "./skills";
import { powerStates } from "./powers";
import { type ParkId, isParkId } from "./parks";
import { MAX_GAMES, MAX_MADE, type GamePlay, type MadeGame, type MadeLevel, advanceGame, checkGame, cleanGames, cleanMade, gamesWithout } from "./custom";
import { BLOCK_COLORS, MAX_MY_BLOCKS, type MyBlock, blockLabel, checkBlockName, renameInCode } from "./myblocks";
import { EXPERT, type PracticeOutcome, type PracticeRecord, type Topic, type TopicId, adaptTier, blankPractice } from "./practice-topics";
import { getMode, storageKey } from "@/lib/mode";
import { getActiveProfileId, loadProfiles } from "@/lib/storage";
import { DEFAULT_LOOK, RENAMED_ITEMS, SHOP, SKIN_TONES, cleanLook, itemFor, type Look, type ShopItem, type ShopKind } from "./looks";
import { BUILD_BADGES } from "./build/badges";
import type { BuildState } from "./build/state";
import { JOB_BADGES } from "./jobs/badges";
import { cleanJobs, type JobsState } from "./jobs/state";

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

/** A level a child built in Creator Mode (see custom.ts). The creator's own program proves it can be solved. */
export type CustomLevel = MadeLevel;
export type { GamePlay, MadeGame };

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
  /** games the child made from their own levels (missing in saves from before games) */
  games?: MadeGame[];
  /** this child's progress in family games. Key: "ownerProfileId/gameId" */
  gamePlays?: Record<string, GamePlay>;
  /** Team Island levels by id (missing in saves from before Team Island) */
  team?: Record<number, PlayedRecord>;
  /** Avatar Studio outfit slots: whole looks saved by the child (null = empty slot) */
  outfits?: Array<Look | null>;
  /** My Blocks: the child's own saved functions (missing in saves from before My Blocks) */
  myBlocks?: MyBlock[];
  /** Practice Arcade per topic, and how many wins paid Bits today (missing in older saves) */
  practice?: { topics: Partial<Record<TopicId, PracticeRecord>>; today: { date: string; rewarded: number } };
  /** curriculum grade the child starts at (older saves get one on load: G4 if they already played) */
  startGrade?: string;
  /** Fashion Shows this child already got a prize for ("room:showStart"), and how many paid Bits today */
  shows?: { seen: string[]; today: { date: string; paid: number } };
  /** the park the child picked for the Plaza (parks.ts; missing = the meadow) */
  park?: ParkId;
  /** parent's grade limit: no new island opens beyond this grade (missing = no limit) */
  maxGrade?: string;
  /** Build Lab: item bag, parts, builds and results (build/state.ts; missing in older saves) */
  build?: BuildState;
  /** Dream Jobs City: cases solved, stars and the difficulty choice (jobs/state.ts; missing in older saves) */
  jobs?: JobsState;
  /** Story cards, intros and endings seen (story.ts; missing in older saves) */
  story?: StoryState;
  /** Mini-games: best score and plays per game id, and plays that paid Bits today (minigames.ts) */
  minis?: { best: Record<string, { best: number; plays: number }>; today: { date: string; paid: number } };
  /** The parent's choices about play time and rewards (set on the parent page; missing = gentle defaults) */
  motivation?: Motivation;
  /** Days in a row with some play (only counted and shown when the parent turned "hooks" on) */
  chain?: { last: string; days: number; best: number };
  /** the day the daily treasure chest was opened (hooks only) */
  chest?: string;
}

/**
 * The parent decides how much the game pulls a child back. Defaults are gentle (no chain, no chest, a break
 * suggestion after 20 minutes). The parent may turn the stronger rewards on, and set or switch off the break.
 */
export interface Motivation {
  /** daily treasure chest, a days-in-a-row chain with bonus Bits and extra mini-game rewards */
  hooks: boolean;
  /** minutes of play before the "good stopping point" suggestion; 0 = no suggestion */
  breakMin: number;
}

export const DEFAULT_MOTIVATION: Motivation = { hooks: false, breakMin: 20 };

export function motivationOf(s: BotopiaSave): Motivation {
  const m = s.motivation;
  const breakMin = m && typeof m.breakMin === "number" && Number.isFinite(m.breakMin) ? Math.min(180, Math.max(0, Math.round(m.breakMin))) : DEFAULT_MOTIVATION.breakMin;
  return { hooks: m?.hooks === true, breakMin };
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

/** The child's age from their AJARN profile, if known (a guest has none: don't make loadProfiles seed demo profiles). */
export function profileAge(profileId: string): number | null {
  if (profileId === "guest") return null;
  try {
    return loadProfiles().find((p) => p.id === profileId)?.age ?? null;
  } catch {
    return null;
  }
}

function parseSave(raw: string | null, profileId: string): BotopiaSave {
  const s = raw ? ({ ...fresh(), ...JSON.parse(raw) } as BotopiaSave) : fresh();
  // the start grade is chosen once (and kept): a child who already played starts at G4, else by age
  if (!isGradeId(s.startGrade)) s.startGrade = defaultStartGrade(ALL_LEVELS.some((l) => s.levels[l.n]?.done), profileAge(profileId));
  if (s.maxGrade !== undefined && !isGradeId(s.maxGrade)) delete s.maxGrade;
  if (s.park !== undefined && !isParkId(s.park)) delete s.park;
  if (s.jobs !== undefined) s.jobs = cleanJobs(s.jobs);
  if (s.story !== undefined) s.story = cleanStory(s.story);
  if (s.motivation !== undefined) s.motivation = motivationOf(s);
  if (s.chain !== undefined && !(s.chain && typeof s.chain.last === "string" && typeof s.chain.days === "number")) delete s.chain;
  // skill gear already earned stays owned for good, even when new levels lower a skill's percentage
  keepSkillGear(s);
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
  // things bought before the Style Studio split faces into eyes, glasses and stickers keep their new names
  if (Array.isArray(s.owned)) s.owned = [...new Set(s.owned.map((id) => RENAMED_ITEMS[id] ?? id))];
  else s.owned = fresh().owned;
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
  // made levels and games: broken entries are dropped, old levels keep playing without rules, and a
  // game only keeps levels that still exist
  s.made = cleanMade(s.made);
  if (s.games !== undefined) s.games = cleanGames(s.games, s.made);
  if (s.gamePlays !== undefined) {
    const plays: Record<string, GamePlay> = {};
    for (const [k, v] of Object.entries(s.gamePlays && typeof s.gamePlays === "object" ? s.gamePlays : {}))
      if (v && Array.isArray(v.cleared)) plays[k] = { cleared: v.cleared.filter((x) => typeof x === "string"), done: v.done === true };
    s.gamePlays = plays;
  }
  // keep two weeks of daily logs
  const oldest = dayKey(13);
  for (const d of Object.keys(s.log)) if (d < oldest) delete s.log[d];
  return s;
}

export function loadSave(): BotopiaSave {
  if (typeof window === "undefined") return fresh();
  try {
    return parseSave(window.localStorage.getItem(key()), activeProfile());
  } catch {
    return fresh();
  }
}

/** Read another profile's save (read-only: family levels, team stars, parent page). Null if none. */
export function peekSave(profileId: string): BotopiaSave | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(keyFor(profileId));
    return raw ? parseSave(raw, profileId) : null;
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

/**
 * The parent page (behind the PIN) sets a child's start grade and optional grade limit. Only these two
 * fields change: everything else in the stored save is written back exactly as it was. Returns the new save.
 */
export function setGradePlan(profileId: string, startGrade: GradeId, maxGrade: GradeId | null): BotopiaSave | null {
  if (typeof window === "undefined") return null;
  try {
    const k = keyFor(profileId);
    const raw = window.localStorage.getItem(k);
    const stored = raw ? (JSON.parse(raw) as Partial<BotopiaSave>) : parseSave(null, profileId);
    stored.startGrade = startGrade;
    if (maxGrade) stored.maxGrade = maxGrade;
    else delete stored.maxGrade;
    const text = JSON.stringify(stored);
    window.localStorage.setItem(k, text);
    return parseSave(text, profileId);
  } catch {
    return null;
  }
}

/** The parent page (behind the PIN) sets how much the game pulls a child back. Only this field changes. */
export function setMotivation(profileId: string, m: Motivation): BotopiaSave | null {
  if (typeof window === "undefined") return null;
  try {
    const k = keyFor(profileId);
    const raw = window.localStorage.getItem(k);
    const stored = raw ? (JSON.parse(raw) as Partial<BotopiaSave>) : parseSave(null, profileId);
    stored.motivation = { hooks: m.hooks === true, breakMin: Math.min(180, Math.max(0, Math.round(m.breakMin))) };
    const text = JSON.stringify(stored);
    window.localStorage.setItem(k, text);
    return parseSave(text, profileId);
  } catch {
    return null;
  }
}

// ---------- ranks

export const RANKS = [
  { xp: 0, title: "Rookie Builder", th: "นักสร้างมือใหม่" },
  { xp: 120, title: "Junior Tinkerer", th: "ช่างซ่อมฝึกหัด" },
  { xp: 280, title: "Bot Mechanic", th: "ช่างบอท" },
  { xp: 480, title: "Circuit Crafter", th: "นักประดิษฐ์วงจร" },
  { xp: 720, title: "Code Captain", th: "กัปตันโค้ด" },
  { xp: 1000, title: "Sensor Scout", th: "นักสำรวจเซนเซอร์" },
  { xp: 1350, title: "Data Detective", th: "นักสืบข้อมูล" },
  { xp: 1750, title: "Robot Engineer", th: "วิศวกรหุ่นยนต์" },
  { xp: 2200, title: "AI Trainer", th: "ผู้ฝึกเอไอ" },
  { xp: 2750, title: "Systems Architect", th: "สถาปนิกระบบ" },
  { xp: 3400, title: "Chief Inventor", th: "หัวหน้านักประดิษฐ์" },
  { xp: 4200, title: "Master Inventor", th: "ปรมาจารย์นักประดิษฐ์" },
  { xp: 5200, title: "Python Pilot", th: "นักบินไพทอน" },
  { xp: 6400, title: "Neural Navigator", th: "นักเดินเรือประสาทเทียม" },
  { xp: 7800, title: "AI Architect", th: "สถาปนิกเอไอ" },
  { xp: 9400, title: "Algorithm Ace", th: "เซียนอัลกอริทึม" },
  { xp: 11200, title: "Data Scientist", th: "นักวิทยาศาสตร์ข้อมูล" },
  { xp: 13200, title: "AI Engineer", th: "วิศวกรเอไอ" },
  { xp: 15400, title: "Botopia Grand Master", th: "แกรนด์มาสเตอร์แห่งโบโทเปีย" },
  // university ranks (Worlds 5-8)
  { xp: 17600, title: "Junior Researcher", th: "นักวิจัยฝึกหัด" },
  { xp: 19900, title: "Research Scientist", th: "นักวิทยาศาสตร์วิจัย" },
  { xp: 22300, title: "Lab Lead", th: "หัวหน้าแล็บ" },
  { xp: 24800, title: "Professor Bot", th: "ศาสตราจารย์บอท" },
  { xp: 27400, title: "Botopia Dean", th: "คณบดีโบโทเปีย" },
  // the full curriculum (about 890 levels, roughly 130 000 XP): ranks keep coming all the way
  { xp: 31000, title: "Code Sage", th: "ปราชญ์โค้ด" },
  { xp: 35000, title: "Logic Legend", th: "ตำนานตรรกะ" },
  { xp: 39500, title: "Bug Whisperer", th: "ผู้กระซิบบั๊ก" },
  { xp: 44500, title: "Data Wizard", th: "พ่อมดข้อมูล" },
  { xp: 50000, title: "Network Navigator", th: "นักเดินเรือเครือข่าย" },
  { xp: 56000, title: "Systems Sage", th: "ปราชญ์ระบบ" },
  { xp: 62500, title: "Algorithm Artisan", th: "ช่างศิลป์อัลกอริทึม" },
  { xp: 69500, title: "Compiler Crafter", th: "นักสร้างคอมไพเลอร์" },
  { xp: 77000, title: "Machine Learning Mentor", th: "ที่ปรึกษาแมชชีนเลิร์นนิง" },
  { xp: 85000, title: "Distributed Dreamer", th: "นักฝันระบบกระจาย" },
  { xp: 93500, title: "Theory Titan", th: "ยักษ์ใหญ่ทฤษฎี" },
  { xp: 102500, title: "Principal Engineer", th: "วิศวกรอาวุโส" },
  { xp: 112000, title: "Chief Scientist", th: "หัวหน้านักวิทยาศาสตร์" },
  { xp: 122000, title: "Botopia Laureate", th: "ผู้ได้รับรางวัลโบโทเปีย" },
  { xp: 132500, title: "Botopia Hall of Fame", th: "หอเกียรติยศโบโทเปีย" },
];

export function rankOf(xp: number) {
  let i = 0;
  while (i + 1 < RANKS.length && xp >= RANKS[i + 1].xp) i++;
  const cur = RANKS[i];
  const nx = RANKS[i + 1] ?? null;
  const next = nx ? { ...nx, title: getLang() === "th" ? nx.th : nx.title } : null;
  const pct = nx ? (xp - cur.xp) / (nx.xp - cur.xp) : 1;
  return { level: i + 1, title: getLang() === "th" ? cur.th : cur.title, next, pct };
}

// ---------- badges

/** The original worlds' badges keep their islands (Botopia Master: the 40 levels of islands 1-8). */
const OLD_WORLDS: Record<string, [number, number]> = {
  "botopia-legend": [9, 12],
  "algorithm-ace": [13, 16],
  "grand-master": [17, 20],
};

const isUni = (g: GradeId) => g.startsWith("Y");
/** Grade badges: earned by clearing every island of the grade(s); only possible once all of them are ready. */
const GRADE_BADGES: Array<{ id: string; name: string; grades: GradeId[]; color: string; what: string }> = [
  ...GRADES.map((g) => ({
    id: `${isUni(g.id) ? "year" : "grade"}${g.id.slice(1)}-grad`,
    name: `${isUni(g.id) ? "Year" : "Grade"} ${g.id.slice(1)} Graduate`,
    grades: [g.id],
    color: BANDS.find((b) => b.grades.includes(g.id))?.color ?? "#7c4dff",
    what: gradeName(g.id),
  })),
  { id: "little-bots-grad", name: "Little Bots Graduate", grades: ["G1", "G2", "G3"], color: "#ff8a1f", what: "Little Bots (Grades 1-3)" },
  { id: "bachelor", name: "Bachelor of Botopia", grades: ["Y1", "Y2", "Y3", "Y4"], color: "#ffb703", what: "all four university years" },
];
const gradeIslands = (grades: GradeId[]) => GRADES.filter((g) => grades.includes(g.id)).flatMap((g) => g.islands);
const gradesReady = (grades: GradeId[]) => gradeIslands(grades).every(islandReady);

/** The Practice Arcade's four topic groups (topic.world 1-4), named by grade like the Plaza signs. */
const PRACTICE_GROUP = ["Grades 4-6", "Grades 7-8", "Grades 9-10", "Grades 11-12"] as const;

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
  { id: "botopia-master", name: "Botopia Master", how: "Finish all 40 levels of the Grade 4-6 islands (Sprout Isle to Smart City)", color: "#7c4dff" },
  { id: "botopia-legend", name: "Botopia Legend", how: "Finish every level of the Grade 7-8 Python islands (Variable Valley to Neural Peak)", color: "#c13fe0" },
  { id: "algorithm-ace", name: "Algorithm Ace", how: "Finish every level of the Grade 9-10 algorithm islands (Function Forge to Cipher Citadel)", color: "#e0662b" },
  { id: "grand-master", name: "Botopia Grand Master", how: "Finish every level of the Grade 11-12 islands (Dictionary Delta to AI Summit)", color: "#d6336c" },
  ...GRADE_BADGES.map((b) => ({ id: b.id, name: b.name, how: `Clear every island of ${b.what}${gradesReady(b.grades) ? "" : " (coming soon)"}`, color: b.color })),
  { id: "sky-runner", name: "Sky Runner", how: "Finish the Sky Run", color: "#7c4dff" },
  { id: "speedster", name: "Speedster", how: "Finish the Sky Run in under 40 seconds", color: "#ff5ca8" },
  { id: "stylish", name: "Stylish", how: "Buy something in the Style Studio", color: "#ff8a1f" },
  { id: "catwalk", name: "Catwalk", how: "Walk in a Fashion Show with your family", color: "#ff5ca8" },
  { id: "runway-star", name: "Runway Star", how: "Win a Fashion Show (get the most stars)", color: "#c13fe0" },
  { id: "daily-doer", name: "Daily Doer", how: "Complete a daily quest", color: "#43a047" },
  { id: "smart-streak", name: "Smart Streak", how: "Finish a Family Schedule learning block 3 days in a row", color: "#7c4dff" },
  { id: "level-maker", name: "Level Maker", how: "Build your own level in Creator Mode", color: "#ff7a45" },
  { id: "family-player", name: "Family Player", how: "Finish a level made by someone in your family", color: "#00a6a6" },
  { id: "game-maker", name: "Game Maker", how: "Make your own game from your levels", color: "#ff5d8f" },
  { id: "game-winner", name: "Game Winner", how: "Win a game made by someone in your family", color: "#f5b80f" },
  { id: "team-player", name: "Team Player", how: "Finish a Team Island level", color: "#2f6fe0" },
  { id: "dream-team", name: "Dream Team", how: "Finish all 8 Team Island levels", color: "#e5383b" },
  { id: "family-challenger", name: "Family Challenger", how: "Beat a family member's energy in an Arena", color: "#c2185b" },
  { id: "block-maker", name: "Block Maker", how: "Save your own block to My Blocks", color: "#d6457a" },
  { id: "practice-pro-little", name: "Practice Pro: Little Bots", how: "Reach Expert in a Little Bots Practice Arcade topic", color: "#e0457b" },
  ...([1, 2, 3, 4] as const).map((w) => ({ id: `practice-pro-${w}`, name: `Practice Pro: ${PRACTICE_GROUP[w - 1]}`, how: `Reach Expert in a ${PRACTICE_GROUP[w - 1]} Practice Arcade topic`, color: ["#ff8a1f", "#12a689", "#e0662b", "#d6336c"][w - 1] })),
  ...BUILD_BADGES,
  ...JOB_BADGES,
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
    if (s.owned.includes(item.id)) return null;
    if (sk.soon) return `${sk.icon} ${sk.name} (coming soon)`;
    return skillPct(s.levels, item.skill.id) >= item.skill.pct ? null : `${sk.icon} ${sk.name} ${item.skill.pct}%`;
  }
  if (item.team) return team >= item.team ? null : `Team ★${item.team}`;
  return null;
}

/**
 * Skill gear the child has reached is written into s.owned, so it stays theirs for good: new levels can
 * lower a skill's percentage, but they never take gear away. Returns the items that just unlocked.
 */
function keepSkillGear(s: BotopiaSave): ShopItem[] {
  const got = SHOP.filter((i) => i.skill && !s.owned.includes(i.id) && !SKILLS.find((k) => k.id === i.skill!.id)?.soon && skillPct(s.levels, i.skill.id) >= i.skill.pct);
  for (const i of got) s.owned.push(i.id);
  return got;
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

/** Parts that are often left off in a random look (so it isn't too busy). */
const OFTEN_NONE: ReadonlySet<ShopKind> = new Set<ShopKind>(["clip", "band", "glasses", "sticker", "ears", "neck", "wrist", "back", "held", "pet", "hat", "hairFx"]);

/** The Style Studio's "Random look": a random mix of things the child already owns (skin and Nano stay). */
export function surpriseLook(s: BotopiaSave, team = 0): Look {
  const look: Look = { ...s.look };
  const kinds: ShopKind[] = [
    "hairStyle", "hair", "hairFx", "hair2", "clip", "band", "hat", "eyeStyle", "iris", "face", "sticker", "glasses",
    "ears", "neck", "wrist", "top", "fabric", "shirt", "bottom", "pants", "shoeStyle", "shoes", "back", "held", "pet", "acc",
  ];
  const none = (k: ShopKind) => (k === "fabric" ? "plain" : "none");
  for (const k of kinds) {
    const mine = SHOP.filter((i) => i.kind === k && isOwned(s, i, team));
    if (!mine.length) continue;
    const off = OFTEN_NONE.has(k) && mine.some((i) => i.value === none(k)) && Math.random() < 0.55;
    look[k] = off ? none(k) : mine[Math.floor(Math.random() * mine.length)].value;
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
  kind: "xp" | "bits" | "badge" | "rank" | "quest" | "star" | "power";
  text: string;
  amount?: number;
}

export function giveBadge(s: BotopiaSave, id: string, out: Reward[]) {
  if (s.badges.includes(id)) return;
  s.badges.push(id);
  const b = BADGES.find((x) => x.id === id);
  if (b) out.push({ kind: "badge", text: b.name });
}

export function addXp(s: BotopiaSave, xp: number, out: Reward[]) {
  if (xp <= 0) return;
  const before = rankOf(s.xp).level;
  s.xp += xp;
  out.push({ kind: "xp", text: `+${xp} XP`, amount: xp });
  const after = rankOf(s.xp);
  if (after.level > before) out.push({ kind: "rank", text: after.title });
}

export function addBits(s: BotopiaSave, bits: number, out: Reward[]) {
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

/** Demo mode (the parent's switch) opens every island, level and arena so a parent can try any of them. */
const demoOpen = () => getMode() === "demo";

const bossDone = (s: BotopiaSave, id: number) => islandReady(id) && !!s.levels[id * 5]?.done;

/** Islands whose boss has been beaten = parts Nano has earned. */
export function islandsCleared(s: BotopiaSave): number {
  return ISLANDS.filter((i) => bossDone(s, i.id)).length;
}

// ---------- the curriculum path (rules in progress.ts)

/** The child's start grade and the parent's grade limit. */
export function planOf(s: BotopiaSave) {
  return {
    startGrade: isGradeId(s.startGrade) ? s.startGrade : ("G4" as GradeId),
    maxGrade: isGradeId(s.maxGrade) ? s.maxGrade : null,
    demo: demoOpen(),
  };
}

// one path per save state: the Grade Map asks about many islands at once
const paths = new WeakMap<BotopiaSave, { sig: string; path: Path }>();
/** Every island's state (open / side trail / locked / coming soon / done), the current island and the Continue level. */
export function pathOf(s: BotopiaSave): Path {
  const plan = planOf(s);
  const sig = `${plan.startGrade}|${plan.maxGrade}|${plan.demo}|${Object.keys(s.levels).filter((n) => s.levels[Number(n)]?.done).join(",")}`;
  const hit = paths.get(s);
  if (hit?.sig === sig) return hit.path;
  const path = computePath(s.levels, plan);
  paths.set(s, { sig, path });
  return path;
}

/** Can the child play this island now (main path or Side Trail)? "Coming soon" islands never open. */
export function islandOpen(s: BotopiaSave, i: number): boolean {
  return !!pathOf(s).islands[i]?.open;
}

/** An optional review island: open, but not on the child's main path. */
export function isSideTrail(s: BotopiaSave, i: number): boolean {
  return !!pathOf(s).islands[i]?.side;
}

export const openIslandCount = (s: BotopiaSave) => ISLANDS.filter((i) => islandOpen(s, i.id)).length;

/** The level the Continue button plays (null when every open level is done). */
export const continueLevel = (s: BotopiaSave) => pathOf(s).next;

/** Where Next goes after level n: the next level, or after a boss the next island's first unfinished level. */
export function nextAfterLevel(s: BotopiaSave, n: number) {
  const lv = getLevel(n);
  return lv ? nextAfter(pathOf(s), s.levels, lv) : null;
}

/** Why an island is not open yet, in words for the child. */
export function lockedHint(s: BotopiaSave, id: number): string {
  if (!islandReady(id)) return "Our builders are still making this island's levels. It opens as soon as it is ready!";
  const plan = planOf(s);
  const isl = ISLANDS[id - 1];
  if (plan.maxGrade && gradeIdx(isl.gradeId) > gradeIdx(plan.maxGrade))
    return `A grown-up set your grade limit to ${gradeName(plan.maxGrade)}. Ask them when you are ready for ${gradeName(isl.gradeId)}!`;
  const before = PLAY_ORDER.slice(0, Math.max(0, PLAY_ORDER.indexOf(id))).filter(islandReady).pop();
  return before ? `Beat the boss of ${ISLANDS[before - 1].name} to open it.` : "Keep playing to open it.";
}

/** The parent page: how far the child is in each grade. */
export function gradeProgress(s: BotopiaSave) {
  return GRADES.map((g) => ({
    grade: g,
    ready: g.islands.filter(islandReady).length,
    cleared: g.islands.filter((id) => bossDone(s, id)).length,
    total: g.islands.length,
  }));
}

function progressChecks(s: BotopiaSave, out: Reward[]) {
  for (const isl of ISLANDS) {
    if (!islandReady(isl.id)) continue;
    if (islandStars(s, isl.id) === 15) giveBadge(s, "perfect-isle", out);
    if (isl.id <= 8 && isl.levels.every((l) => s.levels[l.n]?.lostGear)) giveBadge(s, "explorer", out);
  }
  if (ALL_LEVELS.filter((l) => l.kind === "code" && s.levels[l.n]?.parStar).length >= 3) giveBadge(s, "gold-coder", out);
  if (ALL_LEVELS.filter((l) => s.levels[l.n]?.quizStar).length >= 5) giveBadge(s, "nano-friend", out);
  if (totalStars(s) >= 60) giveBadge(s, "star-collector", out);
  if (ALL_LEVELS.filter((l) => s.levels[l.n]?.lostGear).length >= 20) giveBadge(s, "gear-hunter", out);
  if (ALL_LEVELS.filter((l) => l.n <= WORLD1_COUNT).every((l) => s.levels[l.n]?.done)) giveBadge(s, "botopia-master", out);
  // the original worlds' badges keep their islands
  for (const [id, [a, b]] of Object.entries(OLD_WORLDS))
    if (ISLANDS.slice(a - 1, b).every((i) => islandReady(i.id) && i.levels.every((l) => s.levels[l.n]?.done))) giveBadge(s, id, out);
  // a grade badge needs every island of the grade(s) to exist (none "Coming soon") and its boss beaten
  for (const b of GRADE_BADGES) if (gradesReady(b.grades) && gradeIslands(b.grades).every((id) => bossDone(s, id))) giveBadge(s, b.id, out);
  for (const i of keepSkillGear(s)) out.push({ kind: "star", text: `New skill gear: ${i.name}!` });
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
  const powersBefore = powerStates(s.levels);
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
  if (lv && lv.kind !== "code" && lv.kind !== "predict") giveBadge(s, "lab-scientist", out);
  if (lv?.kind === "code" && lv.python) giveBadge(s, "python-pro", out);
  if (rec.stars === 3) questEvent(s, "stars3", out);
  if (bonus) questEvent(s, "par", out);
  if (quizRight) questEvent(s, "aiRight", out);
  progressChecks(s, out);
  // Code Powers: the code in this level charged the avatar (powers.ts)
  powerStates(s.levels).forEach((p, k) => {
    if (p.level > powersBefore[k].level)
      out.push({ kind: "power", text: `${p.def.icon} ${p.def.name}${p.level > 1 ? ` level ${p.level}` : ""}`, amount: p.level });
  });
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

// ---------------------------------------------------------------- Fashion Show prizes

/** Fashion Shows that pay Bits per day (more shows are still fun, just without Bits). */
export const SHOW_PAID_PER_DAY = 3;
export const SHOW_BITS = 15;

/**
 * A Fashion Show this child walked in has ended: a small Bits prize for joining (a few times a day),
 * the Catwalk badge, and the Runway Star badge for a winner. Each show pays once (`key`).
 */
export function showPrize(s: BotopiaSave, key: string, won: boolean): Reward[] {
  const sh = s.shows ?? { seen: [], today: { date: today(), paid: 0 } };
  if (sh.today.date !== today()) sh.today = { date: today(), paid: 0 };
  if (sh.seen.includes(key)) return [];
  sh.seen = [...sh.seen, key].slice(-30);
  const out: Reward[] = [];
  if (sh.today.paid < SHOW_PAID_PER_DAY) {
    sh.today.paid++;
    addBits(s, SHOW_BITS, out);
  }
  giveBadge(s, "catwalk", out);
  if (won) giveBadge(s, "runway-star", out);
  s.shows = sh;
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

/** Bosses beaten on islands that have an Arena: what Power Chips count. */
export const arenaIslandsCleared = (s: BotopiaSave) => ARENAS.filter((a) => bossDone(s, a.id)).length;

/** A chip unlocks when enough Arena islands are cleared (the chips are for the Arenas). */
export function chipUnlocked(s: BotopiaSave, c: Chip): boolean {
  return arenaIslandsCleared(s) >= c.unlock;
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
  return !!lv && levelOpenIn(pathOf(s), s.levels, lv, demoOpen());
}

/** The single next goal shown in the HUD. */
export function nextGoal(s: BotopiaSave): string {
  const open = continueLevel(s);
  if (open) return `Next: ${islandOf(open.n).name} level ${open.idx} — ${open.title}`;
  const total = totalStars(s);
  const arena = ARENAS.find((a) => arenaOpen(s, a.id) && !s.arena?.[a.id]?.done);
  if (arena) return `Next: win the Arena "${arena.name}" on ${ISLANDS[arena.id - 1].name}`;
  const missing = PLAY_ORDER.map((id) => ISLANDS[id - 1]).find((i) => islandOpen(s, i.id) && islandStars(s, i.id) < 15);
  if (missing) return `Next: earn all 15 stars on ${missing.name} (${islandStars(s, missing.id)}/15)`;
  const lost = LOST_LEVELS.filter((l) => s.levels[l.n]?.lostGear).length;
  if (lost < LOST_LEVELS.length) return `Next: find the hidden Lost Gears (${lost}/${LOST_LEVELS.length})`;
  if (!s.skyGear) return "Next: climb the Sky Run";
  const plan = planOf(s);
  if (plan.maxGrade && ISLANDS.some((i) => islandReady(i.id) && !islandOpen(s, i.id)))
    return `You finished everything up to ${gradeName(plan.maxGrade)}! ${total}/${MAX_STARS} stars. Ask a grown-up when you are ready for the next grade.`;
  if (ISLANDS.some((i) => !islandReady(i.id))) return `You finished every island so far! ${total}/${MAX_STARS} stars. New islands are being built. Try to beat your Sky Run time!`;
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

/** Delete a made level. It also leaves every game; a game left with fewer than 2 levels is removed. */
export function deleteLevel(s: BotopiaSave, id: string) {
  s.made = (s.made ?? []).filter((l) => l.id !== id);
  if (s.games) s.games = gamesWithout(s.games, id);
}

/** Save a game made from the child's own levels. Null (nothing saved) when it breaks a rule or there is no room. */
export function publishGame(s: BotopiaSave, g: Omit<MadeGame, "id" | "created">): Reward[] | null {
  s.games ??= [];
  if (s.games.length >= MAX_GAMES || checkGame(g, s.made ?? [], s.games)) return null;
  const out: Reward[] = [];
  s.games.push({ ...g, levels: [...g.levels], id: `G${Date.now().toString(36)}`, created: today() });
  out.push({ kind: "star", text: `"${g.name}" is ready to play!` });
  // only the first game pays XP: making games is for fun, not for farming points
  if (!s.badges.includes("game-maker")) addXp(s, 60, out);
  giveBadge(s, "game-maker", out);
  return out;
}

export function deleteGame(s: BotopiaSave, id: string) {
  s.games = (s.games ?? []).filter((g) => g.id !== id);
}

/**
 * Record a finished level of a family game in this child's own save. Finishing every level wins
 * the game's trophy (once). Your own games are for testing: they give no rewards and keep no record.
 */
export function completeGameLevel(s: BotopiaSave, owner: string, game: MadeGame, levelId: string): Reward[] {
  const out: Reward[] = [];
  if (owner === activeProfile()) return out;
  s.gamePlays ??= {};
  const k = `${owner}/${game.id}`;
  const r = advanceGame(game, s.gamePlays[k], levelId);
  s.gamePlays[k] = r.play;
  if (r.trophy) {
    out.push({ kind: "star", text: `🏆 Trophy: ${game.name}` });
    addXp(s, 50, out);
    addBits(s, 20, out);
    giveBadge(s, "game-winner", out);
  }
  return out;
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

/** A practice topic opens once the island that teaches it is finished, or when it is below the start grade. */
export function practiceOpen(s: BotopiaSave, t: Topic): boolean {
  if (demoOpen() || !!s.levels[t.island * 5]?.done) return true;
  // a child who started in a later grade already knows the ideas of the grades below it
  return gradeIdx(ISLANDS[t.island - 1].gradeId) < gradeIdx(planOf(s).startGrade);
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
  if (rec.tier === EXPERT) giveBadge(s, t.little ? "practice-pro-little" : `practice-pro-${t.world}`, out);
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
