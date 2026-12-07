// Verifies every logic-gate level (island kind "logic", Grades 5–12) before it can ship.
// Run:  npm run verify:logic            (all grades)
//       npm run verify:logic -- g7      (one grade)
//
// Everything is brute-forced with an evaluator written here, independent of the game's engine
// (src/lib/game/logicLevels.ts), and the engine is then checked to agree with it:
//   circuit  — ids unique, every gate only uses inputs/gates listed before it, gate input counts
//              fit the gate (NOT 1, others 2+), every input and gate reaches the lamp, every
//              switch has a one-letter-or-word id, the drawing keeps gates apart and in view.
//   switches — over all 2^n settings (locked switches held): at least one lights the lamp as
//              asked (solvable); the start setting does NOT (not already solved); optimalFlips is
//              exactly the fewest flips from the start; the engine's minFlips agrees.
//   gates    — over every way to fill the empty slots from the palette (only gates that fit the
//              slot's wires): the target column is 2^n characters of 0/1; exactly ONE filling
//              matches it and it equals the stored answer; the empty circuit doesn't match
//              (not already solved); the engine's gateSolutions agrees.
//   table    — the stored answer equals the brute-forced lamp column (and the engine's
//              truthColumn); the column is not all 0s or all 1s.
//   level    — ids, 5 levels per island, rising difficulty, boss last, bilingual text, a learn
//              card, at least 3 tasks, 3 hints with "{answer}" in the last.
import { GRADE_ISLANDS } from "../src/lib/game/grades/all.ts";
import {
  LOGIC_LAYOUT,
  gateSolutions,
  layoutCircuit,
  minFlips,
  truthColumn,
} from "../src/lib/game/logicLevels.ts";
import { islandProblems, lineOk } from "./level-checks.mjs";

const only = process.argv[2];
const ONE_INPUT = new Set(["NOT"]);
const ALL_GATES = ["AND", "OR", "NOT", "XOR", "NAND", "NOR"];

/** Independent gate rule, written as plain truth tables for two inputs and generalised. */
function gate(type, ins) {
  switch (type) {
    case "AND":
      return ins.every((x) => x);
    case "OR":
      return ins.some((x) => x);
    case "NOT":
      return !ins[0];
    case "XOR":
      return ins.reduce((a, b) => a !== b, false);
    case "NAND":
      return !ins.every((x) => x);
    case "NOR":
      return !ins.some((x) => x);
    default:
      throw new Error(`unknown gate ${type}`);
  }
}

/** Lamp value for a setting (array of booleans in input order); null if a slot is unfilled. */
function lamp(c, bits, fill) {
  const v = new Map(c.inputs.map((inp, i) => [inp.id, bits[i]]));
  for (const g of c.gates) {
    const type = g.type ?? fill[g.id];
    if (!type) {
      v.set(g.id, null);
      continue;
    }
    const ins = g.from.map((f) => v.get(f));
    v.set(g.id, ins.includes(null) ? null : gate(type, ins));
  }
  return v.get(c.output);
}

function settings(n) {
  const out = [];
  for (let row = 0; row < 2 ** n; row++) out.push(Array.from({ length: n }, (_, i) => Boolean((row >> (n - 1 - i)) & 1)));
  return out;
}

const column = (c, fill = {}) =>
  settings(c.inputs.length)
    .map((bits) => {
      const out = lamp(c, bits, fill);
      return out === null ? "?" : out ? "1" : "0";
    })
    .join("");

