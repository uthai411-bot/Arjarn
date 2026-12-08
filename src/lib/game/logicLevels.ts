// Logic gate circuits: a pure engine (no React) + the level type for "logic" islands.
// Grade 7 uses it for small AND / OR / NOT / XOR / NAND / NOR puzzles; it is general
// enough for bigger circuits later (any number of inputs, n-input gates, Boolean
// expressions in and out). Every level is proven by scripts/verify-logic-levels.mjs.
//
// Value imports in this file must stay type-only so the Node verifier can load it directly.
import type { Line } from "./robotLevels";
import type { LearnCard } from "./codeLevels";

export type GateType = "AND" | "OR" | "NOT" | "XOR" | "NAND" | "NOR";

export const GATE_TYPES: GateType[] = ["AND", "OR", "NOT", "XOR", "NAND", "NOR"];

/** How each gate behaves, in words (for pickers and lessons). */
export const GATE_INFO: Record<GateType, { oneInput: boolean; rule: Line }> = {
  AND: { oneInput: false, rule: { en: "On only if ALL inputs are on.", th: "ติดเมื่ออินพุตติดทุกตัว" } },
  OR: { oneInput: false, rule: { en: "On if ANY input is on.", th: "ติดเมื่ออินพุตติดอย่างน้อยหนึ่งตัว" } },
  NOT: { oneInput: true, rule: { en: "Flips it: on becomes off, off becomes on.", th: "กลับค่า: ติดเป็นดับ ดับเป็นติด" } },
  XOR: { oneInput: false, rule: { en: "On if the inputs are different.", th: "ติดเมื่ออินพุตต่างกัน" } },
  NAND: { oneInput: false, rule: { en: "NOT AND: off only if all inputs are on.", th: "NOT AND: ดับเฉพาะเมื่ออินพุตติดทุกตัว" } },
  NOR: { oneInput: false, rule: { en: "NOT OR: on only if all inputs are off.", th: "NOT OR: ติดเฉพาะเมื่ออินพุตดับทุกตัว" } },
};

/** The output of one gate. NOT uses its first input; XOR with many inputs is "an odd number on". */
export function applyGate(type: GateType, inputs: boolean[]): boolean {
  const on = inputs.filter(Boolean).length;
  switch (type) {
    case "AND":
      return on === inputs.length;
    case "OR":
      return on > 0;
    case "NOT":
      return !inputs[0];
    case "XOR":
      return on % 2 === 1;
    case "NAND":
      return on !== inputs.length;
    case "NOR":
      return on === 0;
  }
}

// ───────────────────────── circuits ─────────────────────────

/** A switch the learner can flip. `id` is a short letter (A, B, C…) used in truth tables. */
export interface LogicInput {
  id: string;
  /** What the switch means in the story, e.g. { en: "Dark", th: "มืด" }. */
  name?: Line;
}

/** A gate. `type: null` is an empty slot the learner fills (logic "gates" tasks). */
export interface LogicGate {
  id: string;
  type: GateType | null;
  /** Ids of the inputs / earlier gates wired into this gate, top to bottom. */
  from: string[];
}

/** Gates are listed so every gate only uses inputs and gates listed before it. */
export interface Circuit {
  inputs: LogicInput[];
  gates: LogicGate[];
  /** The input or gate wired to the lamp. */
  output: string;
}

export type Assignment = Record<string, boolean>;
/** The learner's gate pick for each empty slot (by gate id). */
export type GateChoice = Record<string, GateType>;

export const slotIds = (c: Circuit): string[] => c.gates.filter((g) => g.type === null).map((g) => g.id);

/** Gate types that fit a gate with `n` wires in. */
export function typesFor(n: number, palette: GateType[] = GATE_TYPES): GateType[] {
  return palette.filter((t) => (GATE_INFO[t].oneInput ? n === 1 : n >= 2));
}

