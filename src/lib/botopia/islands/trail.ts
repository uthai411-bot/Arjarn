// World 2 map builder: describe a road as moves ("E3 S2 W4") instead of drawing the grid by hand.
// The road is one block wide with water around it, so sensors only ever see the road you meant.
// Throws if the road crosses itself or touches itself sideways (that would create a shortcut).
import type { MapSpec } from "../levels.ts";

type D = "N" | "E" | "S" | "W";
const STEP: Record<D, [number, number]> = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
const LEFT_OF: Record<D, D> = { N: "W", E: "N", S: "E", W: "S" };

export interface TrailSpec {
  /** road from Nano to the flag, e.g. "E3 S2 W4" */
  moves: string;
  /** object on road cell i (0 = Nano's cell, which must stay free): 'k' '1'..'9' '<' '>' 'R' 'G' */
  marks?: Record<number, string>;
  /** dead-end side roads: start next to road cell `at` and follow `moves` */
  branches?: Array<{ at: number; moves: string; marks?: Record<number, string>; cells?: Array<{ x: number; z: number }> }>;
  /** put turn codes on every corner: "codes" = 1 right / 3 left, "signs" = '>' / '<', "mixed" = both, alternating */
  corners?: "codes" | "signs" | "mixed";
  /** add a short dead-end straight ahead at every corner where it fits, so following the road
   *  alone isn't enough: Nano has to read the signs */
  stubs?: boolean;
  out?: string[];
  vars?: MapSpec["vars"];
}

function walk(x: number, z: number, moves: string): Array<{ x: number; z: number; d: D }> {
  const cells: Array<{ x: number; z: number; d: D }> = [];
  for (const m of moves.trim().split(/\s+/)) {
    const d = m[0] as D;
    const n = Number(m.slice(1));
    if (!STEP[d] || !(n > 0)) throw new Error(`bad move "${m}"`);
    for (let i = 0; i < n; i++) {
      x += STEP[d][0];
      z += STEP[d][1];
      cells.push({ x, z, d });
    }
  }
  return cells;
}

export function trail(t: TrailSpec): MapSpec {
  const first = t.moves.trim()[0] as D;
  const road = [{ x: 0, z: 0, d: first }, ...walk(0, 0, t.moves)];
  const key = (x: number, z: number) => `${x},${z}`;
  const land = new Map<string, string>(); // cell -> object char ('.' = none)
  road.forEach((c, i) => {
    const k = key(c.x, c.z);
    if (land.has(k)) throw new Error(`road crosses itself at ${k}`);
    // a road cell may only touch the cells just before and after it
    for (const [dx, dz] of Object.values(STEP)) {
      const j = road.findIndex((o) => o.x === c.x + dx && o.z === c.z + dz);
      if (j >= 0 && Math.abs(j - i) > 1) throw new Error(`road touches itself at ${k} (cells ${i} and ${j})`);
    }
    land.set(k, ".");
  });
  // corner marks: the cell where the direction changes holds the turn
  if (t.corners) {
    let n = 0;
    for (let i = 1; i < road.length - 1; i++) {
      const a = road[i].d,
        b = road[i + 1].d;
      if (a === b) continue;
      const left = LEFT_OF[a] === b;
      const sign = t.corners === "signs" || (t.corners === "mixed" && n % 2 === 1);
      land.set(key(road[i].x, road[i].z), sign ? (left ? "<" : ">") : left ? "3" : "1");
      n++;
    }
  }
  for (const [i, ch] of Object.entries(t.marks ?? {})) {
    const c = road[Number(i)];
    if (!c || Number(i) === 0 || Number(i) === road.length - 1) throw new Error(`mark ${i} must be on the road, not on Nano or the flag`);
    land.set(key(c.x, c.z), ch);
  }
  const branches = [...(t.branches ?? [])];
  if (t.stubs)
    for (let i = 1; i < road.length - 1; i++) {
      const a = road[i].d;
      if (a === road[i + 1].d) continue;
      const nx = road[i].x + STEP[a][0],
        nz = road[i].z + STEP[a][1];
      const free = (x: number, z: number) => !land.has(key(x, z)) && !branches.some((b) => b.cells?.some((c) => c.x === x && c.z === z));
      const around = Object.values(STEP).every(([dx, dz]) => (nx + dx === road[i].x && nz + dz === road[i].z) || free(nx + dx, nz + dz));
      if (free(nx, nz) && around) branches.push({ at: i, moves: `${a}1`, cells: [{ x: nx, z: nz }] });
    }
  for (const b of branches) {
    const c = road[b.at];
    const cells = walk(c.x, c.z, b.moves);
    cells.forEach((p, i) => {
      const k = key(p.x, p.z);
      if (land.has(k)) throw new Error(`branch at ${b.at} runs into the road at ${k}`);
      // a branch cell may only touch the cell it grew from
      const from = i === 0 ? c : cells[i - 1];
      for (const [dx, dz] of Object.values(STEP)) {
        const n = { x: p.x + dx, z: p.z + dz };
        if ((n.x !== from.x || n.z !== from.z) && land.has(key(n.x, n.z))) throw new Error(`branch at ${b.at} touches other land at ${n.x},${n.z}`);
      }
      land.set(k, b.marks?.[i] ?? ".");
    });
  }
  const xs = [...land.keys()].map((k) => Number(k.split(",")[0]));
  const zs = [...land.keys()].map((k) => Number(k.split(",")[1]));
  const x0 = Math.min(...xs) - 1,
    z0 = Math.min(...zs) - 1;
  const w = Math.max(...xs) - x0 + 2,
    d = Math.max(...zs) - z0 + 2;
  const heights: string[][] = Array.from({ length: d + 2 }, () => Array(Math.max(w, 5)).fill("."));
  const objects: string[][] = heights.map((r) => r.map(() => "."));
  for (const [k, ch] of land) {
    const [x, z] = k.split(",").map(Number);
    heights[z - z0][x - x0] = "1";
    objects[z - z0][x - x0] = ch;
  }
  const s = road[0],
    f = road[road.length - 1];
  objects[s.z - z0][s.x - x0] = first;
  objects[f.z - z0][f.x - x0] = "F";
  // the player's own little island below the map, away from the road
  heights[d][1] = "1";
  heights[d][2] = "1";
  objects[d][1] = "P";
  return { heights: heights.map((r) => r.join("")), objects: objects.map((r) => r.join("")), out: t.out, vars: t.vars };
}

