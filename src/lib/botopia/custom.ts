// Botopia — Creator Mode: levels the children build for each other.
// Pure data code (Node-importable for scripts/verify-botopia.mjs), so imports use ".ts".
//
// The editor works on an 8×8 grid of cells (height 0..3 plus one object). A level can only be
// saved after its creator's own program wins on it, so every family level is solvable, and the
// creator's block count becomes the par for the second star.

import { parseLevel, type CodeLevel, type Cond, type MapSpec, type Pal, type ParsedLevel } from "./levels.ts";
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

export const parseCustom = (m: MapSpec): ParsedLevel => parseLevel(withPlayerIsland(m));

/** What is wrong with the map, in words for a child, or null if it is ready to test. */
export function checkGrid(g: Grid): string | null {
  const cells = g.flat();
  const nanos = cells.filter((c) => "NESW".includes(c.o) && c.o !== "").length;
  const flags = cells.filter((c) => c.o === "F").length;
  if (nanos !== 1) return nanos ? "Only one Nano, please! Remove the extra one." : "Put Nano 🤖 somewhere on land.";
  if (flags !== 1) return flags ? "Only one flag, please!" : "Put the flag 🚩 somewhere on land.";
  if (cells.some((c) => c.o && c.h === 0)) return "Something is floating on the water. Put it on land.";
  if (cells.filter((c) => c.o === "G").length > MAX_GEARS) return `At most ${MAX_GEARS} gears.`;
  return null;
}

const SENSORS: Cond[] = ["pathAhead", "pathLeft", "pathRight", "rockAhead"];
const BASIC: Pal[] = ["F", "L", "R", "J", "M"];
const ORDER: Pal[] = ["F", "L", "R", "J", "M", "rep", "until", "while", "if", "ifelse", "fn"];

/** The blocks a child already knows: every action, plus what the code levels they finished taught. */
export function knownPalette(levels: Record<number, { done?: boolean } | undefined>): Pal[] {
  const known = new Set<Pal>(BASIC);
  for (const l of ALL_LEVELS) if (l.kind === "code" && levels[l.n]?.done) l.palette.forEach((p) => known.add(p));
  return ORDER.filter((p) => known.has(p));
}

export const NAME_A = ["Tricky", "Sneaky", "Rocky", "Windy", "Super", "Secret", "Twisty", "Giant", "Tiny", "Sunny", "Spooky", "Zigzag"];
export const NAME_B = ["Trail", "Bridge", "Maze", "Climb", "Island", "Run", "Castle", "Path", "Tower", "Garden", "Cave", "Puzzle"];
export const NAME_ICON = ["🏝️", "🏔️", "🏰", "🌋", "🌲", "⭐", "🚀", "🐉", "🍀", "💎"];

/** A saved family level dressed as a code level, for the block editor and simulator. */
export function customCodeLevel(
  c: { name: string; heights: string[]; objects: string[]; par: number; solution: string },
  palette: Pal[],
): CodeLevel {
  const m = withPlayerIsland(c);
  return {
    kind: "code",
    title: c.name,
    tag: "Practice",
    mission: "Get Nano to the flag!",
    learn: "Every map can be solved in more than one way.",
    theme: "meadow",
    heights: m.heights,
    objects: m.objects,
    palette,
    conds: SENSORS,
    par: c.par,
    solution: c.solution,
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
