// t23: 3-D solids from 2-D drawings (faces, edges, vertices, hidden parts, top views of cube buildings)
import { num, word, choice, mc, ch4, nm, two, tbl, once, solidSvg, topViewSvg, frontViewSvg } from "./g4-math-new-lib.mjs";

const SOL = {
  cube: { name: "cube", f: 6, e: 12, v: 8, desc: "6 square faces" },
  cuboid: { name: "cuboid", f: 6, e: 12, v: 8, desc: "6 rectangle faces" },
  tprism: { name: "triangular prism", f: 5, e: 9, v: 6, desc: "2 triangle faces and 3 rectangle faces" },
  spyramid: { name: "square-based pyramid", f: 5, e: 8, v: 5, desc: "1 square face and 4 triangle faces" },
  tpyramid: { name: "triangular-based pyramid", f: 4, e: 6, v: 4, desc: "4 triangle faces" },
  hprism: { name: "hexagonal prism", f: 8, e: 18, v: 12, desc: "2 hexagon faces and 6 rectangle faces" },
};
const DRAW = ["cube", "cuboid", "tprism", "spyramid", "tpyramid", "cylinder", "cone", "sphere"];
const NAME = { ...Object.fromEntries(Object.entries(SOL).map(([k, v]) => [k, v.name])), cylinder: "cylinder", cone: "cone", sphere: "sphere" };
const fig = (k) => ({ figure: solidSvg(k), figureAlt: `A drawing of a ${NAME[k]}.` });
const top = (cells) => ({ figure: topViewSvg(cells), figureAlt: `Top view of a building made of cubes. The numbers show how many cubes are stacked in each place: ${cells.map((r) => r.join(", ")).join("; ")}.` });

