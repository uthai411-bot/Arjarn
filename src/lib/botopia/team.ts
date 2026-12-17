// Botopia — Team Island: two robots, two programs, one map. Pure and deterministic, like sim.ts:
// the 3D scene only replays the frames runTeam returns, and scripts/verify-botopia.mjs uses the
// same tick() to prove every team level can be won and really needs teamwork.
//
// Team map legend (objects grid; heights work like every other level)
//   'N' 'E' 'S' 'W'  Nano's start and facing        'F' Nano's flag (red)
//   'n' 'e' 's' 'w'  Bolt's start and facing         'V' Bolt's flag (blue)
//   'o' button: while any robot stands on one, every gate is open
//   'D' gate: a robot can only walk in while it is open (it stays open while a robot is inside)
//   'G' gear (either robot may collect it)   'P' player start   'T' tree   'H' wall   'f' flowers
//
// Rules, one tick at a time: both robots do their next action together. A robot that reaches its
// own flag parks there. Robots may not move into the same square, swap places, or walk into a robot
// that is not moving away. The level is won when both robots are parked and every gear is collected.

import { cellKey, parseLevel, type Cell, type Cmd, type Dir, type Pal, type ParsedLevel, type Theme } from "./levels.ts";
import { countBlocks, type Block, type Program } from "./program.ts";
import { heightAt, noChanges, type SimStep } from "./sim.ts";

export interface TeamLevelDef {
  id: number;
  name: string;
  mission: string;
  /** what this level teaches, shown on the intro card */
  learn: string;
  heights: string[];
  objects: string[];
  palette: Pal[];
  /** fewest blocks for both programs together */
  par: number;
  /** reference programs (Nano, Bolt) in Python syntax */
  solution: [string, string];
  /** program pairs that must NOT win (the verifier checks the lesson is really needed) */
  mustFail?: Array<[string, string]>;
  /** the tutorial level: each robot could finish alone */
  intro?: boolean;
  tip: string;
  theme?: Theme;
}

export interface ParsedTeam {
  /** one view of the map per robot: same ground, that robot's start and flag */
  bots: [ParsedLevel, ParsedLevel];
  buttons: Cell[];
  gates: Cell[];
  gears: Cell[];
}

export const BOT_NAMES = ["Nano", "Bolt"] as const;
export const BOT_COLORS = ["#ff4d4d", "#3d8bff"] as const;

const BOT2: Record<string, string> = { n: "N", e: "E", s: "S", w: "W" };

export function parseTeam(lv: TeamLevelDef): ParsedTeam {
  const buttons: Cell[] = [];
  const gates: Cell[] = [];
  lv.objects.forEach((row, z) =>
    [...row].forEach((c, x) => {
      if (c === "o") buttons.push({ x, z });
      if (c === "D") gates.push({ x, z });
    }),
  );
  // robot 1 keeps the normal letters; robot 2's letters become the normal ones in its own view
  const view = (second: boolean) =>
    parseLevel({
      heights: lv.heights,
      objects: lv.objects.map((row) =>
        [...row]
          .map((c) => {
            if (c in BOT2) return second ? BOT2[c] : ".";
            if ("NESW".includes(c)) return second ? "." : c;
            if (c === "V") return second ? "F" : ".";
            if (c === "F") return second ? "." : "F";
            if (c === "o" || c === "D") return ".";
            return c;
          })
          .join(""),
      ),
    });
  const a = view(false);
  const b = view(true);
  return { bots: [a, b], buttons, gates, gears: a.gears };
}

// ---------------------------------------------------------------- programs

export interface Act {
  c: Cmd;
  path: string;
}

/** Team programs use actions, Repeat and My Move only, so they don't depend on what the robot
 *  senses and can be unrolled into a plain list of actions. */
export function flatten(p: Program, limit = 400): Act[] | null {
  const out: Act[] = [];
  const walk = (list: Block[], id: string, depth: number, pin?: string): boolean => {
    if (depth > 20) return false;
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      const path = pin ?? `${id}:${i}`;
      if (b.k === "act") {
        if (out.length >= limit) return false;
        out.push({ c: b.c, path });
      } else if (b.k === "rep" && typeof b.n === "number") {
        for (let r = 0; r < b.n; r++) if (!walk(b.body, `${path}/b`, depth + 1, pin)) return false;
      } else if (b.k === "call") {
        const body = p.fns[b.f];
        if (body && !walk(body, `f:${b.f}`, depth + 1, pin)) return false;
      } else return false;
    }
    return true;
  };
  return walk(p.main, "m", 0) ? out : null;
}

// ---------------------------------------------------------------- one tick

export interface TeamBot {
  x: number;
  z: number;
  y: number;
  dir: Dir;
  /** parked on its own flag */
  done: boolean;
}

