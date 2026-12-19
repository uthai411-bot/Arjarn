// t24: Polygons and lines (regular and irregular, parallel and perpendicular, triangles and quadrilaterals, rectangle facts, symmetry)
import { num, word, choice, mc, ch4, nm, two, tbl, once, S, TXT, polySvg, linesSvg, rectSvg } from "./g4-math-new-lib.mjs";

/** Rectangle with a line from one corner into the opposite side, splitting the right angle into a and b. */
function splitAngleSvg(aLab, bLab) {
  const W = 180, H = 100, x0 = 30, y0 = 20;
  let b = `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="#e8f1fb" stroke="#333" stroke-width="2"/>`;
  b += `<path d="M${x0} ${y0 + H}L${x0 + W} ${y0 + 30}" stroke="#e0701b" stroke-width="2.5"/>`;
  b += `<path d="M${x0 + 18} ${y0 + H}A18 18 0 0 0 ${x0} ${y0 + H - 18}" fill="none" stroke="#333"/>`;
  b += TXT(x0 + 56, y0 + H - 8, aLab, 'font-weight="bold"') + TXT(x0 + 22, y0 + H - 34, bLab, 'font-weight="bold"');
  return S(240, 140, b);
}

const POLY = [[3, "triangle"], [4, "quadrilateral"], [5, "pentagon"], [6, "hexagon"], [7, "heptagon"], [8, "octagon"], [9, "nonagon"], [10, "decagon"]];
const nameOf = (n) => POLY.find((p) => p[0] === n)[1];
const PAR = { square: 2, rectangle: 2, parallelogram: 2, rhombus: 2, trapezium: 1, kite: 0 };
const REG = (n) => `regular ${nameOf(n)}`;
const polyFig = (n, reg) => ({ figure: polySvg(n, reg), figureAlt: `A ${reg ? "regular" : "irregular"} ${nameOf(n)} with ${n} sides.` });