/** Structural problems (empty list = a well-formed circuit). */
export function circuitProblems(c: Circuit): string[] {
  const p: string[] = [];
  const seen = new Set<string>();
  for (const i of c.inputs) {
    if (seen.has(i.id)) p.push(`duplicate id ${i.id}`);
    seen.add(i.id);
  }
  for (const g of c.gates) {
    if (seen.has(g.id)) p.push(`duplicate id ${g.id}`);
    for (const f of g.from) if (!seen.has(f)) p.push(`gate ${g.id} uses ${f} before it exists`);
    if (g.type && GATE_INFO[g.type].oneInput && g.from.length !== 1) p.push(`gate ${g.id}: ${g.type} needs exactly 1 input`);
    if (g.type && !GATE_INFO[g.type].oneInput && g.from.length < 2) p.push(`gate ${g.id}: ${g.type} needs 2+ inputs`);
    if (g.type === null && g.from.length < 1) p.push(`slot ${g.id} has no inputs`);
    seen.add(g.id);
  }
  if (!seen.has(c.output)) p.push(`output ${c.output} does not exist`);
  const used = new Set<string>([c.output, ...c.gates.flatMap((g) => g.from)]);
  for (const id of seen) if (!used.has(id)) p.push(`${id} is not connected to anything`);
  return p;
}

/** Value of every input and gate. A gate fed by an empty slot (or that is one) is `null`. */
export function evaluate(c: Circuit, inputs: Assignment, choice: GateChoice = {}): Record<string, boolean | null> {
  const v: Record<string, boolean | null> = {};
  for (const i of c.inputs) v[i.id] = !!inputs[i.id];
  for (const g of c.gates) {
    const type = g.type ?? choice[g.id] ?? null;
    const ins = g.from.map((f) => v[f]);
    v[g.id] = type === null || ins.some((x) => x === null) ? null : applyGate(type, ins as boolean[]);
  }
  return v;
}

export const outputOf = (c: Circuit, inputs: Assignment, choice: GateChoice = {}): boolean | null =>
  evaluate(c, inputs, choice)[c.output];

/** Every setting of the inputs in truth-table order: first input is the leftmost (most significant) bit. */
export function allAssignments(c: Circuit): Assignment[] {
  const n = c.inputs.length;
  return Array.from({ length: 1 << n }, (_, row) =>
    Object.fromEntries(c.inputs.map((inp, i) => [inp.id, ((row >> (n - 1 - i)) & 1) === 1])),
  );
}

/** The lamp column of the truth table as "0"/"1"/"?" characters, e.g. "0001" for A AND B. */
export function truthColumn(c: Circuit, choice: GateChoice = {}): string {
  return allAssignments(c)
    .map((a) => {
      const out = outputOf(c, a, choice);
      return out === null ? "?" : out ? "1" : "0";
    })
    .join("");
}

/** The truth-table row number of a setting. */
export function rowOf(c: Circuit, a: Assignment): number {
  return c.inputs.reduce((n, inp) => n * 2 + (a[inp.id] ? 1 : 0), 0);
}

const hamming = (c: Circuit, a: Assignment, b: Assignment) => c.inputs.filter((i) => !!a[i.id] !== !!b[i.id]).length;

/** The setting that makes the lamp `target` with the fewest flips from `from` (locked switches stay put). */
export function closestSolution(
  c: Circuit,
  from: Assignment,
  target: boolean,
  locked: string[] = [],
  choice: GateChoice = {},
): Assignment | null {
  let best: Assignment | null = null;
  let bestD = Infinity;
  for (const a of allAssignments(c)) {
    if (locked.some((id) => !!a[id] !== !!from[id])) continue;
    if (outputOf(c, a, choice) !== target) continue;
    const d = hamming(c, a, from);
    if (d < bestD) {
      best = a;
      bestD = d;
    }
  }
  return best;
}

export function minFlips(c: Circuit, from: Assignment, target: boolean, locked: string[] = []): number | null {
  const best = closestSolution(c, from, target, locked);
  return best ? hamming(c, best, from) : null;
}

/** Every way to fill the empty slots from `palette` so the lamp column equals `target`. */
export function gateSolutions(c: Circuit, palette: GateType[], target: string): GateChoice[] {
  const slots = c.gates.filter((g) => g.type === null);
  const out: GateChoice[] = [];
  const walk = (i: number, choice: GateChoice) => {
    if (i === slots.length) {
      if (truthColumn(c, choice) === target) out.push({ ...choice });
      return;
    }
    for (const t of typesFor(slots[i].from.length, palette)) walk(i + 1, { ...choice, [slots[i].id]: t });
  };
  walk(0, {});
  return out;
}

