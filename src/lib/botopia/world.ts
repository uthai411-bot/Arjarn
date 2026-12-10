// Botopia — the islands and every level (island i, level j => n = (i-1)*5 + j).
// World 1 = islands 1-8 (Grade 4-6, blocks then Python), World 2 = islands 9-12 (Grade 7-8, full typed Python),
// World 3 = islands 13-16 (Grade 9-10, algorithms), World 4 = islands 17-20 (Grade 11-12, data structures, graphs and AI).

import type { BotLevel, LevelDef, Theme } from "./levels.ts";
import { ISLAND_1 } from "./islands/i1.ts";
import { ISLAND_2 } from "./islands/i2.ts";
import { ISLAND_3 } from "./islands/i3.ts";
import { ISLAND_4 } from "./islands/i4.ts";
import { ISLAND_5 } from "./islands/i5.ts";
import { ISLAND_6 } from "./islands/i6.ts";
import { ISLAND_7 } from "./islands/i7.ts";
import { ISLAND_8 } from "./islands/i8.ts";
import { ISLAND_9 } from "./islands/i9.ts";
import { ISLAND_10 } from "./islands/i10.ts";
import { ISLAND_11 } from "./islands/i11.ts";
import { ISLAND_12 } from "./islands/i12.ts";
import { ISLAND_13 } from "./islands/i13.ts";
import { ISLAND_14 } from "./islands/i14.ts";
import { ISLAND_15 } from "./islands/i15.ts";
import { ISLAND_16 } from "./islands/i16.ts";
import { ISLAND_17 } from "./islands/i17.ts";
import { ISLAND_18 } from "./islands/i18.ts";
import { ISLAND_19 } from "./islands/i19.ts";
import { ISLAND_20 } from "./islands/i20.ts";

export interface Island {
  id: number;
  name: string;
  grade: string;
  theme: Theme;
  color: string;
  /** 1 = Grade 4-6 islands, 2 = Grade 7-8, 3 = Grade 9-10, 4 = Grade 11-12 */
  world: 1 | 2 | 3 | 4;
  /** computing topic (Thai IPST curriculum) */
  cs: string;
  /** AI big idea (AI4K12) */
  ai: string;
  /** the new part Nano gets for beating the boss */
  part: string;
  badge: { id: string; name: string };
  levels: BotLevel[];
}

