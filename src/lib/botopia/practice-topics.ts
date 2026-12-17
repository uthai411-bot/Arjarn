// Practice Arcade: topics, challenge types and the adaptive tiers. Pure data and small helpers, kept apart
// from the puzzle generator (practice.ts, which needs the Python interpreter) so the save and the menus
// don't load the generator on every page. practice.ts re-exports all of this.

import type { CodeLevel } from "./levels.ts";

// ---------------------------------------------------------------- topics

export type TopicId =
  | "tinysteps"
  | "tinyloops"
  | "tinybugs"
  | "seq"
  | "loops"
  | "until"
  | "sensors"
  | "functions"
  | "debug"
  | "python"
  | "vars"
  | "lists"
  | "strings"
  | "params"
  | "search"
  | "recursion"
  | "dicts"
  | "bfs"
  | "knn";

/** Challenge types. Speed has no clock: it only counts Nano's moves. */
export type Challenge = "classic" | "fewest" | "bug" | "predict" | "speed";

export const TIERS = ["Easy", "Medium", "Hard", "Expert"] as const;
export const EXPERT = 3;

export interface Topic {
  id: TopicId;
  name: string;
  icon: string;
  /** 1-4, the world of the island that teaches it */
  world: 1 | 2 | 3 | 4;
  /** the island that teaches it: the topic opens when that island's boss is beaten */
  island: number;
  what: string;
  /** a short tip shown after a win */
  tip: string;
  /** challenge types, taken in turn as the seeds go up */
  kinds: Challenge[];
  /** Little Bots topic (Grades 1-3, ages 6-8): picture blocks, short read-aloud text, tiny maps */
  little?: boolean;
}

const BLOCK_KINDS: Challenge[] = ["classic", "fewest", "predict", "classic", "bug"];
const PY2_KINDS: Challenge[] = ["classic", "predict", "classic", "bug", "fewest"];

export const TOPICS: Topic[] = [
  { id: "tinysteps", name: "Little Steps", icon: "🐾", world: 1, island: 22, little: true, what: "Go, turn and jump to the flag", tip: "Be Nano! Point your finger and walk the path, one block at a time.", kinds: ["classic", "classic", "speed", "classic", "bug"] },
  { id: "tinyloops", name: "Little Loops", icon: "🔁", world: 1, island: 29, little: true, what: "Repeat blocks for long roads and patterns", tip: "Find the part that happens again and again. Put it in Repeat!", kinds: ["classic", "fewest", "classic", "bug"] },
  { id: "tinybugs", name: "Little Bug Hunt", icon: "🐞", world: 1, island: 26, little: true, what: "One block is wrong: find it and fix it", tip: "Watch Nano go. Where does it first go wrong? Fix just that block.", kinds: ["bug"] },
  { id: "seq", name: "Step by Step", icon: "👣", world: 1, island: 1, what: "Put moves in the right order", tip: "Every turn and every step is one instruction. Programs run in order, top to bottom.", kinds: ["classic", "speed", "predict", "classic", "speed", "bug"] },
  { id: "loops", name: "Loops", icon: "🔁", world: 1, island: 2, what: "Repeat steps instead of writing them again", tip: "Spot the pattern first. The part that repeats goes inside the loop.", kinds: BLOCK_KINDS },
  { id: "until", name: "Repeat Until", icon: "⏩", world: 1, island: 3, what: "Loops that stop when a sensor says so", tip: "A sensor loop works on roads of ANY length. That's why one program fits every map.", kinds: BLOCK_KINDS },
  { id: "sensors", name: "If / Else", icon: "🔀", world: 1, island: 3, what: "Let sensors choose what Nano does", tip: "If / else is a fork in your program: the sensor picks which way it goes.", kinds: BLOCK_KINDS },
  { id: "functions", name: "My Move", icon: "⭐", world: 1, island: 6, what: "Name a group of moves and reuse it", tip: "Teach a skill once, then just say its name. Fix it once and every call gets better.", kinds: BLOCK_KINDS },
  { id: "debug", name: "Bug Hunt", icon: "🐞", world: 1, island: 6, what: "Find and fix the broken step", tip: "Run it, watch where it first goes wrong, and change only that part.", kinds: ["bug"] },
  { id: "python", name: "Python Steps", icon: "🐍", world: 1, island: 8, what: "Type Nano's programs in Python", tip: "Indentation (the spaces in front) decides which lines are inside a loop or a def.", kinds: ["classic", "fewest", "speed", "predict", "bug"] },
  { id: "vars", name: "Variables & Print", icon: "📦", world: 2, island: 9, what: "Count, add and print with variables", tip: "Start a counter at the right value, change it inside the loop, print it after the loop.", kinds: PY2_KINDS },
  { id: "strings", name: "Text Tricks", icon: "🔤", world: 3, island: 16, what: "Loop through text letter by letter", tip: "for ch in word: visits every letter in order. Build new text with +.", kinds: PY2_KINDS },
  { id: "lists", name: "Lists & Loops", icon: "📋", world: 2, island: 11, what: "Collect values in lists and loop over them", tip: "A list keeps values in order. append() adds to the end; positions start at 0.", kinds: PY2_KINDS },
  { id: "params", name: "Functions with Inputs", icon: "🧩", world: 3, island: 13, what: "def with inputs, and return answers", tip: "Inputs go in through the brackets; return sends the answer back out.", kinds: PY2_KINDS },
  { id: "recursion", name: "Recursion", icon: "🪆", world: 3, island: 13, what: "Functions that call themselves", tip: "Every recursive function needs a base case that stops it, and a smaller problem each call.", kinds: PY2_KINDS },
  { id: "search", name: "Search & Sort", icon: "🔎", world: 3, island: 14, what: "Find, pick the best, and sort", tip: "Searching and sorting are loops plus comparisons. Count from 0, check the edges!", kinds: PY2_KINDS },
  { id: "dicts", name: "Dictionaries", icon: "🗃️", world: 4, island: 17, what: "Look up and count with keys", tip: "A dictionary finds a value by its key in one step: counts[key] += 1.", kinds: PY2_KINDS },
  { id: "bfs", name: "Grids & BFS", icon: "🧭", world: 4, island: 19, what: "Read a map as data and find shortest paths", tip: "BFS explores in rings: everything 1 step away, then 2, then 3. The first visit is the shortest.", kinds: PY2_KINDS },
  { id: "knn", name: "Nearest Neighbour", icon: "🤖", world: 4, island: 20, what: "Let data decide: nearest examples and accuracy", tip: "k-nearest neighbours asks the closest examples to vote. Always test on data the model hasn't seen.", kinds: PY2_KINDS },
];

