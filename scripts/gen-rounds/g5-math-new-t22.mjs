// t22: 3-D shapes (faces, edges, vertices), nets, total area of a net
import { num, word, choice, mc, ch4, nm, two, tbl, sep, dec, nz, R, netSvg } from "./g5-math-new-lib.mjs";

const NETS = {
  A: { cells: [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]], ok: true, why: "It is a row of four squares with one square above and one below, and each folds up to make a face." },
  B: { cells: [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]], ok: true, why: "The row of four squares wraps round, and the end squares fold up and down to make the top and bottom." },
  C: { cells: [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]], ok: true, why: "It is a staircase of three pairs of squares, and it folds into a cube." },
  D: { cells: [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]], ok: true, why: "Two rows of three squares joined at one edge fold into a cube." },
  F: { cells: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [3, 1]], ok: false, why: "It has a 2 by 2 block of squares, and a block like that would overlap when folded." },
  G: { cells: [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [1, 0]], ok: false, why: "A row of five squares is too long: the fifth square would land on top of the first." },
  H: { cells: [[0, 0], [1, 0], [2, 0], [3, 0], [1, 1], [2, 1]], ok: false, why: "It has a 2 by 2 block of squares, so two squares would overlap when folded." },
};
const netFig = (k) => ({ figure: netSvg(NETS[k].cells), figureAlt: `A flat pattern of six squares joined edge to edge: ${NETS[k].cells.map((c) => `(${c[0]}, ${c[1]})`).join(" ")}.` });