export const topic = {
  title: "Polygons, lines and angles in shapes",
  goals: [
    "Name polygons by their number of sides and tell regular polygons from irregular ones",
    "Identify parallel and perpendicular lines, and use them to describe quadrilaterals and triangles",
    "Use the properties of rectangles to find missing lengths and angles",
    "Find the lines of symmetry of a polygon",
  ],
  standard: "NC Y5 Maths: distinguish between regular and irregular polygons based on reasoning about equal sides and angles; use the properties of rectangles to deduce related facts and find missing lengths and angles; CCSS 4.G.1-3 (parallel and perpendicular lines, classifying shapes, lines of symmetry)",
  lesson: [
    { type: "text", text: "A POLYGON is a flat shape with straight sides that is closed (there are no gaps). A circle is not a polygon because it has no straight sides. We name a polygon by its number of sides: 3 sides is a triangle, 4 is a quadrilateral, 5 is a pentagon, 6 is a hexagon, 7 is a heptagon, 8 is an octagon, 9 is a nonagon and 10 is a decagon." },
    {
      type: "table",
      table: tbl(["Sides", "3", "4", "5", "6", "7", "8", "9", "10"], [["Name", "triangle", "quadrilateral", "pentagon", "hexagon", "heptagon", "octagon", "nonagon", "decagon"]], "Polygons named by their number of sides"),
    },
    { type: "figure", svg: polySvg(6, true), alt: "A regular hexagon: six equal sides and six equal angles." },
    { type: "text", text: "A REGULAR polygon has all its sides the same length AND all its angles the same size, like this hexagon or a stop sign (a regular octagon). If either the sides or the angles are not all equal, the polygon is IRREGULAR. A rectangle has four equal angles (all 90°) but its sides are not all equal, so it is irregular. A rhombus has four equal sides but its angles are not all equal, so it is irregular too. A square is a regular quadrilateral." },
    { type: "example", title: "A regular pentagon has sides of 8 cm. What is its perimeter?", steps: ["A pentagon has 5 sides.", "A regular pentagon has all 5 sides equal to 8 cm.", "Perimeter = 5 × 8 = 40.", "The perimeter is 40 cm."] },
    { type: "text", text: "Two lines are PARALLEL if they always stay the same distance apart and never meet, like the two rails of a train track. Two lines are PERPENDICULAR if they meet at a right angle (90°). We mark a right angle with a small square." },
    { type: "figure", svg: linesSvg("parallel") + "", alt: "Two straight horizontal lines, one above the other, that never meet. They are parallel lines." },
    {
      type: "table",
      table: tbl(["Quadrilateral", "Parallel sides", "Right angles", "Equal sides"], [["Square", "2 pairs", "4", "all 4"], ["Rectangle", "2 pairs", "4", "opposite sides"], ["Parallelogram", "2 pairs", "0", "opposite sides"], ["Rhombus", "2 pairs", "0", "all 4"], ["Trapezium", "1 pair", "0", "none needed"], ["Kite", "none", "0", "2 pairs of neighbouring sides"]], "Quadrilaterals sorted by lines and angles (a trapezium is called a trapezoid in the USA)"),
    },
    { type: "text", text: "Triangles are sorted by their sides and angles. An EQUILATERAL triangle has 3 equal sides. An ISOSCELES triangle has 2 equal sides. A SCALENE triangle has no equal sides. A RIGHT-ANGLED triangle has one 90° angle, and its two shorter sides are perpendicular." },
    { type: "terms", terms: [{ term: "polygon", meaning: "A closed flat shape made only of straight sides." }, { term: "regular polygon", meaning: "A polygon whose sides are all equal and whose angles are all equal." }, { term: "parallel", meaning: "Lines that stay the same distance apart and never meet." }, { term: "perpendicular", meaning: "Lines that meet at a right angle (90°)." }, { term: "line of symmetry", meaning: "A line that cuts a shape into two halves that are mirror images." }] },
    { type: "text", text: "Rectangle facts help you find missing information. In a rectangle, opposite sides are equal and parallel, and every corner is a right angle (90°). So if one side is 9 cm, the opposite side is also 9 cm. If a line splits a right angle into two parts, the two parts add up to 90°." },
    { type: "example", title: "A rectangle has a perimeter of 28 cm and a length of 9 cm. How wide is it?", steps: ["The rectangle has 2 lengths and 2 widths.", "The 2 lengths are 9 + 9 = 18 cm.", "That leaves 28 − 18 = 10 cm for the 2 widths.", "10 ÷ 2 = 5, so the width is 5 cm."] },
    { type: "figure", svg: splitAngleSvg("35°", "?"), alt: "A rectangle. A line is drawn from the bottom left corner to the right side. It splits the corner's right angle into an angle of 35 degrees at the bottom and an unknown angle at the top." },
    { type: "example", title: "The line in the rectangle splits the corner into 35° and an unknown angle. Find it.", steps: ["The corner of a rectangle is a right angle, 90°.", "The two parts add up to 90°.", "90° − 35° = 55°.", "The unknown angle is 55°."] },
    { type: "text", text: "A LINE OF SYMMETRY divides a shape into two halves that match exactly, as if you folded it. A regular polygon has as many lines of symmetry as it has sides: a square has 4, an equilateral triangle has 3 and a regular hexagon has 6. A rectangle that is not a square has 2. A parallelogram that is not a rectangle or a rhombus has none." },
    { type: "tip", text: "Common mistakes. (1) Thinking a rectangle is regular: its sides are not all equal unless it is a square. (2) Mixing up parallel and perpendicular: parallel lines never meet, perpendicular lines meet at 90°. (3) Saying a rhombus has 4 lines of symmetry. It has 2: along its diagonals. (4) Giving a rectangle 4 lines of symmetry. A rectangle that is not a square has only 2: the diagonals are NOT lines of symmetry." },
    { type: "text", text: "Go further: sort the quadrilaterals like a family. Every square is a rectangle (4 right angles). Every square is also a rhombus (4 equal sides). Every rectangle is a parallelogram (2 pairs of parallel sides). So the 'parallelogram' group is the biggest, and the square is in all of the groups." },
    { type: "think", text: "Is a square a rectangle? Is a rectangle a square? Explain each answer using the properties of the shapes." },
  ],
  practice: [
    num("How many sides does a hexagon have?", 6, "6", "'Hex' means six.", ["A hexagon has 6 sides."]),
    mc("What is a polygon with 8 sides called?", ["pentagon", "hexagon", "octagon", "decagon"], 2, "Think of a stop sign.", ["A stop sign has 8 sides.", "A polygon with 8 sides is an octagon."]),
    mc("Which polygon has 5 sides?", ["pentagon", "hexagon", "heptagon", "triangle"], 0, "Penta means five.", ["A pentagon has 5 sides."]),
    mc("What makes a polygon regular?", ["All sides equal and all angles equal", "All sides equal only", "All angles equal only", "It has no right angles"], 0, "Both the sides and the angles must match.", ["A regular polygon has all sides the same length AND all angles the same size."]),
    word("Is a rectangle that is not a square regular or irregular? Type the word.", ["irregular"], "Are all four sides the same length?", ["A rectangle has equal angles but its sides are not all equal.", "It is irregular."]),
    num("A regular pentagon has sides of 8 cm. What is its perimeter in cm?", 40, "5 * 8", "A pentagon has 5 equal sides.", ["5 × 8 = 40.", "The perimeter is 40 cm."], { unit: "cm" }),
    word("Lines that meet at a right angle are called ___ lines. Type the word.", ["perpendicular"], "The angle is 90°.", ["Lines that meet at 90° are perpendicular."]),
    word("Lines that never meet and stay the same distance apart are called ___ lines. Type the word.", ["parallel"], "Think of train tracks.", ["Such lines are parallel."]),
    num("How many pairs of parallel sides does a rectangle have?", 2, "2", "Opposite sides are parallel.", ["The top and bottom are parallel.", "The left and right sides are parallel.", "That is 2 pairs."]),
    num("How many right angles does a rectangle have?", 4, "4", "Count the corners.", ["Every corner of a rectangle is a right angle.", "A rectangle has 4 right angles."]),
    mc("A triangle has sides of 6 cm, 6 cm and 9 cm. What type of triangle is it?", ["equilateral", "isosceles", "scalene", "right-angled"], 1, "How many sides are equal?", ["Two sides are 6 cm.", "A triangle with exactly 2 equal sides is isosceles."]),
    num("A rectangle has a perimeter of 28 cm and a length of 9 cm. How wide is it in cm?", 5, "(28 - 18) // 2", "Take away both lengths, then split the rest in two.", ["2 × 9 = 18.", "28 − 18 = 10, and 10 ÷ 2 = 5.", "The width is 5 cm."], { unit: "cm" }),
    num("In a rectangle, a line splits a corner into 35° and another angle. What is the other angle in degrees?", 55, "90 - 35", "The corner is a right angle.", ["90° − 35° = 55°.", "The other angle is 55°."], { unit: "°", figure: splitAngleSvg("35°", "?"), figureAlt: "A rectangle with a line from one corner that splits the right angle into 35 degrees and an unknown angle." }),
    num("How many lines of symmetry does a square have?", 4, "4", "Fold it in halves and diagonals.", ["A square can be folded in half 2 ways, and along 2 diagonals.", "That is 4 lines of symmetry."]),
  ],
  check: [
    num("A regular hexagon has a perimeter of 42 cm. How long is each side in cm?", 7, "42 // 6", "A regular hexagon has 6 equal sides.", ["42 ÷ 6 = 7.", "Each side is 7 cm."], { unit: "cm" }),
    num("A line splits the corner of a rectangle into 62° and another angle. What is the other angle in degrees?", 28, "90 - 62", "The corner is a right angle.", ["90° − 62° = 28°.", "The other angle is 28°."], { unit: "°" }),
  ],
  quest: "The Shape Gate Puzzle",
  story: {
    hook: [
      { who: "Hoot", text: "Three gates block the cave. Each has a shape carved on it.", mood: "calm" },
      { who: "Ton", text: "Gate one says: 'regular or irregular?'", mood: "curious" },
      { who: "Mali", text: "Gate two wants the number of parallel sides.", mood: "curious" },
      { who: "Hoot", text: "Gate three: a rectangle, 28 around, 9 long. How wide?", mood: "suspense" },
    ],
    ending: [
      { who: "Ton", text: "The rectangle has equal angles but unequal sides. Irregular!", mood: "excited" },
      { who: "Mali", text: "28 minus two nines is 10. Two widths make 10, so 5!", mood: "excited" },
      { who: "narrator", text: "Click, click, click. The three gates swing open.", mood: "hype" },
      { who: "teacher", text: "You used properties of shapes to solve each gate. Well reasoned!", mood: "excited" },
    ],
  },
  facts: ["A honeycomb is made of regular hexagons that fit together with no gaps. A regular hexagon has 6 lines of symmetry.", "The Pentagon, the headquarters of the US Department of Defense, is a regular pentagon with five equal sides."],
};

