// t29: angles in parallel lines and polygons
import { num, word, mc, ch4, nm, two, R, S, TXT, once } from "./g6-math-new-lib.mjs";

const parFig = S(240, 150, `<line x1="15" y1="40" x2="225" y2="40" stroke="#234" stroke-width="2.5"/><line x1="15" y1="110" x2="225" y2="110" stroke="#234" stroke-width="2.5"/><line x1="60" y1="140" x2="150" y2="10" stroke="#e0701b" stroke-width="2.5"/><path d="M95 40 l12 0" stroke="none"/>${TXT(14, 30, ">", 'text-anchor="start" font-size="14"')}${TXT(14, 100, ">", 'text-anchor="start" font-size="14"')}${TXT(135, 33, "a", 'font-weight="bold" fill="#1d6fb8"')}${TXT(112, 58, "b", 'font-weight="bold" fill="#1d6fb8"')}${TXT(110, 128, "c", 'font-weight="bold" fill="#1d6fb8"')}${TXT(87, 103, "d", 'font-weight="bold" fill="#1d6fb8"')}`);
const sumFig = S(220, 130, `<polygon points="30,110 190,110 150,20 70,20" fill="#e8f1fb" stroke="#234" stroke-width="2.5"/><line x1="30" y1="110" x2="150" y2="20" stroke="#e0701b" stroke-width="2" stroke-dasharray="5 3"/>${TXT(110, 70, "2 triangles", 'font-size="12"')}`);
const polyName = { 3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 8: "octagon", 9: "nonagon", 10: "decagon", 12: "dodecagon" };
const sides = [5, 6, 8, 9, 10, 12];
const nm2 = [3, 4, 5, 6, 8, 9, 10, 12];

