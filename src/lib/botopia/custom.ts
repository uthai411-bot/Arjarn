// Botopia — Creator Mode: levels the children build for each other.
// Pure data code (Node-importable for scripts/verify-botopia.mjs), so imports use ".ts".
//
// The editor works on an 8×8 grid of cells (height 0..3 plus one object). A level can only be
// saved after its creator's own program wins on it, so every family level is solvable, and the
// creator's block count becomes the par for the second star.

import { CMD_LABEL, parseLevel, type Cmd, type CodeLevel, type Cond, type MapSpec, type Pal, type ParsedLevel, type Theme } from "./levels.ts";
import { needsOf } from "./myblocks.ts";
import { countBlocks, type Program } from "./program.ts";
import { runProgram } from "./sim.ts";
import { ALL_LEVELS } from "./world.ts";

export const GRID = 8;
export const MAX_HEIGHT = 3;
export const MAX_GEARS = 3;
export const MAX_MADE = 12;

/** '' nothing · R rock · T tree · G gear · F flag · N/E/S/W Nano facing that way */
export type CellObj = "" | "R" | "T" | "G" | "F" | "N" | "E" | "S" | "W";
export interface EditCell {
  h: number;
  o: CellObj;
}
export type Grid = EditCell[][];

/** A short starter map: a strip of land with Nano on the left and the flag on the right. */
export function starterGrid(): Grid {
  return Array.from({ length: GRID }, (_, z) =>
    Array.from({ length: GRID }, (_, x): EditCell => {
      const land = z === 3 && x >= 1 && x <= 6;
      return { h: land ? 1 : 0, o: land && x === 1 ? "E" : land && x === 6 ? "F" : "" };
    }),
  );
}

export function gridToSpec(g: Grid): MapSpec {
  return {
    heights: g.map((row) => row.map((c) => (c.h === 0 ? "." : String(c.h))).join("")),
    objects: g.map((row) => row.map((c) => c.o || ".").join("")),
  };
}

export function specToGrid(m: MapSpec): Grid {
  return m.heights.map((row, z) =>
    [...row].map((c, x): EditCell => ({ h: c === "." ? 0 : Number(c), o: (m.objects[z][x] === "." ? "" : m.objects[z][x]) as CellObj })),
  );
}

/** Add the player's own little island, one water row away so Nano's sensors never see it. */
export function withPlayerIsland(m: MapSpec): MapSpec {
  const w = m.heights[0].length;
  const water = ".".repeat(w);
  return {
    heights: [...m.heights, water, ".11" + ".".repeat(w - 3), water],
    objects: [...m.objects, water, ".P" + ".".repeat(w - 2), water],
  };
}

type L2 = "th" | "en";
/** Thai or English, by the child's language (this file has no hooks; callers pass `lang`). */
const T = (lang: L2, th: string, en: string): string => (lang === "th" ? th : en);

/** The map Nano plays, with the level's goal: on a "reach the flag" level gears are a bonus. */
export const parseCustom = (m: MapSpec & { rules?: LevelRules }): ParsedLevel =>
  parseLevel({ ...withPlayerIsland(m), gearsOptional: rulesOf(m).goal === "flag" });

/** What is wrong with the map, in words for a child, or null if it is ready to test. */
export function checkGrid(g: Grid, lang: L2 = "en"): string | null {
  const cells = g.flat();
  const nanos = cells.filter((c) => "NESW".includes(c.o) && c.o !== "").length;
  const flags = cells.filter((c) => c.o === "F").length;
  if (nanos !== 1) return nanos ? T(lang, "มีนาโนได้แค่ตัวเดียวนะ เอาตัวที่เกินออกก่อน", "Only one Nano, please! Remove the extra one.") : T(lang, "วางนาโน 🤖 ไว้บนพื้นดินสักที่นะ", "Put Nano 🤖 somewhere on land.");
  if (flags !== 1) return flags ? T(lang, "มีธงได้แค่อันเดียวนะ!", "Only one flag, please!") : T(lang, "วางธง 🚩 ไว้บนพื้นดินสักที่นะ", "Put the flag 🚩 somewhere on land.");
  if (cells.some((c) => c.o && c.h === 0)) return T(lang, "มีของลอยอยู่บนน้ำ ย้ายไปไว้บนพื้นดินนะ", "Something is floating on the water. Put it on land.");
  if (cells.filter((c) => c.o === "G").length > MAX_GEARS) return T(lang, `มีเฟืองได้มากสุด ${MAX_GEARS} อัน`, `At most ${MAX_GEARS} gears.`);
  return null;
}

