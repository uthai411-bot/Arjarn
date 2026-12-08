// Pure, UI-free engine for the "program the robot" puzzle mechanic.
// Kept dependency-free so a level can be verified (solvable? shortest solution?)
// by a plain Node script, which is how the content factory will auto-check levels.

export type Dir = "N" | "E" | "S" | "W";

/** What an If (or Repeat-until) block can check. "goal" = standing on the flag (Grade 5). */
export type Cond = "blocked" | "red" | "blue" | "goal";
export type PadColor = "red" | "blue";
export type LogicOp = "and" | "or";

/**
 * A condition. Grade 4 uses `cond` alone. Grade 5 Logic Island can flip it with `not`
 * and join a second condition with `op` ("and" / "or"), which can be flipped with `not2`.
 */
export interface Test {
  cond: Cond;
  not?: boolean;
  op?: LogicOp;
  cond2?: Cond;
  not2?: boolean;
}

export interface PrimitiveBlock {
  id: string;
  type: "forward" | "left" | "right";
}

/** Runs its body only when its test is true. Body holds simple moves only. */
export interface IfBlock extends Test {
  id: string;
  type: "if";
  body: PrimitiveBlock[];
}

/** Variable blocks. The game has one variable, x, which starts at 0. */
export interface SetVarBlock {
  id: string;
  type: "set";
  value: number;
}
export interface ChangeVarBlock {
  id: string;
  type: "change";
  delta: 1 | -1;
}
/** Walk forward x steps. */
export interface ForwardVarBlock {
  id: string;
  type: "forwardX";
}

/**
 * Runs "My Block": the level's one function, defined once and used many times.
 * Grade 5 Input Block Island: the call carries a number `arg` (the input n), which a
 * "Repeat n" block inside My Block uses as its count.
 */
export interface CallBlock {
  id: string;
  type: "call";
  arg?: number;
}

/** The simple blocks (no body except If's moves). Grade 4 repeats hold only these. */
export type InnerBlock = PrimitiveBlock | IfBlock | SetVarBlock | ChangeVarBlock | ForwardVarBlock | CallBlock;

/**
 * Repeats its body `count` times. Grade 4 levels never put a loop inside a loop;
 * Grade 5 Nested Loop Island allows it (see `IslandLevel.nest`).
 */
export interface RepeatBlock {
  id: string;
  type: "repeat";
  count: number;
  body: Block[];
}

/** Grade 5: repeats its body until its test is true (checked before every round). */
export interface UntilBlock extends Test {
  id: string;
  type: "until";
  body: Block[];
}

/** Grade 5: inside My Block only, repeats its body n times, where n is the call's input. */
export interface RepeatInputBlock {
  id: string;
  type: "repeatN";
  body: Block[];
}

export type LoopBlock = RepeatBlock | UntilBlock | RepeatInputBlock;
export type Block = InnerBlock | LoopBlock;
export type BlockKind = Block["type"];

export interface RobotLevel {
  id: string;
  cols: number;
  rows: number;
  start: { x: number; y: number; dir: Dir };
  coins: Array<{ x: number; y: number }>;
  walls: Array<{ x: number; y: number }>;
  /** Coloured flower pads an If block can check for. */
  pads?: Array<{ x: number; y: number; color: PadColor }>;
  /** Grade 5: the flag. When set, the robot must also finish standing on it. */
  goal?: { x: number; y: number };
  /** Max blocks allowed, counting a container block and every block inside it. */
  blockLimit: number;
}

export interface TraceEvent {
  /** Block that produced this event, so the UI can highlight it. */
  blockId: string;
  kind: "move" | "turn" | "bump" | "check" | "var" | "call";
  x: number;
  y: number;
  dir: Dir;
  collected: boolean;
  bumped: boolean;
  /** Value of x after this event. */
  varX: number;
  /** For "check" events: did the condition hold? */
  result?: boolean;
}

export interface RunResult {
  events: TraceEvent[];
  coinsCollected: number;
  success: boolean;
  /**
   * stuck: a Repeat-until loop never ended (the run hit the event cap).
   * off_goal: every coin collected, but the robot did not finish on the flag.
   */
  failure: "none" | "bump" | "incomplete" | "too_many_blocks" | "stuck" | "off_goal";
}

/** Safety cap so a runaway program can't freeze the UI. */
export const MAX_EVENTS = 600;
export const VAR_MIN = 0;
export const VAR_MAX = 9;