const META: Array<Omit<Island, "id" | "levels" | "world">> = [
  {
    name: "Sprout Isle",
    grade: "G4",
    theme: "meadow",
    color: "#5fc24a",
    cs: "Sequences, turns and your first bug",
    ai: "How robots work: sense, think, act",
    part: "Turbo wheels",
    badge: { id: "bridge-builder", name: "Bridge Builder" },
  },
  {
    name: "Loop Mines",
    grade: "G4",
    theme: "mine",
    color: "#8c939a",
    cs: "Loops, patterns and shorter programs",
    ai: "Automation is not AI, and AI can be wrong",
    part: "Drill arm",
    badge: { id: "loop-legend", name: "Loop Legend" },
  },
  {
    name: "Sensor Forest",
    grade: "G4–5",
    theme: "forest",
    color: "#2f9e4a",
    cs: "If / else and sensors",
    ai: "Perception: machines sense the world as numbers",
    part: "Sensor eyes",
    badge: { id: "path-finder", name: "Path Finder" },
  },
  {
    name: "Data Farm",
    grade: "G5",
    theme: "farm",
    color: "#f5b80f",
    cs: "Data tables, sorting and filtering",
    ai: "Representation: a fruit becomes a row of numbers",
    part: "Memory chip",
    badge: { id: "data-farmer", name: "Data Farmer" },
  },
  {
    name: "Nano's Training Hall",
    grade: "G5",
    theme: "hall",
    color: "#29a8e8",
    cs: "Testing, counting and accuracy",
    ai: "Learning: train with examples, test, watch for bias",
    part: "AI brain v1",
    badge: { id: "ai-teacher", name: "AI Teacher" },
  },
  {
    name: "Reward Maze",
    grade: "G6",
    theme: "maze",
    color: "#e5383b",
    cs: "Functions and harder debugging",
    ai: "Learning by trial and error with rewards",
    part: "AI brain v2",
    badge: { id: "maze-master", name: "Maze Master" },
  },
  {
    name: "Chatty Harbor",
    grade: "G6",
    theme: "harbor",
    color: "#7c4dff",
    cs: "Events and messages",
    ai: "Natural interaction: words become intents",
    part: "Speaker and screen",
    badge: { id: "chat-champ", name: "Chat Champ" },
  },
  {
    name: "Smart City",
    grade: "G6",
    theme: "city",
    color: "#ff8a1f",
    cs: "Python, robot swarms and putting it all together",
    ai: "AI and society: fairness, privacy and safety",
    part: "Delivery drone",
    badge: { id: "city-hero", name: "City Hero" },
  },
  {
    name: "Variable Valley",
    grade: "G7",
    theme: "farm",
    color: "#12a689",
    cs: "Variables, print, number sensors and functions with inputs",
    ai: "AI keeps what it learns in numbers called parameters",
    part: "Memory core",
    badge: { id: "variable-voyager", name: "Variable Voyager" },
  },
  {
    name: "Logic Lighthouse",
    grade: "G7",
    theme: "harbor",
    color: "#3d5afe",
    cs: "elif, and / or, comparing text, and a maze algorithm",
    ai: "Rule-based AI, and why robots double-check their inputs",
    part: "Logic lamp",
    badge: { id: "logic-keeper", name: "Logic Keeper" },
  },
  {
    name: "List Canyon",
    grade: "G8",
    theme: "mine",
    color: "#c5662b",
    cs: "Lists, indexes, append and simple statistics",
    ai: "Datasets: collecting and cleaning the data AI learns from",
    part: "Cargo rack",
    badge: { id: "list-ranger", name: "List Ranger" },
  },
  {
    name: "Neural Peak",
    grade: "G8",
    theme: "hall",
    color: "#c13fe0",
    cs: "Functions that return values, and a learning loop",
    ai: "Neurons, weights and how machines learn from mistakes",
    part: "Neural core",
    badge: { id: "neural-pilot", name: "Neural Pilot" },
  },
  {
    name: "Function Forge",
    grade: "G9",
    theme: "mine",
    color: "#e0662b",
    cs: "Functions that return values, and recursion",
    ai: "Breaking a big problem into small ones, like AI planners do",
    part: "Gear forge",
    badge: { id: "function-smith", name: "Function Smith" },
  },
  {
    name: "Search Sands",
    grade: "G9",
    theme: "farm",
    color: "#d9a441",
    cs: "Searching: linear search and binary search",
    ai: "Search is how AI finds good answers fast",
    part: "Radar dish",
    badge: { id: "search-scout", name: "Search Scout" },
  },
  {
    name: "Sort Station",
    grade: "G10",
    theme: "city",
    color: "#2b9be0",
    cs: "Sorting algorithms and counting their steps",
    ai: "Ranking: how search engines and feeds put results in order",
    part: "Sorting arms",
    badge: { id: "sort-master", name: "Sort Master" },
  },
  {
    name: "Cipher Citadel",
    grade: "G10",
    theme: "hall",
    color: "#5b3fd1",
    cs: "Text, binary numbers and ciphers",
    ai: "Data representation and keeping data safe",
    part: "Cipher chip",
    badge: { id: "code-breaker", name: "Code Breaker" },
  },
  {
    name: "Dictionary Delta",
    grade: "G11",
    theme: "harbor",
    color: "#1f9e8f",
    cs: "Dictionaries, counting and cleaning data",
    ai: "Data science: turning raw data into answers",
    part: "Data bank",
    badge: { id: "data-wrangler", name: "Data Wrangler" },
  },
  {
    name: "Recursion Ridge",
    grade: "G11",
    theme: "forest",
    color: "#3f8f3a",
    cs: "Recursion, memoisation and depth-first search",
    ai: "Exploring every option: how game AIs think ahead",
    part: "Explorer legs",
    badge: { id: "recursion-ranger", name: "Recursion Ranger" },
  },
  {
    name: "Graph Galaxy",
    grade: "G12",
    theme: "maze",
    color: "#2d3aa8",
    cs: "Grids, graphs and breadth-first search",
    ai: "Route planning: how map apps find the shortest path",
    part: "GPS core",
    badge: { id: "path-planner", name: "Path Planner" },
  },
  {
    name: "AI Summit",
    grade: "G12",
    theme: "city",
    color: "#d6336c",
    cs: "k-nearest neighbours, perceptrons and testing models",
    ai: "Training, testing and fairness in machine learning",
    part: "AI core",
    badge: { id: "ai-engineer", name: "AI Engineer" },
  },
];

const DEFS: LevelDef[][] = [
  ISLAND_1, ISLAND_2, ISLAND_3, ISLAND_4, ISLAND_5, ISLAND_6, ISLAND_7, ISLAND_8,
  ISLAND_9, ISLAND_10, ISLAND_11, ISLAND_12,
  ISLAND_13, ISLAND_14, ISLAND_15, ISLAND_16,
  ISLAND_17, ISLAND_18, ISLAND_19, ISLAND_20,
];

export const ISLANDS: Island[] = META.map((m, i) => ({
  ...m,
  id: i + 1,
  world: i < 8 ? 1 : i < 12 ? 2 : i < 16 ? 3 : 4,
  levels: DEFS[i].map((d, j) => ({ ...d, theme: d.theme ?? m.theme, n: i * 5 + j + 1, island: i + 1, idx: j + 1 }) as BotLevel),
}));

export const ALL_LEVELS: BotLevel[] = ISLANDS.flatMap((i) => i.levels);
export const LEVEL_COUNT = ALL_LEVELS.length;
/** levels in World 1 (islands 1-8) */
export const WORLD1_COUNT = 40;
/** levels that hide a golden Lost Gear (Worlds 2-4 have none) */
export const LOST_LEVELS = ALL_LEVELS.filter((l) => l.objects.some((r) => r.includes("L")));

export function getLevel(n: number): BotLevel | null {
  return ALL_LEVELS.find((l) => l.n === n) ?? null;
}

export function islandOf(n: number): Island {
  return ISLANDS[Math.floor((n - 1) / 5)];
}