const SENSORS: Cond[] = ["pathAhead", "pathLeft", "pathRight", "rockAhead"];
const BASIC: Pal[] = ["F", "L", "R", "J", "M"];
const ORDER: Pal[] = ["F", "L", "R", "J", "M", "rep", "until", "while", "if", "ifelse", "fn"];

/** The blocks a child already knows: every action, plus what the code levels they finished taught. */
export function knownPalette(levels: Record<number, { done?: boolean } | undefined>): Pal[] {
  const known = new Set<Pal>(BASIC);
  for (const l of ALL_LEVELS) if (l.kind === "code" && levels[l.n]?.done) (l.palette ?? []).forEach((p) => known.add(p));
  return ORDER.filter((p) => known.has(p));
}

export const NAME_A = ["Tricky", "Sneaky", "Rocky", "Windy", "Super", "Secret", "Twisty", "Giant", "Tiny", "Sunny", "Spooky", "Zigzag"];
export const NAME_B = ["Trail", "Bridge", "Maze", "Climb", "Island", "Run", "Castle", "Path", "Tower", "Garden", "Cave", "Puzzle"];
export const NAME_ICON = ["🏝️", "🏔️", "🏰", "🌋", "🌲", "⭐", "🚀", "🐉", "🍀", "💎"];
/** Thai twins of NAME_A / NAME_B (same order). In Thai the noun comes first: "ทางลับ" + "สุดแสบ". */
export const NAME_A_TH = ["สุดแสบ", "ลับๆ", "หินๆ", "ลมแรง", "สุดยอด", "ลับสุดยอด", "คดเคี้ยว", "ยักษ์", "จิ๋ว", "แดดจ้า", "สยองๆ", "ซิกแซก"];
export const NAME_B_TH = ["เส้นทาง", "สะพาน", "เขาวงกต", "ทางปีน", "เกาะ", "ทางวิ่ง", "ปราสาท", "ทางเดิน", "หอคอย", "สวน", "ถ้ำ", "ปริศนา"];

/** A saved family level dressed as a code level, for the block editor, the Python panel and the
 *  simulator. Python levels count lines; `palette` is used by block levels without rules. */
export function customCodeLevel(
  c: { name: string; heights: string[]; objects: string[]; par: number; solution: string; rules?: LevelRules },
  palette: Pal[],
): CodeLevel {
  const m = withPlayerIsland(c);
  const r = rulesOf(c);
  return {
    kind: "code",
    title: c.name,
    tag: "Practice",
    mission: r.goal === "gears" && c.objects.join("").includes("G") ? "Collect every gear, then get Nano to the flag!" : "Get Nano to the flag!",
    learn: "Every map can be solved in more than one way.",
    theme: r.theme,
    night: r.night,
    heights: m.heights,
    objects: m.objects,
    palette: r.python ? ORDER : (r.blocks ?? palette),
    conds: SENSORS,
    par: c.par,
    solution: c.solution,
    ...(r.goal === "flag" ? { gearsOptional: true } : {}),
    ...(r.python ? { py2: true, py2Tags: ["var", "logic"] as CodeLevel["py2Tags"] } : {}),
    hints: [
      "Walk around the map with your builder first and count the steps.",
      "Which way is Nano facing? Turn before you move.",
      "Rocks need Mine. A step up needs Jump forward.",
    ],
    ai: { title: "", body: "", question: "", options: [], answer: -1, why: "" },
    // far above real level and arena numbers, so it never matches a saved level
    n: 9900,
    island: 0,
    idx: 0,
  };
}

// ---------------------------------------------------------------- level rules
// A maker sets the rules of their level before testing it: the goal, which blocks players may use,
// an optional backpack (a hard block limit), the look, and (for older makers) Python instead of
// blocks. Rules are stored on the level; levels saved before rules existed have none and play as
// they always did (every gear, then the flag; the player's own blocks; meadow by day).