const DIRS: Dir[] = ["N", "E", "S", "W"];
const DELTA: Record<Dir, { dx: number; dy: number }> = {
  N: { dx: 0, dy: -1 },
  E: { dx: 1, dy: 0 },
  S: { dx: 0, dy: 1 },
  W: { dx: -1, dy: 0 },
};

export function countBlocks(program: Block[]): number {
  return program.reduce((n, b) => n + 1 + ("body" in b ? countBlocks(b.body) : 0), 0);
}

/** Blocks that hold other blocks. */
export const hasBody = (b: Block): b is IfBlock | LoopBlock =>
  b.type === "if" || b.type === "repeat" || b.type === "until" || b.type === "repeatN";

/** Deepest nesting of loops (repeat / until / repeat n) in a program: 0 = no loop. */
export function loopDepth(program: Block[]): number {
  let d = 0;
  for (const b of program) {
    if (b.type === "repeat" || b.type === "until" || b.type === "repeatN") d = Math.max(d, 1 + loopDepth(b.body));
  }
  return d;
}

/** Does the program contain a Repeat-until loop anywhere? */
export function usesUntil(program: Block[]): boolean {
  return program.some((b) => b.type === "until" || (b.type !== "if" && "body" in b && usesUntil(b.body)));
}

function turn(dir: Dir, by: 1 | -1): Dir {
  return DIRS[(DIRS.indexOf(dir) + by + 4) % 4];
}

/**
 * The robot on one board, ready to be driven step by step. Shared by the block engine
 * (`runProgram`) and the Grade 6 typed-code interpreter (`textRobot.ts`), so both move,
 * sense, record events and judge a run in exactly the same way.
 */
export interface RobotSim {
  x: number;
  y: number;
  dir: Dir;
  /** The variable x (Grade 4 Variable Island). */
  varX: number;
  readonly events: TraceEvent[];
  /** Set after a bump or when the event cap is reached: nothing more should run. */
  stopped: boolean;
  emit(blockId: string, kind: TraceEvent["kind"], collected?: boolean, result?: boolean): void;
  /** One step forward, or a bump (which stops the run). */
  forward(blockId: string): void;
  /** Turn left (-1) or right (+1). */
  turn(blockId: string, by: 1 | -1): void;
  /** Is a condition true where the robot stands now? */
  check(cond: Cond): boolean;
  /** The run's result. `runaway`: the program hit a cap and counts as stuck (unless it bumped). */
  finish(runaway: boolean): RunResult;
}

export function createRobotSim(level: RobotLevel): RobotSim {
  const remaining = new Set(level.coins.map((c) => `${c.x},${c.y}`));
  const wallSet = new Set(level.walls.map((w) => `${w.x},${w.y}`));
  const padAt = new Map((level.pads ?? []).map((p) => [`${p.x},${p.y}`, p.color]));
  const isBlocked = (nx: number, ny: number) =>
    nx < 0 || ny < 0 || nx >= level.cols || ny >= level.rows || wallSet.has(`${nx},${ny}`);

  const sim: RobotSim = {
    x: level.start.x,
    y: level.start.y,
    dir: level.start.dir,
    varX: 0,
    events: [],
    stopped: false,
    emit(blockId, kind, collected = false, result) {
      sim.events.push({
        blockId,
        kind,
        x: sim.x,
        y: sim.y,
        dir: sim.dir,
        collected,
        bumped: kind === "bump",
        varX: sim.varX,
        result,
      });
      if (sim.events.length >= MAX_EVENTS) sim.stopped = true;
    },
    forward(blockId) {
      const nx = sim.x + DELTA[sim.dir].dx;
      const ny = sim.y + DELTA[sim.dir].dy;
      if (isBlocked(nx, ny)) {
        sim.emit(blockId, "bump");
        sim.stopped = true;
        return;
      }
      sim.x = nx;
      sim.y = ny;
      sim.emit(blockId, "move", remaining.delete(`${nx},${ny}`));
    },
    turn(blockId, by) {
      sim.dir = turn(sim.dir, by);
      sim.emit(blockId, "turn");
    },
    check(cond) {
      if (cond === "blocked") return isBlocked(sim.x + DELTA[sim.dir].dx, sim.y + DELTA[sim.dir].dy);
      if (cond === "goal") return level.goal !== undefined && level.goal.x === sim.x && level.goal.y === sim.y;
      return padAt.get(`${sim.x},${sim.y}`) === cond;
    },
    finish(runaway) {
      const coinsCollected = level.coins.length - remaining.size;
      const bumped = sim.events.some((e) => e.bumped);
      const stuck = runaway && !bumped;
      const offGoal = level.goal !== undefined && (sim.x !== level.goal.x || sim.y !== level.goal.y);
      const success = remaining.size === 0 && !bumped && !stuck && !offGoal;
      return {
        events: sim.events,
        coinsCollected,
        success,
        failure: success
          ? "none"
          : bumped
            ? "bump"
            : stuck
              ? "stuck"
              : remaining.size > 0
                ? "incomplete"
                : "off_goal",
      };
    },
  };
  return sim;
}