export const topic = {
  title: "Nets and 3-D shapes",
  goals: [
    "Name 3-D shapes and count their faces, edges and vertices",
    "Recognise the net of a cube, a cuboid, a prism and a pyramid, and say whether a net will fold",
    "Find the total area of a net, which is the surface area of the solid",
    "Use a rule to find the faces, edges and vertices of any prism or pyramid",
  ],
  standard: "NC Y6 Maths: recognise, describe and build simple 3-D shapes, including making nets; CCSS 5.G.3 and 6.G.4 (classifying solids; representing 3-D figures with nets and using them to find surface area)",
  lesson: [
    { type: "text", text: "A 3-D shape is a solid. Its flat surfaces are called **faces**. Two faces meet along an **edge**, and edges meet at a corner called a **vertex** (the plural is vertices). A cube has 6 square faces, 12 edges and 8 vertices. A cuboid has the same counts, but its faces are rectangles. A **prism** has two identical ends joined by rectangles. A **pyramid** has a flat base, and triangles that meet at a point at the top." },
    { type: "table", table: { header: ["Solid", "Faces", "Edges", "Vertices"], rows: [["Cube or cuboid", "6", "12", "8"], ["Triangular prism", "5", "9", "6"], ["Hexagonal prism", "8", "18", "12"], ["Square-based pyramid", "5", "8", "5"], ["Triangular-based pyramid", "4", "6", "4"]], caption: "Counts to know. They follow rules, shown next." } },
    { type: "text", text: "The counts follow a rule. For a prism with an n-sided end: it has n + 2 faces (the two ends and n rectangles), 3n edges and 2n vertices. For a pyramid with an n-sided base: it has n + 1 faces, 2n edges and n + 1 vertices. Test it. A triangular prism has n = 3, so 5 faces, 9 edges and 6 vertices. A square-based pyramid has n = 4, so 5 faces, 8 edges and 5 vertices. Both match the table." },
    { type: "terms", terms: [{ term: "net", meaning: "A flat pattern that folds up to make a solid, like an opened-out box." }, { term: "face", meaning: "A flat surface of a solid." }, { term: "edge", meaning: "A line where two faces meet." }, { term: "vertex", meaning: "A corner where edges meet." }, { term: "surface area", meaning: "The total area of all the faces of a solid. It equals the area of its net." }] },
    { type: "text", text: "A net is what you get if you cut along some edges of a solid and open it out flat. The faces stay joined edge to edge. The net of a cube is six squares, but they must be arranged so that they fold without overlapping. There are exactly 11 different nets of a cube. A quick test: if the net has a 2 by 2 block of squares, or a row of five squares, it will not fold into a cube." },
    { type: "figure", svg: netSvg(NETS.A.cells), alt: "A cross-shaped net of six squares: a row of four squares with one square above the second square and one below it. It folds into a cube." },
    { type: "example", title: "Will this net fold into a cube?", steps: ["The picture shows a row of four squares with one square above and one below.", "Fold the row of four into a loop: it makes the front, right, back and left faces.", "The square above becomes the top and the square below becomes the bottom.", "Nothing overlaps, so it does fold into a cube. A net with a 2 by 2 block would not."] },
    { type: "example", title: "Nets of a triangular prism and a square-based pyramid", steps: ["Triangular prism: 2 triangles for the ends and 3 rectangles for the sides. That is 5 faces, which matches the table.", "The 3 rectangles sit side by side in a row, with a triangle joined to the top and bottom of one of them.", "Square-based pyramid: 1 square for the base and 4 triangles for the sloping sides, 5 faces altogether.", "The 4 triangles are joined to the 4 sides of the square."] },
    { type: "example", title: "A cuboid is 5 cm long, 3 cm wide and 2 cm high. Find the total area of its net", steps: ["A cuboid has 3 pairs of matching faces.", "Top and bottom: 5 × 3 = 15 cm² each, so 2 × 15 = 30 cm².", "Front and back: 5 × 2 = 10 cm² each, so 2 × 10 = 20 cm². Sides: 3 × 2 = 6 cm² each, so 2 × 6 = 12 cm².", "Total: 30 + 20 + 12 = 62 cm². This is the surface area."] },
    { type: "tip", text: "Common mistakes. (1) Forgetting the base when counting the faces of a pyramid. (2) Counting only the edges you can see in a drawing: there are hidden edges at the back. (3) Mixing up faces, edges and vertices. (4) Thinking all nets of a cube look like a cross. (5) Adding only the faces you can see when finding surface area: a box has 6 faces, and the bottom counts too." },
    { type: "text", text: "Go further: for any solid with flat faces and no holes, the number of vertices minus the number of edges plus the number of faces always equals 2. Check a cube: 8 − 12 + 6 = 2. Check a triangular prism: 6 − 9 + 5 = 2. This was noticed by the mathematician Leonhard Euler about 270 years ago. You can use it to find a missing count. If you know the faces and vertices, edges = vertices + faces − 2." },
    { type: "think", text: "Why do you need to make sure there is no 2 by 2 block of squares in a cube net? Try to explain what would happen if you folded one." },
  ],
  practice: [
    num("How many faces does a cube have?", 6, "6", "Count the top, bottom and four sides.", ["A cube has a top, a bottom and 4 sides.", "That is 6 faces."]),
    num("How many edges does a cuboid have?", 12, "12", "4 edges on the top, 4 on the bottom and 4 going up.", ["4 + 4 + 4 = 12.", "A cuboid has 12 edges."]),
    num("How many vertices does a cube have?", 8, "8", "4 corners on the top and 4 on the bottom.", ["4 + 4 = 8.", "A cube has 8 vertices."]),
    num("How many faces does a triangular prism have?", 5, "5", "Two triangle ends and some rectangles.", ["2 triangles + 3 rectangles = 5 faces."]),
    num("How many vertices does a square-based pyramid have?", 5, "5", "4 corners of the base and 1 at the top.", ["4 + 1 = 5."]),
    mc("Which solid has 2 triangular faces and 3 rectangular faces?", ["Cuboid", "Square-based pyramid", "Triangular prism", "Triangular-based pyramid"], 2, "Think of a tent shape lying on its side.", ["The two ends are triangles and the three sides are rectangles.", "That is a triangular prism."]),
    num("A hexagonal prism has a 6-sided end. How many edges does it have?", 18, "3 * 6", "Edges = 3 × the number of sides of the end.", ["3 × 6 = 18.", "It has 18 edges."]),
    num("A pyramid has a base with 7 sides. How many faces does it have?", 8, "7 + 1", "Faces = number of base sides + 1.", ["7 triangles + 1 base = 8 faces."]),
    word("Net A is shown. Can it fold up to make a cube? Type yes or no.", ["yes"], "Imagine folding the row of four into a loop.", ["The row of four wraps round to make four faces.", "The square above and the square below make the top and bottom.", "So it folds into a cube. The answer is yes."], netFig("A")),
    word("Net F is shown. Can it fold up to make a cube? Type yes or no.", ["no"], "Look for a 2 by 2 block of squares.", [NETS.F.why, "So the answer is no."], netFig("F")),
    num("The net of a square-based pyramid has how many triangles?", 4, "4", "A pyramid has one triangle on each side of the base.", ["The square base has 4 sides.", "There is a triangle on each side, so 4 triangles."]),
    num("A cuboid is 5 cm long, 3 cm wide and 2 cm high. What is the total area of its net, in square centimetres?", 62, "2 * (5 * 3 + 5 * 2 + 3 * 2)", "Find the area of each pair of faces and add.", ["5 × 3 = 15, 5 × 2 = 10 and 3 × 2 = 6.", "2 × (15 + 10 + 6) = 2 × 31 = 62.", "The total area is 62 cm²."], { unit: "cm²" }),
    num("A cube has edges of 4 cm. What is its surface area, in square centimetres?", 96, "6 * 4 * 4", "A cube has 6 identical square faces.", ["One face is 4 × 4 = 16 cm².", "6 × 16 = 96.", "The surface area is 96 cm²."], { unit: "cm²" }),
    num("A solid has 5 faces and 6 vertices. How many edges does it have? (Use vertices − edges + faces = 2.)", 9, "6 + 5 - 2", "Edges = vertices + faces − 2.", ["6 + 5 − 2 = 9.", "It has 9 edges."]),
  ],
  check: [
    num("How many faces does a pentagonal prism (a 5-sided end) have?", 7, "5 + 2", "Faces = number of sides + 2.", ["5 rectangles + 2 pentagons = 7 faces."]),
    num("A cuboid is 6 cm long, 4 cm wide and 3 cm high. What is the total area of its net, in square centimetres?", 108, "2 * (6 * 4 + 6 * 3 + 4 * 3)", "Find the area of each pair of faces.", ["6 × 4 = 24, 6 × 3 = 18 and 4 × 3 = 12.", "2 × (24 + 18 + 12) = 2 × 54 = 108.", "The total area is 108 cm²."], { unit: "cm²" }),
  ],
  quest: "The Great Box Factory",
  story: {
    hook: [
      { who: "Krit", text: "The factory machine prints flat patterns that fold into boxes.", mood: "curious" },
      { who: "Fah", text: "This one has six squares, but one pattern in the pile is faulty.", mood: "suspense" },
      { who: "Bit", text: "I folded all of them. One became a lump of paper.", mood: "sad" },
      { who: "Fah", text: "Can we spot the faulty net before we fold it?", mood: "curious" },
    ],
    ending: [
      { who: "Krit", text: "It has a 2 by 2 block. Two squares would land on top of each other.", mood: "excited" },
      { who: "Fah", text: "The cross shape and the staircase shape are fine.", mood: "calm" },
      { who: "Bit", text: "I will check for blocks and long rows before folding. Please do not tell the boss.", mood: "calm" },
      { who: "teacher", text: "You imagined the fold in your head before you cut. That is spatial thinking!", mood: "excited" },
    ],
  },
  facts: ["There are exactly 11 different flat patterns, called nets, that fold into a cube.", "A cardboard box starts life as a net. Factories cut and crease big flat sheets so they can be stored flat and folded up later."],
};

