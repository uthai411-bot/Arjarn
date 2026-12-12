// Botopia — the Skill Map: what the child is getting good at, worked out from the levels they finished.
// Pure data code (Node-importable for scripts/verify-botopia.mjs), so imports use ".ts".
//
// Points and stars say "how much"; skills say "good at WHAT". A level trains a skill when its island's
// grade is in the skill's grade range and the island lists one of the skill's curriculum strands (and,
// for some skills, the level itself uses the idea: a loop block, a py2 tag, a Debug level).
// Efficiency counts code levels solved within par. A skill with no ready levels is "Coming soon".
// Adding levels can lower a percentage, so gear a skill unlocks is kept for good in the save (save.ts).

import type { LevelInfo } from "./levels.ts";
import type { GradeId, Strand } from "./curriculum.ts";
import { gradeIdx } from "./progress.ts";
import { ALL_LEVELS, ISLANDS, type Island } from "./world.ts";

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
  | "aieng"
  | "reasoning"
  | "oop"
  | "dsa"
  | "complexity"
  | "graphs"
  | "systems"
  | "databases"
  | "security"
  | "compilers"
  | "mleng"
  | "softeng"
  // added with the 16-grade curriculum: one per strand the older skills did not cover
  | "reading"
  | "bits"
  | "networks"
  | "safety"
  | "computers"
  | "data"
  | "maths"
  | "design"
  | "society";

export interface SkillDef {
  id: SkillId;
  name: string;
  icon: string;
  color: string;
  /** what this skill means, for a child */
  what: string;
  /** grades whose islands train it (inclusive) */
  grades: [GradeId, GradeId];
  /** levels that train this skill (only from ready islands) */
  levels: LevelInfo[];
  /** no ready level trains it yet */
  soon: boolean;
}

interface Rule {
  grades: [GradeId, GradeId];
  /** the island must list one of these strands (any strand when missing) */
  strands?: Strand[];
  /** and the level must use the idea */
  only?: (l: LevelInfo, isl: Island) => boolean;
}

const has = (l: LevelInfo, ...p: string[]) => l.kind === "code" && (l.palette ?? []).some((x) => p.includes(x));
const tagged = (l: LevelInfo, ...t: string[]) => l.kind === "code" && (l.py2Tags ?? []).some((x) => t.includes(x));
const LABS = ["sort", "train", "reward", "chat"];
const lab = (l: LevelInfo) => LABS.includes(l.kind);
const topic = (re: RegExp) => (_: LevelInfo, isl: Island) => re.test(isl.cs);
const GRAPH = /graph|path|route|flow|spanning|dijkstra/i;
const TREES = /stack|queue|tree|heap|hash|linked|union-find|structure/i;

const BLOCKS: [GradeId, GradeId] = ["G1", "G6"];
const PY: [GradeId, GradeId] = ["G7", "G8"];
const ALGO: [GradeId, GradeId] = ["G9", "G12"];
const SCHOOL: [GradeId, GradeId] = ["G1", "G12"];
const UNI: [GradeId, GradeId] = ["Y1", "Y4"];