export const topic = {
  title: "Angles in parallel lines and polygons",
  goals: [
    "Use corresponding, alternate and co-interior angles in parallel lines",
    "Find the sum of the interior angles of any polygon using (n − 2) × 180°",
    "Find exterior angles and the interior and exterior angles of regular polygons",
    "Explain each step of an angle calculation using angle facts",
  ],
  standard: "NC KS3 Maths: understand and use the relationship between parallel lines and alternate and corresponding angles; derive and use the sum of angles in a triangle and quadrilateral and the interior and exterior angles of polygons; CCSS 8.G.5 preview",
  lesson: [
    { type: "text", text: "Two lines are **parallel** when they always stay the same distance apart and never meet. We mark them with matching arrows. A line that crosses them is called a **transversal**, and it makes eight angles, but there are only two different sizes: every angle is either one size, or **180° minus** that size. Knowing which angles are equal is a powerful tool for finding missing angles." },
    { type: "figure", svg: parFig, alt: "Two horizontal parallel lines marked with arrows, crossed by a slanted transversal. Angles a and b sit at the top line, and c and d at the bottom line." },
    { type: "terms", terms: [{ term: "parallel lines", meaning: "Lines that never meet and stay the same distance apart; marked with matching arrows." }, { term: "transversal", meaning: "A line that crosses two or more other lines." }, { term: "corresponding angles", meaning: "Angles in matching positions at each crossing; they are equal. They make an F shape." }, { term: "alternate angles", meaning: "Angles on opposite sides of the transversal between the parallel lines; they are equal. They make a Z shape." }, { term: "co-interior angles", meaning: "Angles between the parallel lines on the same side of the transversal; they add up to 180°. They make a C or U shape." }, { term: "exterior angle", meaning: "The angle between one side of a polygon and the extension of the next side." }] },
    { type: "text", text: "Three rules for parallel lines. **Corresponding angles** (F shape) are equal. **Alternate angles** (Z shape) are equal. **Co-interior angles** (C or U shape) add up to **180°**. You also know that angles on a straight line add up to 180° and **vertically opposite angles** (made by two crossing lines) are equal." },
    { type: "example", title: "Two parallel lines are crossed by a transversal. One angle on the top line is 65°. Find the alternate angle, the corresponding angle, and the co-interior angle.", steps: ["Alternate angle (Z shape): equal to 65°.", "Corresponding angle (F shape): equal to 65°.", "Co-interior angle (C shape): 180° − 65° = 115°.", "Always write the reason beside each answer, such as 'alternate angles are equal'."] },
    { type: "text", text: "**Polygons.** A polygon is a closed shape with straight sides. The angles inside it are the **interior angles**. Choose one corner and draw lines to the other corners to cut the polygon into triangles. A quadrilateral makes 2 triangles, a pentagon 3, a hexagon 4. In general, an n-sided polygon makes **n − 2** triangles, and each triangle has angles adding up to 180°. So the **sum of the interior angles = (n − 2) × 180°**." },
    { type: "figure", svg: sumFig, alt: "A four-sided shape split into two triangles by a dashed diagonal from one corner to the opposite corner." },
    { type: "example", title: "Find the angle sum of a hexagon. Then find the interior angle of a regular hexagon, and the interior angle of a regular octagon.", steps: ["Hexagon: n = 6, so (6 − 2) × 180 = 4 × 180 = 720°.", "A regular hexagon has 6 equal angles: 720 ÷ 6 = 120° each.", "Octagon: n = 8, so (8 − 2) × 180 = 6 × 180 = 1080°.", "A regular octagon: 1080 ÷ 8 = 135° each."] },
    { type: "text", text: "**Exterior angles.** If you walk round a polygon and turn at each corner, the turns are the exterior angles, and together they make one complete turn: the exterior angles of any polygon always add up to **360°**. At each corner, interior + exterior = 180° (they lie on a straight line). For a **regular** polygon with n sides, each exterior angle is **360° ÷ n**, and each interior angle is **180° − exterior**." },
    { type: "example", title: "A regular polygon has an exterior angle of 40°. How many sides does it have, and what is each interior angle? Also: a pentagon has four angles of 100°, 110°, 120° and 90°. Find the fifth.", steps: ["Number of sides: 360 ÷ 40 = 9, so it is a nonagon.", "Interior angle: 180 − 40 = 140°.", "Pentagon angle sum: (5 − 2) × 180 = 540°.", "Four known angles: 100 + 110 + 120 + 90 = 420. The fifth is 540 − 420 = 120°."] },
    { type: "tip", text: "Common mistakes. (1) Mixing up alternate (equal) and co-interior (add to 180°) angles: look for the Z and the C. (2) Using n × 180 instead of (n − 2) × 180. (3) Dividing 360 by the interior angle: 360° is split between exterior angles, not interior. (4) Giving an answer without a reason. (5) Using the angle rules on lines that are not marked as parallel: you cannot assume it from a drawing." },
    { type: "text", text: "Go further: the angle rules let you prove facts. For example, in a triangle, draw a line through one corner parallel to the opposite side. The alternate angles show that the three angles of the triangle make a straight line, 180°. The same ideas explain why floor tiles of regular hexagons fit together: three 120° corners make 360° at a point. Regular pentagons cannot tile, because 108° does not divide 360° exactly." },
    { type: "think", text: "Why can squares, equilateral triangles and regular hexagons tile a floor with no gaps, but regular pentagons cannot? Use interior angles to explain." },
  ],
  practice: [
    num("Two parallel lines are crossed by a transversal. An angle on the top line is 65°. What is the size of the alternate angle on the bottom line, in degrees?", 65, "65", "Alternate angles (Z shape) are equal.", ["Alternate angles between parallel lines are equal.", "The angle is 65°."], { unit: "°" }),
    num("In the same diagram the corresponding angle to 65° is how many degrees?", 65, "65", "Corresponding angles (F shape) are equal.", ["Corresponding angles are equal.", "65°."], { unit: "°" }),
    num("Two parallel lines are crossed by a transversal. A co-interior angle is 115°. What is the other co-interior angle, in degrees?", 65, "180 - 115", "Co-interior angles add up to 180°.", ["180 − 115 = 65.", "The other angle is 65°."], { unit: "°" }),
    num("Two straight lines cross. One angle is 50°. What is the vertically opposite angle, in degrees?", 50, "50", "Vertically opposite angles are equal.", ["Vertically opposite angles are equal.", "50°."], { unit: "°" }),
    num("What is the sum of the interior angles of a quadrilateral, in degrees?", 360, "(4 - 2) * 180", "Use (n − 2) × 180.", ["(4 − 2) × 180 = 2 × 180.", "360°."], { unit: "°" }),
    num("What is the sum of the interior angles of a pentagon, in degrees?", 540, "(5 - 2) * 180", "(n − 2) × 180.", ["(5 − 2) × 180 = 3 × 180.", "540°."], { unit: "°" }),
    num("What is the sum of the interior angles of a hexagon, in degrees?", 720, "(6 - 2) * 180", "(n − 2) × 180.", ["4 × 180 = 720°."], { unit: "°" }),
    num("What is each interior angle of a regular hexagon, in degrees?", 120, "(6 - 2) * 180 / 6", "Angle sum ÷ number of sides.", ["Angle sum = 720°.", "720 ÷ 6 = 120°."], { unit: "°" }),
    num("What is the sum of the exterior angles of any polygon, in degrees?", 360, "360", "You make one complete turn walking round it.", ["Exterior angles always add to one full turn.", "360°."], { unit: "°" }),
    num("Find one exterior angle of a regular pentagon, in degrees.", 72, "360 / 5", "360 ÷ number of sides.", ["360 ÷ 5 = 72°."], { unit: "°" }),
    num("An exterior angle of a regular polygon is 40°. How many sides does the polygon have?", 9, "360 / 40", "Number of sides = 360 ÷ exterior angle.", ["360 ÷ 40 = 9.", "It has 9 sides."]),
    num("A regular octagon has 8 equal interior angles. Find one interior angle, in degrees.", 135, "(8 - 2) * 180 / 8", "Find the sum, then divide by 8.", ["Sum = 6 × 180 = 1080.", "1080 ÷ 8 = 135°."], { unit: "°" }),
    num("A pentagon has four angles of 100°, 110°, 120° and 90°. What is the fifth angle, in degrees?", 120, "540 - (100 + 110 + 120 + 90)", "A pentagon's angles total 540°.", ["Known total = 420.", "540 − 420 = 120°."], { unit: "°" }),
  ],
  check: [
    num("Find the sum of the interior angles of a nonagon (9 sides), in degrees.", 1260, "(9 - 2) * 180", "(n − 2) × 180.", ["7 × 180 = 1260°."], { unit: "°" }),
    num("The exterior angle of a regular polygon is 36°. How many sides does it have?", 10, "360 / 36", "360 ÷ exterior angle.", ["360 ÷ 36 = 10 sides."]),
  ],
  quest: "The Tile Floor Mystery",
  story: {
    hook: [
      { who: "Ton", text: "The old temple floor is covered in tiles with no gaps. Some tiles are hexagons.", mood: "curious" },
      { who: "Kaew", text: "Squawk! Make them pentagons! Pentagons are prettier!", mood: "excited" },
      { who: "Mali", text: "Hmm. A regular hexagon has 120° corners. What would happen with pentagons?", mood: "suspense" },
    ],
    ending: [
      { who: "Mali", text: "Hexagon: 3 × 120° = 360°, a perfect fit. Pentagon: 108° does not divide 360°.", mood: "excited" },
      { who: "Ton", text: "So pentagons leave gaps. The builders were clever!", mood: "calm" },
      { who: "teacher", text: "You used interior angles to explain a pattern. That is real geometry.", mood: "excited" },
    ],
  },
  facts: ["Honeycomb cells are regular hexagons, so they tile with no gaps.", "A regular polygon with 360 sides looks almost like a circle, because each exterior angle is only 1°."],
};