/** A level's main map plus its extra test maps, from trail specs. */
export function trails(main: TrailSpec, ...tests: TrailSpec[]) {
  const m = trail(main);
  return { ...m, tests: tests.length ? tests.map(trail) : undefined };
}

/**
 * Worlds 3-4 map builder: draw the map as text, one string per row, for open areas, loops and mazes.
 *   '#' water   '.' road   'S' Nano (facing `dir`)   'F' flag   'R' rock   'G' gear   'k' crystal
 *   '1'..'9' number tile   '<' '>' turn sign
 * With gridVar the program also gets the map as data: grid = the same rows, where '#' is water,
 * 'S' Nano, 'F' the flag, 'R' a rock and '.' road (so it can plan a route with BFS).
 */
export function grid(rows: string[], dir: "N" | "E" | "S" | "W", opts: { out?: string[]; vars?: MapSpec["vars"]; gridVar?: boolean } = {}): MapSpec {
  const w = Math.max(...rows.map((r) => r.length));
  if (rows.join("").split("S").length !== 2 || rows.join("").split("F").length !== 2) throw new Error("grid needs exactly one S and one F");
  const pad = (r: string) => r.padEnd(w, "#");
  const heights: string[] = [];
  const objects: string[] = [];
  const blank = ".".repeat(Math.max(w + 2, 5));
  heights.push(blank);
  objects.push(blank);
  for (const r of rows.map(pad)) {
    let h = ".",
      o = ".";
    for (const c of r) {
      h += c === "#" ? "." : "1";
      o += c === "#" || c === "." ? "." : c === "S" ? dir : c;
    }
    heights.push(h.padEnd(blank.length, "."));
    objects.push(o.padEnd(blank.length, "."));
  }
  heights.push(blank, "." + "11" + ".".repeat(blank.length - 3));
  objects.push(blank, "." + "P." + ".".repeat(blank.length - 3));
  const vars = { ...(opts.vars ?? {}) };
  if (opts.gridVar) vars.grid = rows.map(pad).map((r) => r.replace(/[^#SFR]/g, "."));
  return { heights, objects, out: opts.out, vars: Object.keys(vars).length ? vars : undefined };
}