const DEFS: Array<Omit<SkillDef, "levels" | "soon" | "grades"> & Rule> = [
  // blocks (G1-G6): what the child's programs use
  { id: "sequence", name: "Step by step", icon: "👣", color: "#3d6fe0", what: "Putting commands in the right order", grades: BLOCKS, only: (l) => l.kind === "code" && !has(l, "rep", "until", "while", "if", "ifelse", "fn") },
  { id: "loops", name: "Loops", icon: "🔁", color: "#f0a020", what: "Repeating commands instead of writing them again", grades: BLOCKS, only: (l) => has(l, "rep", "until", "while") },
  { id: "conditions", name: "If / else", icon: "🔀", color: "#16a2b8", what: "Letting sensors decide what Nano does", grades: BLOCKS, only: (l) => has(l, "if", "ifelse", "while") },
  { id: "functions", name: "Functions", icon: "🧩", color: "#d6457a", what: "Naming a group of commands and reusing it", grades: BLOCKS, only: (l) => has(l, "fn") },
  { id: "debugging", name: "Debugging", icon: "🐞", color: "#e5383b", what: "Finding and fixing mistakes", grades: BLOCKS, only: (l) => l.tag === "Debug" },
  { id: "efficiency", name: "Short code", icon: "✂️", color: "#d4a017", what: "Solving with as few blocks as possible", grades: BLOCKS, only: (l) => l.kind === "code" },
  { id: "ai", name: "AI training", icon: "🧠", color: "#7c4dff", what: "Teaching Nano with data, examples and rewards", grades: BLOCKS, strands: ["AI"], only: (l) => l.kind !== "code" },
  // typed Python (G7-G8)
  { id: "variables", name: "Variables & lists", icon: "📦", color: "#12a689", what: "Storing values and lists, and printing answers", grades: PY, only: (l) => tagged(l, "var", "list", "print", "param") },
  { id: "logic", name: "Logic", icon: "⚖️", color: "#3d5afe", what: "Using elif, and, or and == to make smart choices", grades: PY, only: (l) => tagged(l, "logic") },
  { id: "ml", name: "Machine learning", icon: "🤖", color: "#c13fe0", what: "Building neurons and letting Nano learn from data", grades: PY, strands: ["AI"] },
  // algorithms (G9-G12)
  { id: "algorithms", name: "Algorithms", icon: "🧮", color: "#e0662b", what: "Searching, sorting, recursion and shortest paths", grades: ALGO, only: (l) => tagged(l, "algo", "recursion", "graph", "param", "logic") },
  { id: "structures", name: "Data structures", icon: "🗃️", color: "#2b9be0", what: "Text, dictionaries, grids and graphs", grades: ALGO, only: (l) => tagged(l, "string", "dict", "graph", "list", "var", "print") },
  { id: "aieng", name: "AI engineering", icon: "🛰️", color: "#d6336c", what: "Building, training and testing AI models", grades: ALGO, only: (l, isl) => tagged(l, "ml") || isl.strands.includes("AI") },
  // every school grade, by strand
  { id: "reading", name: "Code detective", icon: "🔍", color: "#5b6cff", what: "Predicting, tracing and testing programs before you run them", grades: SCHOOL, strands: ["PRG", "ALG", "DBG"], only: (l) => l.kind !== "code" && !lab(l) },
  { id: "bits", name: "Bits & codes", icon: "💡", color: "#ffb020", what: "Numbers, pictures and text made of 0s and 1s", grades: SCHOOL, strands: ["REP"] },
  { id: "networks", name: "Networks", icon: "📡", color: "#0096c7", what: "How messages travel as packets through routers", grades: SCHOOL, strands: ["NET"] },
  { id: "safety", name: "Online safety", icon: "🔐", color: "#c0392b", what: "Strong passwords, privacy and spotting tricks", grades: SCHOOL, strands: ["SEC"] },
  { id: "computers", name: "Inside computers", icon: "🖥️", color: "#607d8b", what: "How the parts of a computer work together", grades: SCHOOL, strands: ["SYS"] },
  { id: "data", name: "Data detective", icon: "📊", color: "#0f8b8d", what: "Collecting, sorting and asking questions of data", grades: SCHOOL, strands: ["DAT"] },
  { id: "maths", name: "Maths for code", icon: "📐", color: "#8e44ec", what: "Counting, patterns and number tricks programs use", grades: SCHOOL, strands: ["MTH"] },
  { id: "design", name: "Design & projects", icon: "🎨", color: "#ff7a45", what: "Planning, building and improving a project with others", grades: SCHOOL, strands: ["DES"] },
  { id: "society", name: "Tech & people", icon: "🤝", color: "#43a047", what: "Using technology and AI fairly, kindly and safely", grades: ["G1", "Y4"], strands: ["IMP"] },
  // university (Y1-Y4)
  { id: "reasoning", name: "Logic & proofs", icon: "🔦", color: "#4cc9f0", what: "Truth tables, sets, proofs and machines that follow rules", grades: UNI, strands: ["MTH"] },
  { id: "oop", name: "Objects & classes", icon: "🧱", color: "#80b918", what: "Building programs out of objects that keep their own data", grades: UNI, strands: ["PRG"] },
  { id: "dsa", name: "Stacks, queues & trees", icon: "🌳", color: "#2d6a4f", what: "Clever ways to store data: stacks, queues, hash maps, trees and heaps", grades: UNI, strands: ["ALG", "DAT"], only: topic(TREES) },
  { id: "complexity", name: "Fast algorithms", icon: "⚡", color: "#bc6c25", what: "Counting steps with Big-O and finding much faster ways", grades: UNI, strands: ["ALG"], only: (l, isl) => !GRAPH.test(isl.cs) && !TREES.test(isl.cs) },
  { id: "graphs", name: "Graphs & routes", icon: "🕸️", color: "#6a4c93", what: "Exploring maps and networks to find the best route", grades: UNI, strands: ["ALG"], only: topic(GRAPH) },
  { id: "systems", name: "Computer systems", icon: "💾", color: "#00b4d8", what: "How chips, operating systems and networks really work", grades: UNI, strands: ["SYS", "NET"] },
  { id: "databases", name: "Databases", icon: "🗄️", color: "#8d99ae", what: "Storing data in tables and asking it smart questions", grades: UNI, strands: ["DAT"] },
  { id: "security", name: "Security", icon: "🛡️", color: "#d00000", what: "Keeping secrets safe with hashes, ciphers and keys", grades: UNI, strands: ["SEC"] },
  { id: "compilers", name: "Languages & compilers", icon: "🔤", color: "#3a86ff", what: "Turning code into tokens, trees and answers", grades: UNI, only: topic(/compil|pars|grammar|token|lambda|automat|regex/i) },
  { id: "mleng", name: "ML engineering", icon: "🧪", color: "#ff7b00", what: "Training, testing and improving machine learning models", grades: UNI, strands: ["AI"] },
  { id: "softeng", name: "Software engineering", icon: "🎓", color: "#ffb703", what: "Testing, debugging and designing a big project with care", grades: UNI, strands: ["DES", "DBG"] },
];