export const topic = {
  title: "3-D solids from 2-D drawings",
  goals: [
    "Name 3-D solids from a drawing, including cubes, cuboids, prisms and pyramids",
    "Count the faces, edges and vertices of a solid, including the ones you cannot see",
    "Describe a solid by the shapes of its faces",
    "Work out how many cubes make a building from its top view",
  ],
  standard: "NC Y5 Maths: identify 3-D shapes, including cubes and other cuboids, from 2-D representations; compare and classify geometric shapes by their properties (CCSS 5.G.3, 4.G.2 for the sorting ideas)",
  lesson: [
    { type: "text", text: "A drawing on a page is flat, but it can show a solid shape that has length, width and height. Artists use lines that go up and across to make the picture look 3-D. To read a drawing you need to know the parts of a solid. A FACE is a flat (or curved) surface. An EDGE is where two faces meet. A VERTEX (the plural is vertices) is a corner, where edges meet." },
    { type: "figure", svg: solidSvg("cuboid"), alt: "A drawing of a cuboid. You can see three faces: the front, the top and the right side." },
    { type: "text", text: "In this drawing of a cuboid you can see three faces: the front, the top and the right side. But a cuboid has 6 faces. The other three (the back, the bottom and the left side) are hidden. In some drawings the hidden edges are shown as dashed lines. A cube is a special cuboid where all six faces are squares of the same size." },
    {
      type: "table",
      table: tbl(["Solid", "Faces", "Edges", "Vertices", "Shape of the faces"], [["Cube", "6", "12", "8", "6 squares"], ["Cuboid", "6", "12", "8", "6 rectangles (some may be squares)"], ["Triangular prism", "5", "9", "6", "2 triangles, 3 rectangles"], ["Square-based pyramid", "5", "8", "5", "1 square, 4 triangles"], ["Triangular-based pyramid", "4", "6", "4", "4 triangles"], ["Hexagonal prism", "8", "18", "12", "2 hexagons, 6 rectangles"]], "Properties of solids with flat faces"),
    },
    { type: "figure", svg: solidSvg("tprism"), alt: "A drawing of a triangular prism lying on one of its rectangle faces. The two triangle ends are the same size. Dashed lines show hidden edges." },
    { type: "example", title: "Count the faces, edges and vertices of a triangular prism", steps: ["It has 2 triangle ends and 3 rectangle sides. 2 + 3 = 5 faces.", "Each triangle has 3 edges, which makes 6. Three more edges join the two triangles: 6 + 3 = 9 edges.", "Each triangle has 3 corners: 3 + 3 = 6 vertices.", "So a triangular prism has 5 faces, 9 edges and 6 vertices."] },
    { type: "text", text: "A PRISM has the same shape (its cross-section) all the way through, like a stack of identical slices. A triangular prism has triangle ends, and a hexagonal prism has hexagon ends. A PYRAMID has a flat base and triangle faces that meet at one point at the top, called the apex. A pyramid is named after the shape of its base." },
    { type: "terms", terms: [{ term: "face", meaning: "A flat or curved surface of a solid." }, { term: "edge", meaning: "A line where two faces meet." }, { term: "vertex", meaning: "A corner where edges meet. Many are called vertices." }, { term: "prism", meaning: "A solid with the same shape all the way through, such as a triangular prism." }, { term: "pyramid", meaning: "A solid with a flat base and triangle faces that meet at a point, the apex." }] },
    { type: "text", text: "Some solids have curved surfaces. A cylinder has 2 flat circle faces and 1 curved surface. A cone has 1 flat circle face and 1 curved surface and a point at the top. A sphere has just 1 curved surface and no edges or vertices at all, like a football." },
    { type: "example", title: "Which solid is this: 5 faces, 8 edges, 5 vertices?", steps: ["5 faces: one of the triangular prism or the square-based pyramid.", "The triangular prism has 9 edges. The square-based pyramid has 8 edges.", "8 edges and 5 vertices match the square-based pyramid.", "The solid is a square-based pyramid, like the Egyptian pyramids."] },
    { type: "text", text: "Buildings made of cubes can be drawn from above. In a top view, each square shows a pile of cubes, and the number in the square tells you how many cubes are in the pile. If the top view is 2, 1, 3 in the first row and 1, 1, 2 in the second row, then the building has 2 + 1 + 3 + 1 + 1 + 2 = 10 cubes." },
    { type: "figure", svg: topViewSvg([[2, 1, 3], [1, 1, 2]]), alt: "A top view with two rows of three squares. The numbers of cubes are 2, 1, 3 in the back row and 1, 1, 2 in the front row." },
    { type: "example", title: "How tall is the tallest tower, and how many cubes in all, for this top view?", steps: ["The numbers are 2, 1, 3 and 1, 1, 2.", "The biggest number is 3, so the tallest tower is 3 cubes high.", "Add them all: 2 + 1 + 3 + 1 + 1 + 2 = 10.", "The building has 10 cubes."] },
    { type: "tip", text: "Common mistakes. (1) Counting only the faces you can see: a cuboid drawing shows 3 faces but the solid has 6. (2) Mixing up edges and vertices: edges are lines, vertices are points. (3) Calling a cube a 'square'. A square is flat (2-D); a cube is a solid (3-D). (4) Forgetting that a pyramid is named after its base: a square-based pyramid has a square base, and the other four faces are triangles." },
    { type: "text", text: "Go further: for any solid with flat faces, add the faces and the vertices and take away the edges. You always get 2. For the cube: 6 + 8 − 12 = 2. For the triangular prism: 5 + 6 − 9 = 2. This rule is called Euler's formula, after the mathematician Leonhard Euler, and you can use it to check your counting." },
    { type: "think", text: "A cube and a cuboid both have 6 faces, 12 edges and 8 vertices. What is the difference between them? Can a cube be a cuboid? Can a cuboid be a cube?" },
  ],
  practice: [
    num("How many faces does a cube have?", 6, "6", "Think of a dice.", ["A dice has 6 sides.", "A cube has 6 faces."]),
    num("How many edges does a cube have?", 12, "12", "There are 4 edges on the top, 4 on the bottom and 4 going up.", ["4 + 4 + 4 = 12.", "A cube has 12 edges."]),
    num("How many vertices does a cuboid have?", 8, "8", "4 corners on top and 4 on the bottom.", ["4 + 4 = 8.", "A cuboid has 8 vertices."]),
    num("How many faces does a triangular prism have?", 5, "5", "2 triangles and 3 rectangles.", ["2 + 3 = 5.", "A triangular prism has 5 faces."]),
    num("How many vertices does a square-based pyramid have?", 5, "5", "4 corners on the base and 1 at the top.", ["4 + 1 = 5.", "A square-based pyramid has 5 vertices."]),
    num("How many edges does a triangular prism have?", 9, "9", "3 on each triangle and 3 joining them.", ["3 + 3 + 3 = 9.", "A triangular prism has 9 edges."]),
    mc("Which solid does the first drawing show?", ["cone", "cylinder", "sphere", "cube"], 1, "Look at the two flat circle ends.", ["It has two flat circles joined by a curved surface.", "That is a cylinder."], { ...fig("cylinder") }),
    mc("Which solid does the second drawing show?", ["triangular prism", "square-based pyramid", "cuboid", "cone"], 1, "Count the triangle faces you can see.", ["It has a square base and triangle faces that meet at a point.", "That is a square-based pyramid."], { ...fig("spyramid") }),
    word("A tin of beans is the shape of which solid? Type its name.", ["cylinder", "a cylinder"], "It has two flat circles at the ends.", ["A tin has two flat circle ends and a curved side.", "It is a cylinder."]),
    num("A cuboid drawing shows 3 faces. The cuboid has 6 faces in all. How many faces are hidden?", 3, "6 - 3", "Subtract the faces you can see.", ["6 − 3 = 3.", "3 faces are hidden."]),
    mc("A solid has 4 faces, and all of them are triangles. Which solid is it?", ["cube", "triangular-based pyramid", "triangular prism", "cone"], 1, "A prism has rectangles; a pyramid has only triangles.", ["Four triangle faces and no other shapes.", "That is a triangular-based pyramid."]),
    num("The top view of a building shows 2, 1, 3 in the back row and 1, 1, 2 in the front row. How many cubes are in the building?", 10, "2 + 1 + 3 + 1 + 1 + 2", "Add all the numbers.", ["2 + 1 + 3 = 6 in the back row.", "1 + 1 + 2 = 4 in the front row.", "6 + 4 = 10 cubes."], { ...top([[2, 1, 3], [1, 1, 2]]) }),
    mc("Which solid has no edges and no vertices?", ["cube", "cone", "sphere", "cylinder"], 2, "Think of a football.", ["The cube has 12 edges. The cone and the cylinder have edges where the flat face meets the curved face.", "The sphere is all one curved surface, with no edges or vertices.", "The answer is sphere."]),
    word("Ton says a cube has 8 faces. Type the correct number of faces.", ["6", "six"], "Think of a dice.", ["A cube has 6 square faces.", "8 is the number of vertices, not faces."]),
  ],
  check: [
    num("How many edges does a square-based pyramid have?", 8, "8", "4 around the base and 4 going up to the apex.", ["4 + 4 = 8.", "A square-based pyramid has 8 edges."]),
    num("The top view of a cube building shows 3, 2 in the back row and 1, 4 in the front row. How many cubes are in the building?", 10, "3 + 2 + 1 + 4", "Add all the numbers.", ["3 + 2 = 5 in the back row.", "1 + 4 = 5 in the front row.", "5 + 5 = 10 cubes."], { ...top([[3, 2], [1, 4]]) }),
  ],
  quest: "The Pyramid of Facts",
  story: {
    hook: [
      { who: "Hoot", text: "A strange pyramid stands beside the Star Map cave.", mood: "calm" },
      { who: "Ton", text: "Its door says: 'Count my faces, edges and vertices.'", mood: "curious" },
      { who: "Mali", text: "But I can only see three sides from here!", mood: "curious" },
      { who: "Hoot", text: "How can we count the sides we cannot see?", mood: "suspense" },
    ],
    ending: [
      { who: "Mali", text: "A square base and four triangles: 5 faces.", mood: "calm" },
      { who: "Ton", text: "Four edges round the base and four up to the top: 8 edges.", mood: "calm" },
      { who: "narrator", text: "The door slides open. The treasure room glows.", mood: "hype" },
      { who: "teacher", text: "You pictured the hidden parts. That is real 3-D thinking!", mood: "excited" },
    ],
  },
  facts: ["The Great Pyramid of Giza was built about 4,500 years ago and is a square-based pyramid. It stood about 146 metres high when it was new.", "Tents often have the shape of a triangular prism: two triangle ends joined by rectangle sides."],
};