export interface TeamState {
  bots: [TeamBot, TeamBot];
  /** bitmask of collected gears (shared by the team) */
  gears: number;
}

export type TeamFail = "fall" | "tree" | "wall" | "high" | "gate" | "crash" | "noflag" | "gears" | "empty" | "loop";

const DX = [0, 1, 0, -1];
const DZ = [-1, 0, 1, 0];
const has = (cells: Cell[], x: number, z: number) => cells.some((c) => c.x === x && c.z === z);

export function teamStart(t: ParsedTeam): TeamState {
  const bot = (lv: ParsedLevel): TeamBot => ({ x: lv.nano.x, z: lv.nano.z, y: lv.h[lv.nano.z][lv.nano.x], dir: lv.nano.dir, done: false });
  return { bots: [bot(t.bots[0]), bot(t.bots[1])], gears: 0 };
}

/** Gates are open while a robot stands on a button or inside a gate. */
export function gatesOpen(t: ParsedTeam, s: TeamState): boolean {
  return s.bots.some((b) => has(t.buttons, b.x, b.z) || has(t.gates, b.x, b.z));
}

export interface TickResult {
  state: TeamState;
  /** one step per robot (null: that robot did nothing this tick) */
  steps: [SimStep | null, SimStep | null];
  /** gates during this tick */
  open: boolean;
  fail?: { bot: 0 | 1; reason: TeamFail };
}

/** Both robots do one action at the same time. acts[i] null = robot i has no action left. */
export function tick(t: ParsedTeam, s: TeamState, acts: [Act | null, Act | null]): TickResult {
  const open = gatesOpen(t, s);
  const lv = t.bots[0];
  const ch = noChanges();
  const steps: [SimStep | null, SimStep | null] = [null, null];
  const next: [TeamBot, TeamBot] = [{ ...s.bots[0] }, { ...s.bots[1] }];
  let gears = s.gears;
  let fail: TickResult["fail"];
  const mark = (i: 0 | 1, reason: TeamFail) => (fail ??= { bot: i, reason });
  const st = (b: TeamBot) => ({ x: b.x, z: b.z, y: b.y, dir: b.dir, gears });

  // 1. where each robot wants to go, checking the ground (not the other robot yet)
  const want: Array<{ x: number; z: number; y: number; event: SimStep["event"] } | null> = [null, null];
  for (const i of [0, 1] as const) {
    const a = acts[i];
    const b = s.bots[i];
    if (!a || b.done) continue;
    if (a.c === "Z" || a.c === "M") {
      steps[i] = { path: a.path, event: "wait", state: st(b) };
      continue;
    }
    if (a.c === "L" || a.c === "R") {
      next[i].dir = ((b.dir + (a.c === "L" ? 3 : 1)) % 4) as Dir;
      steps[i] = { path: a.path, event: "turn", state: st(next[i]) };
      continue;
    }
    const nx = b.x + DX[b.dir],
      nz = b.z + DZ[b.dir];
    const bump = (reason: TeamFail) => {
      steps[i] = { path: a.path, event: "bump", state: st(b) };
      mark(i, reason);
    };
    if (has(lv.trees, nx, nz)) {
      bump("tree");
      continue;
    }
    if (has(lv.walls, nx, nz)) {
      bump("wall");
      continue;
    }
    if (has(t.gates, nx, nz) && !open) {
      bump("gate");
      continue;
    }
    const nh = heightAt(lv, ch, nx, nz);
    if (nh === 0) {
      steps[i] = { path: a.path, event: "fall", state: { ...st(b), x: nx, z: nz, y: 0 } };
      mark(i, "fall");
      continue;
    }
    if ((a.c === "F" && nh > b.y) || (a.c === "J" && nh > b.y + 1)) {
      bump("high");
      continue;
    }
    // Jump moves only up one step or down: on flat ground the robot hops in place
    if (a.c === "J" && nh === b.y) {
      steps[i] = { path: a.path, event: "jump", state: st(b) };
      continue;
    }
    want[i] = { x: nx, z: nz, y: nh, event: a.c === "J" ? "jump" : nh < b.y ? "drop" : "move" };
  }

  // 2. the robots can't share a square, swap, or walk into one that stays put
  const ok = [!!want[0], !!want[1]];
  const at = (w: { x: number; z: number } | null, c: { x: number; z: number }) => !!w && w.x === c.x && w.z === c.z;
  if (want[1] && at(want[0], want[1])) ok[0] = ok[1] = false; // same square
  if (at(want[0], s.bots[1]) && at(want[1], s.bots[0])) ok[0] = ok[1] = false; // swap
  // following is fine only if the robot ahead really moves away (checked twice for chains)
  for (let pass = 0; pass < 2; pass++)
    for (const i of [0, 1] as const) if (ok[i] && at(want[i], s.bots[1 - i]) && !ok[1 - i]) ok[i] = false;
  for (const i of [0, 1] as const) {
    const w = want[i];
    const a = acts[i];
    if (!w || !a) continue;
    if (!ok[i]) {
      steps[i] = { path: a.path, event: "bump", state: st(s.bots[i]) };
      mark(i, "crash");
      continue;
    }
    Object.assign(next[i], { x: w.x, z: w.z, y: w.y });
    let event = w.event;
    let gear: number | undefined;
    const gi = t.gears.findIndex((g) => g.x === w.x && g.z === w.z);
    if (gi >= 0 && !(gears & (1 << gi))) {
      gears |= 1 << gi;
      event = "gear";
      gear = gi;
    }
    steps[i] = { path: a.path, event, state: st(next[i]), ...(gear !== undefined ? { gear } : {}) };
  }

  // 3. a robot on its own flag parks there
  for (const i of [0, 1] as const) {
    const f = t.bots[i].flag;
    if (!fail && !next[i].done && next[i].x === f.x && next[i].z === f.z) {
      next[i].done = true;
      if (steps[i]) steps[i] = { ...steps[i]!, event: steps[i]!.event === "gear" ? "gear" : "win" };
    }
  }
  // gears collected this tick count for both robots' displayed state
  for (const i of [0, 1] as const) if (steps[i]) steps[i]!.state = { ...steps[i]!.state, gears };
  return { state: { bots: next, gears }, steps, open, fail };
}