function circuitProblems(c, at) {
  const p = [];
  const known = new Set();
  for (const inp of c.inputs) {
    if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(inp.id)) p.push(`${at}: bad switch id ${inp.id}`);
    if (known.has(inp.id)) p.push(`${at}: duplicate id ${inp.id}`);
    known.add(inp.id);
    if (inp.name && !lineOk(inp.name)) p.push(`${at}: switch ${inp.id} name needs en and th`);
  }
  if (c.inputs.length < 1 || c.inputs.length > 5) p.push(`${at}: ${c.inputs.length} switches (keep 1–5 for a truth table that fits)`);
  for (const g of c.gates) {
    if (known.has(g.id)) p.push(`${at}: duplicate id ${g.id}`);
    for (const f of g.from) if (!known.has(f)) p.push(`${at}: gate ${g.id} uses ${f} before it exists`);
    if (g.type !== null && !ALL_GATES.includes(g.type)) p.push(`${at}: gate ${g.id} has unknown type ${g.type}`);
    if (g.type && ONE_INPUT.has(g.type) && g.from.length !== 1) p.push(`${at}: ${g.type} gate ${g.id} needs exactly 1 input`);
    if (g.type && !ONE_INPUT.has(g.type) && g.from.length < 2) p.push(`${at}: ${g.type} gate ${g.id} needs 2+ inputs`);
    if (g.type === null && g.from.length < 1) p.push(`${at}: slot ${g.id} has no inputs`);
    known.add(g.id);
  }
  if (!known.has(c.output)) p.push(`${at}: lamp is wired to missing ${c.output}`);
  // everything must reach the lamp
  const reach = new Set([c.output]);
  for (const g of [...c.gates].reverse()) if (reach.has(g.id)) g.from.forEach((f) => reach.add(f));
  for (const id of known) if (!reach.has(id)) p.push(`${at}: ${id} does not reach the lamp`);
  // drawing: gates and switches apart, inside the view
  const L = layoutCircuit(c);
  const pts = Object.entries(L.at);
  for (let i = 0; i < pts.length; i++) {
    const [a, pa] = pts[i];
    if (pa.x < 30 || pa.y < 30 || pa.x > L.width - 30 || pa.y > L.height - 30) p.push(`${at}: ${a} drawn outside the view`);
    for (let j = i + 1; j < pts.length; j++) {
      const [b, pb] = pts[j];
      if (Math.abs(pa.x - pb.x) < LOGIC_LAYOUT.gateW && Math.abs(pa.y - pb.y) < LOGIC_LAYOUT.gateH + 20) p.push(`${at}: ${a} and ${b} overlap`);
    }
  }
  return p;
}

function checkSwitches(t, at, p) {
  const n = t.circuit.inputs.length;
  const ids = t.circuit.inputs.map((i) => i.id);
  const start = ids.map((id) => !!t.start[id]);
  for (const id of Object.keys(t.start)) if (!ids.includes(id)) p.push(`${at}: start sets unknown switch ${id}`);
  const locked = t.locked ?? [];
  for (const id of locked) if (!ids.includes(id)) p.push(`${at}: locked switch ${id} does not exist`);
  if (locked.length >= n) p.push(`${at}: every switch is locked`);
  if (typeof t.target !== "boolean") p.push(`${at}: target must be true or false`);
  if (lamp(t.circuit, start, {}) === t.target) p.push(`${at}: the start setting is already solved`);
  let best = Infinity;
  let ways = 0;
  for (const bits of settings(n)) {
    if (ids.some((id, i) => locked.includes(id) && bits[i] !== start[i])) continue;
    if (lamp(t.circuit, bits, {}) !== t.target) continue;
    ways++;
    best = Math.min(best, bits.filter((b, i) => b !== start[i]).length);
  }
  if (!ways) p.push(`${at}: no setting makes the lamp ${t.target ? "on" : "off"}`);
  else if (best !== t.optimalFlips) p.push(`${at}: optimalFlips is ${t.optimalFlips} but the fewest is ${best}`);
  const engine = minFlips(t.circuit, t.start, t.target, locked);
  if (engine !== (ways ? best : null)) p.push(`${at}: engine minFlips ${engine} disagrees with ${best}`);
  return `switches ${n} in, lamp ${t.target ? "on" : "off"}, ${best} flips${locked.length ? `, ${locked.length} locked` : ""}`;
}