export const r2 = [
  (r) => { const a = r.pick([35, 48, 52, 65, 72, 110, 125]); return num(`Two parallel lines are crossed by a transversal. One angle is ${a}°. What is the size of its alternate angle, in degrees?`, a, String(a), "Alternate angles (Z shape) are equal.", [`Alternate angles are equal, so ${a}°.`], { unit: "°" }); },
  (r) => { const a = r.pick([35, 48, 52, 65, 72, 110, 125]); return num(`Two parallel lines are crossed by a transversal. One angle is ${a}°. What is the size of its co-interior angle, in degrees?`, 180 - a, `180 - ${a}`, "Co-interior angles add up to 180°.", [`180 − ${a} = ${180 - a}°.`], { unit: "°" }); },
  (r) => { const a = r.pick([35, 48, 52, 65, 72, 110, 125]); return num(`Two parallel lines are crossed by a transversal. One angle is ${a}°. What is the size of its corresponding angle, in degrees?`, a, String(a), "Corresponding angles (F shape) are equal.", [`Corresponding angles are equal, so ${a}°.`], { unit: "°" }); },
  (r) => { const a = r.int(20, 160); return num(`Two straight lines cross. One angle is ${a}°. What is the vertically opposite angle, in degrees?`, a, String(a), "Vertically opposite angles are equal.", [`Vertically opposite angles are equal, so ${a}°.`], { unit: "°" }); },
  (r) => { const a = r.int(40, 140); return num(`Angles on a straight line add up to 180°. One angle is ${a}°. What is the other, in degrees?`, 180 - a, `180 - ${a}`, "Take it away from 180.", [`180 − ${a} = ${180 - a}°.`], { unit: "°" }); },
  (r) => { const n = r.pick(nm2); return num(`Find the sum of the interior angles of a ${polyName[n]} (${n} sides), in degrees.`, (n - 2) * 180, `(${n} - 2) * 180`, "(n − 2) × 180.", [`(${n} − 2) × 180 = ${n - 2} × 180 = ${(n - 2) * 180}°.`], { unit: "°" }); },
  (r) => { const n = r.pick(sides); return num(`Find one interior angle of a regular ${polyName[n]}, in degrees.`, (n - 2) * 180 / n, `(${n} - 2) * 180 / ${n}`, "Angle sum ÷ number of sides.", [`Sum = ${(n - 2) * 180}.`, `${(n - 2) * 180} ÷ ${n} = ${(n - 2) * 180 / n}°.`], { unit: "°" }); },
  (r) => { const n = r.pick([5, 6, 8, 9, 10, 12, 18, 20]); return num(`Find one exterior angle of a regular polygon with ${n} sides, in degrees.`, 360 / n, `360 / ${n}`, "360 ÷ number of sides.", [`360 ÷ ${n} = ${360 / n}°.`], { unit: "°" }); },
  (r) => { const e = r.pick([30, 36, 45, 60, 72, 24, 20, 18]); return num(`Each exterior angle of a regular polygon is ${e}°. How many sides does it have?`, 360 / e, `360 / ${e}`, "Sides = 360 ÷ exterior angle.", [`360 ÷ ${e} = ${360 / e}.`]); },
  (r) => { const e = r.pick([30, 36, 45, 60, 72, 40]); return num(`Each exterior angle of a regular polygon is ${e}°. What is each interior angle, in degrees?`, 180 - e, `180 - ${e}`, "Interior + exterior = 180° on a straight line.", [`180 − ${e} = ${180 - e}°.`], { unit: "°" }); },
  (r) => { const k = r.pick([4, 5]), vals = []; let tot = (k - 2) * 180, left = tot; const n = k; for (let i = 0; i < n - 1; i++) { const v = i === n - 2 ? r.int(70, 120) : r.int(80, 130); vals.push(v); left -= v; } if (left < 40 || left > 170) return null; return num(`A ${polyName[n]} has angles ${vals.join("°, ")}° and one more. What is the missing angle, in degrees?`, left, `${tot} - (${vals.join(" + ")})`, `A ${polyName[n]}'s angles total ${tot}°.`, [`Known angles add to ${tot - left}.`, `${tot} − ${tot - left} = ${left}°.`], { unit: "°" }); },
  (r) => { const a = r.int(60, 100), b = r.int(60, 100); return num(`A quadrilateral has angles ${a}°, ${b}° and 90°. What is the fourth angle, in degrees?`, 360 - a - b - 90, `360 - ${a} - ${b} - 90`, "A quadrilateral's angles add up to 360°.", [`${a} + ${b} + 90 = ${a + b + 90}.`, `360 − ${a + b + 90} = ${360 - a - b - 90}°.`], { unit: "°" }); },
  (r) => { const x = r.int(30, 70); return num(`In a triangle two angles are ${x}° and ${x + 20}°. What is the third angle, in degrees?`, 180 - 2 * x - 20, `180 - ${x} - ${x + 20}`, "Angles in a triangle add to 180°.", [`${x} + ${x + 20} = ${2 * x + 20}.`, `180 − ${2 * x + 20} = ${180 - 2 * x - 20}°.`], { unit: "°" }); },
];

