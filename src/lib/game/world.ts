// The CS Grade 4 game world: every island in play order. Robot islands share one
// mechanic (program the robot); List Island is a shelf puzzle; Data & Network Island
// has its own bits / pixels / network puzzles.
import type { Line } from "./robotLevels";
import { ROBOT_ISLANDS, RobotIsland } from "./robotIslands";
import { LIST_ISLAND, ShelfLevelData } from "./listLevels";
import { DATA_ISLAND, DataLevelData } from "./dataLevels";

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

export type Island = RobotIsland | ShelfIsland | DataIsland;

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

export const WORLD_HREF = "/prototype/world";
export const islandHref = (id: string) => `/prototype/island/${id}`;

/** Stable id of a level, used as its key in saved progress. */
export function levelIdOf(island: Island, index: number): string {
  return island.kind === "robot" ? island.levels[index].level.id : island.levels[index].id;
}

export function findIsland(id: string): { island: Island; index: number } | null {
  const index = WORLD.findIndex((i) => i.id === id);
  return index === -1 ? null : { island: WORLD[index], index };
}