export function teamWon(t: ParsedTeam, s: TeamState): boolean {
  return s.bots[0].done && s.bots[1].done && s.gears === (1 << t.gears.length) - 1;
}

// ---------------------------------------------------------------- a whole run

export interface TeamFrame {
  steps: [SimStep | null, SimStep | null];
  open: boolean;
}

export interface TeamResult {
  win: boolean;
  reason?: TeamFail;
  /** which robot went wrong */
  bot?: 0 | 1;
  failPath?: string;
  frames: TeamFrame[];
  /** gates after the last tick */
  openAtEnd: boolean;
  message: string;
}

const MESSAGES: Record<TeamFail, string> = {
  fall: "Splash! {bot} fell into the water. Check which way {bot} was facing.",
  tree: "Bonk! {bot} walked into a tree.",
  wall: "Bonk! {bot} walked into a wall.",
  high: "That step is too high for {bot}! Use Jump forward to climb one block.",
  gate: "The gate was closed when {bot} got there! A robot must stand on the button first. Try Wait.",
  crash: "Bonk! The robots bumped into each other. Use Wait so one robot goes first.",
  noflag: "{bot} didn't reach its flag. Both robots need to finish on their own flags.",
  gears: "Both robots finished, but the team still needs every gear.",
  empty: "{bot}'s program is empty. Give both robots some blocks!",
  loop: "That program is too long. Try Repeat to make it shorter.",
};

const MESSAGES_TH: Record<TeamFail, string> = {
  fall: "ตูม! {bot} ตกน้ำ ลองเช็กว่า {bot} หันไปทางไหน",
  tree: "โป๊ก! {bot} เดินชนต้นไม้",
  wall: "โป๊ก! {bot} เดินชนกำแพง",
  high: "ขั้นนี้สูงเกินไปสำหรับ {bot}! ใช้กระโดดไปข้างหน้าเพื่อปีนขึ้นหนึ่งบล็อกนะ",
  gate: "ประตูปิดอยู่ตอนที่ {bot} ไปถึง! ต้องมีหุ่นยนต์ยืนบนปุ่มก่อน ลองใช้รอดู",
  crash: "โป๊ก! หุ่นยนต์ชนกัน ใช้รอเพื่อให้ตัวหนึ่งไปก่อน",
  noflag: "{bot} ยังไปไม่ถึงธงของตัวเอง หุ่นยนต์ทั้งสองต้องไปจบที่ธงของตัวเอง",
  gears: "หุ่นยนต์ทั้งสองถึงแล้ว แต่ทีมยังต้องเก็บเฟืองให้ครบ",
  empty: "โปรแกรมของ {bot} ยังว่างอยู่ ใส่บล็อกให้หุ่นยนต์ทั้งสองตัวนะ!",
  loop: "โปรแกรมนี้ยาวเกินไป ลองใช้ทำซ้ำให้สั้นลง",
};
const BOT_NAMES_TH = ["นาโน", "โบลต์"] as const;

