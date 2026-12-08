// Board builders for Grade 5 robot levels. A board is described by the path the robot
// should walk ("F" = forward, "L" / "R" = turn): coins go on every cell of the path, and
// options add the flag, flower pads at chosen turns, and rocks. Pure data helpers, so the
// Node verifier can load the levels directly.
import type { Dir, PadColor, RobotLevel } from "../../robotEngine";

export type Cell = { x: number; y: number };
export type Start = { x: number; y: number; dir: Dir };

const STEP: Record<Dir, Cell> = { N: { x: 0, y: -1 }, E: { x: 1, y: 0 }, S: { x: 0, y: 1 }, W: { x: -1, y: 0 } };
const TURN_L: Record<Dir, Dir> = { N: "W", W: "S", S: "E", E: "N" };
const TURN_R: Record<Dir, Dir> = { N: "E", E: "S", S: "W", W: "N" };

/** "FFR" × 3 → "FFRFFRFFR". */
export const times = (moves: string, n: number) => moves.repeat(n);

export const cells = (...pairs: Array<[number, number]>): Cell[] => pairs.map(([x, y]) => ({ x, y }));

interface Turn {
  x: number;
  y: number;
  /** Direction faced just before turning. */
  dir: Dir;
}

/** Walks `moves` from `start`: every cell stepped on (in order) and every turn. */
function trace(start: Start, moves: string): { steps: Cell[]; turns: Turn[]; end: Cell } {
  let { x, y, dir } = start;
  const steps: Cell[] = [];
  const turns: Turn[] = [];
  for (const m of moves) {
    if (m === "L" || m === "R") {
      turns.push({ x, y, dir });
      dir = m === "L" ? TURN_L[dir] : TURN_R[dir];
    } else {
      x += STEP[dir].x;
      y += STEP[dir].y;
      steps.push({ x, y });
    }
  }
  return { steps, turns, end: { x, y } };
}

export interface PathOptions {
  /** Put the flag on the last cell of the path (the robot must stop there). */
  flag?: boolean;
  /** Flower pads on the cell where the robot stands for turn number i (0-based). */
  turnPads?: Record<number, PadColor>;
  /** Extra flower pads anywhere. */
  pads?: Array<{ x: number; y: number; color: PadColor }>;
  /** Rocks. */
  walls?: Cell[];
  /** Put a rock in front of the robot at every turn, except the turn numbers listed. */
  rockAtTurns?: { except?: number[] };
  /** Every cell that is not on the path (or the start) becomes rock: a corridor maze. */
  corridor?: boolean;
}

/** A board whose coins lie on the path `moves` walks from `start`. */
export function pathBoard(
  id: string,
  size: { cols: number; rows: number; blockLimit: number },
  start: Start,
  moves: string,
  opts: PathOptions = {},
): RobotLevel {
  const { steps, turns, end } = trace(start, moves);
  const key = (c: Cell) => `${c.x},${c.y}`;
  const onPath = new Set([key(start), ...steps.map(key)]);
  const coins: Cell[] = [];
  const seen = new Set([key(start)]);
  for (const c of steps) {
    if (seen.has(key(c))) continue;
    seen.add(key(c));
    coins.push(c);
  }

  const inside = (c: Cell) => c.x >= 0 && c.y >= 0 && c.x < size.cols && c.y < size.rows;
  const walls: Cell[] = [...(opts.walls ?? [])];
  if (opts.rockAtTurns) {
    turns.forEach((t, i) => {
      if (opts.rockAtTurns?.except?.includes(i)) return;
      const ahead = { x: t.x + STEP[t.dir].x, y: t.y + STEP[t.dir].y };
      if (inside(ahead) && !onPath.has(key(ahead)) && !walls.some((w) => key(w) === key(ahead))) walls.push(ahead);
    });
  }
  if (opts.corridor) {
    for (let y = 0; y < size.rows; y++)
      for (let x = 0; x < size.cols; x++) if (!onPath.has(`${x},${y}`)) walls.push({ x, y });
  }
  const pads = [
    ...(opts.pads ?? []),
    ...Object.entries(opts.turnPads ?? {}).map(([i, color]) => ({ x: turns[Number(i)].x, y: turns[Number(i)].y, color })),
  ];
  return {
    id,
    cols: size.cols,
    rows: size.rows,
    start,
    coins,
    walls,
    ...(pads.length ? { pads } : {}),
    ...(opts.flag ? { goal: end } : {}),
    blockLimit: size.blockLimit,
  };
}
