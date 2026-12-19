// t23: measuring and drawing angles, angles in polygons, the family of quadrilaterals
import { num, word, choice, mc, ch4, nm, two, tbl, sep, dec, nz, R, protractorSvg } from "./g5-math-new-lib.mjs";

const protFig = (a) => ({ figure: protractorSvg(a), figureAlt: `A protractor with 0 degrees on the right-hand end of the baseline and 180 degrees on the left. An orange ray from the centre points to the ${a} degree mark.` });
const an = (n) => (n === 8 ? "an octagon" : `a ${polyName[n]}`);
const An = (n) => an(n)[0].toUpperCase() + an(n).slice(1);
const art = (n) => (n === 8 || n === 11 || n === 18 ? "an" : "a");
const polyName = { 3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 7: "heptagon", 8: "octagon", 9: "nonagon", 10: "decagon", 12: "dodecagon" };

export const topic = {
  title: "Angles in polygons and drawing shapes",
  goals: [
    "Read, estimate and draw angles with a protractor, and work out a missing angle in a triangle you want to draw",
    "Use the rule (n − 2) × 180° for the angle sum of a polygon",
    "Find each angle of a regular polygon",
    "Sort quadrilaterals into a family tree: square, rectangle, rhombus, parallelogram and kite",
  ],
  standard: "NC Y6 Maths: draw 2-D shapes using given dimensions and angles; find unknown angles in any triangles, quadrilaterals and regular polygons; compare and classify geometric shapes based on their properties; CCSS 5.G.3 and 5.G.4 (classify two-dimensional figures in a hierarchy based on properties)",
  lesson: [
    { type: "text", text: "A protractor measures angles in degrees. To measure an angle: put the centre mark of the protractor exactly on the corner (the vertex), line up the zero line with one arm of the angle, and read the number where the other arm crosses the scale. A protractor has two scales, so use the one that starts at 0 on the arm you lined up. Always estimate first. An angle smaller than 90° is acute, exactly 90° is a right angle, between 90° and 180° is obtuse, and more than 180° is reflex." },
    { type: "figure", svg: protractorSvg(65), alt: "A protractor with 0 degrees on the right-hand end of the baseline. An orange ray from the centre points between the 60 and 70 degree marks, at 65 degrees." },
    { type: "example", title: "Read the angle in the picture, then say how to draw an angle of 40°", steps: ["The baseline starts at 0 on the right, so use the scale that counts up from the right.", "The ray is halfway between the 60 and 70 ticks, so the angle is 65°. It is acute, which fits our estimate.", "To draw 40°: draw a line, put the protractor centre on one end, lining up 0 with the line.", "Mark a dot at 40 on the scale, join the dot to the end of the line with a ruler, and label the angle."] },
    { type: "example", title: "Draw a triangle with a 6 cm side, a 40° angle at one end and a 70° angle at the other", steps: ["Draw the 6 cm line with a ruler. Use a protractor to draw a 40° angle at the left end and a 70° angle at the right end.", "Extend both arms until they cross. That crossing point is the top of the triangle.", "Third angle: 180° − 40° − 70° = 70°. Check it with a protractor.", "Two angles are 70°, so the triangle is isosceles."] },
    { type: "text", text: "Now angles inside polygons. A polygon with n sides can be split into triangles by drawing lines (diagonals) from one corner to the other corners. You always get n − 2 triangles. Each triangle has angles that add up to 180°, so the angles inside an n-sided polygon add up to (n − 2) × 180°. A quadrilateral has 4 sides, so (4 − 2) × 180° = 360°. A pentagon has (5 − 2) × 180° = 540°. A hexagon has (6 − 2) × 180° = 720°." },
    { type: "table", table: { header: ["Polygon", "Sides n", "Angle sum", "Each angle if regular"], rows: [["Triangle", "3", "180°", "60°"], ["Quadrilateral", "4", "360°", "90°"], ["Pentagon", "5", "540°", "108°"], ["Hexagon", "6", "720°", "120°"], ["Octagon", "8", "1,080°", "135°"], ["Decagon", "10", "1,440°", "144°"]], caption: "The angle sum is (n − 2) × 180°. In a regular polygon all the angles are equal, so divide the sum by n." } },
    { type: "terms", terms: [{ term: "regular polygon", meaning: "A polygon with all sides equal and all angles equal." }, { term: "interior angle", meaning: "An angle inside a polygon, at one of its corners." }, { term: "diagonal", meaning: "A line joining two corners of a polygon that are not next to each other." }, { term: "protractor", meaning: "A tool for measuring and drawing angles in degrees." }] },
    { type: "example", title: "Angles in polygons", steps: ["Each angle of a regular hexagon: the sum is (6 − 2) × 180° = 720°, and 720° ÷ 6 = 120°.", "Each angle of a regular octagon: (8 − 2) × 180° = 1,080°, and 1,080° ÷ 8 = 135°.", "A pentagon has angles 100°, 110°, 120° and 90°. The sum must be 540°. The four known angles add to 420°, so the fifth is 540° − 420° = 120°.", "A polygon has angles that add up to 1,260°. (n − 2) × 180 = 1,260, so n − 2 = 7 and n = 9. It is a nonagon."] },
    { type: "text", text: "Quadrilaterals form a family tree, because shapes can belong to more than one group. A rectangle has 4 right angles and equal opposite sides. A square is a special rectangle where all four sides are equal. A rhombus has 4 equal sides (its angles need not be right angles). A parallelogram has two pairs of parallel sides. So every square is a rectangle, a rhombus and a parallelogram. Every rectangle and every rhombus is a parallelogram. But not every rectangle is a square. A kite has two pairs of equal sides next to each other." },
    { type: "example", title: "True or false?", steps: ["'Every rectangle is a parallelogram.' True: a rectangle has two pairs of parallel sides.", "'Every parallelogram is a rectangle.' False: a slanted parallelogram has no right angles.", "'Every square is a rhombus.' True: a square has four equal sides.", "To show a statement is false, you only need one example that breaks it."] },
    { type: "tip", text: "Common mistakes. (1) Reading the wrong scale on the protractor: check whether your answer is acute or obtuse using your estimate. (2) Using n × 180° instead of (n − 2) × 180°. (3) Giving the angle sum when the question asks for ONE angle of a regular polygon. (4) Thinking a square is not a rectangle. (5) Thinking 'regular' only means 'neat': it means equal sides AND equal angles." },
    { type: "text", text: "Go further: if you walk around a polygon, you turn through a full 360° altogether. In a regular polygon every turn (the exterior angle) is the same, so each turn is 360° ÷ n. The interior angle is what is left of a straight line: interior = 180° − exterior. For a regular hexagon the turn is 360° ÷ 6 = 60°, so each interior angle is 180° − 60° = 120°. This matches the table." },
    { type: "think", text: "Mali says 'a rectangle is not a square'. Ton says 'a square is a rectangle'. Who is more complete? Which extra fact would you tell Mali?" },
  ],
  practice: [
    mc("An angle of 130° is...", ["acute", "right", "obtuse", "reflex"], 2, "Compare it with 90° and 180°.", ["130° is more than 90° and less than 180°.", "That is an obtuse angle."]),
    num("Read the angle shown by the orange ray. The protractor's 0 is on the right-hand side of the baseline. Give the angle in degrees.", 70, "70", "Find which two marks the ray lies between.", ["The ray points at the 70 mark counting up from the right-hand zero.", "The angle is 70°."], protFig(70)),
    num("Now read this second protractor, again counting from the 0 on the right-hand side. What angle is the orange ray, in degrees?", 130, "130", "The ray is past the 120 mark.", ["The ray points at the 130 mark counting up from the right-hand zero.", "The angle is 130°. It is obtuse."], protFig(130)),
    num("To draw a triangle you use a 40° angle and a 70° angle at the two ends of a side. What is the third angle, in degrees?", 70, "180 - 40 - 70", "The angles of a triangle add to 180°.", ["40 + 70 = 110.", "180 − 110 = 70.", "The third angle is 70°."]),
    num("What is the sum of the angles in a quadrilateral, in degrees?", 360, "(4 - 2) * 180", "Use (n − 2) × 180°.", ["(4 − 2) × 180 = 2 × 180 = 360."]),
    num("What is the sum of the angles in a pentagon, in degrees?", 540, "(5 - 2) * 180", "A pentagon has 5 sides.", ["(5 − 2) × 180 = 3 × 180 = 540."]),
    num("What is each angle of a regular hexagon, in degrees?", 120, "(6 - 2) * 180 / 6", "Find the angle sum, then divide by 6.", ["(6 − 2) × 180 = 720.", "720 ÷ 6 = 120."]),
    num("What is each angle of a regular octagon, in degrees?", 135, "(8 - 2) * 180 / 8", "An octagon has 8 sides.", ["(8 − 2) × 180 = 1,080.", "1,080 ÷ 8 = 135."]),
    num("A pentagon has angles 100°, 110°, 120° and 90°. What is the fifth angle, in degrees?", 120, "540 - 100 - 110 - 120 - 90", "The five angles add to 540°.", ["100 + 110 + 120 + 90 = 420.", "540 − 420 = 120."]),
    num("The angles inside a polygon add up to 1,080°. How many sides does it have?", 8, "1080 / 180 + 2", "Divide by 180°, then add 2.", ["1,080 ÷ 180 = 6, so n − 2 = 6.", "n = 8."]),
    mc("Which statement about quadrilaterals is true?", ["Every square is a rectangle", "Every rectangle is a square", "Every parallelogram is a rectangle", "No rhombus is a parallelogram"], 0, "Think about which shape has more rules.", ["A square has 4 right angles and equal opposite sides, so it is a rectangle.", "A rectangle does not need equal sides, so it need not be a square."]),
    mc("A quadrilateral has 4 equal sides but its angles are not right angles. What is it?", ["Square", "Rectangle", "Rhombus", "Kite"], 2, "A square has right angles, so look for another name.", ["Four equal sides means a square or a rhombus.", "It has no right angles, so it is a rhombus."]),
    num("What is each angle of a regular decagon (10 sides), in degrees?", 144, "(10 - 2) * 180 / 10", "Find the angle sum, then divide by 10.", ["(10 − 2) × 180 = 1,440.", "1,440 ÷ 10 = 144."]),
    num("Each interior angle of a regular polygon is 150°. How many sides does it have? (Hint: each turn is 180° − 150°.)", 12, "360 / (180 - 150)", "Find the turn at each corner, then divide 360° by it.", ["The turn at each corner is 180° − 150° = 30°.", "360° ÷ 30° = 12.", "The polygon has 12 sides."]),
  ],
  check: [
    num("What is each angle of a regular pentagon, in degrees?", 108, "(5 - 2) * 180 / 5", "Angle sum is (5 − 2) × 180°.", ["(5 − 2) × 180 = 540.", "540 ÷ 5 = 108."]),
    num("A hexagon has angles 130°, 120°, 110°, 140° and 100°. What is the sixth angle, in degrees?", 120, "720 - 130 - 120 - 110 - 140 - 100", "The six angles add to 720°.", ["130 + 120 + 110 + 140 + 100 = 600.", "720 − 600 = 120."]),
  ],
  quest: "The Tile Maker's Puzzle",
  story: {
    hook: [
      { who: "Krit", text: "I want to tile the floor of our den with regular shapes and no gaps.", mood: "curious" },
      { who: "Fah", text: "Squares work. Equilateral triangles work. What about pentagons?", mood: "curious" },
      { who: "Bit", text: "I tried pentagons. There was a gap shaped like a tiny diamond.", mood: "sad" },
      { who: "Fah", text: "Why do hexagons fit together perfectly but pentagons don't?", mood: "suspense" },
    ],
    ending: [
      { who: "Fah", text: "Each hexagon angle is 120°, and three of them make 360°, a full turn. No gap!", mood: "excited" },
      { who: "Krit", text: "A pentagon's angle is 108°. Three make 324°, and four make 432°. Neither is 360°.", mood: "excited" },
      { who: "Bit", text: "So the gap was 36°. My eyes did measure it right.", mood: "calm" },
      { who: "teacher", text: "You used the angle sum rule to explain a real puzzle. Excellent reasoning!", mood: "excited" },
    ],
  },
  facts: ["Honeycomb cells are regular hexagons. Hexagons tile a flat surface with no gaps, and bees use little wax to build them.", "The sum of the angles in a triangle is 180° on a flat surface, but on a curved surface such as a globe it can be larger."],
};