// ───────────────────────── Boolean expressions ─────────────────────────

/** The circuit as a Boolean expression, e.g. "(A AND B) OR NOT C". Empty slots print as "?". */
export function toExpression(c: Circuit, node: string = c.output, choice: GateChoice = {}): string {
  const gate = c.gates.find((g) => g.id === node);
  if (!gate) return node;
  const type = gate.type ?? choice[gate.id] ?? "?";
  const part = (id: string) => {
    const s = toExpression(c, id, choice);
    return c.gates.some((g) => g.id === id) && !s.startsWith("NOT ") ? `(${s})` : s;
  };
  if (type === "NOT") return `NOT ${part(gate.from[0])}`;
  return gate.from.map(part).join(` ${type} `);
}

/**
 * Builds a circuit from a Boolean expression. Names are inputs (single words, e.g. A, B, Dark);
 * operators are NOT, AND, NAND, XOR, OR, NOR (tightest first) and `?`, an empty slot the learner
 * fills, which binds loosest — use brackets: "(A ? B) AND NOT C". Chains like A AND B AND C
 * become one 3-input gate. Inputs are listed alphabetically unless `order` is given.
 */
export function parseExpression(text: string, names: Record<string, Line> = {}, order?: string[]): Circuit {
  const tokens = text.match(/\(|\)|\?|[A-Za-z_][A-Za-z0-9_]*/g) ?? [];
  if (tokens.join("").length !== text.replace(/\s+/g, "").length) throw new Error(`bad character in "${text}"`);
  let pos = 0;
  const gates: LogicGate[] = [];
  const inputIds = new Set<string>();
  const OPS = ["AND", "NAND", "XOR", "OR", "NOR", "NOT"];
  const peek = () => tokens[pos];
  const add = (type: GateType | null, from: string[]) => {
    const id = `g${gates.length + 1}`;
    gates.push({ id, type, from });
    return id;
  };
  const atom = (): string => {
    const t = tokens[pos++];
    if (t === undefined) throw new Error(`"${text}" ends too early`);
    if (t === "NOT") return add("NOT", [atom()]);
    if (t === "(") {
      const id = level(0);
      if (tokens[pos++] !== ")") throw new Error(`missing ) in "${text}"`);
      return id;
    }
    if (t === ")" || t === "?" || OPS.includes(t)) throw new Error(`unexpected ${t} in "${text}"`);
    inputIds.add(t);
    return t;
  };
  const LEVELS: string[][] = [["?"], ["OR", "NOR"], ["XOR"], ["AND", "NAND"]];
  const level = (l: number): string => {
    if (l === LEVELS.length) return atom();
    let left = level(l + 1);
    while (LEVELS[l].includes(peek())) {
      const op = peek();
      const parts = [left];
      // Same operator repeated: one n-input gate (not for "?" or the NOT-ed gates).
      do {
        pos++;
        parts.push(level(l + 1));
      } while (peek() === op && (op === "AND" || op === "OR" || op === "XOR"));
      left = add(op === "?" ? null : (op as GateType), parts);
    }
    return left;
  };
  const output = level(0);
  if (pos !== tokens.length) throw new Error(`unexpected ${tokens[pos]} in "${text}"`);
  const ids = order ?? [...inputIds].sort();
  return { inputs: ids.map((id) => (names[id] ? { id, name: names[id] } : { id })), gates, output };
}

// ───────────────────────── layout (for drawing) ─────────────────────────

export const LOGIC_LAYOUT = { colW: 170, rowH: 112, padX: 70, padY: 66, gateW: 76, gateH: 56, lampGap: 120 };

export interface Point {
  x: number;
  y: number;
}

export interface CircuitLayout {
  width: number;
  height: number;
  /** Centre of each input switch and gate (gate centre = middle of its body). */
  at: Record<string, Point>;
  /** Where each wire leaves an input / gate. */
  outPort: Record<string, Point>;
  /** Where each wire enters a gate, one per `from` entry. */
  inPorts: Record<string, Point[]>;
  lamp: Point;
}

