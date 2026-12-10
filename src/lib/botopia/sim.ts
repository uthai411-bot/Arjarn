// Botopia — Nano's program simulator. Pure and deterministic: the 3D scene only replays the steps
// it returns, and scripts/verify-botopia.mjs uses the same code to prove every level.

import { cellKey, parseLevel, type Cmd, type CodeLevelDef, type Cond, type Dir, type ParsedLevel } from "./levels.ts";
import type { Block, Program } from "./program.ts";

export interface BotState {
  x: number;
  z: number;
  y: number; // height Nano stands on
  dir: Dir;
  gears: number; // bitmask of collected gears
}

export type StepEvent = "move" | "drop" | "jump" | "turn" | "gear" | "bump" | "fall" | "dig" | "win" | "print" | "wait" | "count";

export interface SimStep {
  /** block path that produced this step (see program.ts) */
  path: string;
  event: StepEvent;
  state: BotState;
  gear?: number;
  /** cell key of a rock Nano just dug away */
  rock?: string;
  /** World 2: the line Nano printed */
  text?: string;
  /** count steps: what Nano's counter shows now */
  counter?: number;
}

export type FailReason =
  | "fall"
  | "tree"
  | "wall"
  | "rock"
  | "high"
  | "dark"
  | "nodig"
  | "noflag"
  | "gears"
  | "empty"
  | "loop"
  | "output"
  | "error"
  | "counter";

export interface SimResult {
  win: boolean;
  reason?: FailReason;
  failPath?: string;
  steps: SimStep[];
  message: string;
  /** World 2: every line the program printed */
  output?: string[];
}

export interface WorldChanges {
  placed: Set<string>; // build spots that now have a block (player)
  mined: Set<string>; // ore blocks the player has removed
}

export const noChanges = (): WorldChanges => ({ placed: new Set(), mined: new Set() });

const DX = [0, 1, 0, -1];
const DZ = [-1, 0, 1, 0];

const has = (cells: Array<{ x: number; z: number }>, x: number, z: number) => cells.some((c) => c.x === x && c.z === z);

/** Height of the top of a column, including rocks Nano hasn't dug and the player's changes. */
export function heightAt(lv: ParsedLevel, ch: WorldChanges, x: number, z: number, dug?: Set<string>): number {
  if (x < 0 || z < 0 || x >= lv.w || z >= lv.d) return 0;
  const k = cellKey(x, z);
  if (has(lv.build, x, z)) return ch.placed.has(k) ? lv.buildHeight : 0;
  let h = lv.h[z][x];
  if (has(lv.ore, x, z) && !ch.mined.has(k)) h += 1;
  if (has(lv.rocks, x, z) && !dug?.has(k)) h += 1;
  return h;
}

export function startState(lv: ParsedLevel): BotState {
  return { x: lv.nano.x, z: lv.nano.z, y: lv.h[lv.nano.z][lv.nano.x], dir: lv.nano.dir, gears: 0 };
}

export function allGears(lv: ParsedLevel): number {
  return (1 << lv.gears.length) - 1;
}

const MESSAGES: Record<FailReason, string> = {
  fall: "Splash! Nano fell into the water. Check which way Nano was facing.",
  tree: "Bonk! Nano walked into a tree. Find a way around it.",
  wall: "Bonk! Nano walked into a wall.",
  rock: "A rock is in the way! Use Mine to dig through it.",
  high: "That step is too high! Nano needs Jump forward to climb one block.",
  dark: "Nano stepped off the path into the dark. Stay on the glowing path!",
  nodig: "Nothing to mine there! Use Mine only when a rock is right in front of Nano.",
  noflag: "Nano finished the program but didn't reach the flag.",
  gears: "Nano reached the flag, but it still needs every gear. Collect them first!",
  empty: "The program is empty. Add some blocks first!",
  loop: "Nano's loop never ended! Something inside the loop has to change so it can stop.",
  output: "Nano finished on the flag, but printed the wrong answer.",
  error: "Python stopped with an error.",
  counter: "Nano reached the flag, but its counter shows the wrong number. Count again!",
};

export function failMessage(r: FailReason): string {
  return MESSAGES[r];
}

export class Halt {
  win: boolean;
  reason?: FailReason;
  path?: string;
  constructor(win: boolean, reason?: FailReason, path?: string) {
    this.win = win;
    this.reason = reason;
    this.path = path;
  }
}

