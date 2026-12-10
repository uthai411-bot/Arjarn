// Botopia — the Skill Map: what the child is getting good at, worked out from the levels they finished.
// Pure data code (Node-importable for scripts/verify-botopia.mjs), so imports use ".ts".
//
// Points and stars say "how much"; skills say "good at WHAT". Every level counts toward the
// skills its blocks or lab teach. Efficiency counts code levels solved within par.

import type { BotLevel } from "./levels.ts";
import { ALL_LEVELS } from "./world.ts";

export type SkillId =
  | "sequence"
  | "loops"
  | "conditions"
  | "functions"
  | "debugging"
  | "efficiency"
  | "ai"
  | "variables"
  | "logic"
  | "ml"
  | "algorithms"
  | "structures"
  | "aieng";

export interface SkillDef {
  id: SkillId;
  name: string;
  icon: string;
  color: string;
  /** what this skill means, for a child */
  what: string;
  /** levels that train this skill */
  levels: BotLevel[];
  /** 1 = islands 1-8, 2 = islands 9-12, 3 = islands 13-20 (Worlds 3 and 4) */
  world: 1 | 2 | 3;
}

const has = (l: BotLevel, ...p: string[]) => l.kind === "code" && l.palette.some((x) => p.includes(x));
const tagged = (l: BotLevel, ...t: string[]) => l.kind === "code" && (l.py2Tags ?? []).some((x) => t.includes(x));

// Each group of skills only counts its own islands, so a skill a child has already mastered
// (and the Workshop gear it unlocked) never drops when new islands are added.
const W1 = ALL_LEVELS.filter((l) => l.island <= 8);
const W2 = ALL_LEVELS.filter((l) => l.island > 8 && l.island <= 12);
const W3 = ALL_LEVELS.filter((l) => l.island > 12);

const WORLD1: Array<Omit<SkillDef, "world">> = [
  {
    id: "sequence",
    name: "Step by step",
    icon: "👣",
    color: "#3d6fe0",
    what: "Putting commands in the right order",
    levels: W1.filter((l) => l.kind === "code" && !has(l, "rep", "until", "while", "if", "ifelse", "fn")),
  },
  { id: "loops", name: "Loops", icon: "🔁", color: "#f0a020", what: "Repeating commands instead of writing them again", levels: W1.filter((l) => has(l, "rep", "until", "while")) },
  { id: "conditions", name: "If / else", icon: "🔀", color: "#16a2b8", what: "Letting sensors decide what Nano does", levels: W1.filter((l) => has(l, "if", "ifelse", "while")) },
  { id: "functions", name: "Functions", icon: "🧩", color: "#d6457a", what: "Naming a group of commands and reusing it", levels: W1.filter((l) => has(l, "fn")) },
  { id: "debugging", name: "Debugging", icon: "🐞", color: "#e5383b", what: "Finding and fixing mistakes", levels: W1.filter((l) => l.tag === "Debug") },
  { id: "efficiency", name: "Short code", icon: "✂️", color: "#d4a017", what: "Solving with as few blocks as possible", levels: W1.filter((l) => l.kind === "code") },
  { id: "ai", name: "AI training", icon: "🧠", color: "#7c4dff", what: "Teaching Nano with data, examples and rewards", levels: W1.filter((l) => l.kind !== "code") },
];

const WORLD2: Array<Omit<SkillDef, "world">> = [
  { id: "variables", name: "Variables & lists", icon: "📦", color: "#12a689", what: "Storing values and lists, and printing answers", levels: W2.filter((l) => tagged(l, "var", "list", "print", "param")) },
  { id: "logic", name: "Logic", icon: "⚖️", color: "#3d5afe", what: "Using elif, and, or and == to make smart choices", levels: W2.filter((l) => tagged(l, "logic")) },
  { id: "ml", name: "Machine learning", icon: "🤖", color: "#c13fe0", what: "Building neurons and letting Nano learn from data", levels: W2.filter((l) => l.island === 12) },
];

const WORLD3: Array<Omit<SkillDef, "world">> = [
  { id: "algorithms", name: "Algorithms", icon: "🧮", color: "#e0662b", what: "Searching, sorting, recursion and shortest paths", levels: W3.filter((l) => tagged(l, "algo", "recursion", "graph", "param", "logic")) },
  { id: "structures", name: "Data structures", icon: "🗃️", color: "#2b9be0", what: "Text, dictionaries, grids and graphs", levels: W3.filter((l) => tagged(l, "string", "dict", "graph", "list", "var", "print")) },
  { id: "aieng", name: "AI engineering", icon: "🛰️", color: "#d6336c", what: "Building, training and testing AI models", levels: W3.filter((l) => tagged(l, "ml") || l.island === 20) },
];

export const SKILLS: SkillDef[] = [
  ...WORLD1.map((k) => ({ ...k, world: 1 as const })),
  ...WORLD2.map((k) => ({ ...k, world: 2 as const })),
  ...WORLD3.map((k) => ({ ...k, world: 3 as const })),
].filter((k) => k.levels.length > 0);

export type LevelRecs = Record<number, { done?: boolean; parStar?: boolean; bestBlocks?: number | null; first?: number | null } | undefined>;

export interface SkillScore {
  skill: SkillDef;
  done: number;
  total: number;
  pct: number;
  tier: string;
}

export function tierOf(pct: number): string {
  if (pct >= 100) return "Master";
  if (pct >= 67) return "Strong";
  if (pct >= 34) return "Getting good";
  if (pct > 0) return "Beginner";
  return "Not yet";
}

export function skillScores(levels: LevelRecs): SkillScore[] {
  return SKILLS.map((skill) => {
    const done = skill.levels.filter((l) => (skill.id === "efficiency" ? levels[l.n]?.parStar : levels[l.n]?.done)).length;
    const total = skill.levels.length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    return { skill, done, total, pct, tier: tierOf(pct) };
  });
}

export function skillPct(levels: LevelRecs, id: SkillId): number {
  return skillScores(levels).find((s) => s.skill.id === id)?.pct ?? 0;
}

/** Code levels where the child now uses fewer blocks than on their first clear. */
export function growth(levels: LevelRecs): Array<{ level: BotLevel; first: number; now: number }> {
  return ALL_LEVELS.flatMap((level) => {
    const r = levels[level.n];
    if (level.kind !== "code" || r?.first == null || r.bestBlocks == null || r.bestBlocks >= r.first) return [];
    return [{ level, first: r.first, now: r.bestBlocks }];
  });
}
