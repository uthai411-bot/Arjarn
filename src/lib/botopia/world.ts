// Botopia — the 8 islands and every level, numbered 1..40 (island i, level j => n = (i-1)*5 + j).

import type { BotLevel, LevelDef, Theme } from "./levels.ts";
import { ISLAND_1 } from "./islands/i1.ts";
import { ISLAND_2 } from "./islands/i2.ts";
import { ISLAND_3 } from "./islands/i3.ts";
import { ISLAND_4 } from "./islands/i4.ts";
import { ISLAND_5 } from "./islands/i5.ts";
import { ISLAND_6 } from "./islands/i6.ts";
import { ISLAND_7 } from "./islands/i7.ts";
import { ISLAND_8 } from "./islands/i8.ts";

export interface Island {
  id: number;
  name: string;
  grade: string;
  theme: Theme;
  color: string;
  /** computing topic (Thai IPST curriculum, Grade 4–6) */
  cs: string;
  /** AI big idea (AI4K12) */
  ai: string;
  /** the new part Nano gets for beating the boss */
  part: string;
  badge: { id: string; name: string };
  levels: BotLevel[];
}

const META: Array<Omit<Island, "id" | "levels">> = [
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
];

const DEFS: LevelDef[][] = [ISLAND_1, ISLAND_2, ISLAND_3, ISLAND_4, ISLAND_5, ISLAND_6, ISLAND_7, ISLAND_8];

export const ISLANDS: Island[] = META.map((m, i) => ({
  ...m,
  id: i + 1,
  levels: DEFS[i].map((d, j) => ({ ...d, theme: d.theme ?? m.theme, n: i * 5 + j + 1, island: i + 1, idx: j + 1 }) as BotLevel),
}));

export const ALL_LEVELS: BotLevel[] = ISLANDS.flatMap((i) => i.levels);
export const LEVEL_COUNT = 40;

export function getLevel(n: number): BotLevel | null {
  return ALL_LEVELS.find((l) => l.n === n) ?? null;
}

export function islandOf(n: number): Island {
  return ISLANDS[Math.floor((n - 1) / 5)];
}