/** Thai words for each topic (the English stays on the topic itself). */
export const TOPIC_TH: Record<TopicId, { nameTh: string; whatTh: string; tipTh: string }> = {
  tinysteps: { nameTh: "ก้าวเล็กๆ", whatTh: "เดิน เลี้ยว และกระโดดไปที่ธง", tipTh: "ลองเป็นนาโนดูสิ! ชี้นิ้วแล้วเดินตามทาง ทีละบล็อก" },
  tinyloops: { nameTh: "วนซ้ำเล็กๆ", whatTh: "บล็อกทำซ้ำสำหรับทางยาวและลวดลาย", tipTh: "หาส่วนที่เกิดซ้ำไปเรื่อยๆ แล้วใส่ไว้ในทำซ้ำเลย!" },
  tinybugs: { nameTh: "ตามล่าบั๊กเล็กๆ", whatTh: "มีบล็อกผิดอยู่หนึ่งอัน หาให้เจอแล้วแก้", tipTh: "ดูนาโนเดิน แล้วหาว่าเริ่มผิดตรงไหน แก้แค่บล็อกนั้นพอ" },
  seq: { nameTh: "ทีละขั้น", whatTh: "เรียงท่าเคลื่อนที่ให้ถูกลำดับ", tipTh: "การเลี้ยวและการก้าวแต่ละครั้งคือคำสั่งหนึ่งอัน โปรแกรมทำงานเรียงจากบนลงล่าง" },
  loops: { nameTh: "ทำซ้ำ", whatTh: "ทำขั้นตอนซ้ำแทนการเขียนใหม่", tipTh: "มองหาแบบแผนก่อน ส่วนที่ซ้ำให้ใส่ไว้ในลูป" },
  until: { nameTh: "ทำซ้ำจนถึง", whatTh: "ลูปที่หยุดเมื่อเซนเซอร์บอก", tipTh: "ลูปเซนเซอร์ใช้ได้กับทางทุกความยาว เลยใช้โปรแกรมเดียวได้ทุกแผนที่" },
  sensors: { nameTh: "ถ้า / ไม่งั้น", whatTh: "ให้เซนเซอร์เลือกว่านาโนจะทำอะไร", tipTh: "ถ้า / ไม่งั้น เหมือนทางแยกในโปรแกรม เซนเซอร์เป็นคนเลือกทาง" },
  functions: { nameTh: "ท่าของฉัน", whatTh: "ตั้งชื่อให้ชุดท่าแล้วเอากลับมาใช้ใหม่", tipTh: "สอนท่าครั้งเดียว แล้วเรียกชื่อได้เลย แก้ครั้งเดียว ทุกที่ก็ดีขึ้น" },
  debug: { nameTh: "ตามล่าบั๊ก", whatTh: "หาขั้นที่เสียแล้วแก้ให้ถูก", tipTh: "ลองรัน ดูว่าเริ่มผิดตรงไหน แล้วแก้แค่ตรงนั้น" },
  python: { nameTh: "ก้าวแรกกับไพทอน", whatTh: "พิมพ์โปรแกรมของนาโนด้วยไพทอน", tipTh: "ย่อหน้า (ช่องว่างหน้าบรรทัด) บอกว่าบรรทัดไหนอยู่ในลูปหรือ def" },
  vars: { nameTh: "ตัวแปรและการพิมพ์", whatTh: "นับ บวก และพิมพ์ด้วยตัวแปร", tipTh: "เริ่มตัวนับที่ค่าที่ถูก เปลี่ยนค่าในลูป แล้วพิมพ์หลังลูป" },
  strings: { nameTh: "เล่นกับข้อความ", whatTh: "วนอ่านข้อความทีละตัวอักษร", tipTh: "for ch in word: จะไล่ไปทุกตัวอักษรตามลำดับ ต่อข้อความใหม่ด้วย +" },
  lists: { nameTh: "ลิสต์และลูป", whatTh: "เก็บค่าไว้ในลิสต์แล้ววนดู", tipTh: "ลิสต์เก็บค่าเรียงตามลำดับ append() เพิ่มท้ายลิสต์ และตำแหน่งเริ่มที่ 0" },
  params: { nameTh: "ฟังก์ชันที่มีค่าเข้า", whatTh: "def ที่รับค่าเข้า และส่งคำตอบกลับ", tipTh: "ค่าเข้าส่งผ่านวงเล็บ ส่วน return ส่งคำตอบกลับออกมา" },
  recursion: { nameTh: "เรียกซ้ำ", whatTh: "ฟังก์ชันที่เรียกตัวเอง", tipTh: "ฟังก์ชันเรียกซ้ำต้องมีกรณีฐานที่หยุดได้ และทุกครั้งที่เรียกปัญหาต้องเล็กลง" },
  search: { nameTh: "ค้นหาและเรียง", whatTh: "หา เลือกตัวที่ดีที่สุด และเรียงลำดับ", tipTh: "การค้นหาและเรียงคือลูปกับการเปรียบเทียบ นับจาก 0 และเช็กขอบด้วยนะ!" },
  dicts: { nameTh: "ดิกชันนารี", whatTh: "ค้นหาและนับด้วยคีย์", tipTh: "ดิกชันนารีหาค่าจากคีย์ได้ในก้าวเดียว counts[key] += 1" },
  bfs: { nameTh: "ตารางและ BFS", whatTh: "อ่านแผนที่เป็นข้อมูลแล้วหาทางสั้นสุด", tipTh: "BFS สำรวจเป็นวงๆ ห่าง 1 ก้าว แล้ว 2 แล้ว 3 ที่ไปถึงก่อนคือทางสั้นสุด" },
  knn: { nameTh: "เพื่อนบ้านใกล้สุด", whatTh: "ให้ข้อมูลตัดสิน ตัวอย่างใกล้สุดและความแม่นยำ", tipTh: "k-nearest neighbours ให้ตัวอย่างที่ใกล้สุดโหวต และต้องทดสอบกับข้อมูลที่โมเดลไม่เคยเห็นเสมอ" },
};