const topCells = (r) => {
  const rows = r.int(2, 3), cols = r.int(2, 3);
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => r.int(1, 4)));
};
const sumCells = (c) => c.flat().reduce((a, b) => a + b, 0);
const faceW = (k) => (k === "cube" ? "squares" : k === "cuboid" ? "rectangles" : "");

export const r2 = [
  (r) => { const k = r.pick(["cube", "cuboid", "tprism", "spyramid", "tpyramid"]); return num(`How many faces does a ${SOL[k].name} have?`, SOL[k].f, `${SOL[k].f}`, "Think about its parts: " + SOL[k].desc + ".", [`A ${SOL[k].name} has ${SOL[k].desc}.`, `That is ${SOL[k].f} faces.`]); },
  (r) => { const k = r.pick(["cube", "cuboid", "tprism", "spyramid", "tpyramid"]); return num(`How many edges does a ${SOL[k].name} have?`, SOL[k].e, `${SOL[k].e}`, "Count the edges around each face, then remember each edge is shared by two faces.", [`A ${SOL[k].name} has ${SOL[k].e} edges.`]); },
  (r) => { const k = r.pick(["cube", "cuboid", "tprism", "spyramid", "tpyramid"]); return num(`How many vertices does a ${SOL[k].name} have?`, SOL[k].v, `${SOL[k].v}`, "A vertex is a corner.", [`A ${SOL[k].name} has ${SOL[k].v} vertices.`]); },
  (r) => { const k = r.pick(DRAW); const wr = r.shuffle(DRAW.filter((x) => x !== k && !(k === "cube" && x === "cuboid"))).slice(0, 3).map((x) => NAME[x]); return choice(r, `Which solid does this drawing show? (${nm(r)} drew it.)`, NAME[k], wr, "Look at the faces and the corners.", [`The drawing shows a ${NAME[k]}.`], { ...fig(k) }); },
  (r) => { const [a, b, c] = r.pick([["a dice", "cube", ["cylinder", "cone", "sphere"]], ["a football", "sphere", ["cube", "cuboid", "cylinder"]], ["a tin of soup", "cylinder", ["cone", "sphere", "cube"]], ["a cereal box", "cuboid", ["sphere", "cone", "cylinder"]], ["an ice-cream cone", "cone", ["cube", "sphere", "cuboid"]], ["a pyramid in Egypt", "square-based pyramid", ["cube", "cone", "cylinder"]]]); return choice(r, `Which solid is the shape of ${a}?`, b, c, "Think about the faces it has.", [`${a[0].toUpperCase() + a.slice(1)} is the shape of a ${b}.`]); },
  (r) => { const k = r.pick(["cube", "cuboid"]); const f = 3; return num(`A drawing of a ${k} shows 3 faces. How many faces are hidden?`, 3, "6 - 3", "A cube or cuboid has 6 faces in all.", ["6 − 3 = 3 faces hidden."]); },
  (r) => { const c = topCells(r); return num(`${nm(r)} builds with cubes. The top view shows how many cubes are in each pile. How many cubes are used altogether? (Base: ${c.length} rows of ${c[0].length}.)`, sumCells(c), `${c.flat().join(" + ")}`, "Add the numbers in every square.", [`${c.flat().join(" + ")} = ${sumCells(c)}.`, `${sumCells(c)} cubes are used.`], { ...top(c) }); },
  (r) => { const c = topCells(r); return num(`In ${nm(r)}'s cube building (${c.length} rows of ${c[0].length} piles), how many cubes are in the tallest pile?`, Math.max(...c.flat()), `max(${c.flat().join(", ")})`, "Find the biggest number.", [`The numbers are ${c.flat().join(", ")}.`, `The tallest pile has ${Math.max(...c.flat())} cubes.`], { ...top(c) }); },
  (r) => { const k = r.pick(["tprism", "spyramid", "tpyramid", "cuboid"]); const pool = ["cube", "cuboid", "triangular prism", "square-based pyramid", "triangular-based pyramid"].filter((x) => x !== SOL[k].name); return choice(r, `A solid has ${SOL[k].desc}. Which solid is it?`, SOL[k].name, r.shuffle(pool).slice(0, 3), "Match the faces to the solid.", [`${SOL[k].desc[0].toUpperCase() + SOL[k].desc.slice(1)}: that is a ${SOL[k].name}.`]); },
  (r) => { const k = r.pick(["cube", "tprism", "spyramid"]); return num(`A ${SOL[k].name} has ${SOL[k].f} faces and ${SOL[k].v} vertices. How many edges does it have?`, SOL[k].e, `${SOL[k].f} + ${SOL[k].v} - 2`, "Faces plus vertices minus edges is always 2 for these solids.", [`Euler: faces + vertices − edges = 2.`, `${SOL[k].f} + ${SOL[k].v} − edges = 2, so edges = ${SOL[k].f + SOL[k].v} − 2 = ${SOL[k].e}.`]); },
  (r) => { const k = r.pick(["cylinder", "cone"]); return num(`How many flat faces does a ${k} have?`, k === "cylinder" ? 2 : 1, k === "cylinder" ? "2" : "1", "Look at the picture: the flat parts are circles.", [k === "cylinder" ? "A cylinder has a circle at each end." : "A cone has one circle for its base."], { ...fig(k) }); },
  (r) => { const [x] = two(r), k = r.pick(["cube", "cuboid", "tprism", "spyramid"]), bad = SOL[k].f + 2; return word(`${x} says a ${SOL[k].name} has ${bad} faces. Type the correct number.`, [String(SOL[k].f)], "Count the shapes that make it.", [`A ${SOL[k].name} has ${SOL[k].desc}.`, `That is ${SOL[k].f} faces.`]); },
];

