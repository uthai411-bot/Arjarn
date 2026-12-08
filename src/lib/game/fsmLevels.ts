// Automata Atoll (Grade 12): build a finite-state machine (a DFA) that accepts exactly a
// described language. Pure data + pure logic, no React, so the browser game and
// scripts/verify-fsm-levels.mjs share one engine.
//
// Conventions used everywhere (and taught in the levels):
//   - The first state is the start state.
//   - A missing transition means "reject": the machine falls into an invisible trap state.
//   - A machine is judged by exact equivalence with the level's reference machine
//     (product construction), and the shortest string where they differ is shown.
import type { Line } from "./robotLevels";
import type { LearnCard } from "./codeLevels";

export interface FsmMachine {
  /** State names. The first one is the start state. */
  states: string[];
  accepting: string[];
  /** delta[state][symbol] = next state. Missing = reject. */
  delta: Record<string, Record<string, string>>;
}

export interface FsmLevelData {
  id: string;
  title: Line;
  difficulty: 1 | 2 | 3 | 4 | 5;
  boss?: boolean;
  learn: LearnCard;
  /** The language to accept, in words. */
  task: Line;
  alphabet: string[];
  /** The target language as a predicate. The verifier checks the reference against it. */
  accepts: (s: string) => boolean;
  /** The same language as a regular expression, shown on regex levels. */
  regex?: string;
  /** Strings shown as examples (verified against `accepts`). "" is the empty string. */
  examples: { accept: string[]; reject: string[] };
  starter: FsmMachine;
  reference: FsmMachine;
  /** Fewest states any machine for this language can have (missing transitions allowed).
   *  The verifier proves it twice: by minimising the reference, and by Myhill–Nerode. */
  minStates: number;
  /** The editor allows at most this many states. */
  maxStates: number;
  intro: Line;
  win: Line;
  lesson: Line;
  /** Nudge → the idea → the full machine. */
  hints: [Line, Line, Line];
}

export const EMPTY_WORD = "ε";

/** q0, q1, ... */
export const stateName = (i: number) => `q${i}`;

/** Show "" as ε. */
export const showWord = (s: string) => (s === "" ? EMPTY_WORD : s);

export interface FsmRun {
  /** State after each prefix: trace[0] is the start state, trace[i] after i symbols; null = trapped. */
  trace: (string | null)[];
  accepted: boolean;
}

export function runFsm(m: FsmMachine, input: string): FsmRun {
  const trace: (string | null)[] = [m.states[0] ?? null];
  let cur: string | null = m.states[0] ?? null;
  for (const ch of input) {
    cur = cur === null ? null : (m.delta[cur]?.[ch] ?? null);
    trace.push(cur);
  }
  return { trace, accepted: cur !== null && m.accepting.includes(cur) };
}

export const fsmAccepts = (m: FsmMachine, input: string) => runFsm(m, input).accepted;

/** Every string over the alphabet with length 0..maxLen, shortest first. */
export function allStrings(alphabet: string[], maxLen: number): string[] {
  const out = [""];
  let layer = [""];
  for (let len = 1; len <= maxLen; len++) {
    const next: string[] = [];
    for (const w of layer) for (const a of alphabet) next.push(w + a);
    out.push(...next);
    layer = next;
  }
  return out;
}

/** Structural problems (bad state names, transitions to unknown states, unknown symbols). */
export function machineProblems(m: FsmMachine, alphabet: string[]): string[] {
  const p: string[] = [];
  if (!m.states.length) p.push("no states");
  if (new Set(m.states).size !== m.states.length) p.push("duplicate state names");
  for (const a of m.accepting) if (!m.states.includes(a)) p.push(`accepting state ${a} does not exist`);
  for (const [s, row] of Object.entries(m.delta)) {
    if (!m.states.includes(s)) p.push(`transitions from unknown state ${s}`);
    for (const [sym, t] of Object.entries(row)) {
      if (!alphabet.includes(sym)) p.push(`${s} has a transition on unknown symbol ${sym}`);
      if (!m.states.includes(t)) p.push(`${s} --${sym}--> unknown state ${t}`);
    }
  }
  return p;
}

/** The shortest string (then alphabetical by the alphabet's order) that one machine accepts
 *  and the other rejects, or null if they accept exactly the same language.
 *  Breadth-first search over pairs of states (product construction); null stands for the trap. */
export function distinguishingString(a: FsmMachine, b: FsmMachine, alphabet: string[]): string | null {
  const acc = (m: FsmMachine, s: string | null) => s !== null && m.accepting.includes(s);
  const step = (m: FsmMachine, s: string | null, ch: string) => (s === null ? null : (m.delta[s]?.[ch] ?? null));
  const key = (x: string | null, y: string | null) => `${x ?? "∅"}|${y ?? "∅"}`;
  const start: [string | null, string | null, string] = [a.states[0] ?? null, b.states[0] ?? null, ""];
  const seen = new Set([key(start[0], start[1])]);
  const queue = [start];
  while (queue.length) {
    const [x, y, w] = queue.shift()!;
    if (acc(a, x) !== acc(b, y)) return w;
    for (const ch of alphabet) {
      const nx = step(a, x, ch);
      const ny = step(b, y, ch);
      const k = key(nx, ny);
      if (!seen.has(k)) {
        seen.add(k);
        queue.push([nx, ny, w + ch]);
      }
    }
  }
  return null;
}

