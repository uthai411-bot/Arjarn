// Round makers for g1-math t20 (composing shapes) and t21 (block diagrams).
import { n, ch3, ch4, word, cap, cellsFig, cornersOf, blocksFig, blocksAlt } from "./g1-math-new-lib.mjs";

const NM = ["Mali", "Ton", "Fah", "Krit", "Ana", "Leo", "Sam", "Mia", "Nok", "Ben", "Pim", "Jay"];
const pickName = (r) => r.pick(NM);
const par = (v) => (v % 2 ? "odd" : "even");

// ---------------------------------------------------------------- t20
const SH = [
  { cells: [[0, 0], [1, 0]], desc: "a row of 2 squares" },
  { cells: [[0, 0], [1, 0], [2, 0]], desc: "a row of 3 squares" },
  { cells: [[0, 0], [0, 1], [1, 1]], desc: "an L-shape of 3 squares" },
  { cells: [[0, 0], [1, 0], [0, 1], [1, 1]], desc: "a big square of 4 squares" },
  { cells: [[0, 0], [1, 0], [2, 0], [1, 1]], desc: "a T-shape of 4 squares" },
  { cells: [[0, 0], [0, 1], [0, 2], [1, 2]], desc: "an L-shape of 4 squares" },
  { cells: [[1, 0], [2, 0], [0, 1], [1, 1]], desc: "a step shape of 4 squares" },
  { cells: [[0, 0], [1, 0], [2, 0], [3, 0]], desc: "a row of 4 squares" },
  { cells: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], desc: "a plus shape of 5 squares" },
  { cells: [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]], desc: "a U-shape of 5 squares" },
  { cells: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], desc: "a P-shape of 5 squares" },
  { cells: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2]], desc: "a staircase of 5 squares" },
  { cells: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], desc: "a rectangle of 6 squares in 2 rows of 3" },
];
for (const s of SH) {
  s.n = s.cells.length;
  s.corners = cornersOf(s.cells);
  s.box = (Math.max(...s.cells.map((c) => c[0])) + 1) * (Math.max(...s.cells.map((c) => c[1])) + 1);
}
const shapeBy = (r, lo, hi) => r.pick(SH.filter((s) => s.n >= lo && s.n <= hi));
const sfig = (s) => ({ figure: cellsFig(s.cells), figureAlt: `${cap(s.desc)} joined side by side.` });
const NOUN = ["squares", "tiles", "blocks"];