export type Goal = "flag" | "gears";

export interface LevelRules {
  goal: Goal;
  /** blocks players may use (Move forward is always in); the maker's program must use only these */
  blocks: Pal[];
  /** the most blocks (or Python lines) a winning program may have; null = no backpack */
  backpack: number | null;
  theme: Theme;
  night: boolean;
  /** players write Python (the World 2 panel) instead of blocks */
  python?: boolean;
}

/** What a level plays by. blocks is null on old levels: players use the blocks they know. */
export interface EffectiveRules {
  goal: Goal;
  blocks: Pal[] | null;
  backpack: number | null;
  theme: Theme;
  night: boolean;
  python: boolean;
}

export const GOALS: Array<{ id: Goal; icon: string; label: string; short: string }> = [
  { id: "flag", icon: "🚩", label: "Reach the flag", short: "Get Nano to the flag" },
  { id: "gears", icon: "⚙️", label: "Collect every gear, then the flag", short: "Collect every gear, then reach the flag" },
];
/** Thai goal text by goal id: label (long) and short. */
export const GOAL_TH: Record<Goal, { label: string; short: string }> = {
  flag: { label: "ไปให้ถึงธง", short: "พานาโนไปที่ธง" },
  gears: { label: "เก็บเฟืองให้ครบ แล้วไปที่ธง", short: "เก็บเฟืองให้ครบ แล้วไปที่ธง" },
};

export const THEMES: Array<{ id: Theme; icon: string; label: string }> = [
  { id: "meadow", icon: "🌼", label: "Meadow" },
  { id: "forest", icon: "🌲", label: "Forest" },
  { id: "farm", icon: "🚜", label: "Farm" },
  { id: "mine", icon: "⛏️", label: "Mine" },
  { id: "harbor", icon: "⚓", label: "Harbor" },
  { id: "city", icon: "🏙️", label: "City" },
  { id: "hall", icon: "🏛️", label: "Hall" },
  { id: "maze", icon: "🧩", label: "Maze" },
];
/** Thai theme names by theme id. */
export const THEME_TH: Partial<Record<Theme, string>> = { meadow: "ทุ่งหญ้า", forest: "ป่า", farm: "ฟาร์ม", mine: "เหมือง", harbor: "ท่าเรือ", city: "เมือง", hall: "ห้องโถง", maze: "เขาวงกต" };

export const MIN_BACKPACK = 1;
export const MAX_BACKPACK = 40;

/** How a child reads each block in a rule message. */
export const PAL_NAME: Record<Pal, string> = {
  ...(CMD_LABEL as Record<Cmd, string>),
  rep: "Repeat",
  until: "Repeat until flag",
  while: "Repeat while",
  if: "If",
  ifelse: "If / else",
  fn: "My Move and your own blocks",
  count: "the counter",
};

/** Thai block names for rule messages (the glossary words); falls back to the English name. */
export const PAL_NAME_TH: Partial<Record<Pal, string>> = {
  F: "เดินหน้า",
  L: "เลี้ยวซ้าย",
  R: "เลี้ยวขวา",
  J: "กระโดด",
  M: "ขุด",
  Z: "รอ",
  rep: "ทำซ้ำ",
  until: "ทำซ้ำจนถึงธง",
  while: "ทำซ้ำขณะที่",
  if: "ถ้า",
  ifelse: "ถ้า / ไม่งั้น",
  fn: "ท่าของฉันและบล็อกของเธอเอง",
  count: "ตัวนับ",
};
export const palName = (p: Pal, lang: L2): string => (lang === "th" ? PAL_NAME_TH[p] ?? PAL_NAME[p] : PAL_NAME[p]);

export function rulesOf(level: { rules?: LevelRules }): EffectiveRules {
  const r = level.rules;
  if (!r) return { goal: "gears", blocks: null, backpack: null, theme: "meadow", night: false, python: false };
  return { goal: r.goal, blocks: r.blocks, backpack: r.backpack, theme: r.theme, night: r.night, python: !!r.python };
}

/** A maker's starting rules: every block they know, the goal that fits the map, no backpack. */
export function defaultRules(palette: Pal[], hasGears: boolean): LevelRules {
  return { goal: hasGears ? "gears" : "flag", blocks: [...palette], backpack: null, theme: "meadow", night: false };
}