export const r3 = [
  (r) => { const k = r.pick(["tprism", "spyramid", "tpyramid", "hprism"]); return num(`How many faces does a ${SOL[k].name} have?`, SOL[k].f, `${SOL[k].f}`, "Count the base shapes and the side faces.", [`A ${SOL[k].name} has ${SOL[k].desc}.`, `That is ${SOL[k].f} faces.`]); },
  (r) => { const k = r.pick(["tprism", "hprism", "spyramid", "tpyramid"]); return num(`How many edges does a ${SOL[k].name} have?`, SOL[k].e, `${SOL[k].e}`, "Use the table, or Euler's rule.", [`A ${SOL[k].name} has ${SOL[k].e} edges.`]); },
  (r) => { const k = r.pick(["hprism", "tprism", "spyramid"]); return num(`How many vertices does a ${SOL[k].name} have?`, SOL[k].v, `${SOL[k].v}`, "Count the corners on each end.", [`A ${SOL[k].name} has ${SOL[k].v} vertices.`]); },
  (r) => { const k = r.pick(["tprism", "hprism"]); const n = k === "tprism" ? 3 : 6; return num(`A prism has ${n}-sided ends. How many rectangle faces does it have?`, n, `${n}`, "One rectangle for each side of the end shape.", [`Each of the ${n} sides of the end gives one rectangle.`, `There are ${n} rectangle faces.`]); },
  (r) => { const k = r.pick(DRAW); const wr = r.shuffle(DRAW.filter((x) => x !== k && !(k === "cube" && x === "cuboid"))).slice(0, 3).map((x) => NAME[x]); return choice(r, `${nm(r)} draws this solid. What is it called?`, NAME[k], wr, "Count the faces you can see and think about the hidden ones.", [`The solid is a ${NAME[k]}.`], { ...fig(k) }); },
  (r) => { const c = topCells(r); const w = nm(r); return num(`${w} builds this cube tower. The top view shows the number of cubes in each pile. How many cubes does ${w} need in all?`, sumCells(c), `${c.flat().join(" + ")}`, "Add the numbers in every square.", [`${c.flat().join(" + ")} = ${sumCells(c)}.`], { ...top(c) }); },
  (r) => { const c = topCells(r); const piles = c.flat().length; return num(`A top view has ${piles} squares. The piles hold ${c.flat().join(", ")} cubes. How many more cubes are needed to make every pile as tall as the tallest one?`, Math.max(...c.flat()) * piles - sumCells(c), `${Math.max(...c.flat()) * piles} - ${sumCells(c)}`, "Find the tallest pile, then work out how many cubes would fill all piles to that height.", [`The tallest pile is ${Math.max(...c.flat())}.`, `${piles} piles × ${Math.max(...c.flat())} = ${Math.max(...c.flat()) * piles} cubes needed.`, `${Math.max(...c.flat()) * piles} − ${sumCells(c)} = ${Math.max(...c.flat()) * piles - sumCells(c)}.`], { ...top(c) }); },
  (r) => { const k = r.pick(["cube", "tprism", "spyramid", "tpyramid", "hprism"]); return num(`Use faces + vertices − edges = 2. A ${SOL[k].name} has ${SOL[k].f} faces and ${SOL[k].e} edges. How many vertices does it have?`, SOL[k].v, `${SOL[k].v}`, "Rearrange: vertices = 2 + edges − faces.", [`vertices = 2 + ${SOL[k].e} − ${SOL[k].f}.`, `${2 + SOL[k].e} − ${SOL[k].f} = ${SOL[k].v}.`]); },
  (r) => { const k = r.pick(["tprism", "spyramid", "tpyramid", "hprism", "cube"]); const pool = ["cube", "hexagonal prism", "triangular prism", "square-based pyramid", "triangular-based pyramid"].filter((x) => x !== SOL[k].name); return choice(r, `A solid has ${SOL[k].f} faces, ${SOL[k].e} edges and ${SOL[k].v} vertices. Which solid is it?`, SOL[k].name, r.shuffle(pool).slice(0, 3), "Compare the numbers with the table in the lesson.", [`${SOL[k].f} faces, ${SOL[k].e} edges and ${SOL[k].v} vertices match a ${SOL[k].name}.`]); },
  (r) => { const [d, ans] = r.pick([["It has 2 triangle faces and 3 rectangle faces.", ["triangular prism", "a triangular prism", "triangle prism"]], ["It has 1 square face and 4 triangle faces.", ["square-based pyramid", "square based pyramid", "a square-based pyramid", "square pyramid"]], ["It has 6 square faces.", ["cube", "a cube"]], ["It has 2 flat circle faces and 1 curved surface.", ["cylinder", "a cylinder"]], ["It has 1 flat circle face, 1 curved surface and 1 vertex.", ["cone", "a cone"]], ["It has 1 curved surface and no edges or vertices.", ["sphere", "a sphere"]]]); return word(`Name the solid. ${d} (${nm(r)} is describing it.)`, ans, "Match the faces to the solids you know.", [d, `The solid is a ${ans[0]}.`]); },
  (r) => { const a = r.int(2, 4), b = r.int(2, 4); return num(`A cuboid-shaped building is ${a} cubes long, ${b} cubes deep and 3 cubes high. How many cubes does it have?`, a * b * 3, `${a * b * 3}`, "Cubes in a layer times 3 layers.", [`${a} × ${b} = ${a * b} cubes in a layer.`, `${a * b} × 3 = ${a * b * 3}.`]); },
];