/** Inputs on the left, gates in columns by depth, lamp on the right. Pure, so the verifier can check it. */
export function layoutCircuit(c: Circuit): CircuitLayout {
  const L = LOGIC_LAYOUT;
  const depth: Record<string, number> = {};
  for (const i of c.inputs) depth[i.id] = 0;
  for (const g of c.gates) depth[g.id] = 1 + Math.max(...g.from.map((f) => depth[f]));
  const maxDepth = Math.max(0, ...c.gates.map((g) => depth[g.id]));
  const at: Record<string, Point> = {};
  c.inputs.forEach((inp, i) => (at[inp.id] = { x: L.padX, y: L.padY + i * L.rowH }));
  for (let col = 1; col <= maxDepth; col++) {
    const inCol = c.gates
      .filter((g) => depth[g.id] === col)
      .map((g) => ({ g, want: g.from.reduce((s, f) => s + at[f].y, 0) / g.from.length }))
      .sort((a, b) => a.want - b.want);
    let prev = -Infinity;
    for (const { g, want } of inCol) {
      const y = Math.max(want, prev + L.rowH * 0.95, L.padY);
      at[g.id] = { x: L.padX + col * L.colW, y };
      prev = y;
    }
  }
  const outPort: Record<string, Point> = {};
  const inPorts: Record<string, Point[]> = {};
  for (const i of c.inputs) outPort[i.id] = { x: at[i.id].x + 34, y: at[i.id].y };
  for (const g of c.gates) {
    const { x, y } = at[g.id];
    const n = g.from.length;
    const spread = Math.min(L.gateH - 16, 18 * (n - 1));
    inPorts[g.id] = g.from.map((_, k) => ({ x: x - L.gateW / 2, y: n === 1 ? y : y - spread / 2 + (spread * k) / (n - 1) }));
    outPort[g.id] = { x: x + L.gateW / 2 + 8, y };
  }
  const outAt = at[c.output];
  const lamp = { x: L.padX + maxDepth * L.colW + L.lampGap, y: outAt.y };
  const maxY = Math.max(...Object.values(at).map((p) => p.y));
  return { width: lamp.x + 60, height: maxY + L.padY, at, outPort, inPorts, lamp };
}

// ───────────────────────── levels ─────────────────────────

interface TaskBase {
  prompt: Line;
  circuit: Circuit;
}

/** Flip the switches until the lamp is `target` (on by default). Fewest flips = `optimalFlips`. */
export interface SwitchTask extends TaskBase {
  kind: "switches";
  start: Assignment;
  /** Switches the learner cannot flip (shown with a lock). */
  locked?: string[];
  target: boolean;
  optimalFlips: number;
}

/** Fill every empty slot with a gate so the lamp column equals `target` (e.g. "0110"). */
export interface GateTask extends TaskBase {
  kind: "gates";
  palette: GateType[];
  target: string;
  /** The only solution (the verifier proves it is unique). Shown by the last hint. */
  answer: GateChoice;
}

/** Fill in the lamp column of the truth table. `answer` is proven by the verifier. */
export interface TableTask extends TaskBase {
  kind: "table";
  answer: string;
}

export type LogicTask = SwitchTask | GateTask | TableTask;

export interface LogicLevelData {
  id: string;
  title: Line;
  difficulty: 1 | 2 | 3 | 4 | 5;
  boss?: boolean;
  learn: LearnCard;
  tasks: LogicTask[];
  intro: Line;
  win: Line;
  lesson: Line;
  /** Nudge → the idea → "{answer}" (filled in live for the current task; costs a star). */
  hints: [Line, Line, Line];
}

/** Shorthand for authoring: a circuit from an expression with story names for the switches. */
export const circuit = parseExpression;

/** Shorthand for switch settings with one-letter ids: switchesOn("AC") → A and C on, the rest off. */
export function switchesOn(ids: string): Assignment {
  return Object.fromEntries([...ids].map((id) => [id, true]));
}