export const r2 = [
  (r) => { const [n] = r.pick(POLY); return num(`How many sides does a ${nameOf(n)} have?`, n, `${n}`, "Think about the name.", [`A ${nameOf(n)} has ${n} sides.`]); },
  (r) => { const [n, nm_] = r.pick(POLY.slice(1)); const pool = POLY.filter((p) => p[0] !== n).map((p) => p[1]); return choice(r, `What do we call a polygon with ${n} sides?`, nm_, r.shuffle(pool).slice(0, 3), "Match the number of sides with its name.", [`A polygon with ${n} sides is called a ${nm_}.`]); },
  (r) => { const n = r.pick([5, 6, 8]), reg = r.pick([true, false]); return choice(r, `Is this ${nameOf(n)} regular or irregular? (${nm(r)} drew it.)`, reg ? "regular" : "irregular", [reg ? "irregular" : "regular", "it is not a polygon"], "Look at the sides and the angles.", [reg ? "All sides and angles look the same, so it is regular." : "The sides and angles are not all the same, so it is irregular."], { ...polyFig(n, reg) }); },
  (r) => { const n = r.pick([5, 6, 8, 10, 12].filter((x) => x <= 10)), s = r.int(3, 12); return num(`A regular ${nameOf(n)} has sides of ${s} cm. What is its perimeter in cm?`, n * s, `${n} * ${s}`, `A ${nameOf(n)} has ${n} equal sides.`, [`${n} × ${s} = ${n * s}.`, `The perimeter is ${n * s} cm.`], { unit: "cm" }); },
  (r) => { const q = r.pick(["square", "rectangle", "parallelogram", "rhombus", "trapezium", "kite"]); return num(`How many pairs of parallel sides does a ${q} have?`, PAR[q], `${PAR[q]}`, "A pair is two sides that never meet.", [`A ${q} has ${PAR[q]} pair${PAR[q] === 1 ? "" : "s"} of parallel sides.`]); },
  (r) => { const q = r.pick([["square", 4], ["rectangle", 4], ["parallelogram", 0], ["rhombus", 0]]); return num(`How many right angles does a ${q[0]}${q[0] === "parallelogram" || q[0] === "rhombus" ? " (that is not a square or rectangle)" : ""} have?`, q[1], `${q[1]}`, "A right angle is 90°.", [`A ${q[0]} has ${q[1]} right angles.`]); },
  (r) => { const [a, b] = r.pick([[5, 5], [6, 6], [7, 7], [8, 8]]), c = a + r.int(1, 4); return choice(r, `A triangle has sides of ${a} cm, ${a} cm and ${c} cm. What type of triangle is it?`, "isosceles", ["equilateral", "scalene", "right-angled"], "Count the equal sides.", [`Two sides are ${a} cm and the third is different.`, "That is an isosceles triangle."]); },
  (r) => { const a = r.int(3, 9); return choice(r, `A triangle has three sides of ${a} cm. What type of triangle is it?`, "equilateral", ["isosceles", "scalene", "right-angled"], "How many sides are equal?", ["All 3 sides are equal.", "That is an equilateral triangle."]); },
  (r) => { const a = r.int(3, 6), b = a + r.int(1, 3), c = b + r.int(1, 3); return choice(r, `A triangle has sides of ${a} cm, ${b} cm and ${c} cm. What type of triangle is it?`, "scalene", ["equilateral", "isosceles", "right-angled"], "Are any sides equal?", ["No two sides are equal.", "That is a scalene triangle."]); },
  (r) => { const L = r.int(6, 15), W = r.int(3, L - 1); return num(`A rectangle has a perimeter of ${2 * (L + W)} cm and a length of ${L} cm. How wide is it in cm?`, W, `${W}`, "Take both lengths away from the perimeter.", [`2 × ${L} = ${2 * L}.`, `${2 * (L + W)} − ${2 * L} = ${2 * W}.`, `${2 * W} ÷ 2 = ${W}.`], { unit: "cm" }); },
  (r) => { const a = r.int(20, 70); return num(`A line splits the corner of a rectangle into ${a}° and another angle. What is the other angle in degrees?`, 90 - a, `90 - ${a}`, "The corner is a right angle, 90°.", [`90° − ${a}° = ${90 - a}°.`], { unit: "°", figure: splitAngleSvg(`${a}°`, "?"), figureAlt: `A rectangle. A line from a corner splits the right angle into ${a} degrees and an unknown angle.` }); },
  (r) => { const q = r.pick([["square", 4], ["equilateral triangle", 3], ["regular hexagon", 6], ["regular pentagon", 5], ["rectangle that is not a square", 2]]); return num(`How many lines of symmetry does ${/^[aeiou]/.test(q[0]) ? "an" : "a"} ${q[0]} have?`, q[1], `${q[1]}`, "Imagine folding the shape so the halves match.", [`The ${q[0]} has ${q[1]} lines of symmetry.`]); },
];