const names = ["Mali", "Ton", "Fah", "Krit", "Nok", "Pim", "Ben", "Mia"];
const sidesList = [3, 4, 5, 6, 8, 9, 10, 12];
const sum = (n) => (n - 2) * 180;
const typeOf = (a) => (a < 90 ? "acute" : a === 90 ? "right" : a < 180 ? "obtuse" : "reflex");

export const r2 = [
  (r) => { const a = r.pick([20, 35, 50, 75, 90, 110, 125, 150, 170, 200, 240, 300]); return choice(r, `An angle of ${a}° is...`, typeOf(a), ["acute", "right", "obtuse", "reflex"].filter((t) => t !== typeOf(a)), "Compare it with 90°, 180° and 360°.", [`${a}° is ${typeOf(a)}.`]); },
  (r) => { const a = r.int(1, 17) * 10, w = r.pick(names); return num(`${w} lines up a protractor with 0 on the right-hand side of the baseline. What angle does the orange ray show, in degrees?`, a, `${a}`, "Find which mark the ray points at, counting up from the right-hand zero.", [`The ray points at the ${a} mark.`, `The angle is ${a}°.`], protFig(a)); },
  (r) => { const a = r.int(3, 12) * 10, b = r.int(3, 12) * 10; if (a + b >= 170) return null; return num(`A triangle has angles of ${a}° and ${b}°. What is the third angle, in degrees?`, 180 - a - b, `180 - ${a} - ${b}`, "The angles of a triangle add up to 180°.", [`${a} + ${b} = ${a + b}.`, `180 − ${a + b} = ${180 - a - b}.`]); },
  (r) => { const n = r.pick([4, 5, 6, 7, 8, 9, 10, 12]); return num(`What is the sum of the angles in ${an(n)} (${n} sides), in degrees?`, sum(n), `(${n} - 2) * 180`, "Use (n − 2) × 180°.", [`(${n} − 2) × 180 = ${n - 2} × 180 = ${sum(n)}.`]); },
  (r) => { const n = r.pick(sidesList); return num(`What is each angle of a regular ${polyName[n]}, in degrees?`, sum(n) / n, `(${n} - 2) * 180 / ${n}`, "Find the angle sum, then divide by the number of sides.", [`(${n} − 2) × 180 = ${sum(n)}.`, `${sum(n)} ÷ ${n} = ${sum(n) / n}.`]); },
  (r) => { const n = r.pick([4, 5, 6]), angs = []; let rest = sum(n); for (let i = 0; i < n - 1; i++) { const a = r.int(8, Math.floor((rest - 40 * (n - 1 - i)) / 10 > 8 ? 17 : 9)) * 10; angs.push(Math.min(a, 160)); rest -= angs[i]; } if (rest <= 20 || rest >= 175) return null; return num(`${An(n)} has angles ${angs.join("°, ")}° and one more. What is the missing angle, in degrees?`, rest, `${sum(n)} - ${angs.reduce((a, b) => a + b, 0)}`, `The angles of ${an(n)} add up to ${sum(n)}°.`, [`${angs.join(" + ")} = ${angs.reduce((a, b) => a + b, 0)}.`, `${sum(n)} − ${angs.reduce((a, b) => a + b, 0)} = ${rest}.`]); },
  (r) => { const n = r.pick([5, 6, 7, 8, 9, 10]); return num(`The angles inside a polygon add up to ${sep(sum(n))}°. How many sides does it have?`, n, `${sum(n)} / 180 + 2`, "Divide by 180°, then add 2.", [`${sep(sum(n))} ÷ 180 = ${n - 2}, so n − 2 = ${n - 2}.`, `n = ${n}.`]); },
  (r) => { const facts = [["Every square is a rectangle", true], ["Every rectangle is a square", false], ["Every square is a rhombus", true], ["Every rectangle is a parallelogram", true], ["Every parallelogram is a rectangle", false], ["Every rhombus is a square", false]]; const [t, ok] = r.pick(facts); return choice(r, `True or false? '${t}.'`, ok ? "True" : "False", [ok ? "False" : "True", "Only sometimes for squares", "You cannot tell"], "Think about the rules of each shape.", [ok ? `The statement is true because the first shape has every property of the second.` : `The statement is false: a counter-example is easy to draw.`]); },
  (r) => { const n = r.int(5, 12); return num(`Diagonals are drawn from one corner of ${art(n)} ${n}-sided polygon to every other corner it can reach. How many triangles are made?`, n - 2, `${n - 2}`, "A polygon with n sides makes n − 2 triangles.", [`${n} − 2 = ${n - 2}.`]); },
];