/** States reachable from the start state. */
export function reachableStates(m: FsmMachine, alphabet: string[]): string[] {
  if (!m.states.length) return [];
  const seen = new Set([m.states[0]]);
  const stack = [m.states[0]];
  while (stack.length) {
    const s = stack.pop()!;
    for (const ch of alphabet) {
      const t = m.delta[s]?.[ch];
      if (t && !seen.has(t)) {
        seen.add(t);
        stack.push(t);
      }
    }
  }
  return m.states.filter((s) => seen.has(s));
}

/** Minimise by partition refinement (Moore's algorithm) on the completed, reachable machine.
 *  `complete` = states of the minimal complete DFA; `partial` = the same without its dead
 *  state (if it has one): the fewest states when missing transitions are allowed. */
export function minimalStateCount(m: FsmMachine, alphabet: string[]): { complete: number; partial: number; hasDead: boolean } {
  const TRAP = "\u0000trap";
  const states = [...reachableStates(m, alphabet), TRAP];
  const next = (s: string, ch: string) => (s === TRAP ? TRAP : (m.delta[s]?.[ch] ?? TRAP));
  let block = new Map(states.map((s) => [s, m.accepting.includes(s) ? 1 : 0]));
  let count = new Set(block.values()).size;
  for (;;) {
    const sig = new Map<string, string>();
    for (const s of states) sig.set(s, [block.get(s), ...alphabet.map((ch) => block.get(next(s, ch)))].join(","));
    const ids = new Map<string, number>();
    const nb = new Map<string, number>();
    for (const s of states) {
      const k = sig.get(s)!;
      if (!ids.has(k)) ids.set(k, ids.size);
      nb.set(s, ids.get(k)!);
    }
    block = nb;
    if (ids.size === count) break;
    count = ids.size;
  }
  // A block is dead if no accepting block can be reached from it.
  const blocks = [...new Set(block.values())];
  const edges = new Map<number, Set<number>>(blocks.map((b) => [b, new Set<number>()]));
  for (const s of states) for (const ch of alphabet) edges.get(block.get(s)!)!.add(block.get(next(s, ch))!);
  const acceptingBlocks = new Set(states.filter((s) => m.accepting.includes(s)).map((s) => block.get(s)!));
  const live = new Set<number>(acceptingBlocks);
  let grew = true;
  while (grew) {
    grew = false;
    for (const b of blocks) {
      if (live.has(b)) continue;
      if ([...edges.get(b)!].some((t) => live.has(t))) {
        live.add(b);
        grew = true;
      }
    }
  }
  // The trap block is always reachable in the completed machine only if some transition is
  // missing; count it only when some reachable real state lands in it (or it is the start).
  const usedBlocks = new Set<number>();
  const startBlock = block.get(states[0])!;
  usedBlocks.add(startBlock);
  const stack = [states[0]];
  const visited = new Set([states[0]]);
  while (stack.length) {
    const s = stack.pop()!;
    for (const ch of alphabet) {
      const t = next(s, ch);
      usedBlocks.add(block.get(t)!);
      if (!visited.has(t)) {
        visited.add(t);
        stack.push(t);
      }
    }
  }
  const complete = usedBlocks.size;
  const hasDead = [...usedBlocks].some((b) => !live.has(b));
  return { complete, partial: complete - (hasDead ? 1 : 0), hasDead };
}

/** A plain description of a machine, one state per line (used for the answer hint). */
export function describeMachine(m: FsmMachine, alphabet: string[]): string {
  return m.states
    .map((s, i) => {
      const moves = alphabet.map((ch) => `${ch}→${m.delta[s]?.[ch] ?? "✗"}`).join(", ");
      const tags = [i === 0 ? "start" : "", m.accepting.includes(s) ? "accepting" : ""].filter(Boolean).join(", ");
      return `${s}${tags ? ` (${tags})` : ""}: ${moves}`;
    })
    .join("\n");
}

/** Third hint: the reference machine, written out. */
export function answerHint(m: FsmMachine, alphabet: string[]): Line {
  const d = describeMachine(m, alphabet);
  return { en: `One answer (✗ = no arrow):\n${d}`, th: `คำตอบหนึ่งแบบ (✗ = ไม่มีลูกศร):\n${d}` };
}

/** Build a machine from a compact table: { q0: { "0": "q0", "1": "q1" }, ... }. */
export function machine(accepting: string[], delta: Record<string, Record<string, string>>, states?: string[]): FsmMachine {
  return { states: states ?? Object.keys(delta), accepting, delta };
}