export const r3 = [
  (r) => { const x = r.int(3, 9), k = r.int(10, 20); const a = 3 * x + k; return num(`Two parallel lines are crossed by a transversal. Alternate angles are (3x + ${k})° and ${a}°. Find x.`, x, String(x), "Alternate angles are equal, so write an equation.", [`3x + ${k} = ${a}.`, `3x = ${a - k}, so x = ${x}.`]); },
  (r) => { const x = r.int(10, 40), a = r.int(5, 30), b = r.int(5, 30); const tot = 3 * x + a + b; if (tot !== 180) { const xx = (180 - a - b) / 3; if (!Number.isInteger(xx)) return null; return num(`Two co-interior angles are (2x + ${a})° and (x + ${b})°. Find x.`, xx, String(xx), "Co-interior angles add up to 180°.", [`2x + ${a} + x + ${b} = 180.`, `3x = ${180 - a - b}, so x = ${xx}.`]); } return null; },
  (r) => { const n = r.pick([7, 9, 10, 12]); return num(`The interior angles of a polygon add up to ${(n - 2) * 180}°. How many sides has it?`, n, String(n), "Divide by 180, then add 2.", [`${(n - 2) * 180} ÷ 180 = ${n - 2}.`, `${n - 2} + 2 = ${n} sides.`]); },
  (r) => { const n = r.pick([9, 10, 12, 15, 18, 20]); return num(`A regular polygon has ${n} sides. What is the size of each interior angle, in degrees?`, 180 - 360 / n, `180 - 360 / ${n}`, "Find the exterior angle first.", [`Exterior = 360 ÷ ${n} = ${360 / n}°.`, `Interior = 180 − ${360 / n} = ${180 - 360 / n}°.`], { unit: "°" }); },
  (r) => { const i = r.pick([108, 120, 135, 140, 144, 150, 156, 160, 162]); return num(`Each interior angle of a regular polygon is ${i}°. How many sides does it have?`, 360 / (180 - i), `360 / (180 - ${i})`, "Find the exterior angle, then divide 360 by it.", [`Exterior = 180 − ${i} = ${180 - i}°.`, `360 ÷ ${180 - i} = ${360 / (180 - i)} sides.`]); },
  (r) => { const [x] = two(r), n = r.pick([5, 6, 8]); return num(`${x} says the interior angles of a ${polyName[n]} add up to ${n * 180}°. ${x} used n × 180. Find the correct angle sum, in degrees.`, (n - 2) * 180, `(${n} - 2) * 180`, "The correct rule is (n − 2) × 180.", [`(${n} − 2) × 180 = ${(n - 2) * 180}°.`], { unit: "°" }); },
  (r) => { const n = r.pick([6, 8, 10, 12]); return num(`A regular ${polyName[n]} has side length 4 cm. What is its perimeter, in cm?`, 4 * n, `4 * ${n}`, "All sides are equal.", [`${n} sides × 4 = ${4 * n} cm.`], { unit: "cm" }); },
  (r) => { const a = r.int(40, 80); return num(`An isosceles triangle has an angle of ${a}° between its two equal sides. What is each of the other two angles, in degrees?`, (180 - a) / 2, `(180 - ${a}) / 2`, "The other two angles are equal.", [`180 − ${a} = ${180 - a}.`, `${180 - a} ÷ 2 = ${(180 - a) / 2}°.`], { unit: "°" }); },
  (r) => { const [ms, x] = r.pick([[[1, 2, 3, 4], 36], [[1, 2, 3, 3], 40], [[1, 1, 2, 4], 45], [[2, 3, 3, 4], 30], [[1, 2, 2, 3], 45]]); return num(`The angles of a quadrilateral are ${ms.map((q) => (q === 1 ? "x" : q + "x")).join("°, ")}°. Find x, in degrees.`, x, String(x), "The angles add up to 360°.", [`${ms.join("x + ")}x = ${ms.reduce((p, q) => p + q, 0)}x = 360.`, `x = ${x}.`], { unit: "°" }); },
  (r) => { const e = r.pick([40, 45, 60, 72]); return num(`A regular polygon has exterior angle ${e}°. What is the sum of its interior angles, in degrees?`, (360 / e - 2) * 180, `(360 / ${e} - 2) * 180`, "Find the number of sides first.", [`Sides = 360 ÷ ${e} = ${360 / e}.`, `Sum = (${360 / e} − 2) × 180 = ${(360 / e - 2) * 180}°.`], { unit: "°" }); },
  (r) => { const n = r.pick([6, 8, 9, 10, 12]); return num(`How many triangles can a ${polyName[n]} be cut into by drawing lines from one corner to the others?`, n - 2, `${n} - 2`, "It is n − 2.", [`${n} − 2 = ${n - 2} triangles.`]); },
  (r) => { const a = r.int(50, 120); return num(`Two parallel lines are crossed by a transversal. One angle is ${a}°. Find the sum of that angle and its co-interior angle, in degrees.`, 180, "180", "Co-interior angles add to 180°.", ["Co-interior angles are supplementary: 180°."], { unit: "°" }); },
];

