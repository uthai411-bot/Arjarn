// Verifies every Botopia level before it can ship.
// Run:  npm run verify:botopia
//
// Every level:
//   - map data is sane: rows the same width, objects on land (build spots on water), exactly one
//     Nano / flag / player, nothing stacked on a tree, Lost Gear reachable by the avatar's jump
//   - the stored par is the true optimum (breadth-first search over every program the palette
//     allows) and an empty program does not win
//   - every palette block is offered for a reason: Jump is needed wherever it is offered first
//   - Debug levels: the starter program fails, and changing ONE block of it wins
//   - Boss: no program wins before the bridge is built, building it makes a win possible, and
//     there is enough ore to mine
//   - text: 3 hints, an AI card with a valid answer, English only (EP mode)
import { ISLAND1, parseLevel } from "../src/lib/botopia/levels.ts";
import { heightAt, runBot, shortestProgram } from "../src/lib/botopia/sim.ts";

let problems = 0;
const fail = (lv, msg) => {
  problems++;
  console.log(`  ✗ L${lv.n} ${lv.title}: ${msg}`);
};
const none = () => ({ placed: new Set(), mined: new Set() });

for (const lv of ISLAND1) {
  const p = parseLevel(lv);
  const before = problems;

  // --- map sanity
  if (lv.objects.length !== lv.heights.length) fail(lv, "objects and heights have different row counts");
  for (const rows of [lv.heights, lv.objects])
    rows.forEach((r, z) => r.length !== p.w && fail(lv, `row ${z} is ${r.length} wide, expected ${p.w}`));
  const count = (chars) => lv.objects.join("").split("").filter((c) => chars.includes(c)).length;
  if (count("NESW") !== 1) fail(lv, "needs exactly one Nano");
  if (count("F") !== 1) fail(lv, "needs exactly one flag");
  if (count("P") !== 1) fail(lv, "needs exactly one player start");
  lv.objects.forEach((r, z) =>
    [...r].forEach((c, x) => {
      const land = p.h[z][x] > 0;
      if (c === "B" && land) fail(lv, `build spot at ${x},${z} must be on water`);
      if (c !== "." && c !== "B" && !land) fail(lv, `'${c}' at ${x},${z} is on water`);
    }),
  );
  if (p.lost) {
    const lh = p.h[p.lost.z][p.lost.x];
    const near = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].some(([dx, dz]) => {
      const x = p.lost.x + dx,
        z = p.lost.z + dz;
      return x >= 0 && z >= 0 && x < p.w && z < p.d && p.h[z][x] >= lh - 1 && p.h[z][x] > 0;
    });
    if (!near) fail(lv, "Lost Gear pillar can't be reached with one jump from a neighbour");
  }

  // --- solvability and par
  const ch = none();
  if (p.build.length) for (const b of p.build) ch.placed.add(`${b.x},${b.z}`);
  const best = shortestProgram(p, ch, lv.palette);
  if (!best) fail(lv, "no program solves this level");
  else if (best.length !== lv.par) fail(lv, `par is ${lv.par} but the shortest solution has ${best.length} blocks (${best.join(" ")})`);
  else {
    const r = runBot(p, best, ch);
    if (!r.win) fail(lv, "BFS solution does not win in runBot");
  }
  if (runBot(p, [], ch).win) fail(lv, "empty program wins");

  // --- Jump must be needed on the level that first offers it
  const firstJ = ISLAND1.find((l) => l.palette.includes("J"));
  if (firstJ === lv && shortestProgram(p, ch, lv.palette.filter((c) => c !== "J")))
    fail(lv, "introduces Jump but can be solved without it");

  // --- debug level
  if (lv.tag === "Debug") {
    if (!lv.starter) fail(lv, "debug level without a starter program");
    else {
      if (runBot(p, lv.starter, ch).win) fail(lv, "starter program already wins");
      let oneFix = false;
      lv.starter.forEach((_, i) =>
        lv.palette.forEach((c) => {
          const t = [...lv.starter];
          t[i] = c;
          if (runBot(p, t, ch).win) oneFix = true;
        }),
      );
      if (!oneFix) fail(lv, "no single-block change fixes the starter program");
    }
  }

  // --- boss: building is required
  if (lv.tag === "Boss") {
    if (!p.build.length) fail(lv, "boss has no build spots");
    if (shortestProgram(p, none(), lv.palette)) fail(lv, "boss can be solved without building the bridge");
    if (p.ore.length < p.build.length) fail(lv, "not enough ore to build every spot");
    for (const b of p.build) if (heightAt(p, ch, b.x, b.z) !== lv.buildHeight) fail(lv, "build height mismatch");
  }

  // --- text
  if (lv.hints.length !== 3) fail(lv, "needs exactly 3 hints");
  if (!(lv.ai.answer >= 0 && lv.ai.answer < lv.ai.options.length)) fail(lv, "AI card answer out of range");
  const text = JSON.stringify([lv.title, lv.mission, lv.learn, lv.hints, lv.ai]);
  if (/[฀-๿]/.test(text)) fail(lv, "EP mode: text must be English only");

  if (problems === before) console.log(`  ✓ L${lv.n} ${lv.title} — par ${lv.par} (${best?.join(" ")})`);
}

if (ISLAND1.length !== 5) fail({ n: 0, title: "island" }, "Island 1 needs 5 levels");
if (ISLAND1[4].tag !== "Boss") fail({ n: 5, title: "island" }, "the boss must be the last level");

console.log(problems ? `\n${problems} problem(s)` : "\nAll Botopia levels verified.");
process.exit(problems ? 1 : 0);