const POOL2 = [
  () => ({ k: "ch", stem: "Join two same-size squares along one side. What new shape do you get?", ok: "A rectangle", wr: ["A circle", "A triangle", "A hexagon"], hint: "Picture them side by side.", sol: ["Two squares in a row make a long shape.", "It is a rectangle."] }),
  () => ({ k: "ch", stem: "Which two shapes together can make a circle?", ok: "Two half-circles", wr: ["Two squares", "Two triangles", "Two rectangles"], hint: "Which shapes are round?", sol: ["Two halves of a circle fit together.", "They make a circle."] }),
  () => ({ k: "ch", stem: "Which shape do you get from 4 squares in 2 rows of 2?", ok: "A big square", wr: ["A circle", "A triangle", "A hexagon"], hint: "All four sides are the same length.", sol: ["2 rows of 2 make a big square.", "It is a big square."] }),
  () => ({ k: "n", stem: "A hexagon is made from 6 triangles. How many sides does a hexagon have?", expr: "6", hint: "Hex means six.", sol: ["A hexagon has 6 sides.", "The answer is 6."] }),
  () => ({ k: "w", stem: "6 triangles with equal sides meet in the middle. What is the name of the shape they make?", answers: ["hexagon"], hint: "It has 6 sides.", sol: ["6 triangles make a hexagon.", "The shape is a hexagon."] }),
  () => ({ k: "w", stem: "Join two half-circles along their straight edges. Which shape is made?", answers: ["circle", "a circle"], hint: "Two halves make a whole.", sol: ["Two half-circles make a whole circle.", "The answer is circle."] }),
  () => ({ k: "ch", stem: "Which shape can be made from two same triangles that each have a square corner?", ok: "A rectangle", wr: ["A circle", "A hexagon", "A half-circle"], hint: "Join them along their longest side.", sol: ["Two such triangles can make a rectangle.", "So it is a rectangle."] }),
];
const POOL3 = [
  () => ({ k: "n", stem: "How many triangles with equal sides make one trapezium?", expr: "3", hint: "A trapezium is half a hexagon.", sol: ["A hexagon is 6 triangles.", "Half of 6 is 3."] }),
  () => ({ k: "n", stem: "A trapezium is made from 3 triangles. How many triangles are in 2 trapeziums?", expr: "3+3", hint: "Add 3 and 3.", sol: ["3 + 3 = 6.", "There are 6 triangles."] }),
  () => ({ k: "w", stem: "True or false: when two squares join side by side, the shared side is still on the outside of the new shape.", answers: ["false"], hint: "Where is the shared side after joining?", sol: ["The shared side is inside.", "So the statement is false."] }),
  () => ({ k: "w", stem: "True or false: two half-circles can make a circle.", answers: ["true"], hint: "Put the flat sides together.", sol: ["Two halves make a whole.", "So it is true."] }),
  () => ({ k: "ch", stem: "Which set of shapes can make a square?", ok: "2 same triangles with a square corner and equal short sides", wr: ["2 circles", "3 half-circles", "1 circle and 1 square"], hint: "Which shapes have straight sides that fit?", sol: ["Two such triangles join along the long side.", "They make a square."] }),
];
const POOL4 = [
  () => ({ k: "ch", stem: "Which two shapes can be joined to make a hexagon? Each shape is made from 3 triangles with equal sides.", ok: "Two trapeziums", wr: ["Two squares", "Two half-circles", "Two rectangles"], hint: "A hexagon is 6 triangles.", sol: ["Each trapezium is 3 triangles.", "3 + 3 = 6, so two trapeziums make a hexagon."] }),
  () => ({ k: "ch", stem: "Which shape has the most sides? Look at the descriptions.", ok: "A plus shape of 5 squares", wr: ["An L-shape of 3 squares", "A T-shape of 4 squares", "A big square of 4 squares"], hint: "Count the outside sides of each.", sol: ["L-shape: 6. T-shape: 8. Big square: 4.", "Plus shape: 12. It has the most."] }),
  () => ({ k: "ch", stem: "Which shape has the second most sides?", ok: "A T-shape of 4 squares", wr: ["A plus shape of 5 squares", "An L-shape of 3 squares", "A big square of 4 squares"], hint: "Put them in order of sides.", sol: ["Plus: 12, T-shape: 8, L-shape: 6, big square: 4.", "The second most is the T-shape."] }),
  () => ({ k: "ch", stem: "Which statement about joining shapes is true?", ok: "The side where two shapes touch is hidden inside the new shape", wr: ["Joining shapes always makes more sides than before", "The shared side is counted twice on the outside", "Two joined squares make a triangle"], hint: "Think about the side where they touch.", sol: ["Where shapes touch, that side is inside.", "That statement is true."] }),
];
const pool = (P) => (r) => {
  const d = r.pick(P)();
  if (d.k === "ch") return ch4(r, d.stem, d.ok, d.wr, d.hint, d.sol);
  if (d.k === "n") return n(d.stem, d.expr, d.hint, d.sol);
  return word(d.stem, d.answers, d.hint, d.sol);
};