const SOLIDS = [
  ["prism", (n) => `a prism with ${art(n)} ${n}-sided end`, (n) => ({ faces: n + 2, edges: 3 * n, vertices: 2 * n })],
  ["pyramid", (n) => `a pyramid with ${art(n)} ${n}-sided base`, (n) => ({ faces: n + 1, edges: 2 * n, vertices: n + 1 })],
];
const FIXED = [["a cube", 6, 12, 8], ["a cuboid", 6, 12, 8], ["a triangular prism", 5, 9, 6], ["a square-based pyramid", 5, 8, 5], ["a triangular-based pyramid", 4, 6, 4]];
const names = ["Mali", "Ton", "Fah", "Krit", "Nok", "Pim", "Ben", "Mia"];
const art = (n) => (n === 8 || n === 11 || n === 18 ? "an" : "a");
const prop = (r) => r.pick(["faces", "edges", "vertices"]);

const countQ = (r, hard = false) => {
  if (r.int(0, 2) === 0 && !hard) { const [nm, f, e, v] = r.pick(FIXED); const p = prop(r); const val = { faces: f, edges: e, vertices: v }[p]; return num(`How many ${p} does ${nm} have?`, val, `${val}`, "Picture the solid and count, or use the table.", [`${nm[0].toUpperCase() + nm.slice(1)} has ${val} ${p}.`]); }
  const [kind, text, fn] = r.pick(SOLIDS); const n = r.int(hard ? 5 : 3, hard ? 12 : 8); const p = prop(r); const val = fn(n)[p];
  return num(`How many ${p} does ${text(n)} have?`, val, `${val}`, kind === "prism" ? "Prism: faces n + 2, edges 3n, vertices 2n." : "Pyramid: faces n + 1, edges 2n, vertices n + 1.", [`${n} sides gives ${p} = ${val}.`]);
};