export const TIERS_TH = ["ง่าย", "กลาง", "ยาก", "เซียน"] as const;

export const CHALLENGES_TH: Record<Challenge, { nameTh: string; goalTh: string }> = {
  classic: { nameTh: "คลาสสิก", goalTh: "แก้ปริศนาตามแบบของเธอ" },
  fewest: { nameTh: "บล็อกน้อยสุด", goalTh: "ชนะด้วยบล็อกเท่าค่ามาตรฐานหรือน้อยกว่า ทำให้สั้นและฉลาดเลย!" },
  bug: { nameTh: "ล่าบั๊ก", goalTh: "โปรแกรมนี้มีบั๊ก หาให้เจอแล้วแก้เลย!" },
  predict: { nameTh: "ทายผล", goalTh: "อ่านโปรแกรมแล้วทายว่าจะเกิดอะไร ไม่ต้องเขียนโค้ด!" },
  speed: { nameTh: "วิ่งแข่งเวลา", goalTh: "หาทางที่เดินน้อยก้าวที่สุด ไม่มีจับเวลา ค่อยๆ คิดได้เลย!" },
};

export const topicById = (id: string): Topic | undefined => TOPICS.find((t) => t.id === id);

export const CHALLENGES: Record<Challenge, { name: string; icon: string; goal: string }> = {
  classic: { name: "Classic", icon: "🧩", goal: "Solve the puzzle your way." },
  fewest: { name: "Fewest blocks", icon: "✂️", goal: "Win using par or fewer. Make it short and smart!" },
  bug: { name: "Bug hunt", icon: "🐞", goal: "This program has a bug. Find it and fix it!" },
  predict: { name: "Predict", icon: "🔮", goal: "Read the program and guess what happens. No coding!" },
  speed: { name: "Speed run", icon: "⚡", goal: "Find the route with the fewest moves. No clock: take your time!" },
};