export const r4 = [
  (r) => { const n = r.pick([5, 6, 8, 10]); return ch4(r, `Which is the sum of the interior angles of ${n === 8 ? "an" : "a"} ${polyName[n]}?`, `${(n - 2) * 180}°`, [`${n * 180}°`, `${(n - 1) * 180}°`, `${(n - 2) * 90}°`], "Use (n − 2) × 180.", [`(${n} − 2) × 180 = ${(n - 2) * 180}°.`]); },
  (r) => { const a = r.pick([48, 65, 72, 115]); return ch4(r, `Two parallel lines are crossed by a transversal. One angle is ${a}°. Which describes its co-interior angle?`, `${180 - a}°, because co-interior angles add up to 180°`, [`${a}°, because co-interior angles are equal`, `${180 - a}°, because co-interior angles are equal`, `${a}°, because they are alternate angles`], "Check the size and the reason.", [`Co-interior angles add up to 180°.`, `180 − ${a} = ${180 - a}°.`]); },
  (r) => { const n = r.pick([6, 8, 9, 10, 12, 15, 18]); return num(`Show your working: find one interior angle of a regular polygon with ${n} sides, in degrees.`, 180 - 360 / n, `180 - 360 / ${n}`, "Exterior angle first.", [`Exterior = 360 ÷ ${n} = ${360 / n}.`, `Interior = ${180 - 360 / n}°.`], { unit: "°" }); },
  (r) => { const e = r.pick([30, 36, 40, 45, 60]); return num(`A regular polygon has exterior angle ${e}°. How many sides does it have?`, 360 / e, `360 / ${e}`, "Sides = 360 ÷ exterior.", [`360 ÷ ${e} = ${360 / e}.`]); },
  (r) => { const [x] = two(r), n = r.pick([5, 6, 8, 9]); return num(`${x} says each exterior angle of a regular ${polyName[n]} is ${(n - 2) * 180 / n}°, which is its interior angle. What is the correct exterior angle, in degrees?`, 360 / n, `360 / ${n}`, "Exterior angle = 360 ÷ number of sides, or 180 − interior.", [`180 − ${(n - 2) * 180 / n} = ${360 / n}, or 360 ÷ ${n} = ${360 / n}°.`], { unit: "°" }); },
  (r) => { const a = r.int(60, 110), b = r.int(70, 120), c = r.int(80, 130); const t = 540 - a - b - c; if (t < 80 || t > 200) return null; return num(`A pentagon has angles ${a}°, ${b}° and ${c}°, and the other two angles are equal. What is each of them, in degrees?`, t / 2, `(540 - ${a} - ${b} - ${c}) / 2`, "Subtract from 540°, then halve.", [`540 − ${a + b + c} = ${t}.`, `${t} ÷ 2 = ${t / 2}°.`], { unit: "°" }); },
  (r) => { const x = r.int(4, 12), k = r.int(5, 25); const a = 4 * x + k, b = 180 - a; return num(`Two co-interior angles are (4x + ${k})° and ${b}°. Find x.`, x, String(x), "They add up to 180°.", [`4x + ${k} + ${b} = 180.`, `4x = ${180 - b - k}, so x = ${x}.`]); },
  (r) => { const n = r.pick([8, 10, 12]); return num(`A regular ${polyName[n]} has an interior angle of ${(n - 2) * 180 / n}°. How many degrees do all of its exterior angles add up to?`, 360, "360", "Exterior angles of any polygon total the same amount.", ["The exterior angles of every polygon add up to 360°."], { unit: "°" }); },
  (r) => { const a = r.pick([35, 42, 57, 64]); return num(`In a diagram, two parallel lines are crossed by a transversal, with an angle of ${a}° on the top line. A triangle sits below with that alternate angle and a right angle. What is the third angle of the triangle, in degrees?`, 90 - a, `180 - 90 - ${a}`, "The alternate angle is equal; then use the triangle sum.", [`Alternate angle = ${a}°.`, `180 − 90 − ${a} = ${90 - a}°.`], { unit: "°" }); },
  (r) => { const n = r.pick([6, 8, 9, 10, 12]); return ch4(r, `Which statement about a regular ${polyName[n]} is true?`, `Each exterior angle is ${360 / n}°`, [`Each exterior angle is ${(n - 2) * 180 / n}°`, `Its exterior angles add to ${(n - 2) * 180}°`, `Its interior angles add to 360°`], "Think about the full turn.", [`360 ÷ ${n} = ${360 / n}°.`]); },
];
r4[0] = once(r4[0]);

export const _trim = (topic.lesson = topic.lesson.filter((b) => !(b.type === "text" && /^Go further/.test(b.text))));