export const r3 = [
  (r) => { const n = r.int(5, 10), s = r.int(4, 9), p = n * s; return num(`A regular polygon has a perimeter of ${p} cm. Each side is ${s} cm. How many sides does it have?`, n, `${n}`, "Divide the perimeter by the side length.", [`${p} ÷ ${s} = ${n}.`, `It has ${n} sides (a ${nameOf(n)}).`]); },
  (r) => { const n = r.pick([5, 6, 8, 10]), s = r.int(3, 9); return num(`A regular ${nameOf(n)} has a perimeter of ${n * s} cm. How long is each side, in cm?`, s, `${s}`, `A ${nameOf(n)} has ${n} equal sides.`, [`${n * s} ÷ ${n} = ${s}.`], { unit: "cm" }); },
  (r) => { const q = r.pick(["rectangle", "rhombus", "square", "kite"]); const reg = q === "square"; return choice(r, `Is a ${q} regular or irregular?`, reg ? "regular" : "irregular", [reg ? "irregular" : "regular", "neither"], "A regular shape needs equal sides AND equal angles.", [q === "square" ? "A square has 4 equal sides and 4 equal angles." : q === "rectangle" ? "A rectangle's angles are equal but its sides are not all equal." : q === "rhombus" ? "A rhombus's sides are equal but its angles are not all equal." : "A kite has neither all sides nor all angles equal.", reg ? "So it is regular." : "So it is irregular."]); },
  (r) => { const [x] = two(r); return word(`${x} says a rhombus is a regular polygon because it has 4 equal sides. Is ${x} right? Type yes or no.`, ["no"], "What else must be equal in a regular polygon?", ["A regular polygon needs equal angles as well.", "A rhombus (that is not a square) has two pairs of unequal angles.", "So no."]); },
  (r) => { const a = r.int(4, 9), b = a + r.int(2, 6); const P = 2 * (a + b); return num(`A rectangle is ${b} cm long. Its perimeter is ${P} cm. What is its area in cm²?`, a * b, `${a * b}`, "Find the width first.", [`${P} − 2 × ${b} = ${P - 2 * b}, so the width is ${a} cm.`, `${a} × ${b} = ${a * b}.`], { unit: "cm²" }); },
  (r) => { const a = r.int(18, 70); return num(`A diagonal line from a corner of a rectangle makes an angle of ${a}° with one side. What angle does it make with the other side at that corner, in degrees?`, 90 - a, `90 - ${a}`, "The two angles fill the right angle.", [`90° − ${a}° = ${90 - a}°.`], { unit: "°" }); },
  (r) => { const a = r.int(2, 5), b = r.int(2, 5); return num(`A rectangle is made of 2 squares side by side. Each square has sides of ${a} cm. What is the perimeter of the rectangle in cm?`, 6 * a, `${6 * a}`, "The rectangle is 2 squares long and 1 square wide.", [`Length: ${a} + ${a} = ${2 * a} cm. Width: ${a} cm.`, `Perimeter: 2 × ${2 * a} + 2 × ${a} = ${6 * a}.`], { unit: "cm" }); },
  (r) => { const k = r.pick(["isosceles triangle", "equilateral triangle", "scalene triangle", "regular octagon", "rhombus"]); const n = { "isosceles triangle": 1, "equilateral triangle": 3, "scalene triangle": 0, "regular octagon": 8, rhombus: 2 }[k]; return num(`How many lines of symmetry does ${/^[aeiou]/.test(k) ? "an" : "a"} ${k} have?`, n, `${n}`, "Imagine folding it into two matching halves.", [`The ${k} has ${n} line${n === 1 ? "" : "s"} of symmetry.`]); },
  (r) => { const q = r.pick(["square", "rectangle", "rhombus", "parallelogram"]); return choice(r, `Which shape has 4 equal sides?`.replace("Which shape has 4 equal sides?", `Which of these has 4 equal sides and no right angles (when it is not a square)?`), "rhombus", ["rectangle", "trapezium", "kite"], "Equal sides, but the angles are not 90°.", ["A rhombus has 4 equal sides.", "It has no right angles unless it is a square."]); },
  (r) => { const n = r.pick([[3, "triangle"], [5, "pentagon"], [6, "hexagon"], [8, "octagon"]]); const k = r.int(2, 6); return num(`${k} ${n[1]}s are drawn. How many sides are there altogether?`, n[0] * k, `${n[0] * k}`, "Sides in one, times the number of shapes.", [`${k} × ${n[0]} = ${n[0] * k}.`]); },
  (r) => { const n = r.int(5, 10), s = r.int(3, 8), s2 = s + r.int(1, 3); return num(`A regular ${nameOf(n)} has sides of ${s} cm. A second regular ${nameOf(n)} has sides of ${s2} cm. How much longer is the perimeter of the second one, in cm?`, n * (s2 - s), `${n * (s2 - s)}`, "Find both perimeters.", [`${n} × ${s} = ${n * s}.`, `${n} × ${s2} = ${n * s2}.`, `${n * s2} − ${n * s} = ${n * (s2 - s)}.`], { unit: "cm" }); },
  (r) => { const L = r.int(9, 20), W = r.int(4, 8); return num(`A rectangular field is ${L} m long. A fence round all four sides is ${2 * (L + W)} m long. How wide is the field in metres?`, W, `${W}`, "Take away both lengths, then halve.", [`${2 * (L + W)} − ${2 * L} = ${2 * W}.`, `${2 * W} ÷ 2 = ${W}.`], { unit: "m" }); },
];