/**
 * Runs `program`. `myBlock` is the body of "My Block" (Build-a-Block Island): each
 * call block runs it. Its blocks count toward the limit once, however often it is used.
 * A call inside My Block itself does nothing (no recursion for Grade 4).
 */
export function runProgram(level: RobotLevel, program: Block[], myBlock: Block[] = []): RunResult {
  if (countBlocks(program) + countBlocks(myBlock) > level.blockLimit) {
    return { events: [], coinsCollected: 0, success: false, failure: "too_many_blocks" };
  }

  const sim = createRobotSim(level);
  const test = (t: Test): boolean => {
    const a = sim.check(t.cond) !== Boolean(t.not);
    if (!t.op || !t.cond2) return a;
    const b = sim.check(t.cond2) !== Boolean(t.not2);
    return t.op === "and" ? a && b : a || b;
  };

  let inCall = false;
  /** The input n of the My Block call that is running (0 outside a call). */
  let argN = 0;
  const exec = (b: Block) => {
    if (sim.stopped) return;
    switch (b.type) {
      case "forward":
        sim.forward(b.id);
        break;
      case "left":
      case "right":
        sim.turn(b.id, b.type === "left" ? -1 : 1);
        break;
      case "if": {
        const ok = test(b);
        sim.emit(b.id, "check", false, ok);
        if (ok) for (const inner of b.body) exec(inner);
        break;
      }
      case "set":
        sim.varX = Math.min(VAR_MAX, Math.max(VAR_MIN, b.value));
        sim.emit(b.id, "var");
        break;
      case "change":
        sim.varX = Math.min(VAR_MAX, Math.max(VAR_MIN, sim.varX + b.delta));
        sim.emit(b.id, "var");
        break;
      case "forwardX":
        if (sim.varX === 0) sim.emit(b.id, "var");
        for (let i = 0; i < sim.varX && !sim.stopped; i++) sim.forward(b.id);
        break;
      case "repeat":
        for (let i = 0; i < b.count && !sim.stopped; i++) for (const inner of b.body) exec(inner);
        break;
      case "repeatN":
        for (let i = 0; i < argN && !sim.stopped; i++) for (const inner of b.body) exec(inner);
        break;
      case "until":
        while (!sim.stopped) {
          const done = test(b);
          sim.emit(b.id, "check", false, done);
          if (done || sim.stopped) break;
          for (const inner of b.body) exec(inner);
        }
        break;
      case "call":
        if (inCall) break;
        sim.emit(b.id, "call");
        inCall = true;
        argN = b.arg ?? 0;
        for (const inner of myBlock) exec(inner);
        inCall = false;
        argN = 0;
        break;
    }
  };

  for (const b of program) exec(b);

  // Fixed loops always end, so hitting the event cap only marks a broken program when an
  // until loop is involved (Grade 4 programs have none and keep their old result).
  return sim.finish(sim.events.length >= MAX_EVENTS && (usesUntil(program) || usesUntil(myBlock)));
}

/** Run the same program on every board (Condition Island uses several maps). */
export function runOnBoards(boards: RobotLevel[], program: Block[], myBlock: Block[] = []): RunResult[] {
  return boards.map((board) => runProgram(board, program, myBlock));
}

/**
 * How many edits turn `original` into `program`, counting a changed block type or a
 * changed repeat count as one edit each. Programs must have the same shape (Bug Island
 * only lets you change blocks in place). Returns null if the shapes differ.
 */
export function countEdits(original: Block[], program: Block[]): number | null {
  if (original.length !== program.length) return null;
  let edits = 0;
  for (let i = 0; i < original.length; i++) {
    const a = original[i];
    const b = program[i];
    if (a.type === "repeat" || b.type === "repeat") {
      if (a.type !== "repeat" || b.type !== "repeat") return null;
      if (a.count !== b.count) edits += 1;
      const inner = countEdits(a.body, b.body);
      if (inner === null) return null;
      edits += inner;
    } else if (a.type !== b.type) {
      edits += 1;
    }
  }
  return edits;
}