/** Keep the blocks in the palette's usual order, always with Move forward. */
export function sortBlocks(blocks: Pal[]): Pal[] {
  const set = new Set<Pal>(["F", ...blocks]);
  return ORDER.filter((p) => set.has(p));
}

/** Rules read from a save: anything unknown is dropped, so a damaged save can't break a level. */
export function cleanRules(raw: unknown): LevelRules | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as Record<string, unknown>;
  const blocks = Array.isArray(r.blocks) ? sortBlocks(r.blocks.filter((p): p is Pal => ORDER.includes(p as Pal))) : [...BASIC];
  const bp = typeof r.backpack === "number" && Number.isInteger(r.backpack) ? Math.min(MAX_BACKPACK, Math.max(MIN_BACKPACK, r.backpack)) : null;
  const out: LevelRules = {
    goal: r.goal === "flag" ? "flag" : "gears",
    blocks,
    backpack: bp,
    theme: THEMES.some((t) => t.id === r.theme) ? (r.theme as Theme) : "meadow",
    night: r.night === true,
  };
  if (r.python === true) out.python = true;
  return out;
}

/** Before testing: do the rules fit the map? A message for the maker, or null. */
export function checkRuleSetup(rules: LevelRules, g: Grid, lang: L2 = "en"): string | null {
  const gears = g.flat().filter((c) => c.o === "G").length;
  if (rules.goal === "gears" && gears === 0) return T(lang, "เป้าหมายคือเก็บเฟือง แต่แผนที่ไม่มีเฟืองเลย ใส่เฟือง ⚙️ หรือเลือก ไปให้ถึงธง", "Your goal is to collect gears, but the map has none. Add a gear ⚙️, or pick Reach the flag.");
  if (!rules.python && !rules.blocks.includes("F")) return T(lang, "ผู้เล่นต้องมีบล็อกเดินหน้านะ", "Players need Move forward.");
  if (rules.backpack !== null && (rules.backpack < MIN_BACKPACK || rules.backpack > MAX_BACKPACK))
    return T(lang, `กระเป๋าใส่ได้ ${MIN_BACKPACK} ถึง ${MAX_BACKPACK} ${rules.python ? "บรรทัด" : "บล็อก"}`, `The backpack can hold ${MIN_BACKPACK} to ${MAX_BACKPACK} ${rules.python ? "lines" : "blocks"}.`);
  return null;
}

/**
 * Do a block program's blocks follow the level's rules? Checked before Nano runs, for the maker and
 * the players alike. A message for the child, or null when the program may run.
 */
export function checkRules(level: { rules?: LevelRules }, prog: Program, lang: L2 = "en"): string | null {
  const r = rulesOf(level);
  if (r.python) return T(lang, "ด่านนี้เล่นด้วย Python", "This level is played with Python.");
  if (r.blocks) {
    const allowed = r.blocks;
    const ok = (x: Pal) => allowed.includes(x) || (x === "if" && allowed.includes("ifelse")) || (x === "until" && allowed.includes("while"));
    const extra = [...needsOf(prog).pal].filter((p) => !ok(p));
    if (extra.length) return T(lang, `กติกาของด่านนี้ไม่ให้ใช้ ${extra.map((p) => palName(p, lang)).join(orTh)} ใช้เฉพาะบล็อกที่มีให้นะ`, `This level's rules don't allow ${extra.map((p) => PAL_NAME[p]).join(" or ")}. Use only the blocks on offer.`);
  }
  return checkBackpack(level, countBlocks(prog), lang);
}

/** The backpack rule on its own: size is blocks, or lines of Python. */
export function checkBackpack(level: { rules?: LevelRules }, size: number, lang: L2 = "en"): string | null {
  const r = rulesOf(level);
  const unit = r.python ? "line" : "block";
  if (r.backpack !== null && size > r.backpack)
    return T(lang, `กระเป๋าของนาโนใส่ได้แค่ ${r.backpack} ${r.python ? "บรรทัด" : "บล็อก"} แต่โปรแกรมนี้มี ${size} ทำให้สั้นลงได้ไหม?`, `Nano's backpack only holds ${r.backpack} ${unit}${r.backpack === 1 ? "" : "s"}, and this program has ${size}. Can you make it shorter?`);
  return null;
}