export const r4 = [
  (r) => { const n = r.pick([5, 6, 8, 10]), s = r.int(4, 14); return num(`Find the perimeter of a regular ${nameOf(n)} with sides of ${s} cm.`, n * s, `${n * s}`, "Number of sides times side length.", [`${n} × ${s} = ${n * s}.`], { unit: "cm" }); },
  (r) => { const n = r.pick([[5, 40], [6, 54], [8, 64], [10, 90]]); return num(`A regular ${nameOf(n[0])} has a perimeter of ${n[1]} cm. Find the length of one side in cm.`, n[1] / n[0], `${n[1] / n[0]}`, "Divide by the number of sides.", [`${n[1]} ÷ ${n[0]} = ${n[1] / n[0]}.`], { unit: "cm" }); },
  (r) => { const n = r.pick([5, 6, 8]), reg = r.pick([true, false]); return ch4(r, `Is this ${nameOf(n)} regular or irregular?`, reg ? "regular" : "irregular", [reg ? "irregular" : "regular", "a circle", "a quadrilateral"], "Compare the sides and angles.", [reg ? "Sides and angles are equal: regular." : "Sides and angles are not all equal: irregular."], { ...polyFig(n, reg) }); },
  (r) => { const q = r.pick(["square", "rectangle", "parallelogram", "trapezium", "rhombus"]); return ch4(r, `How many pairs of parallel sides does a ${q} have?`, String(PAR[q]), [String(PAR[q] === 0 ? 1 : PAR[q] - 1), String(PAR[q] + 1), String(PAR[q] + 2)], "Look for sides that never meet.", [`A ${q} has ${PAR[q]} pair${PAR[q] === 1 ? "" : "s"} of parallel sides.`]); },
  (r) => { const L = r.int(10, 30), W = r.int(5, 9); return num(`A rectangle's perimeter is ${2 * (L + W)} cm and its width is ${W} cm. What is its length in cm?`, L, `${L}`, "Take away both widths, then halve.", [`2 × ${W} = ${2 * W}.`, `${2 * (L + W)} − ${2 * W} = ${2 * L}.`, `${2 * L} ÷ 2 = ${L}.`], { unit: "cm" }); },
  (r) => { const a = r.int(15, 75); return ch4(r, `A line splits a rectangle's corner into ${a}° and another angle. What is the other angle?`, `${90 - a}°`, [`${a}°`, `${180 - a}°`, `${100 - a}°`], "The two angles make a right angle.", [`90° − ${a}° = ${90 - a}°.`], { figure: splitAngleSvg(`${a}°`, "?"), figureAlt: `A rectangle. A line from a corner splits the right angle into ${a} degrees and an unknown angle.` }); },
  (r) => { const x = nm(r); return word(`${x} says a rectangle that is not a square has 4 lines of symmetry. How many does it really have? Type the number.`, ["2", "two"], "Only the lines that cut the sides in half work.", ["The two lines through the middles of opposite sides are lines of symmetry.", "The diagonals are not, because the two halves do not match when folded.", "A rectangle has 2."]); },
  (r) => { const k = r.pick([["equilateral triangle", 3], ["regular pentagon", 5], ["regular hexagon", 6], ["regular octagon", 8]]); return num(`Work out the number of lines of symmetry of a ${k[0]}.`, k[1], `${k[1]}`, "A regular polygon has as many lines as sides.", [`A ${k[0]} has ${k[1]} lines of symmetry.`]); },
  (r) => { const a = r.int(2, 6); return num(`A square has sides of ${a} cm. Another shape is a rectangle made from 3 of these squares in a row. What is the rectangle's perimeter in cm?`, 8 * a, `${8 * a}`, "The rectangle is 3 squares long and 1 square wide.", [`Length ${3 * a} cm, width ${a} cm.`, `2 × ${3 * a} + 2 × ${a} = ${8 * a}.`], { unit: "cm" }); },
  (r) => { const s = r.int(4, 9); return num(`A regular octagon and a square both have sides of ${s} cm. How much longer is the perimeter of the octagon than the square, in cm?`, 4 * s, `${4 * s}`, "Octagon: 8 sides. Square: 4 sides.", [`Octagon: 8 × ${s} = ${8 * s}.`, `Square: 4 × ${s} = ${4 * s}.`, `${8 * s} − ${4 * s} = ${4 * s}.`], { unit: "cm" }); },
  (r) => { const x = nm(r), q = r.pick([["a trapezium", "2 pairs of parallel sides", "1"], ["a kite", "1 pair of parallel sides", "0"]]); return word(`${x} says ${q[0]} has ${q[1]}. How many pairs of parallel sides does ${q[0]} really have? Type the number.`, [q[2]], "Think about which sides never meet.", [`${q[0][0].toUpperCase() + q[0].slice(1)} has ${q[2]} pair${q[2] === "1" ? "" : "s"} of parallel sides.`]); },
  (r) => { const a = r.int(2, 5), b = r.int(6, 12); return num(`A rectangle is ${b} cm long and ${a} cm wide. A square has the same perimeter. How long is each side of the square, in cm?`.replace(/.*/, `A rectangle is ${2 * a} cm long and ${a} cm wide. A square has the same perimeter. How long is each side of the square, in cm?`), (3 * a) / 2, `${(3 * a) / 2}`, "Find the rectangle's perimeter, then divide by 4.", [`Perimeter = 2 × (${2 * a} + ${a}) = ${6 * a} cm.`, `${6 * a} ÷ 4 = ${(3 * a) / 2}.`], { unit: "cm" }); },
];