/** The world one robot sees while it runs. */
export class Run {
  s: BotState;
  dug = new Set<string>();
  steps: SimStep[] = [];
  ticks = 0;
  need: number;
  reachedFlagWithoutGears = false;
  /** Nano's counter, and what it showed when Nano reached the flag with the wrong number (null = never) */
  counter = 0;
  wrongCount: number | null = null;
  lv: ParsedLevel;
  ch: WorldChanges;
  /** World 1 stops the moment Nano reaches the flag; World 2 programs run to the end. */
  haltOnFlag: boolean;
  maxSteps: number;
  maxTicks: number;
  constructor(lv: ParsedLevel, ch: WorldChanges, opts: { haltOnFlag?: boolean; maxSteps?: number; maxTicks?: number } = {}) {
    this.lv = lv;
    this.ch = ch;
    this.s = startState(lv);
    // a "reach the flag" level needs no gears (any gears Nano picks up are a bonus)
    this.need = lv.gearsOptional ? 0 : allGears(lv);
    this.haltOnFlag = opts.haltOnFlag ?? true;
    this.maxSteps = opts.maxSteps ?? 400;
    this.maxTicks = opts.maxTicks ?? 3000;
  }

  /** Nano carries every gear the level needs. */
  hasGears(s: BotState) {
    return (s.gears & this.need) === this.need;
  }
  atFlag() {
    return this.s.x === this.lv.flag.x && this.s.z === this.lv.flag.z;
  }
  /** "left" / "right" on a sign tile, "" elsewhere */
  signHere(): string {
    return this.lv.signs.find((c) => c.x === this.s.x && c.z === this.s.z)?.v ?? "";
  }
  /** the number on a number tile, 0 elsewhere */
  numberHere(): number {
    return this.lv.nums.find((c) => c.x === this.s.x && c.z === this.s.z)?.v ?? 0;
  }
  onCrystal(): boolean {
    return has(this.lv.crystals, this.s.x, this.s.z);
  }
  say(text: string, path: string) {
    this.tick(path);
    if (this.steps.length >= this.maxSteps) throw new Halt(false, "loop", path);
    this.steps.push({ path, event: "print", state: this.s, text });
  }

  private cell(dir: Dir) {
    return { x: this.s.x + DX[dir], z: this.s.z + DZ[dir] };
  }

  /** Could Nano walk (Move forward) into the neighbour in direction dir without failing? */
  canWalk(dir: Dir): boolean {
    const { x, z } = this.cell(dir);
    const lv = this.lv;
    if (has(lv.trees, x, z) || has(lv.walls, x, z)) return false;
    if (has(lv.rocks, x, z) && !this.dug.has(cellKey(x, z))) return false;
    const nh = heightAt(lv, this.ch, x, z, this.dug);
    if (nh === 0 || nh > this.s.y) return false;
    if (lv.lineOnly && !has(lv.line, x, z)) return false;
    return true;
  }

  sense(c: Cond): boolean {
    const d = this.s.dir;
    switch (c) {
      case "pathAhead":
        return this.canWalk(d);
      case "pathLeft":
        return this.canWalk(((d + 3) % 4) as Dir);
      case "pathRight":
        return this.canWalk(((d + 1) % 4) as Dir);
      case "rockAhead": {
        const { x, z } = this.cell(d);
        return has(this.lv.rocks, x, z) && !this.dug.has(cellKey(x, z));
      }
      case "atFlag":
        return this.s.x === this.lv.flag.x && this.s.z === this.lv.flag.z;
    }
  }

  tick(path: string) {
    if (++this.ticks > this.maxTicks) throw new Halt(false, "loop", path);
  }

  /** counter += 1 (or counter = 0): Nano's screen shows the new number. Counting while standing on
   *  the flag counts too, so "forward() then counter += 1" wins on the last step. */
  count(zero: boolean, path: string) {
    this.tick(path);
    if (this.steps.length >= this.maxSteps) throw new Halt(false, "loop", path);
    this.counter = zero ? 0 : this.counter + 1;
    this.steps.push({ path, event: "count", state: this.s, counter: this.counter });
    if (!this.haltOnFlag || !this.atFlag() || !this.hasGears(this.s)) return;
    if (this.lv.counterGoal === null || this.counter === this.lv.counterGoal) {
      this.steps.push({ path, event: "win", state: this.s });
      throw new Halt(true);
    }
    this.wrongCount = this.counter;
  }

