// Botopia — the islands and every level (island i, level j => n = (i-1)*5 + j).
// World 1 = islands 1-8 (Grade 4-6, blocks then Python), World 2 = islands 9-12 (Grade 7-8, full typed Python),
// World 3 = islands 13-16 (Grade 9-10, algorithms), World 4 = islands 17-20 (Grade 11-12, data structures, graphs and AI).
// Worlds 5-8 = islands 21-36: university computer science, one world per year (Year 1 to Year 4).
// An island is "Coming soon" until it (and every island before it) has all 5 levels: see islandReady().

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
import { ISLAND_21 } from "./islands/i21.ts";
import { ISLAND_22 } from "./islands/i22.ts";
import { ISLAND_23 } from "./islands/i23.ts";
import { ISLAND_24 } from "./islands/i24.ts";
import { ISLAND_25 } from "./islands/i25.ts";
import { ISLAND_26 } from "./islands/i26.ts";
import { ISLAND_27 } from "./islands/i27.ts";
import { ISLAND_28 } from "./islands/i28.ts";
import { ISLAND_29 } from "./islands/i29.ts";
import { ISLAND_30 } from "./islands/i30.ts";
import { ISLAND_31 } from "./islands/i31.ts";
import { ISLAND_32 } from "./islands/i32.ts";
import { ISLAND_33 } from "./islands/i33.ts";
import { ISLAND_34 } from "./islands/i34.ts";
import { ISLAND_35 } from "./islands/i35.ts";
import { ISLAND_36 } from "./islands/i36.ts";

export interface Island {
  id: number;
  name: string;
  grade: string;
  theme: Theme;
  color: string;
  /** 1 = Grade 4-6 islands, 2 = Grade 7-8, 3 = Grade 9-10, 4 = Grade 11-12, 5-8 = University Years 1-4 */
  world: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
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
  // Worlds 5-8: university computer science (levels 101-180, filled in island by island)
  {
    name: "Logic Lighthouse",
    grade: "Uni Y1",
    theme: "harbor",
    color: "#4cc9f0",
    cs: "Logic, sets and proofs: truth tables, sets, invariants, induction",
    ai: "Knowledge and reasoning: rules and inference",
    part: "Logic lens",
    badge: { id: "logician", name: "Logician" },
  },
  {
    name: "Object Orchard",
    grade: "Uni Y1",
    theme: "farm",
    color: "#80b918",
    cs: "Objects and classes: attributes, methods, inheritance",
    ai: "Agents are objects with state",
    part: "Modular chassis",
    badge: { id: "class-act", name: "Class Act" },
  },
  {
    name: "Stack Harbor",
    grade: "Uni Y1",
    theme: "city",
    color: "#f77f00",
    cs: "Data structures: stacks, queues, linked lists, hash maps",
    ai: "How agents remember",
    part: "Cargo hold",
    badge: { id: "structure-smith", name: "Structure Smith" },
  },
  {
    name: "Big-O Canyon",
    grade: "Uni Y1",
    theme: "mine",
    color: "#bc6c25",
    cs: "Complexity: Big-O, binary search, efficient sorting",
    ai: "Search spaces and efficiency",
    part: "Overclock core",
    badge: { id: "complexity-tamer", name: "Complexity Tamer" },
  },
  {
    name: "Heap Grove",
    grade: "Uni Y2",
    theme: "forest",
    color: "#2d6a4f",
    cs: "Trees: binary search trees, heaps, traversals",
    ai: "Decision trees",
    part: "Root sensors",
    badge: { id: "tree-climber", name: "Tree Climber" },
  },
  {
    name: "Graph Wilds",
    grade: "Uni Y2",
    theme: "maze",
    color: "#6a4c93",
    cs: "Graphs: BFS, DFS, Dijkstra, topological order",
    ai: "Planning and route finding",
    part: "Navigator",
    badge: { id: "graph-ranger", name: "Graph Ranger" },
  },
  {
    name: "Memo Mesa",
    grade: "Uni Y2",
    theme: "farm",
    color: "#e9c46a",
    cs: "Dynamic programming, greedy and divide-and-conquer",
    ai: "Optimisation",
    part: "Memory crystal",
    badge: { id: "optimizer", name: "Optimizer" },
  },
  {
    name: "Circuit City",
    grade: "Uni Y2",
    theme: "city",
    color: "#00b4d8",
    cs: "Computer systems: binary, logic gates, a tiny CPU, memory",
    ai: "How AI runs on chips",
    part: "Silicon heart",
    badge: { id: "chip-designer", name: "Chip Designer" },
  },
  {
    name: "Kernel Keep",
    grade: "Uni Y3",
    theme: "hall",
    color: "#9d4edd",
    cs: "Operating systems: processes, scheduling, deadlock, caches",
    ai: "Sharing computers fairly",
    part: "Multi-core brain",
    badge: { id: "kernel-keeper", name: "Kernel Keeper" },
  },
  {
    name: "Packet Port",
    grade: "Uni Y3",
    theme: "harbor",
    color: "#0077b6",
    cs: "Networks: packets, routing, checksums, reliable delivery",
    ai: "Data on the move and privacy",
    part: "Antenna array",
    badge: { id: "net-navigator", name: "Net Navigator" },
  },
  {
    name: "Query Quarry",
    grade: "Uni Y3",
    theme: "mine",
    color: "#8d99ae",
    cs: "Databases: tables, queries, joins, indexes",
    ai: "Data quality and bias in datasets",
    part: "Data vault",
    badge: { id: "query-master", name: "Query Master" },
  },
  {
    name: "Automata Atoll",
    grade: "Uni Y3",
    theme: "maze",
    color: "#ff006e",
    cs: "Theory: automata, regular expressions, grammars, Turing machines",
    ai: "What computers and AI cannot do",
    part: "Logic engine",
    badge: { id: "theory-wizard", name: "Theory Wizard" },
  },
  {
    name: "Cipher Citadel",
    grade: "Uni Y4",
    theme: "hall",
    color: "#d00000",
    cs: "Security: hashing, ciphers, keys, RSA, safe passwords",
    ai: "AI, trust and deepfakes",
    part: "Shield module",
    badge: { id: "cipher-keeper", name: "Cipher Keeper" },
  },
  {
    name: "Compiler Cove",
    grade: "Uni Y4",
    theme: "harbor",
    color: "#3a86ff",
    cs: "Compilers: tokens, parsing, evaluation, a tiny language",
    ai: "Language models read tokens too",
    part: "Translator",
    badge: { id: "compiler-crafter", name: "Compiler Crafter" },
  },
  {
    name: "Neural Nexus",
    grade: "Uni Y4",
    theme: "city",
    color: "#ff7b00",
    cs: "Machine learning: regression, gradient descent, trees, neural networks",
    ai: "Training, testing and fairness",
    part: "Neural core",
    badge: { id: "ml-engineer", name: "ML Engineer" },
  },
  {
    name: "Capstone Summit",
    grade: "Uni Y4",
    theme: "meadow",
    color: "#ffd60a",
    cs: "Software engineering: testing, debugging, design, a capstone project",
    ai: "Responsible AI: building for people",
    part: "Graduation cap",
    badge: { id: "graduate", name: "Graduate" },
  },
];