/** Does a block program win a made level (its rules, then the map with the level's goal)? */
export function customWins(level: MapSpec & { rules?: LevelRules }, prog: Program): boolean {
  return checkRules(level, prog) === null && runProgram(parseCustom(level), prog).win;
}

/** Has this child finished a World 2+ Python level (so they may make Python levels)? */
export function knowsPython(levels: Record<number, { done?: boolean } | undefined>): boolean {
  return ALL_LEVELS.some((l) => l.kind === "code" && l.py2 && levels[l.n]?.done);
}

// ---------------------------------------------------------------- made levels and games
// A game is 2 to 5 of a child's own levels in an order they choose, with a name made from word
// lists and a story picked from a list (no free typing anywhere). Family members play it level by
// level; each player's progress lives in their own save.

/** A level a child built in Creator Mode. The creator's own program proves it can be solved. */
export interface MadeLevel {
  id: string;
  name: string;
  /** the map without the player's island (withPlayerIsland adds it) */
  heights: string[];
  objects: string[];
  /** blocks (or Python lines) the creator used: the score to match for the second star */
  par: number;
  /** the creator's winning program (Python) */
  solution: string;
  created: string;
  /** missing on levels saved before rules existed */
  rules?: LevelRules;
}

export interface MadeGame {
  id: string;
  name: string;
  /** index into GAME_STORIES */
  story: number;
  /** made level ids, in play order */
  levels: string[];
  created: string;
}

/** One player's progress in one game (key "ownerProfileId/gameId" in the player's save). */
export interface GamePlay {
  /** level ids this player has finished in this game */
  cleared: string[];
  /** the trophy is won */
  done: boolean;
}

export const MAX_GAMES = 6;
export const GAME_MIN = 2;
export const GAME_MAX = 5;

export const GAME_ICON = ["🎮", "🏆", "🗺️", "🚀", "🐉", "👑", "🌈", "⚡"];
export const GAME_A = ["The Great", "The Secret", "The Lost", "The Magic", "The Brave", "The Wild", "The Golden", "The Hidden"];
export const GAME_B = ["Robot", "Gear", "Island", "Dragon", "Rocket", "Treasure", "Castle", "Forest"];
export const GAME_C = ["Quest", "Adventure", "Journey", "Race", "Mystery", "Challenge", "Rescue", "Trip"];
/** Thai twins of GAME_A / B / C (same order); in Thai the name reads C + B + A: "ภารกิจ" "หุ่นยนต์" "ผู้ยิ่งใหญ่". */
export const GAME_A_TH = ["ผู้ยิ่งใหญ่", "ลึกลับ", "ที่หายไป", "แห่งเวทมนตร์", "ผู้กล้า", "แห่งป่าดง", "สีทอง", "ที่ซ่อนอยู่"];
export const GAME_B_TH = ["หุ่นยนต์", "เฟือง", "เกาะ", "มังกร", "จรวด", "ขุมทรัพย์", "ปราสาท", "ป่า"];
export const GAME_C_TH = ["ภารกิจ", "การผจญภัย", "การเดินทาง", "การแข่ง", "ปริศนา", "ศึกท้าทาย", "ภารกิจช่วยเหลือ", "ทริป"];

export const GAME_STORIES: Array<{ icon: string; title: string; text: string }> = [
  { icon: "⚙️", title: "The Lost Gears", text: "A storm blew Nano's gears all over the islands. Help Nano find the way home, one island at a time!" },
  { icon: "🎂", title: "Party Time", text: "It's Nano's birthday party! Guide Nano across every island to reach the party flag in time for cake." },
  { icon: "🐉", title: "The Friendly Dragon", text: "A friendly dragon wants to show Nano its favourite places. Can you follow the trail over every island?" },
  { icon: "🚀", title: "Space Robot", text: "Nano landed on strange new islands far from home. Explore each one and plant the flag!" },
  { icon: "🏴‍☠️", title: "Treasure Map", text: "Nano found an old treasure map. Each island is one piece of the map. Find them all!" },
  { icon: "🌋", title: "Volcano Valley", text: "The ground is wobbly and the paths are tricky. Plan carefully and Nano will make it across." },
  { icon: "🏰", title: "The Castle Gate", text: "The castle gate only opens for a robot who crosses every island. Are you that clever coder?" },
  { icon: "🌈", title: "Rainbow Bridge", text: "Each island you finish adds a colour to the rainbow bridge. Finish them all to light it up!" },
];