/** Does this rule's grade range and strands cover this island? */
const covers = (r: Rule, isl: Island) => {
  const g = gradeIdx(isl.gradeId);
  return g >= gradeIdx(r.grades[0]) && g <= gradeIdx(r.grades[1]) && (!r.strands || isl.strands.some((s) => r.strands!.includes(s)));
};

export const SKILLS: SkillDef[] = DEFS.map(({ strands, only, ...k }) => {
  const levels = ALL_LEVELS.filter((l) => {
    const isl = ISLANDS[l.island - 1];
    return covers({ grades: k.grades, strands }, isl) && (!only || only(l, isl));
  });
  return { ...k, levels, soon: levels.length === 0 };
});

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

/** Scores for every skill; "Coming soon" skills score 0 with tier "Coming soon" (leave them out of totals). */
export function skillScores(levels: LevelRecs): SkillScore[] {
  return SKILLS.map((skill) => {
    const done = skill.levels.filter((l) => (skill.id === "efficiency" ? levels[l.n]?.parStar : levels[l.n]?.done)).length;
    const total = skill.levels.length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    return { skill, done, total, pct, tier: skill.soon ? "Coming soon" : tierOf(pct) };
  });
}

export function skillPct(levels: LevelRecs, id: SkillId): number {
  return skillScores(levels).find((s) => s.skill.id === id)?.pct ?? 0;
}

/** Code levels where the child now uses fewer blocks than on their first clear. */
export function growth(levels: LevelRecs): Array<{ level: LevelInfo; first: number; now: number }> {
  return ALL_LEVELS.flatMap((level) => {
    const r = levels[level.n];
    if (level.kind !== "code" || r?.first == null || r.bestBlocks == null || r.bestBlocks >= r.first) return [];
    return [{ level, first: r.first, now: r.bestBlocks }];
  });
}
