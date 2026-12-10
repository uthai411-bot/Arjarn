// Botopia — Nano's program simulator. Pure and deterministic; the 3D scene only replays the
// steps it returns, and scripts/verify-botopia.mjs uses the same code to prove each level.

import { cellKey, type Cmd, type Dir, type ParsedLevel } from "./levels.ts";

export interface BotState {
  x: number;
  z: number;
  y: number; // height Nano stands on
  dir: Dir;
  gears: number; // bitmask of collected gears
}

export type StepEvent = "move" | "drop" | "jump" | "turn" | "gear" | "bump" | "fall" | "win";

export interface SimStep {
  index: number; // program index that produced this step
  event: StepEvent;
  state: BotState;
  gear?: number;
}

export type FailReason = "fall" | "bump" | "tree" | "high" | "noflag" | "gears" | "empty";

export interface SimResult {
  win: boolean;
  reason?: FailReason;
  failIndex?: number;
  steps: SimStep[];
  message: string;
}

export interface WorldChanges {
  placed: Set<string>; // build spots that now have a block
  mined: Set<string>; // ore blocks the player has removed
}

const DX = [0, 1, 0, -1];
const DZ = [-1, 0, 1, 0];

export function heightAt(lv: ParsedLevel, ch: WorldChanges, x: number, z: number): number {
  if (x < 0 || z < 0 || x >= lv.w || z >= lv.d) return 0;
  const k = cellKey(x, z);
  if (lv.build.some((b) => b.x === x && b.z === z)) return ch.placed.has(k) ? lv.buildHeight : 0;
  let h = lv.h[z][x];
  if (lv.ore.some((o) => o.x === x && o.z === z) && !ch.mined.has(k)) h += 1;
  return h;
}

const isTree = (lv: ParsedLevel, x: number, z: number) => lv.trees.some((t) => t.x === x && t.z === z);

export function startState(lv: ParsedLevel): BotState {
  return { x: lv.nano.x, z: lv.nano.z, y: lv.h[lv.nano.z][lv.nano.x], dir: lv.nano.dir, gears: 0 };
}

export function allGears(lv: ParsedLevel): number {
  return (1 << lv.gears.length) - 1;
}

/** One instruction from a state. Returns the next state and event, or a failure. */
export function stepBot(
  lv: ParsedLevel,
  ch: WorldChanges,
  s: BotState,
  cmd: Cmd,
): { state: BotState; event: StepEvent; fail?: FailReason; gear?: number } {
  if (cmd === "L" || cmd === "R") {
    const dir = ((s.dir + (cmd === "L" ? 3 : 1)) % 4) as Dir;
    return { state: { ...s, dir }, event: "turn" };
  }
  const nx = s.x + DX[s.dir];
  const nz = s.z + DZ[s.dir];
  if (isTree(lv, nx, nz)) return { state: s, event: "bump", fail: "tree" };
  const nh = heightAt(lv, ch, nx, nz);
  if (nh === 0) return { state: { ...s, x: nx, z: nz, y: 0 }, event: "fall", fail: "fall" };
  if (cmd === "F" && nh > s.y) return { state: s, event: "bump", fail: "high" };
  if (cmd === "J" && nh > s.y + 1) return { state: s, event: "bump", fail: "high" };
  let next: BotState = { ...s, x: nx, z: nz, y: nh };
  let event: StepEvent = cmd === "J" ? "jump" : nh < s.y ? "drop" : "move";
  const gi = lv.gears.findIndex((g) => g.x === nx && g.z === nz);
  let gear: number | undefined;
  if (gi >= 0 && !(next.gears & (1 << gi))) {
    next = { ...next, gears: next.gears | (1 << gi) };
    event = "gear";
    gear = gi;
  }
  return { state: next, event, gear };
}

const MESSAGES: Record<FailReason, string> = {
  fall: "Splash! Nano fell into the water. Check which way Nano was facing.",
  bump: "Bonk! Nano bumped into something.",
  tree: "Bonk! Nano walked into a tree. Find a way around it.",
  high: "That step is too high! Nano needs Jump forward to climb one block.",
  noflag: "Nano finished the program but didn't reach the flag. Add more blocks!",
  gears: "Nano reached the flag, but it still needs every gear. Collect them first!",
  empty: "The program is empty. Add some blocks first!",
};

export function failMessage(r: FailReason): string {
  return MESSAGES[r];
}

export function runBot(lv: ParsedLevel, prog: Cmd[], ch: WorldChanges): SimResult {
  if (prog.length === 0) return { win: false, reason: "empty", steps: [], message: MESSAGES.empty };
  let s = startState(lv);
  const steps: SimStep[] = [];
  const need = allGears(lv);
  let reachedFlagWithoutGears = false;
  for (let i = 0; i < prog.length; i++) {
    const r = stepBot(lv, ch, s, prog[i]);
    steps.push({ index: i, event: r.event, state: r.state, gear: r.gear });
    if (r.fail) return { win: false, reason: r.fail, failIndex: i, steps, message: MESSAGES[r.fail] };
    s = r.state;
    if (s.x === lv.flag.x && s.z === lv.flag.z) {
      if (s.gears === need) {
        steps.push({ index: i, event: "win", state: s });
        return { win: true, steps, message: "You did it! Nano reached the flag!" };
      }
      reachedFlagWithoutGears = true;
    }
  }
  const reason: FailReason = reachedFlagWithoutGears ? "gears" : "noflag";
  return { win: false, reason, failIndex: prog.length - 1, steps, message: MESSAGES[reason] };
}

/** Breadth-first search for the shortest winning program (used by the verifier and hints). */
export function shortestProgram(lv: ParsedLevel, ch: WorldChanges, palette: Cmd[]): Cmd[] | null {
  const start = startState(lv);
  const key = (s: BotState) => `${s.x},${s.z},${s.dir},${s.gears}`;
  const need = allGears(lv);
  const seen = new Set([key(start)]);
  let frontier: Array<{ s: BotState; prog: Cmd[] }> = [{ s: start, prog: [] }];
  while (frontier.length) {
    const next: typeof frontier = [];
    for (const { s, prog } of frontier) {
      for (const c of palette) {
        const r = stepBot(lv, ch, s, c);
        if (r.fail) continue;
        const p = [...prog, c];
        if (r.state.x === lv.flag.x && r.state.z === lv.flag.z && r.state.gears === need) return p;
        const k = key(r.state);
        if (!seen.has(k)) {
          seen.add(k);
          next.push({ s: r.state, prog: p });
        }
      }
    }
    frontier = next;
  }
  return null;
}
