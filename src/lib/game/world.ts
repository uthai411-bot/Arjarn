// The CS Grade 4 game world (WORLD): every island in play order. Other grades live in
// ./grades/ and are listed in ./grades.ts. Robot islands share one
// mechanic (program the robot); List Island is a shelf puzzle; Data & Network Island
// has its own bits / pixels / network puzzles.
import type { Line } from "./robotLevels";
import { ROBOT_ISLANDS, RobotIsland } from "./robotIslands";
import { LIST_ISLAND, ShelfLevelData } from "./listLevels";
import { DATA_ISLAND, DataLevelData } from "./dataLevels";
import type { CodeLevelData } from "./codeLevels";
import type { PuzzleLevelData } from "./puzzleLevels";
import type { LogicLevelData } from "./logicLevels";
import type { FsmLevelData } from "./fsmLevels";
import type { TuringLevelData } from "./turingLevels";
import type { LmcLevelData } from "./lmcLevels";
import type { TextRobotLevelData } from "./textRobot";

export interface ShelfIsland {
  kind: "shelf";
  id: string;
  title: Line;
  skill: Line;
  emoji: string;
  levels: ShelfLevelData[];
}

export interface DataIsland {
  kind: "data";
  id: string;
  title: Line;
  skill: Line;
  emoji: string;
  levels: DataLevelData[];
}

/** Write real code (Python / SQL / HTML) that passes tests. Grade 7+. */
export interface CodeIsland {
  kind: "code";
  id: string;
  title: Line;
  skill: Line;
  emoji: string;
  levels: CodeLevelData[];
}

/** Question rounds with explanations: concept islands. */
export interface PuzzleIsland {
  kind: "puzzle";
  id: string;
  title: Line;
  skill: Line;
  emoji: string;
  levels: PuzzleLevelData[];
}

/** Logic gate circuits: flip switches, pick gates, fill truth tables. Grade 7+. */
export interface LogicIsland {
  kind: "logic";
  id: string;
  title: Line;
  skill: Line;
  emoji: string;
  levels: LogicLevelData[];
}

/** Type Python-style code to drive the robot on the island boards. Grade 6 (the bridge to G7). */
export interface TextRobotIsland {
  kind: "textrobot";
  id: string;
  title: Line;
  skill: Line;
  emoji: string;
  levels: TextRobotLevelData[];
}

/** Build a finite-state machine that accepts a language. Grade 12. */
export interface FsmIsland {
  kind: "fsm";
  id: string;
  title: Line;
  skill: Line;
  emoji: string;
  levels: FsmLevelData[];
}

/** Write a Turing machine's transition table. Grade 12. */
export interface TuringIsland {
  kind: "turing";
  id: string;
  title: Line;
  skill: Line;
  emoji: string;
  levels: TuringLevelData[];
}

/** Little Man Computer assembly programs. Grade 12. */
export interface LmcIsland {
  kind: "lmc";
  id: string;
  title: Line;
  skill: Line;
  emoji: string;
  levels: LmcLevelData[];
}

export type Island =
  | RobotIsland
  | ShelfIsland
  | DataIsland
  | CodeIsland
  | PuzzleIsland
  | LogicIsland
  | TextRobotIsland
  | FsmIsland
  | TuringIsland
  | LmcIsland;

export const LIST_SHELF_ISLAND: ShelfIsland = {
  kind: "shelf",
  id: "lists",
  title: { en: "List Island", th: "เกาะลิสต์" },
  skill: { en: "Lists", th: "ลิสต์" },
  emoji: "📚",
  levels: LIST_ISLAND,
};

export const DATA_NETWORK_ISLAND: DataIsland = {
  kind: "data",
  id: "data",
  title: { en: "Data & Network Island", th: "เกาะข้อมูลและเครือข่าย" },
  skill: { en: "Data & networks", th: "ข้อมูลและเครือข่าย" },
  emoji: "🛰️",
  levels: DATA_ISLAND,
};

export const WORLD: Island[] = [...ROBOT_ISLANDS, LIST_SHELF_ISLAND, DATA_NETWORK_ISLAND];

/** Stable id of a level, used as its key in saved progress. Unique across all grades. */
export function levelIdOf(island: Island, index: number): string {
  return island.kind === "robot" ? island.levels[index].level.id : island.levels[index].id;
}

export const islandHref = (id: string) => `/prototype/island/${id}`;