/** Thai twins of GAME_STORIES (same order). */
export const GAME_STORIES_TH: Array<{ title: string; text: string }> = [
  { title: "เฟืองที่หายไป", text: "พายุพัดเฟืองของนาโนกระจายไปทั่วเกาะ ช่วยนาโนหาทางกลับบ้านทีละเกาะนะ!" },
  { title: "ปาร์ตี้สนุก", text: "วันนี้วันเกิดนาโน! พานาโนข้ามทุกเกาะไปให้ถึงธงปาร์ตี้ทันกินเค้กนะ" },
  { title: "มังกรใจดี", text: "มังกรใจดีอยากพานาโนไปดูที่โปรดของมัน เธอตามรอยข้ามทุกเกาะได้ไหม?" },
  { title: "หุ่นยนต์อวกาศ", text: "นาโนลงจอดบนเกาะแปลกใหม่ไกลจากบ้าน สำรวจทีละเกาะแล้วปักธงกันเลย!" },
  { title: "แผนที่ขุมทรัพย์", text: "นาโนเจอแผนที่ขุมทรัพย์เก่า แต่ละเกาะคือชิ้นส่วนของแผนที่ ตามหาให้ครบนะ!" },
  { title: "หุบเขาภูเขาไฟ", text: "พื้นสั่นไหวและทางก็ยากมาก วางแผนให้ดี นาโนจะข้ามไปได้แน่" },
  { title: "ประตูปราสาท", text: "ประตูปราสาทจะเปิดให้หุ่นยนต์ที่ข้ามครบทุกเกาะเท่านั้น เธอเป็นนักเขียนโค้ดคนเก่งคนนั้นไหม?" },
  { title: "สะพานสายรุ้ง", text: "ทุกเกาะที่เธอเล่นจบจะเพิ่มสีให้สะพานสายรุ้ง เล่นให้จบทุกเกาะเพื่อให้สะพานสว่างขึ้นนะ!" },
];

export function gameName(p: { icon: number; a: number; b: number; c: number }, lang: L2 = "en"): string {
  if (lang === "th") return `${GAME_ICON[p.icon] ?? GAME_ICON[0]} ${GAME_C_TH[p.c] ?? GAME_C_TH[0]}${GAME_B_TH[p.b] ?? GAME_B_TH[0]}${GAME_A_TH[p.a] ?? GAME_A_TH[0]}`;
  return `${GAME_ICON[p.icon] ?? GAME_ICON[0]} ${GAME_A[p.a] ?? GAME_A[0]} ${GAME_B[p.b] ?? GAME_B[0]} ${GAME_C[p.c] ?? GAME_C[0]}`;
}

const isStrList = (x: unknown): x is string[] => Array.isArray(x) && x.every((v) => typeof v === "string");

/** Made levels read from a save: broken entries are dropped, rules are cleaned, old levels keep no rules. */
export function cleanMade(raw: unknown): MadeLevel[] {
  if (!Array.isArray(raw)) return [];
  const out: MadeLevel[] = [];
  for (const x of raw) {
    if (!x || typeof x !== "object") continue;
    const l = x as Record<string, unknown>;
    if (typeof l.id !== "string" || typeof l.name !== "string" || !isStrList(l.heights) || !isStrList(l.objects) || typeof l.par !== "number") continue;
    if (!l.heights.length || l.heights.length !== l.objects.length || out.some((o) => o.id === l.id)) continue;
    const lv: MadeLevel = {
      id: l.id,
      name: l.name,
      heights: l.heights,
      objects: l.objects,
      par: l.par,
      solution: typeof l.solution === "string" ? l.solution : "",
      created: typeof l.created === "string" ? l.created : "",
    };
    const rules = cleanRules(l.rules);
    // the maker's own program fitted the backpack, so a backpack smaller than the par is damage:
    // grow it back (or drop it) so the level stays solvable
    if (rules && rules.backpack !== null && rules.backpack < lv.par) rules.backpack = lv.par <= MAX_BACKPACK ? lv.par : null;
    if (rules) lv.rules = rules;
    out.push(lv);
  }
  return out;
}