const t20 = {
  2: [
    (r) => { const s = shapeBy(r, 2, 5), nm = pickName(r), no = r.pick(NOUN); return n(`${nm} builds this shape from ${no}. How many ${no} did ${nm} use?`, `${s.n}`, "Count each one once.", [`Count them: ${s.n}.`, `${nm} used ${s.n} ${no}.`], sfig(s)); },
    (r) => { const s = shapeBy(r, 2, 5), nm = pickName(r); return n(`${nm} walks around the outside of this shape. How many sides does it have?`, `${s.corners}`, "Count each straight side on the outside.", [`The shape has ${s.corners} sides on the outside.`], sfig(s)); },
    (r) => { const s = shapeBy(r, 2, 5), nm = pickName(r); return n(`${nm} counts the corners on the outside of this shape. How many corners are there?`, `${s.corners}`, "A corner is where two sides meet.", [`Count the corners on the outside: ${s.corners}.`], sfig(s)); },
    pool(POOL2),
    (r) => { const k = r.int(2, 6); return n(`Beep needs ${k} squares. Each square is made from 2 same triangles. How many triangles does Beep need?`, `${k}*2`, "Count in 2s.", [`${k} groups of 2.`, `${k} × 2 = ${k * 2}.`]); },
    (r) => { const rows = r.int(2, 3), k = r.int(2, 5); return n(`A rectangle is made of ${rows} rows of ${k} squares. How many squares is that?`, `${rows}*${k}`, "Add the rows.", [`${rows} rows of ${k}.`, `${rows} × ${k} = ${rows * k}.`]); },
    (r) => { const k = r.int(2, 4); return n(`A big square is made of ${k} rows of ${k} small squares. How many small squares is that?`, `${k}*${k}`, "Count the squares in one row, then add the rows.", [`${k} rows of ${k}.`, `${k * k} small squares.`]); },
    (r) => { const k = r.int(2, 3); return n(`A hexagon is made of 6 triangles. How many triangles make ${k} hexagons?`, `6*${k}`, "Add 6 again.", [`${k} groups of 6 triangles.`, `${6 * k} triangles.`]); },
  ],
  3: [
    (r) => { const s = shapeBy(r, 3, 6), nm = pickName(r); return n(`${nm} joins ${s.n} squares to make this shape. How many sides does the new shape have?`, `${s.corners}`, "Walk around the outside edge and count.", [`Count the sides on the outside: ${s.corners}.`], sfig(s)); },
    (r) => { const k = r.int(2, 5), nm = pickName(r); return n(`${nm} says a rectangle made of ${k} squares in a row has ${4 * k} sides. What is the right number of sides?`, "4", "Do the shared sides count?", ["The shared sides are inside.", "A rectangle has 4 sides."]); },
    (r) => { const m = r.pick([4, 6, 8, 10, 12]); return n(`A shape has ${m} sides. How many corners does it have?`, `${m}`, "A shape has as many corners as sides.", [`Each corner sits between two sides.`, `${m} sides, so ${m} corners.`]); },
    (r) => { const s = r.pick(SH.filter((x) => x.box > x.n)), nm = pickName(r); return n(`${nm} draws a rectangle round this shape. How many more squares will fill the rectangle?`, `${s.box}-${s.n}`, "Count the squares in the shape, then the squares in the whole rectangle.", [`The rectangle holds ${s.box} squares. The shape has ${s.n}.`, `${s.box} − ${s.n} = ${s.box - s.n}.`], sfig(s)); },
    pool(POOL3),
    (r) => { const nm = pickName(r), k = r.int(3, 5), a = r.int(2, 6); return n(`${nm} makes a path with 2 rows of ${k} square tiles. ${nm} adds ${a} more tiles. How many tiles is that?`, `${2 * k}+${a}`, "Find the tiles in the rows first.", [`2 rows of ${k} is ${2 * k}.`, `${2 * k} + ${a} = ${2 * k + a}.`]); },
    (r) => { const nm = pickName(r), s = r.int(12, 20), u = r.int(5, 9); return n(`${nm} has ${s} squares. ${nm} uses ${u} of them to make a rectangle. How many squares are left?`, `${s}-${u}`, "Take away the squares used.", [`${s} − ${u} = ${s - u}.`]); },
    (r) => { const s = shapeBy(r, 5, 6), nm = pickName(r), no = r.pick(NOUN); return n(`${nm} uses same-size ${no} to make this big shape. How many ${no} does the shape have in all?`, `${s.n}`, "Count each one once. Do not skip any.", [`Count carefully: ${s.n}.`], sfig(s)); },
    (r) => { const m = r.pick([[3, 6], [4, 8], [5, 10]]); return n(`${m[0]} separate triangles have 3 sides each. Count in 3s. How many sides in all?`, `${m[0]}*3`, "Count in 3s.", [`3, 6, 9...`, `${m[0]} × 3 = ${m[0] * 3}.`]); },
  ],
  4: [
    (r) => { const k = r.int(3, 8), nm = pickName(r); return n(`${nm} makes ${k} squares. Each square is made from 2 same triangles. How many triangles are used in all?`, `${k}*2`, "Count in 2s.", [`${k} × 2 = ${k * 2}.`]); },
    (r) => { const s = r.pick(SH.filter((x) => x.n >= 3 && x.n <= 6)), nm = pickName(r); return n(`${nm} says this shape has ${s.n * 4} sides because ${s.n} × 4 = ${s.n * 4}. What is the right number of sides?`, `${s.corners}`, "Do not count the sides where the squares touch.", ["Sides inside the shape are hidden.", `Count only the outside: ${s.corners}.`], sfig(s)); },
    (r) => { const [a, b] = r.shuffle(SH.filter((x) => x.n <= 5)).slice(0, 2); if (a.corners === b.corners) return null; const c = r.pick(SH.filter((x) => x.n <= 5 && x !== a && x !== b && x.corners !== a.corners && x.corners !== b.corners)); if (!c) return null; const rows = r.shuffle([a, b, c]); const hi = Math.max(a.corners, b.corners, c.corners), lo = Math.min(a.corners, b.corners, c.corners); return n(`How many more sides does the shape with the most sides have than the shape with the fewest?`, `${hi}-${lo}`, "Find the biggest and smallest number of sides.", [`Most sides: ${hi}. Fewest sides: ${lo}.`, `${hi} − ${lo} = ${hi - lo}.`], { table: { header: ["Shape", "Squares", "Sides"], rows: rows.map((x) => [cap(x.desc), String(x.n), String(x.corners)]) } }); },
    (r) => { const L = [["a triangle", 3], ["a square", 4], ["a rectangle", 4], ["a hexagon", 6]]; const pick = r.shuffle(L).slice(0, 3); const sum = pick.reduce((a, x) => a + x[1], 0); return n(`How many sides do ${pick.map((x) => x[0]).join(", ")} have all together?`, pick.map((x) => x[1]).join("+"), "Write the number of sides of each shape.", [pick.map((x) => `${x[0]}: ${x[1]}`).join(", ") + ".", `${pick.map((x) => x[1]).join(" + ")} = ${sum}.`]); },
    (r) => { const k = r.int(2, 9); return n(`A pentagon has 5 sides. How many sides do ${k} pentagons have in all?`, `${k}*5`, "Count in 5s.", [`${k} groups of 5.`, `${k} × 5 = ${k * 5}.`]); },
    (r) => { const s = r.pick(SH.filter((x) => x.box > x.n && x.n <= 5)), nm = pickName(r); return n(`${nm} wants to fill a rectangle round this shape using ${s.n < 5 ? "more" : "extra"} squares. How many more squares does ${nm} need?`, `${s.box}-${s.n}`, "The rectangle must touch the shape on all four sides.", [`The rectangle holds ${s.box}. The shape has ${s.n}.`, `${s.box} − ${s.n} = ${s.box - s.n}.`], sfig(s)); },
    (r) => { const a = r.pick([4, 6, 8]), b = r.pick([6, 8, 12]); return n(`One shape has ${a} sides. Another has ${b} sides. How many corners do the two shapes have altogether?`, `${a}+${b}`, "Corners are the same as sides for each shape.", [`${a} corners and ${b} corners.`, `${a} + ${b} = ${a + b}.`]); },
    (r) => { const k = r.int(2, 4); return n(`Beep has 20 squares. Each L-shape uses 3 squares. Beep makes ${k} L-shapes. How many squares are left?`, `20-${k}*3`, "Find how many squares the L-shapes use.", [`${k} L-shapes use ${k * 3} squares.`, `20 − ${k * 3} = ${20 - k * 3}.`]); },
    pool(POOL4),
    (r) => { const s = shapeBy(r, 3, 6), nm = pickName(r), ok = s.n; return ch4(r, `How many squares make ${nm}'s shape?`, `${ok}`, [`${ok + 1}`, `${ok - 1}`, `${ok + 2}`], "Count each square once.", [`Count the squares: ${ok}.`], sfig(s)); },
    (r) => { const s = shapeBy(r, 3, 6), nm = pickName(r), ok = s.corners; return ch4(r, `How many sides are on the outside of ${nm}'s shape?`, `${ok}`, [`${ok + 2}`, `${ok - 2}`, `${s.n * 4 > ok + 2 ? s.n * 4 : ok + 4}`], "Do not count sides that are inside.", [`Count only the outside sides: ${ok}.`], sfig(s)); },
  ],
};