const DEFS: LevelDef[][] = [
  ISLAND_1, ISLAND_2, ISLAND_3, ISLAND_4, ISLAND_5, ISLAND_6, ISLAND_7, ISLAND_8,
  ISLAND_9, ISLAND_10, ISLAND_11, ISLAND_12,
  ISLAND_13, ISLAND_14, ISLAND_15, ISLAND_16,
  ISLAND_17, ISLAND_18, ISLAND_19, ISLAND_20,
  ISLAND_21, ISLAND_22, ISLAND_23, ISLAND_24,
  ISLAND_25, ISLAND_26, ISLAND_27, ISLAND_28,
  ISLAND_29, ISLAND_30, ISLAND_31, ISLAND_32,
  ISLAND_33, ISLAND_34, ISLAND_35, ISLAND_36,
];

/** World of the island at index i (0-based): 8 islands in World 1, then 4 per world. */
const worldOf = (i: number): Island["world"] => (i < 8 ? 1 : ((Math.floor((i - 8) / 4) + 2) as Island["world"]));

export const ISLANDS: Island[] = META.map((m, i) => ({
  ...m,
  id: i + 1,
  world: worldOf(i),
  levels: DEFS[i].map((d, j) => ({ ...d, theme: d.theme ?? m.theme, n: i * 5 + j + 1, island: i + 1, idx: j + 1 }) as BotLevel),
}));

/** Islands 1..READY_COUNT all have their 5 levels. Islands after the first unfinished one are "Coming soon",
 *  even if some later island is already filled in, so islands always open in order. */
const firstSoon = ISLANDS.findIndex((i) => i.levels.length !== 5);
export const READY_COUNT = firstSoon < 0 ? ISLANDS.length : firstSoon;

/** Can this island be played? False for "Coming soon" islands: never open, never counted. */
export function islandReady(id: number): boolean {
  return id >= 1 && id <= READY_COUNT;
}

/** Every playable level (only from ready islands), in order. Level numbers stay (island - 1) * 5 + idx. */
export const ALL_LEVELS: BotLevel[] = ISLANDS.slice(0, READY_COUNT).flatMap((i) => i.levels);
export const LEVEL_COUNT = ALL_LEVELS.length;
/** levels in World 1 (islands 1-8) */
export const WORLD1_COUNT = 40;
/** levels that hide a golden Lost Gear (Worlds 2 and up have none) */
export const LOST_LEVELS = ALL_LEVELS.filter((l) => l.objects.some((r) => r.includes("L")));

export function getLevel(n: number): BotLevel | null {
  return ALL_LEVELS.find((l) => l.n === n) ?? null;
}

export function islandOf(n: number): Island {
  return ISLANDS[Math.floor((n - 1) / 5)];
}