export const r2 = [
  (r) => countQ(r),
  (r) => countQ(r),
  (r) => { const n = r.int(3, 9); return num(`A prism has an end with ${n} sides. How many rectangular faces does it have?`, n, `${n}`, "There is one rectangle for each side of the end.", [`Each of the ${n} sides of the end has a rectangle joined to it.`, `So there are ${n} rectangular faces.`]); },
  (r) => { const n = r.int(3, 9); return num(`A pyramid has a base with ${n} sides. How many triangular faces does it have?`, n, `${n}`, "There is one triangle for each side of the base.", [`Each of the ${n} sides of the base has a triangle on it.`, `So there are ${n} triangular faces.`]); },
  (r) => { const k = r.pick(["A", "B", "C", "D"]), w = r.pick(names); return word(`${w} draws net ${k} (shown). Can it fold up to make a cube? Type yes or no.`, ["yes"], "Imagine folding it step by step.", [NETS[k].why, "The answer is yes."], netFig(k)); },
  (r) => { const k = r.pick(["F", "G", "H"]), w = r.pick(names); return word(`${w} draws net ${k} (shown). Can it fold up to make a cube? Type yes or no.`, ["no"], "Look for a 2 by 2 block, or a row of five squares.", [NETS[k].why, "The answer is no."], netFig(k)); },
  (r) => { const s = r.int(2, 9); return num(`A cube has edges of ${s} cm. What is its surface area, in square centimetres?`, 6 * s * s, `6 * ${s} * ${s}`, "A cube has 6 identical square faces.", [`One face is ${s} × ${s} = ${s * s} cm².`, `6 × ${s * s} = ${6 * s * s}.`], { unit: "cm²" }); },
  (r) => { const l = r.int(3, 9), w = r.int(2, l), h = r.int(2, 6); return num(`A cuboid is ${l} cm long, ${w} cm wide and ${h} cm high. What is the total area of its net, in square centimetres?`, 2 * (l * w + l * h + w * h), `2 * (${l} * ${w} + ${l} * ${h} + ${w} * ${h})`, "Find the area of each pair of faces and add.", [`${l} × ${w} = ${l * w}, ${l} × ${h} = ${l * h} and ${w} × ${h} = ${w * h}.`, `2 × (${l * w} + ${l * h} + ${w * h}) = ${2 * (l * w + l * h + w * h)}.`], { unit: "cm²" }); },
  (r) => { const [kind, text, fn] = r.pick(SOLIDS); const n = r.int(3, 9); const f = fn(n); const miss = r.pick(["edges", "vertices"]); if (miss === "edges") return num(`A solid has ${f.faces} faces and ${f.vertices} vertices. How many edges does it have? (Use vertices − edges + faces = 2.)`, f.edges, `${f.vertices} + ${f.faces} - 2`, "Edges = vertices + faces − 2.", [`${f.vertices} + ${f.faces} − 2 = ${f.edges}.`]); return num(`A solid has ${f.faces} faces and ${f.edges} edges. How many vertices does it have? (Use vertices − edges + faces = 2.)`, f.vertices, `${f.edges} - ${f.faces} + 2`, "Vertices = edges − faces + 2.", [`${f.edges} − ${f.faces} + 2 = ${f.vertices}.`]); },
  (r) => { const nameSet = r.pick([["a cube", "squares", 6], ["a square-based pyramid", "triangles", 4], ["a triangular prism", "rectangles", 3], ["a triangular-based pyramid", "triangles", 4]]); return num(`How many ${nameSet[1]} are in the net of ${nameSet[0]}?`, nameSet[2], `${nameSet[2]}`, "Count the faces of that shape.", [`The net of ${nameSet[0]} has ${nameSet[2]} ${nameSet[1]}.`]); },
];