export const r3 = [
  (r) => { const a = r.int(1, 17) * 10, w = r.pick(names); return num(`${w} measures an angle with the protractor shown (0 on the right). Type the angle in degrees, then remember it is ${a > 90 ? "obtuse" : a === 90 ? "a right angle" : "acute"}.`, a, `${a}`, "Count up from the right-hand 0.", [`The ray points at ${a}°.`], protFig(a)); },
  (r) => { const n = r.pick([5, 6, 7, 8]), angs = []; let rest = sum(n); for (let i = 0; i < n - 1; i++) { const a = r.int(9, 16) * 10; angs.push(a); rest -= a; } if (rest <= 30 || rest >= 175) return null; const tot = angs.reduce((a, b) => a + b, 0); return num(`${An(n)} has angles of ${angs.join("°, ")}° and a missing angle. Find the missing angle, in degrees.`, rest, `${sum(n)} - ${tot}`, `The angles of ${an(n)} add up to ${sum(n)}°.`, [`${angs.join(" + ")} = ${tot}.`, `${sum(n)} − ${tot} = ${rest}.`]); },
  (r) => { const n = r.pick([5, 6, 8, 9, 10, 12]); return num(`Each angle inside a regular polygon is ${sum(n) / n}°. How many sides does it have?`, n, `${n}`, "Find the turn at each corner (180° − the angle) and divide 360° by it.", [`The turn is 180° − ${sum(n) / n}° = ${180 - sum(n) / n}°.`, `360° ÷ ${180 - sum(n) / n}° = ${n}.`]); },
  (r) => { const apex = r.pick([20, 30, 40, 50, 80, 100, 120]); return num(`An isosceles triangle has an angle of ${apex}° at the top between its two equal sides. What is each of the other two angles, in degrees?`, (180 - apex) / 2, `(180 - ${apex}) / 2`, "The other two angles are equal.", [`180 − ${apex} = ${180 - apex}.`, `${180 - apex} ÷ 2 = ${(180 - apex) / 2}.`]); },
  (r) => { const [x] = two(r), n = r.pick([5, 6, 8, 10, 12]); return num(`${x} works out each angle of a regular ${polyName[n]} as ${R(360 / n)}°, by dividing 360° by ${n}. What is the correct interior angle, in degrees?`, sum(n) / n, `(${n} - 2) * 180 / ${n}`, "360° ÷ n gives the turn at each corner, not the angle inside.", [`The interior angle is 180° minus the turn: 180° − ${R(360 / n)}° = ${sum(n) / n}°.`]); },
  (r) => { const n = r.int(6, 14); return num(`How many triangles does ${art(n)} ${n}-sided polygon split into? And what is the sum of its angles? Type the angle sum in degrees.`, sum(n), `(${n} - 2) * 180`, "Use (n − 2) × 180°.", [`${n} − 2 = ${n - 2} triangles.`, `${n - 2} × 180 = ${sum(n)}.`]); },
  (r) => { const a = r.pick([[2, 4, "a rectangle"], [1, 1, "a square"], [3, 3, "a rhombus"]]); return choice(r, "A quadrilateral has 4 equal sides and 4 right angles. What is the best name?", "Square", ["Rectangle", "Rhombus", "Kite"], "Which name has the most rules?", ["4 equal sides and 4 right angles are the rules for a square.", "A rectangle or a rhombus is also true, but square is the best name."]); },
  (r) => { const a = r.int(5, 10) * 10, b = r.int(10, 14) * 10; const c = b - 40; const d = 360 - a - b - c; if (d <= 20 || d >= 175) return null; return num(`A quadrilateral has angles ${a}°, ${b}° and ${c}°. What is the fourth angle, in degrees?`, d, `360 - ${a} - ${b} - ${c}`, "The angles of a quadrilateral add up to 360°.", [`${a} + ${b} + ${c} = ${a + b + c}.`, `360 − ${a + b + c} = ${d}.`]); },
  (r) => { const x = r.int(3, 12); const [u] = two(r); return num(`${u} says the angles of a polygon with ${x} sides add up to ${x * 180}°. What is the correct angle sum, in degrees?`, sum(x), `(${x} - 2) * 180`, "Use (n − 2) × 180°.", [`${u} forgot to subtract 2 from the number of sides.`, `(${x} − 2) × 180 = ${sum(x)}.`]); },
  (r) => { const n = r.pick([3, 4, 6]); return num(`${n === 3 ? "Equilateral triangles" : n === 4 ? "Squares" : "Regular hexagons"} meet at a point with no gaps. How many of them fit round the point?`, 360 / (sum(n) / n), `360 / ${sum(n) / n}`, "The angles round a point add to 360°.", [`Each angle is ${sum(n) / n}°.`, `360 ÷ ${sum(n) / n} = ${360 / (sum(n) / n)}.`]); },
  (r) => { const a = r.pick([5, 6, 8, 9, 10]); return num(`A regular ${polyName[a]} has ${a} equal sides. What is its angle sum, in degrees?`, sum(a), `(${a} - 2) * 180`, "Use (n − 2) × 180°.", [`(${a} − 2) × 180 = ${sum(a)}.`]); },
];