export const r4 = [
  (r) => { const k = r.pick(["cube", "cuboid", "tprism", "spyramid", "tpyramid", "hprism"]); return num(`How many edges does a ${SOL[k].name} have?`, SOL[k].e, `${SOL[k].e}`, "Count them, or use Euler's rule.", [`A ${SOL[k].name} has ${SOL[k].e} edges.`]); },
  (r) => { const k = r.pick(["tprism", "spyramid", "tpyramid", "hprism"]); return ch4(r, `Which of these is a property of a ${SOL[k].name}?`, `${SOL[k].f} faces and ${SOL[k].v} vertices`, [`${SOL[k].f + 1} faces and ${SOL[k].v} vertices`, `${SOL[k].f} faces and ${SOL[k].v + 2} vertices`, `${SOL[k].f - 1} faces and ${SOL[k].v - 1} vertices`], "Check each pair of numbers against the table.", [`A ${SOL[k].name} has ${SOL[k].f} faces and ${SOL[k].v} vertices.`]); },
  (r) => { const k = r.pick(DRAW); const wr = r.shuffle(DRAW.filter((x) => x !== k && !(k === "cube" && x === "cuboid"))).slice(0, 3).map((x) => NAME[x]); return ch4(r, `Which solid is drawn? (${nm(r)} drew it.)`, NAME[k], wr, "Look for flat faces, curved surfaces and corners.", [`The solid is a ${NAME[k]}.`], { ...fig(k) }); },
  (r) => { const c = topCells(r); return num(`The top view of a cube building is shown. What is the total number of cubes? (${nm(r)}'s model.)`, sumCells(c), `${c.flat().join(" + ")}`, "Add every number.", [`${c.flat().join(" + ")} = ${sumCells(c)}.`], { ...top(c) }); },
  (r) => { const c = topCells(r); const mx = Math.max(...c.flat()); return ch4(r, `A cube building has the top view shown. How many cubes tall is its highest tower? (Model by ${nm(r)}.)`, String(mx), [String(mx + 1), String(sumCells(c)), String(c.flat().length)], "Find the biggest number in the top view.", [`The numbers are ${c.flat().join(", ")}.`, `The highest tower is ${mx} cubes tall.`], { ...top(c) }); },
  (r) => { const k = r.pick(["cube", "tprism", "spyramid", "hprism"]); return num(`A solid has ${SOL[k].f} faces and ${SOL[k].v} vertices. Use faces + vertices − edges = 2 to find the number of edges.`, SOL[k].e, `${SOL[k].f} + ${SOL[k].v} - 2`, "Edges = faces + vertices − 2.", [`${SOL[k].f} + ${SOL[k].v} = ${SOL[k].f + SOL[k].v}.`, `${SOL[k].f + SOL[k].v} − 2 = ${SOL[k].e}.`]); },
  (r) => { const x = nm(r), k = r.pick(["spyramid", "tprism"]); return word(`${x} counts the faces of a ${SOL[k].name} and gets ${SOL[k].f + 1}. ${x} counted one face twice. Type the correct number of faces.`, [String(SOL[k].f)], "Use the shapes of the faces.", [`A ${SOL[k].name} has ${SOL[k].desc}.`, `That is ${SOL[k].f} faces.`]); },
  (r) => { const a = r.int(2, 5), b = r.int(2, 4), h = r.int(2, 4); return num(`A cuboid wall of cubes is ${a} cubes long, ${b} cubes deep and ${h} cubes high. How many cubes are used?`, a * b * h, `${a * b * h}`, "Layer, then layers.", [`${a} × ${b} × ${h} = ${a * b * h}.`]); },
  (r) => { const n = r.int(3, 8), k = r.pick(["cube", "tprism", "spyramid"]); return num(`A shop has ${n} identical ${SOL[k].name === "cube" ? "dice" : SOL[k].name + " boxes"}. How many faces are there on ${n} of them altogether?`, n * SOL[k].f, `${n * SOL[k].f}`, "Faces on one, times the number of solids.", [`One has ${SOL[k].f} faces.`, `${n} × ${SOL[k].f} = ${n * SOL[k].f}.`]); },
  (r) => { const k = r.pick(["cube", "tprism", "spyramid"]), m = r.int(3, 6); return num(`Each vertex of a ${SOL[k].name} is given a sticker. ${m} solids like this are decorated. How many stickers are needed?`, m * SOL[k].v, `${m * SOL[k].v}`, "Vertices on one, times the number of solids.", [`One ${SOL[k].name} has ${SOL[k].v} vertices.`, `${m} × ${SOL[k].v} = ${m * SOL[k].v}.`]); },
  (r) => { const [f, e, v] = r.pick([[7, 15, 10], [6, 12, 8], [5, 8, 5], [8, 18, 12], [4, 6, 4], [5, 9, 6]]); const which = r.pick(["f", "e", "v"]); const q = { f: [`A solid has ${e} edges and ${v} vertices. How many faces does it have? (Use faces + vertices − edges = 2.)`, f, `${2 + e - v}`, [`faces = 2 + ${e} − ${v}.`, `2 + ${e} − ${v} = ${f}.`]], e: [`A solid has ${f} faces and ${v} vertices. How many edges does it have? (Use faces + vertices − edges = 2.)`, e, `${f + v - 2}`, [`edges = ${f} + ${v} − 2.`, `${f + v} − 2 = ${e}.`]], v: [`A solid has ${f} faces and ${e} edges. How many vertices does it have? (Use faces + vertices − edges = 2.)`, v, `${2 + e - f}`, [`vertices = 2 + ${e} − ${f}.`, `2 + ${e} − ${f} = ${v}.`]] }[which]; return num(q[0], q[1], q[2], "Rearrange the rule so the unknown is on its own.", q[3]); },
];