export const r3 = [
  (r) => countQ(r, true),
  (r) => countQ(r, true),
  (r) => { const n = r.int(4, 12); return num(`A prism has ${3 * n} edges. How many sides does its end have?`, n, `${n}`, "Edges = 3 × the number of sides of the end.", [`${3 * n} ÷ 3 = ${n}.`]); },
  (r) => { const n = r.int(4, 12); return num(`A pyramid has ${2 * n} edges. How many sides does its base have?`, n, `${n}`, "Edges = 2 × the number of sides of the base.", [`${2 * n} ÷ 2 = ${n}.`]); },
  (r) => { const n = r.int(4, 12); return num(`A prism has ${n + 2} faces. How many vertices does it have?`, 2 * n, `${2 * n}`, "Faces = n + 2, and vertices = 2n.", [`n + 2 = ${n + 2}, so n = ${n}.`, `Vertices = 2 × ${n} = ${2 * n}.`]); },
  (r) => { const s = r.int(3, 12), who = r.pick(names); return num(`${who} paints all the outside faces of a cube with edges of ${s} cm. How many square centimetres are painted?`, 6 * s * s, `6 * ${s} * ${s}`, "Find the area of one face, then multiply.", [`${s} × ${s} = ${s * s}.`, `6 × ${s * s} = ${6 * s * s}.`], { unit: "cm²" }); },
  (r) => { const l = r.int(4, 12), w = r.int(2, 6), h = r.int(2, 6); if (w > l) return null; return num(`An open box has no lid. It is ${l} cm long, ${w} cm wide and ${h} cm high. What is the total area of its 5 faces, in square centimetres?`, l * w + 2 * l * h + 2 * w * h, `${l} * ${w} + 2 * ${l} * ${h} + 2 * ${w} * ${h}`, "Find the base, then the 4 sides.", [`Base: ${l} × ${w} = ${l * w}.`, `Two long sides: 2 × ${l} × ${h} = ${2 * l * h}. Two short sides: 2 × ${w} × ${h} = ${2 * w * h}.`, `Total: ${l * w + 2 * l * h + 2 * w * h}.`], { unit: "cm²" }); },
  (r) => { const [x] = two(r), k = r.pick(["F", "G", "H"]); return word(`${x} says net ${k} (shown) folds into a cube. Is ${x} right? Type yes or no.`, ["no"], "Look for a 2 by 2 block, or a row of five squares.", [NETS[k].why, `So ${x} is not right.`], netFig(k)); },
  (r) => { const [x] = two(r), a = r.int(3, 9), b = r.int(3, 9); if (a === b) return null; return num(`${x} says ${art(a)} ${a} cm by ${b} cm by 2 cm cuboid has a net of area ${a * b + a * 2 + b * 2}, because 'you add the three different faces'. What is the correct total area, in square centimetres?`, 2 * (a * b + a * 2 + b * 2), `2 * (${a} * ${b} + ${a} * 2 + ${b} * 2)`, "A cuboid has two of each different face.", [`The three different faces total ${a * b + a * 2 + b * 2}.`, `There are two of each, so double it: ${2 * (a * b + a * 2 + b * 2)}.`], { unit: "cm²" }); },
  (r) => { const side = r.pick([5, 10, 15]), cost = r.int(2, 9); return num(`A cube-shaped box with edges of ${side} cm is covered completely with paper that costs ฿${cost} for every 10 square centimetres. How much does the paper cost, in baht?`.replace("every 10", "every 10"), (6 * side * side * cost) / 10, `6 * ${side} * ${side} * ${cost} / 10`, "Find the surface area first.", [`6 × ${side} × ${side} = ${6 * side * side} cm².`, `${6 * side * side} ÷ 10 = ${(6 * side * side) / 10} lots of 10 cm², so the cost is ${(6 * side * side) / 10} × ${cost} = ${(6 * side * side * cost) / 10}.`], { unit: "baht" }); },
];

const mixed = [
  (r) => { const a = r.int(4, 12), b = r.int(2, 9); return num(`A triangle has a base of ${a * 2} cm and a perpendicular height of ${b} cm. What is its area, in square centimetres?`, a * b, `${a * 2} * ${b} / 2`, "Area = half of base × height.", [`${a * 2} × ${b} ÷ 2 = ${a * b}.`], { unit: "cm²" }); },
  (r) => { const l = r.int(2, 9), w = r.int(2, 9), h = r.int(2, 9); return num(`What is the volume of a cuboid that is ${l} cm long, ${w} cm wide and ${h} cm high, in cubic centimetres?`, l * w * h, `${l} * ${w} * ${h}`, "Volume = length × width × height.", [`${l} × ${w} × ${h} = ${l * w * h}.`], { unit: "cm³" }); },
  (r) => { const a = r.int(2, 9), b = r.int(2, 9); return num(`The angles of a triangle are ${a * 10}° and ${b * 10}°. What is the third angle, in degrees?`, 180 - a * 10 - b * 10, `180 - ${a * 10} - ${b * 10}`, "The angles of a triangle add up to 180°.", [`${a * 10} + ${b * 10} = ${a * 10 + b * 10}.`, `180 − ${a * 10 + b * 10} = ${180 - a * 10 - b * 10}.`], { unit: "°" }); },
];