// ---------------------------------------------------------------- t21
const POOLS = [
  { topic: "favourite pets", cats: ["Dog", "Cat", "Fish", "Bird", "Rabbit"], extra: "Hamster" },
  { topic: "favourite fruits", cats: ["Apple", "Mango", "Banana", "Orange", "Grape"], extra: "Lemon" },
  { topic: "favourite colours", cats: ["Red", "Blue", "Green", "Yellow", "Pink"], extra: "Purple" },
  { topic: "favourite sports", cats: ["Football", "Swimming", "Running", "Dancing"], extra: "Tennis" },
  { topic: "ways to come to school", cats: ["Bus", "Car", "Bike", "Walk"], extra: "Train" },
  { topic: "favourite drinks", cats: ["Juice", "Milk", "Water", "Tea"], extra: "Smoothie" },
];
function chart(r, k = 0) {
  const p = r.pick(POOLS);
  const num = k || r.pick([3, 4]);
  const cats = r.shuffle(p.cats).slice(0, Math.min(num, p.cats.length));
  const counts = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, cats.length);
  const data = cats.map((c, i) => ({ name: c, n: counts[i] }));
  const nm = pickName(r);
  const title = cap(p.topic);
  return { p, data, nm, title, fig: { figure: blocksFig(data, title), figureAlt: blocksAlt(data, title) }, total: counts.reduce((a, b) => a + b, 0), ctx: `${nm}'s class voted for ${p.topic}.` };
}
const hi = (c) => c.data.reduce((a, b) => (b.n > a.n ? b : a));
const lo = (c) => c.data.reduce((a, b) => (b.n < a.n ? b : a));