  act(c: Cmd, path: string) {
    this.tick(path);
    if (this.steps.length >= this.maxSteps) throw new Halt(false, "loop", path);
    const s = this.s;
    const lv = this.lv;
    const push = (event: StepEvent, state: BotState, extra: Partial<SimStep> = {}) =>
      this.steps.push({ path, event, state, ...extra });
    if (c === "Z") {
      push("wait", s);
      return;
    }
    if (c === "L" || c === "R") {
      this.s = { ...s, dir: ((s.dir + (c === "L" ? 3 : 1)) % 4) as Dir };
      push("turn", this.s);
      return;
    }
    const { x: nx, z: nz } = this.cell(s.dir);
    const k = cellKey(nx, nz);
    const rockThere = has(lv.rocks, nx, nz) && !this.dug.has(k);
    // Mine only works on a rock: swinging at empty air stops the run (so "mine before every step"
    // can't stand in for looking first)
    if (c === "M") {
      push("dig", s, rockThere ? { rock: k } : {});
      if (!rockThere) throw new Halt(false, "nodig", path);
      this.dug.add(k);
      return;
    }
    if (has(lv.trees, nx, nz)) {
      push("bump", s);
      throw new Halt(false, "tree", path);
    }
    if (has(lv.walls, nx, nz)) {
      push("bump", s);
      throw new Halt(false, "wall", path);
    }
    if (rockThere) {
      push("bump", s);
      throw new Halt(false, "rock", path);
    }
    const nh = heightAt(lv, this.ch, nx, nz, this.dug);
    if (nh === 0) {
      push("fall", { ...s, x: nx, z: nz, y: 0 });
      throw new Halt(false, "fall", path);
    }
    if ((c === "F" && nh > s.y) || (c === "J" && nh > s.y + 1)) {
      push("bump", s);
      throw new Halt(false, "high", path);
    }
    // Jump moves only up one step or down: on flat ground Nano hops in place (no move, no failure)
    if (c === "J" && nh === s.y) {
      push("jump", s);
      return;
    }
    if (lv.lineOnly && !has(lv.line, nx, nz)) {
      push("bump", s);
      throw new Halt(false, "dark", path);
    }
    let next: BotState = { ...s, x: nx, z: nz, y: nh };
    let event: StepEvent = c === "J" ? "jump" : nh < s.y ? "drop" : "move";
    const gi = lv.gears.findIndex((g) => g.x === nx && g.z === nz);
    let gear: number | undefined;
    if (gi >= 0 && !(next.gears & (1 << gi))) {
      next = { ...next, gears: next.gears | (1 << gi) };
      event = "gear";
      gear = gi;
    }
    this.s = next;
    push(event, next, gear !== undefined ? { gear } : {});
    if (this.haltOnFlag && nx === lv.flag.x && nz === lv.flag.z) {
      const countOk = lv.counterGoal === null || this.counter === lv.counterGoal;
      if (this.hasGears(next) && countOk) {
        push("win", next);
        throw new Halt(true);
      }
      if (!this.hasGears(next)) this.reachedFlagWithoutGears = true;
      else this.wrongCount = this.counter;
    }
  }
}