const mixed = [
  (r) => { const b = r.int(4, 14), h = r.int(3, 10); return num(`A parallelogram has a base of ${b} cm and a perpendicular height of ${h} cm. What is its area, in square centimetres?`, b * h, `${b} * ${h}`, "Base × height.", [`${b} × ${h} = ${b * h}.`], { unit: "cm²" }); },
  (r) => { const a = r.int(4, 14) * 10; return num(`Two angles on a straight line are ${a}° and x°. Find x, in degrees.`, 180 - a, `180 - ${a}`, "Angles on a straight line add to 180°.", [`180 − ${a} = ${180 - a}.`]); },
  (r) => { const a = r.int(2, 6), b = r.int(2, 9); return num(`Work out ${a * 12} ÷ 12 + ${b} × ${a}.`, a + b * a, `${a * 12} // 12 + ${b} * ${a}`, "Divide and multiply first.", [`${a * 12} ÷ 12 = ${a}, and ${b} × ${a} = ${b * a}.`, `${a} + ${b * a} = ${a + b * a}.`]); },
];

export const r4 = [
  (r) => { const a = r.int(1, 17) * 10, w = r.pick(names), b = 180 - a; return num(`${w} reads the angle of the orange ray as ${b}°. The 0 of the protractor is on the right-hand side. What is the correct angle, in degrees?`, a, `${a}`, `${b}° is the reading from the wrong scale.`, [`Reading from the 0 on the right gives ${a}°.`, `${w} used the other scale: 180 − ${a} = ${b}.`], protFig(a)); },
  (r) => { const n = r.pick([5, 6, 7, 8, 9, 10, 12]); return num(`Find the sum of the angles in ${an(n)}, in degrees.`, sum(n), `(${n} - 2) * 180`, "(n − 2) × 180°.", [`(${n} − 2) × 180 = ${sum(n)}.`]); },
  (r) => { const n = r.pick(sidesList); return num(`Each angle of a regular ${polyName[n]} is ___ degrees.`, sum(n) / n, `(${n} - 2) * 180 / ${n}`, "Angle sum ÷ number of sides.", [`(${n} − 2) × 180 = ${sum(n)}.`, `${sum(n)} ÷ ${n} = ${sum(n) / n}.`]); },
  (r) => { const n = r.pick([5, 6, 8, 9, 10, 12]); return num(`Each angle inside a regular polygon is ${sum(n) / n}°. How many sides does it have?`, n, `${n}`, "Find the turn at each corner first.", [`Turn = 180° − ${sum(n) / n}° = ${180 - sum(n) / n}°.`, `360° ÷ ${180 - sum(n) / n}° = ${n}.`]); },
  (r) => { const n = r.pick([5, 6, 7, 8]), angs = []; let rest = sum(n); for (let i = 0; i < n - 1; i++) { const a = r.int(9, 16) * 10; angs.push(a); rest -= a; } if (rest <= 30 || rest >= 175) return null; return num(`The angles of ${an(n)} are ${angs.join("°, ")}° and x°. Find x.`, rest, `${sum(n)} - ${angs.reduce((a, b) => a + b, 0)}`, `The angles add up to ${sum(n)}°.`, [`${angs.join(" + ")} = ${angs.reduce((a, b) => a + b, 0)}.`, `${sum(n)} − ${angs.reduce((a, b) => a + b, 0)} = ${rest}.`]); },
  (r) => { const a = r.pick(["Every square is a rhombus", "Every rectangle is a parallelogram", "Every square is a rectangle"]); const wrong = ["Every parallelogram is a rectangle", "Every rhombus is a square", "Every rectangle is a square"]; return ch4(r, "Which of these statements is true?", a, wrong, "A statement is false if you can draw one shape that breaks it.", ["The true statement says a more special shape belongs to a more general group.", `${a} is true.`]); },
  (r) => { const apex = r.pick([20, 30, 40, 50, 80, 100]); return num(`An isosceles triangle has a top angle of ${apex}°. What is each base angle, in degrees?`, (180 - apex) / 2, `(180 - ${apex}) / 2`, "The two base angles are equal.", [`180 − ${apex} = ${180 - apex}.`, `${180 - apex} ÷ 2 = ${(180 - apex) / 2}.`]); },
  (r) => { const a = r.pick([110, 120, 130, 140, 150]); const [x] = two(r); return ch4(r, `${x} measures an angle with a protractor and gets ${a}° but the angle is clearly acute. What did ${x} probably do?`, "Read the wrong scale", ["Used the right scale but measured twice", "Forgot to put the centre on the vertex", "Measured the longer arm"], "An acute angle is smaller than 90°.", [`Acute angles are less than 90°, so ${a}° is the wrong scale.`, `The other scale gives ${180 - a}°.`]); },
  (r) => { const n = r.pick([5, 6, 8, 9, 10, 12]); return num(`Joining the centre of a regular ${polyName[n]} to its corners makes ${n} equal triangles. What is the angle at the centre in each triangle, in degrees?`, 360 / n, `360 / ${n}`, "The angles round the centre make a full turn of 360°.", [`360 ÷ ${n} = ${360 / n}.`]); },
  mixed[0], mixed[1], mixed[2],
  (r) => { const n = r.pick([5, 6, 8]); return choice(r, `Which of these is NOT a possible angle sum of a polygon?`, "500°", ["360°", "540°", "720°"], "Angle sums are (n − 2) × 180°, so they are multiples of 180°.", ["Each angle sum is a multiple of 180°: 360, 540 and 720 are all multiples of 180.", "500 is not a multiple of 180."]); },
];