const t21 = {
  2: [
    (r) => { const c = chart(r), x = r.pick(c.data); return n(`${c.ctx} How many children voted for ${x.name}?`, `${x.n}`, `Count the blocks above ${x.name}.`, [`Count the blocks: ${x.n}.`], c.fig); },
    (r) => { const c = chart(r), m = hi(c); return word(`${c.ctx} Which group got the most votes?`, [m.name.toLowerCase()], "Look for the tallest column.", [`${m.name} has ${m.n} blocks, the tallest.`, `The answer is ${m.name}.`], c.fig); },
    (r) => { const c = chart(r), m = lo(c); return word(`${c.ctx} Which group got the fewest votes?`, [m.name.toLowerCase()], "Look for the shortest column.", [`${m.name} has ${m.n} blocks, the shortest.`, `The answer is ${m.name}.`], c.fig); },
    (r) => { const c = chart(r), [a, b] = r.shuffle(c.data).slice(0, 2); const A = a.n > b.n ? a : b, B = a.n > b.n ? b : a; return n(`${c.ctx} How many more children voted for ${A.name} than ${B.name}?`, `${A.n}-${B.n}`, "Take the smaller number from the bigger.", [`${A.name} ${A.n}, ${B.name} ${B.n}.`, `${A.n} − ${B.n} = ${A.n - B.n}.`], c.fig); },
    (r) => { const c = chart(r), [a, b] = r.shuffle(c.data).slice(0, 2); const A = a.n > b.n ? a : b, B = a.n > b.n ? b : a; return n(`${c.ctx} How many fewer children voted for ${B.name} than ${A.name}?`, `${A.n}-${B.n}`, "Find how far apart the two numbers are.", [`${A.n} − ${B.n} = ${A.n - B.n}.`], c.fig); },
    (r) => { const c = chart(r); return n(`${c.ctx} How many children voted in all?`, c.data.map((d) => d.n).join("+"), "Add the blocks in every column.", [c.data.map((d) => d.n).join(" + ") + ` = ${c.total}.`], c.fig); },
    (r) => { const c = chart(r), [a, b] = r.shuffle(c.data).slice(0, 2); return n(`${c.ctx} How many voted for ${a.name} and ${b.name} together?`, `${a.n}+${b.n}`, "Add the two columns.", [`${a.n} + ${b.n} = ${a.n + b.n}.`], c.fig); },
    (r) => { const nm = pickName(r), p = r.pick(POOLS), x = r.pick(p.cats), k = r.int(1, 4); return n(`${nm}'s tally for ${x} is ${"|".repeat(k)}. How many blocks do you draw for ${x}?`, `${k}`, "One tally mark is one block.", [`Count the marks: ${k}.`, `Draw ${k} block${k > 1 ? "s" : ""}.`]); },
    (r) => { const c = chart(r), [a, b] = r.shuffle(c.data).slice(0, 2); const yes = a.n > b.n; return word(`${c.ctx} Did more children vote for ${a.name} than ${b.name}? Say yes or no.`, [yes ? "yes" : "no"], "Compare the two columns.", [`${a.name} ${a.n}, ${b.name} ${b.n}.`, yes ? "Yes, more voted for " + a.name + "." : "No, fewer voted for " + a.name + "."], c.fig); },
  ],
  3: [
    (r) => { const c = chart(r), x = r.pick(c.data); return n(`${c.ctx} How many children did not vote for ${x.name}?`, `${c.total}-${x.n}`, "Find the total, then take away that group.", [`In all: ${c.total}.`, `${c.total} − ${x.n} = ${c.total - x.n}.`], c.fig); },
    (r) => { const c = chart(r); return n(`${c.ctx} How many more votes does the top group have than the bottom group?`, `${hi(c).n}-${lo(c).n}`, "Find the tallest and shortest columns.", [`Top ${hi(c).n}, bottom ${lo(c).n}.`, `${hi(c).n} − ${lo(c).n} = ${hi(c).n - lo(c).n}.`], c.fig); },
    (r) => { const c = chart(r), x = r.pick(c.data), k = r.int(2, 5); return n(`${c.ctx} Then ${k} more children vote for ${x.name}. How many votes will ${x.name} have?`, `${x.n}+${k}`, "Add the new votes.", [`${x.n} + ${k} = ${x.n + k}.`], c.fig); },
    (r) => { const c = chart(r, 4); const pairs = []; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) pairs.push([c.data[i], c.data[j]]); const sums = pairs.map((p) => p[0].n + p[1].n); const idx = sums.findIndex((s, i) => sums.filter((x) => x === s).length === 1 && i >= 0); if (idx < 0) return null; const ok = pairs[idx]; const label = (p) => `${p[0].name} and ${p[1].name}`; const wr = pairs.filter((_, i) => i !== idx).map(label); return ch4(r, `${c.ctx} Which two groups have ${sums[idx]} votes together?`, label(ok), wr, "Add each pair of columns.", [`${ok[0].name} ${ok[0].n} + ${ok[1].name} ${ok[1].n} = ${sums[idx]}.`], c.fig); },
    (r) => { const c = chart(r), x = r.pick(c.data), nm = pickName(r); return n(`${nm} counted the label under ${x.name} as a block and says ${x.name} has ${x.n + 1}. How many does ${x.name} really have?`, `${x.n}`, "Count blocks only.", [`The label is not a block.`, `${x.name} has ${x.n}.`], c.fig); },
    (r) => { const c = chart(r); return n(`${c.ctx} How many blocks tall is the tallest column?`, `${hi(c).n}`, "Count the blocks in the biggest column.", [`The tallest column has ${hi(c).n} blocks.`], c.fig); },
    (r) => { const c = chart(r), t = hi(c), l = lo(c); const stmts = [`${t.name} has the most votes`, `${l.name} has the fewest votes`]; const wrong = [`${t.name} has the fewest votes`, `${l.name} has the most votes`, `All the groups have the same votes`]; return ch4(r, `${c.ctx} Which sentence is true?`, stmts[r.int(0, 1)], wrong, "Check the columns.", [`${t.name} has ${t.n}, the most. ${l.name} has ${l.n}, the fewest.`], c.fig); },
    (r) => { const c = chart(r); return word(`${c.ctx} Is the total number of votes odd or even?`, [par(c.total)], "Add the columns first.", [c.data.map((d) => d.n).join(" + ") + ` = ${c.total}.`, `${c.total} is ${par(c.total)}.`], c.fig); },
    (r) => { const c = chart(r), k = r.int(2, 6), nm = pickName(r); const extra = c.p.extra; return n(`${c.ctx} ${nm} adds a new group, ${extra}, with ${k} children. How many children in all now?`, `${c.total}+${k}`, "Add the new group to the total.", [`Old total ${c.total}.`, `${c.total} + ${k} = ${c.total + k}.`], c.fig); },
  ],
  4: [
    (r) => { const c = chart(r); return n(`${c.ctx} How many more votes does the top group have than the bottom group?`, `${hi(c).n}-${lo(c).n}`, "Find the biggest and smallest numbers in the table.", [`Top ${hi(c).n}, bottom ${lo(c).n}.`, `${hi(c).n} − ${lo(c).n} = ${hi(c).n - lo(c).n}.`], { table: { header: ["Group", "Votes"], rows: c.data.map((d) => [d.name, String(d.n)]) } }); },
    (r) => { const nm = pickName(r), T = r.int(14, 20), a = r.int(4, 7), b = r.int(3, 6); return n(`${nm}'s class has ${T} children. ${a} chose red, ${b} chose blue, and the rest chose green. How many chose green?`, `${T}-${a}-${b}`, "Take away the red and blue groups.", [`${T} − ${a} = ${T - a}.`, `${T - a} − ${b} = ${T - a - b}.`]); },
    (r) => { const c = chart(r); return word(`${c.ctx} Add up all the blocks. Is the total odd or even?`, [par(c.total)], "Find the total first.", [c.data.map((d) => d.n).join(" + ") + ` = ${c.total}.`, `${c.total} is ${par(c.total)}.`], c.fig); },
    (r) => { const c = chart(r), x = r.pick(c.data); return n(`${c.ctx} Each child who voted for ${x.name} gets 2 stickers. How many stickers is that?`, `${x.n}*2`, "Double the votes.", [`${x.n} children, 2 stickers each.`, `${x.n} × 2 = ${x.n * 2}.`], c.fig); },
    (r) => { const c = chart(r, 4), s = [...c.data].sort((a, b) => b.n - a.n); return n(`${c.ctx} How many votes do the two tallest columns have together?`, `${s[0].n}+${s[1].n}`, "Find the two biggest columns.", [`The tallest are ${s[0].name} ${s[0].n} and ${s[1].name} ${s[1].n}.`, `${s[0].n} + ${s[1].n} = ${s[0].n + s[1].n}.`], c.fig); },
    (r) => { const c = chart(r, 4), nm = pickName(r); const part = c.total - c.data[3].n; return n(`${nm} adds the columns but misses one, and says the total is ${part}. Add all the columns. What is the real total?`, c.data.map((d) => d.n).join("+"), "Make sure you add every column.", [c.data.map((d) => d.n).join(" + ") + ` = ${c.total}.`], c.fig); },
    (r) => { const nm = pickName(r), p = r.pick(POOLS), cs = r.shuffle(p.cats).slice(0, 3), ks = [r.int(1, 4), r.int(1, 4), r.int(1, 4)]; return n(`${nm} makes a tally chart: ${cs.map((x, i) => `${x} ${"|".repeat(ks[i])}`).join(", ")}. How many blocks will be in the whole block diagram?`, ks.join("+"), "Count the marks in every group.", [ks.join(" + ") + ` = ${ks.reduce((a, b) => a + b, 0)}.`]); },
    (r) => { const c = chart(r, 4), s = [...c.data].sort((a, b) => b.n - a.n); return ch4(r, `${c.ctx} Which group has the second most votes?`, s[1].name, [s[0].name, s[2].name, s[3].name], "Put the groups in order, most first.", [`Most: ${s[0].name} ${s[0].n}. Second: ${s[1].name} ${s[1].n}.`], c.fig); },
    (r) => { const c = chart(r); return ch4(r, `${c.ctx} How many children voted in all?`, `${c.total}`, [`${c.total + 1}`, `${c.total - 1}`, `${c.total + 2}`], "Add up the blocks in every column.", [c.data.map((d) => d.n).join(" + ") + ` = ${c.total}.`], c.fig); },
    (r) => { const c = chart(r), x = r.pick(c.data), m = hi(c); if (x === m) return null; return ch4(r, `${c.ctx} How many more blocks does ${x.name} need to be as tall as ${m.name}?`, `${m.n - x.n}`, [`${m.n}`, `${x.n}`, `${m.n + x.n}`], "Find the gap between the two columns.", [`${m.n} − ${x.n} = ${m.n - x.n}.`], c.fig); },
    (r) => { const c = chart(r), t = hi(c), l = lo(c); return ch4(r, `${c.ctx} Which statement is true?`, `${t.name} has ${t.n - l.n} more votes than ${l.name}`, [`${t.name} has ${t.n - l.n + 1} more votes than ${l.name}`, `${l.name} has ${t.n - l.n} more votes than ${t.name}`, `${t.name} and ${l.name} have the same votes`], "Subtract to compare.", [`${t.n} − ${l.n} = ${t.n - l.n}.`], c.fig); },
  ],
};

export default { t20, t21 };
