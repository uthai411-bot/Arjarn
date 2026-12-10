// Botopia — the Skill Map: what the child is getting good at, worked out from the levels they finished.
// Pure data code (Node-importable for scripts/verify-botopia.mjs), so imports use ".ts".
//
// Points and stars say "how much"; skills say "good at WHAT". Every level counts toward the
// skills its blocks or lab teach. Efficiency counts code levels solved within par.

import type { BotLevel } from "./levels.ts";
import { ALL_LEVELS } from "./world.ts";

export type SkillId = "sequence" | "loops" | "conditions" | "functions" | "debugging" | "efficiency" | "ai";

export interface SkillDef {
  id: SkillId;
  name: string;
  icon: string;
  color: string;
  /** what this skill means, for a child */
  what: string;
  /** levels that train this skill */
  levels: BotLevel[];
}

const has = (l: BotLevel, ...p: string[]) => l.kind === "code" && l.palette.some((x) => p.includes(x));

export const SKILLS: SkillDef[] = [
  {
    id: "sequence",
    name: "Step by step",
    icon: "👣",
    color: "#3d6fe0",
    what: "Putting commands in the right order",
    levels: ALL_LEVELS.filter((l) => l.kind === "code" && !has(l, "rep", "until", "while", "if", "ifelse", "fn")),
  },
  { id: "loops", name: "Loops", icon: "🔁", color: "#f0a020", what: "Repeating commands instead of writing them again", levels: ALL_LEVELS.filter((l) => has(l, "rep", "until", "while")) },
  { id: "conditions", name: "If / else", icon: "🔀", color: "#16a2b8", what: "Letting sensors decide what Nano does", levels: ALL_LEVELS.filter((l) => has(l, "if", "ifelse", "while")) },
  { id: "functions", name: "Functions", icon: "🧩", color: "#d6457a", what: "Naming a group of commands and reusing it", levels: ALL_LEVELS.filter((l) => has(l, "fn")) },
  { id: "debugging", name: "Debugging", icon: "🐞", color: "#e5383b", what: "Finding and fixing mistakes", levels: ALL_LEVELS.filter((l) => l.tag === "Debug") },
  { id: "efficiency", name: "Short code", icon: "✂️", color: "#d4a017", what: "Solving with as few blocks as possible", levels: ALL_LEVELS.filter((l) => l.kind === "code") },
  { id: "ai", name: "AI training", icon: "🧠", color: "#7c4dff", what: "Teaching Nano with data, examples and rewards", levels: ALL_LEVELS.filter((l) => l.kind !== "code") },
];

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