/** Games read from a save: only levels that still exist (once each); a game with fewer than 2 is dropped. */
export function cleanGames(raw: unknown, made: MadeLevel[]): MadeGame[] {
  if (!Array.isArray(raw)) return [];
  const ids = new Set(made.map((l) => l.id));
  const out: MadeGame[] = [];
  for (const x of raw) {
    if (!x || typeof x !== "object") continue;
    const g = x as Record<string, unknown>;
    if (typeof g.id !== "string" || typeof g.name !== "string" || !isStrList(g.levels) || out.some((o) => o.id === g.id)) continue;
    const levels = [...new Set(g.levels.filter((id) => ids.has(id)))].slice(0, GAME_MAX);
    if (levels.length < GAME_MIN) continue;
    const story = typeof g.story === "number" && Number.isInteger(g.story) && g.story >= 0 && g.story < GAME_STORIES.length ? g.story : 0;
    out.push({ id: g.id, name: g.name.slice(0, 80), story, levels, created: typeof g.created === "string" ? g.created : "" });
    if (out.length >= MAX_GAMES) break;
  }
  return out;
}

/** Can this game be saved? A message for the maker, or null. */
export function checkGame(g: { levels: string[]; story: number }, made: MadeLevel[], games: MadeGame[], lang: L2 = "en"): string | null {
  if (games.length >= MAX_GAMES) return T(lang, `เธอมีเกมครบ ${MAX_GAMES} เกมแล้ว ลบสักเกมเพื่อเปิดที่ว่างนะ`, `You already have ${MAX_GAMES} games. Delete one to make room.`);
  if (g.levels.length < GAME_MIN) return T(lang, `เลือกด่านของเธออย่างน้อย ${GAME_MIN} ด่านนะ`, `Pick at least ${GAME_MIN} of your levels.`);
  if (g.levels.length > GAME_MAX) return T(lang, `เกมหนึ่งมีได้มากสุด ${GAME_MAX} ด่าน`, `A game can have up to ${GAME_MAX} levels.`);
  if (new Set(g.levels).size !== g.levels.length) return T(lang, "ด่านหนึ่งอยู่ในเกมได้แค่ครั้งเดียว", "Each level can be in a game only once.");
  if (g.levels.some((id) => !made.some((l) => l.id === id))) return T(lang, "มีด่านหนึ่งหายไปแล้ว เลือกใหม่อีกครั้งนะ", "One of those levels is gone. Pick again.");
  if (!(g.story >= 0 && g.story < GAME_STORIES.length)) return T(lang, "เลือกเรื่องราวให้เกมของเธอนะ", "Pick a story for your game.");
  return null;
}

/** The games after a level is deleted: the level leaves every game; a game left with fewer than 2 levels is removed. */
export function gamesWithout(games: MadeGame[], levelId: string): MadeGame[] {
  return games.map((g) => ({ ...g, levels: g.levels.filter((id) => id !== levelId) })).filter((g) => g.levels.length >= GAME_MIN);
}

/** Games that would be removed if this level were deleted (to warn the maker first). */
export function gamesLostWith(games: MadeGame[], levelId: string): MadeGame[] {
  return games.filter((g) => g.levels.includes(levelId) && g.levels.length - 1 < GAME_MIN);
}

/** The next level this player should play in the game, or null when every level is finished. */
export function nextGameLevel(game: MadeGame, play: GamePlay | undefined): string | null {
  return game.levels.find((id) => !play?.cleared.includes(id)) ?? null;
}

/** A player finished one level of a game: their progress after it, and whether the trophy was just won. */
export function advanceGame(game: MadeGame, play: GamePlay | undefined, levelId: string): { play: GamePlay; trophy: boolean } {
  const cleared = play?.cleared.includes(levelId) || !game.levels.includes(levelId) ? [...(play?.cleared ?? [])] : [...(play?.cleared ?? []), levelId];
  const all = game.levels.every((id) => cleared.includes(id));
  const trophy = all && !play?.done;
  return { play: { cleared, done: !!play?.done || all }, trophy };
}

const orTh = " หรือ ";