export const r4 = [
  (r) => countQ(r, true),
  (r) => { const n = r.int(5, 12), p = r.pick(["faces", "edges", "vertices"]); const f = { faces: n + 2, edges: 3 * n, vertices: 2 * n }[p]; return ch4(r, `How many ${p} does a prism with a ${n}-sided end have?`, String(f), [String(f + 1), String(f - 1), String(f * 2)], "Use the prism rule.", [`Faces n + 2, edges 3n, vertices 2n.`, `For n = ${n}, ${p} = ${f}.`]); },
  (r) => { const n = r.int(3, 12); return num(`A pyramid has ${n + 1} vertices. How many edges does it have?`, 2 * n, `${2 * n}`, "Vertices = n + 1, so find n first. Then edges = 2n.", [`n + 1 = ${n + 1}, so n = ${n}.`, `Edges = 2 × ${n} = ${2 * n}.`]); },
  (r) => { const k = r.pick(["A", "B", "C", "D", "F", "G", "H"]); return ch4(r, `Why does or doesn't net ${k} (shown) fold into a cube?`, NETS[k].ok ? "It folds, because no squares overlap when it is folded" : "It does not fold, because squares would overlap", [NETS[k].ok ? "It does not fold, because squares would overlap" : "It folds, because no squares overlap when it is folded", "It does not fold, because it has too few squares", "It folds, because it has six squares"], "Imagine folding it.", [NETS[k].why], netFig(k)); },
  (r) => { const l = r.int(4, 14), w = r.int(2, 8), h = r.int(2, 8); return num(`A closed box is ${l} cm long, ${w} cm wide and ${h} cm high. Find the total area of all six faces, in square centimetres.`, 2 * (l * w + l * h + w * h), `2 * (${l} * ${w} + ${l} * ${h} + ${w} * ${h})`, "Three pairs of faces.", [`${l} × ${w} = ${l * w}, ${l} × ${h} = ${l * h}, ${w} × ${h} = ${w * h}.`, `2 × (${l * w + l * h + w * h}) = ${2 * (l * w + l * h + w * h)}.`], { unit: "cm²" }); },
  (r) => { const f = r.int(5, 12), v = r.int(6, 14); return num(`A solid has ${f} faces and ${v} vertices. How many edges does it have? (Use vertices − edges + faces = 2.)`, f + v - 2, `${f} + ${v} - 2`, "Edges = vertices + faces − 2.", [`${v} + ${f} − 2 = ${f + v - 2}.`]); },
  (r) => { const s = r.int(3, 12); return num(`A cube has a surface area of ${6 * s * s} cm². How long is each edge, in centimetres?`, s, `${s}`, "Divide by 6 to find one face, then find the side.", [`${6 * s * s} ÷ 6 = ${s * s}.`, `${s} × ${s} = ${s * s}, so each edge is ${s} cm.`], { unit: "cm" }); },
  (r) => { const l = r.int(5, 12), w = r.int(2, 6), h = r.int(2, 6); if (w > l) return null; const ar = l * w + 2 * l * h + 2 * w * h; return num(`An open box has no lid. It is ${l} cm long, ${w} cm wide and ${h} cm high. How much card does it need, in square centimetres?`, ar, `${l} * ${w} + 2 * ${l} * ${h} + 2 * ${w} * ${h}`, "Count the base and 4 sides.", [`Base ${l * w}, long sides ${2 * l * h}, short sides ${2 * w * h}.`, `Total ${ar}.`], { unit: "cm²" }); },
  mixed[0], mixed[1], mixed[2],
  (r) => { const [x] = two(r), n = r.int(4, 10); return num(`${x} says a pyramid with a ${n}-sided base has ${n} faces. How many faces does it really have?`, n + 1, `${n + 1}`, "Do not forget the base.", [`${n} triangles + 1 base = ${n + 1}.`]); },
];