export interface PracticeInfo {
  topic: TopicId;
  tier: number;
  /** the seed this puzzle was made from (the next puzzle uses seed + 1) */
  seed: number;
  kind: Challenge;
  /** Predict: the program to read, the question, the choices and the right one (on the main map) */
  predict?: { program: string; question: string; options: string[]; answer: number };
  /** Speed: the fewest moves that can win on the main map */
  bestMoves?: number;
}

export type PracticeLevel = CodeLevel & { practice: PracticeInfo };

/** Practice numbers start here, far away from island levels (1..100). Never stored in save.levels. */
export const PRACTICE_N = 8000;

// ---------------------------------------------------------------- adaptive tiers (pure, used by save.ts)

export interface PracticeRecord {
  /** 0 Easy .. 3 Expert */
  tier: number;
  /** highest tier reached (the child may pick any tier up to here) */
  top: number;
  wins: number;
  /** the next seed to play */
  seed: number;
  /** clean wins / struggles in a row at this tier */
  clean: number;
  rough: number;
  /** Speed runs finished with the best possible number of moves */
  perfect: number;
}

export const blankPractice = (): PracticeRecord => ({ tier: 0, top: 0, wins: 0, seed: 1, clean: 0, rough: 0, perfect: 0 });

/** How a puzzle went: clean = few failed runs and hints, struggle = many (or skipped after trying hard). */
export type PracticeOutcome = "clean" | "ok" | "struggle";

/**
 * Adaptive difficulty: 3 clean wins in a row move up a tier, 2 struggles in a row move down one.
 * Never a penalty: rewards and wins are never taken away. Returns the tier change.
 */
export function adaptTier(rec: PracticeRecord, o: PracticeOutcome): -1 | 0 | 1 {
  if (o === "clean") {
    rec.clean++;
    rec.rough = 0;
  } else if (o === "struggle") {
    rec.rough++;
    rec.clean = 0;
  } else rec.rough = 0;
  if (rec.clean >= 3 && rec.tier < EXPERT) {
    rec.tier++;
    rec.top = Math.max(rec.top, rec.tier);
    rec.clean = rec.rough = 0;
    return 1;
  }
  if (rec.rough >= 2 && rec.tier > 0) {
    rec.tier--;
    rec.clean = rec.rough = 0;
    return -1;
  }
  return 0;
}

/** clean: at most 1 failed run and 1 hint; struggle: 4+ failed runs or every hint. */
export function outcomeOf(fails: number, hints: number): PracticeOutcome {
  if (fails >= 4 || hints >= 3) return "struggle";
  return fails <= 1 && hints <= 1 ? "clean" : "ok";
}