export function teamMessage(r: TeamFail, bot: 0 | 1 = 0, lang: "th" | "en" = "en"): string {
  return lang === "th" ? MESSAGES_TH[r].replaceAll("{bot}", BOT_NAMES_TH[bot]) : MESSAGES[r].replaceAll("{bot}", BOT_NAMES[bot]);
}

export function runTeam(t: ParsedTeam, progs: [Program, Program], maxTicks = 300, lang: "th" | "en" = "en"): TeamResult {
  const lists = progs.map((p) => flatten(p)) as [Act[] | null, Act[] | null];
  const done = (r: Omit<TeamResult, "message" | "openAtEnd">, s: TeamState): TeamResult => ({
    ...r,
    openAtEnd: gatesOpen(t, s),
    message: r.win ? (lang === "th" ? "ทำงานเป็นทีมสุดยอด! หุ่นยนต์ทั้งสองถึงแล้ว!" : "Teamwork! Both robots made it!") : teamMessage(r.reason!, r.bot ?? 0, lang),
  });
  let s = teamStart(t);
  for (const i of [0, 1] as const) {
    if (lists[i] === null) return done({ win: false, reason: "loop", bot: i, frames: [] }, s);
    if (lists[i]!.length === 0) return done({ win: false, reason: "empty", bot: i, frames: [] }, s);
  }
  const frames: TeamFrame[] = [];
  const pc = [0, 0];
  for (let n = 0; n < maxTicks; n++) {
    const acts = [0, 1].map((i) => (s.bots[i].done ? null : (lists[i]![pc[i]] ?? null))) as [Act | null, Act | null];
    if (!acts[0] && !acts[1]) break;
    const r = tick(t, s, acts);
    frames.push({ steps: r.steps, open: r.open });
    s = r.state;
    pc[0]++;
    pc[1]++;
    if (r.fail) return done({ win: false, reason: r.fail.reason, bot: r.fail.bot, failPath: acts[r.fail.bot]?.path, frames }, s);
    if (teamWon(t, s)) return done({ win: true, frames }, s);
  }
  if (s.bots[0].done && s.bots[1].done) return done({ win: false, reason: "gears", frames }, s);
  const bot = s.bots[0].done ? 1 : 0;
  const last = lists[bot]![lists[bot]!.length - 1];
  return done({ win: false, reason: "noflag", bot, failPath: last?.path, frames }, s);
}

export const teamBlocks = (progs: [Program, Program]) => countBlocks(progs[0]) + countBlocks(progs[1]);

// ---------------------------------------------------------------- solvers (used by the verifier)

const key = (s: TeamState) => s.bots.map((b) => `${b.x},${b.z},${b.dir},${b.done ? 1 : 0}`).join("|") + `|${s.gears}`;

/** The solvers may also pause a robot (a program that has ended stands still, too). */
function moves(palette: Pal[]): Cmd[] {
  return (["F", "L", "R", "J", "Z"] as Cmd[]).filter((c) => c === "Z" || palette.includes(c));
}

/** Fewest ticks for the whole team to win (breadth-first search over both robots), or null. */
export function teamShortest(t: ParsedTeam, palette: Pal[], limit = 40): number | null {
  const cmds = moves(palette);
  let frontier = [teamStart(t)];
  const seen = new Set([key(frontier[0])]);
  for (let depth = 1; depth <= limit && frontier.length; depth++) {
    const nextF: TeamState[] = [];
    for (const s of frontier)
      for (const a of s.bots[0].done ? [null] : cmds)
        for (const b of s.bots[1].done ? [null] : cmds) {
          const r = tick(t, s, [a ? { c: a, path: "" } : null, b ? { c: b, path: "" } : null]);
          if (r.fail) continue;
          if (teamWon(t, r.state)) return depth;
          const k = key(r.state);
          if (!seen.has(k)) {
            seen.add(k);
            nextF.push(r.state);
          }
        }
    frontier = nextF;
  }
  return null;
}

/** Can robot i reach its own flag while the other robot never moves? */
export function soloReach(t: ParsedTeam, i: 0 | 1, palette: Pal[], limit = 40): boolean {
  const cmds = moves(palette);
  let frontier = [teamStart(t)];
  const seen = new Set([key(frontier[0])]);
  for (let depth = 1; depth <= limit && frontier.length; depth++) {
    const nextF: TeamState[] = [];
    for (const s of frontier)
      for (const c of cmds) {
        const acts: [Act | null, Act | null] = [null, null];
        acts[i] = { c, path: "" };
        const r = tick(t, s, acts);
        if (r.fail) continue;
        if (r.state.bots[i].done) return true;
        const k = key(r.state);
        if (!seen.has(k)) {
          seen.add(k);
          nextF.push(r.state);
        }
      }
    frontier = nextF;
  }
  return false;
}

export { cellKey };