function checkGates(t, at, p) {
  const c = t.circuit;
  const n = c.inputs.length;
  const slots = c.gates.filter((g) => g.type === null);
  if (!slots.length) p.push(`${at}: a gates task needs at least one empty slot`);
  if (!new RegExp(`^[01]{${2 ** n}}$`).test(t.target)) p.push(`${at}: target must be ${2 ** n} characters of 0/1`);
  if (!t.palette.length || t.palette.some((g) => !ALL_GATES.includes(g))) p.push(`${at}: bad palette`);
  if (new Set(t.palette).size !== t.palette.length) p.push(`${at}: duplicate gate in palette`);
  if (column(c) === t.target) p.push(`${at}: the empty circuit already matches`);
  const fits = (slot) => t.palette.filter((g) => (ONE_INPUT.has(g) ? slot.from.length === 1 : slot.from.length >= 2));
  for (const s of slots) if (fits(s).length < 2) p.push(`${at}: slot ${s.id} has fewer than 2 gates to pick from`);
  const sols = [];
  let tried = 0;
  const walk = (i, fill) => {
    if (i === slots.length) {
      tried++;
      if (column(c, fill) === t.target) sols.push({ ...fill });
      return;
    }
    for (const g of fits(slots[i])) walk(i + 1, { ...fill, [slots[i].id]: g });
  };
  walk(0, {});
  const key = (fill) => slots.map((s) => fill[s.id] ?? "-").join(",");
  if (sols.length !== 1) p.push(`${at}: ${sols.length} gate choices match the target (want exactly 1): ${sols.map(key).join(" | ")}`);
  else if (key(sols[0]) !== key(t.answer)) p.push(`${at}: stored answer ${key(t.answer)} but the solution is ${key(sols[0])}`);
  for (const id of Object.keys(t.answer)) if (!slots.some((s) => s.id === id)) p.push(`${at}: answer names ${id}, which is not a slot`);
  const engine = gateSolutions(c, t.palette, t.target);
  if (engine.length !== sols.length || (sols.length === 1 && key(engine[0]) !== key(sols[0]))) p.push(`${at}: engine gateSolutions disagrees`);
  return `gates ${slots.length} slot${slots.length > 1 ? "s" : ""}, ${tried} tried, 1 fits`;
}

function checkTable(t, at, p) {
  const col = column(t.circuit);
  if (col.includes("?")) p.push(`${at}: a table task cannot have empty slots`);
  if (col !== t.answer) p.push(`${at}: stored answer ${t.answer} but the lamp column is ${col}`);
  if (truthColumn(t.circuit) !== col) p.push(`${at}: engine truthColumn ${truthColumn(t.circuit)} disagrees with ${col}`);
  if (/^0+$|^1+$/.test(col)) p.push(`${at}: the lamp column is all the same`);
  return `table ${col.length} rows ${col}`;
}

let total = 0;
let tasks = 0;
let failed = 0;
const levelIds = new Set();

for (const [gradeId, islands] of Object.entries(GRADE_ISLANDS)) {
  if (only && gradeId !== only) continue;
  for (const island of islands) {
    if (island.kind !== "logic") continue;
    console.log(`\n${island.emoji} ${gradeId} ${island.title.en} (${island.id})`);
    const islandP = islandProblems(gradeId, island, levelIds);
    if (islandP.length) {
      failed++;
      islandP.forEach((m) => console.log("       - " + m));
    }
    for (const level of island.levels) {
      total++;
      const p = [];
      if (!level.learn) p.push("needs a learn card");
      if (level.tasks.length < 3) p.push(`has ${level.tasks.length} tasks, needs at least 3`);
      if (level.hints?.length !== 3 || !level.hints.every(lineOk)) p.push("needs 3 bilingual hints");
      else if (!level.hints[2].en.includes("{answer}") || !level.hints[2].th.includes("{answer}")) p.push('last hint needs "{answer}"');
      const notes = level.tasks.map((t, i) => {
        tasks++;
        const at = `task ${i + 1}`;
        if (!lineOk(t.prompt)) p.push(`${at}: prompt needs en and th`);
        p.push(...circuitProblems(t.circuit, at));
        if (t.kind === "switches") return checkSwitches(t, at, p);
        if (t.kind === "gates") return checkGates(t, at, p);
        if (t.kind === "table") return checkTable(t, at, p);
        p.push(`${at}: unknown kind ${t.kind}`);
        return "?";
      });
      const ok = p.length === 0;
      if (!ok) failed++;
      console.log(`${ok ? "ok  " : "FAIL"} ${level.id.padEnd(30)} diff ${level.difficulty}${level.boss ? " boss" : "     "}`);
      notes.forEach((n) => console.log(`       · ${n}`));
      p.forEach((m) => console.log("       - " + m));
    }
  }
}

console.log(
  total === 0 ? "\nNo logic levels yet." : failed ? `\n${failed} problem(s).` : `\nAll ${total} logic levels verified (${tasks} tasks brute-forced).`,
);
process.exit(failed ? 1 : 0);