/** env: the inputs of the function that is running (name -> number). */
function runList(run: Run, prog: Program, list: Block[], listId: string, depth: number, pin?: string, env: Record<string, number> = {}) {
  if (depth > 40) throw new Halt(false, "loop", pin ?? listId);
  const num = (v: number | string) => (typeof v === "number" ? v : (env[v] ?? 0));
  for (let i = 0; i < list.length; i++) {
    const b = list[i];
    // inside a power chip every step is reported as the chip block that called it
    const path = pin ?? `${listId}:${i}`;
    if (b.k === "act") run.act(b.c, path);
    else if (b.k === "count") run.count(!!b.zero, path);
    else if (b.k === "call") {
      run.tick(path);
      const chip = prog.lib?.[b.f];
      if (chip) runList(run, prog, chip, `c:${b.f}`, depth + 1, path);
      else {
        const body = prog.fns[b.f];
        const args = (b.args ?? []).map(num);
        const inputs = Object.fromEntries((prog.params?.[b.f] ?? []).map((p, k) => [p, args[k] ?? 0]));
        if (body) runList(run, prog, body, `f:${b.f}`, depth + 1, pin, inputs);
      }
    } else if (b.k === "rep") {
      const n = num(b.n);
      for (let r = 0; r < n; r++) {
        run.tick(path);
        runList(run, prog, b.body, `${path}/b`, depth + 1, pin, env);
      }
    } else if (b.k === "while") {
      for (;;) {
        run.tick(path);
        if (run.sense(b.cond) === b.neg) break;
        runList(run, prog, b.body, `${path}/b`, depth + 1, pin, env);
      }
    } else {
      run.tick(path);
      if (run.sense(b.cond) !== b.neg) runList(run, prog, b.then, `${path}/t`, depth + 1, pin, env);
      else if (b.else) runList(run, prog, b.else, `${path}/e`, depth + 1, pin, env);
    }
  }
}

/** Run a program on one map. */
export function runProgram(lv: ParsedLevel, prog: Program, ch: WorldChanges = noChanges()): SimResult {
  if (prog.main.length === 0) return { win: false, reason: "empty", steps: [], message: MESSAGES.empty };
  const run = new Run(lv, ch);
  try {
    runList(run, prog, prog.main, "m", 0);
  } catch (e) {
    if (!(e instanceof Halt)) throw e;
    if (e.win) return { win: true, steps: run.steps, message: "You did it! Nano reached the flag!" };
    return { win: false, reason: e.reason, failPath: e.path, steps: run.steps, message: MESSAGES[e.reason!] };
  }
  const reason: FailReason = run.reachedFlagWithoutGears ? "gears" : run.wrongCount !== null ? "counter" : "noflag";
  const last = run.steps[run.steps.length - 1];
  const message =
    reason === "counter" ? `Nano reached the flag, but its counter says ${run.wrongCount} and the goal is ${lv.counterGoal}. Count again!` : MESSAGES[reason];
  return { win: false, reason, failPath: last?.path, steps: run.steps, message };
}

/** Every map a code level is tested on: the main map first, then its extra tests. */
export function levelMaps(lv: CodeLevelDef): ParsedLevel[] {
  const base = { buildHeight: lv.buildHeight, lineOnly: lv.lineOnly, gearsOptional: lv.gearsOptional };
  const maps = [parseLevel({ ...base, heights: lv.heights, objects: lv.objects, counterGoal: lv.counterGoal })];
  for (const t of lv.tests ?? []) maps.push(parseLevel({ ...base, heights: t.heights, objects: t.objects, counterGoal: t.counterGoal ?? lv.counterGoal }));
  return maps;
}

/** Run a program on every test map. The player's world changes only apply to the main map. */
export function runAll(lv: CodeLevelDef, prog: Program, ch: WorldChanges = noChanges()): SimResult[] {
  return levelMaps(lv).map((m, i) => runProgram(m, prog, i === 0 ? ch : noChanges()));
}

/** Breadth-first search for the shortest flat program (no loops) — used by the verifier. */
export function shortestFlat(lv: ParsedLevel, palette: Cmd[], ch: WorldChanges = noChanges(), limit = 40): number | null {
  type Node = { s: BotState; dug: string };
  const start: Node = { s: startState(lv), dug: "" };
  const key = (n: Node) => `${n.s.x},${n.s.z},${n.s.dir},${n.s.gears},${n.dug}`;
  const seen = new Set([key(start)]);
  let frontier = [start];
  for (let depth = 1; depth <= limit && frontier.length; depth++) {
    const next: Node[] = [];
    for (const n of frontier)
      for (const c of palette) {
        const run = new Run(lv, ch);
        run.s = n.s;
        run.dug = new Set(n.dug ? n.dug.split(";") : []);
        try {
          run.act(c, "m:0");
        } catch (e) {
          if (e instanceof Halt && e.win) return depth;
          continue;
        }
        const node = { s: run.s, dug: [...run.dug].sort().join(";") };
        const k = key(node);
        if (!seen.has(k)) {
          seen.add(k);
          next.push(node);
        }
      }
    frontier = next;
  }
  return null;
}
