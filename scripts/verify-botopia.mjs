// Verifies every Botopia level before it can ship.
// Run:  npm run verify:botopia            (all islands)
//       npm run verify:botopia -- 3        (only island 3)
//
// Islands
//   - an island with no levels yet is "Coming soon" (islands 21-36 start empty): it is skipped with a note
//   - any other island needs exactly 5 levels tagged Tutorial, Practice, Twist, Debug, Boss
// Every level
//   - map: rows the same width, exactly one player start, objects on land (build spots on water),
//     Lost Gear reachable with one avatar jump, text English only (EP mode), 3 hints, a valid AI card
// Code levels (blocks or Python)
//   - the reference solution parses, uses only the palette / sensors on offer, wins on EVERY test
//     map, and its block count equals par; an empty program does not win
//   - levels that offer loops: no flat program (no loops) fits in par, so the par star needs loops
//   - levels with extra test maps: the maps really differ, and the solution's path is not the same
//     flat program on all of them (sensors are needed)
//   - Debug levels: the starter program fails; Boss levels with build spots need the bridge
// Worlds 2+ levels (typed Python with variables, islands 9 and up)
//   - the solution wins on every map (finishing ON the flag and printing exactly the expected lines),
//     its line count equals par, and an empty program does not win
//   - maps with expected output print different answers (a typed-in answer can't pass), maps with
//     data variables give different data, and a program that only prints map 1's answer fails
//   - Debug starters fail; every "mustFail" program (the simpler idea the level teaches past) fails
// Lab levels
//   - the reference solution reaches the target (and the bonus-star limit); the starter does not
// My Blocks (the child's own functions, with up to 2 number inputs)
//   - Python with inputs round-trips; every World 1 solution prints back to the same program
//   - inputs reach Repeat and nested calls in the simulator; block counts and error messages;
//     block names are checked; saved blocks copy into a program (and count toward par)
// Engine extras and Test Lab (sample levels in scripts/fixtures, checks in botopia-extras-checks.ts)
//   - counter goals, parRequired (a longer mustFail must be stopped by the backpack), block mustFail,
//     oracles (the slow mustFail runs out of time), open checks; Test Lab: authored tests catch every
//     mutant with the fewest tests possible, break-mode counterexamples really break the claim
//   - broken copies of every sample level must be caught by the check aimed at them
// Power Chips
//   - every chip parses, uses no other chip, and costs less energy than building it from blocks
// Arenas (one per island)
//   - maps are valid; the solution only uses the chips / blocks / sensors on offer, fits the battery,
//     wins every round AND the Mystery Round, and uses less energy than the rival
//   - the rival's program wins every round; rounds really differ (except Arena 1, where the lesson
//     is that one command works on every kind of ground)
// Avatar Studio (wardrobe)
//   - every shop item has a known style id or a #rrggbb colour, every style id is in the shop, the
//     default look is valid and free, earned gear can't be bought, prices stay on the fair curve
//   - the 3D avatar draws every style differently (no silent fallback) and rebuilding a look doesn't
//     pile up meshes; old saves get the new style fields; the play-together server keeps every
//     shop look and turns junk into the default
import { ISLANDS, ALL_LEVELS, READY_COUNT } from "../src/lib/botopia/world.ts";
// Practice Arcade (generated puzzles)
//   - 150 seeds per topic per tier: every puzzle builds, passes its own generation checks
//     (checkPractice) and the island-level checks above, and the same seed gives the same puzzle
import { parseLevel } from "../src/lib/botopia/levels.ts";
import { parsePython, countBlocks, toPython, PyError } from "../src/lib/botopia/program.ts";
import { checkBlockName, makeMyBlock, loadMyBlock, addMyBlock, fitsLevel, renameInCode, MY_MOVE } from "../src/lib/botopia/myblocks.ts";
import { parsePy2, runPy2All } from "../src/lib/botopia/py2.ts";
import { heightAt, runAll, runProgram, shortestFlat, noChanges } from "../src/lib/botopia/sim.ts";
import { ARENAS, arenaLevel, rivalEnergy, mysteryMap } from "../src/lib/botopia/arena.ts";
import { CHIPS, chipById, energyOf, parseWithChips, rawEnergy } from "../src/lib/botopia/chips.ts";
import { SKILLS, skillScores, growth } from "../src/lib/botopia/skills.ts";
import { starterGrid, gridToSpec, specToGrid, checkGrid, parseCustom, knownPalette, customCodeLevel, NAME_A, NAME_B } from "../src/lib/botopia/custom.ts";
import { parseTeam, runTeam, teamBlocks, teamShortest, soloReach, flatten } from "../src/lib/botopia/team.ts";
import { TEAM_LEVELS } from "../src/lib/botopia/team-levels.ts";
import { sortScore, knnScore, parseMaze, freshQ, trainQ, testQ, chatScore, wordCount } from "../src/lib/botopia/labs.ts";
import { readFileSync } from "node:fs";
import { SHOP, DEFAULT_LOOK, STYLE_LISTS, SKIN_TONES, cleanLook } from "../src/lib/botopia/looks.ts";
import { cleanPlayer } from "../src/lib/together/protocol.ts";
import { Blocky } from "../src/components/botopia/avatar.ts";
import { TOPICS, TIERS, EXPERT, practiceLevel, checkPractice, adaptTier, blankPractice } from "../src/lib/botopia/practice.ts";
// Engine extras (counter, parRequired, mustFail on blocks, oracle, open checker) and the Test Lab kind
import { extraRules, levelPy2, py2Wins } from "../src/lib/botopia/rules.ts";
import { checkCodeExtras, checkTestLab } from "./botopia-extras-checks.ts";
import { gives, litRepr, missingPartition, parseLit, runLab } from "../src/lib/botopia/testlab.ts";
import { EXTRA_FIXTURES } from "./fixtures/extras-levels.ts";

const only = Number(process.argv[2]) || 0;
let problems = 0;
const fail = (lv, msg) => {
  problems++;
  console.log(`  ✗ L${lv.n} (${lv.island}.${lv.idx}) ${lv.title}: ${msg}`);
};

function checkMap(lv, spec, label, needNano) {
  const p = parseLevel({ ...spec, buildHeight: lv.buildHeight, lineOnly: lv.lineOnly });
  if (spec.objects.length !== spec.heights.length) fail(lv, `${label}: objects and heights have different row counts`);
  for (const rows of [spec.heights, spec.objects])
    rows.forEach((r, z) => r.length !== p.w && fail(lv, `${label}: row ${z} is ${r.length} wide, expected ${p.w}`));
  const count = (chars) => spec.objects.join("").split("").filter((c) => chars.includes(c)).length;
  if (needNano) {
    if (count("NESW") !== 1) fail(lv, `${label}: needs exactly one Nano`);
    if (count("F") !== 1) fail(lv, `${label}: needs exactly one flag`);
  }
  if (count("P") > 1) fail(lv, `${label}: more than one player start`);
  spec.objects.forEach((r, z) =>
    [...r].forEach((c, x) => {
      const land = (p.h[z]?.[x] ?? 0) > 0;
      if (c === "B" && land) fail(lv, `${label}: build spot at ${x},${z} must be on water`);
      if (c !== "." && c !== "B" && !land) fail(lv, `${label}: '${c}' at ${x},${z} is on water`);
    }),
  );
  return p;
}

function lostReachable(lv, p) {
  if (!p.lost) return;
  const lh = p.h[p.lost.z][p.lost.x];
  const ok = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ].some(([dx, dz]) => {
    const x = p.lost.x + dx,
      z = p.lost.z + dz;
    return x >= 0 && z >= 0 && x < p.w && z < p.d && p.h[z][x] >= lh - 1 && p.h[z][x] > 0;
  });
  if (!ok) fail(lv, "Lost Gear pillar can't be reached with one jump from a neighbour");
}

// which palette entries a program needs
function needs(prog) {
  const pal = new Set();
  const conds = new Set();
  const walk = (list) =>
    list.forEach((b) => {
      if (b.k === "act") pal.add(b.c);
      else if (b.k === "count") pal.add("count");
      else if (b.k === "call") pal.add("fn");
      else if (b.k === "rep") {
        pal.add("rep");
        walk(b.body);
      } else if (b.k === "while") {
        pal.add(b.cond === "atFlag" && b.neg ? "until" : "while");
        if (!(b.cond === "atFlag" && b.neg)) conds.add(b.cond);
        walk(b.body);
      } else {
        pal.add(b.else ? "ifelse" : "if");
        conds.add(b.cond);
        walk(b.then);
        if (b.else) walk(b.else);
      }
    });
  walk(prog.main);
  for (const body of Object.values(prog.fns)) {
    pal.add("fn");
    walk(body);
  }
  return { pal, conds };
}

function checkPy2(lv) {
  const maps = [lv, ...(lv.tests ?? [])].map((m, i) => checkMap(lv, m, i ? `test ${i}` : "map", true));
  if (!lv.python) fail(lv, "World 2 levels must be typed Python (python: true)");
  const parse = (src, what) => {
    try {
      return parsePy2(src);
    } catch (e) {
      fail(lv, `${what} does not parse: ${e.message}`);
      return null;
    }
  };
  const prog = parse(lv.solution, "solution");
  if (!prog) return;
  if (prog.lines !== lv.par) fail(lv, `par is ${lv.par} but the solution has ${prog.lines} lines`);
  levelPy2(lv, prog).forEach((r, i) => !r.win && fail(lv, `solution fails on ${i ? `test ${i}` : "the main map"}: ${r.message} (${r.failPath})`));
  if (runPy2All(lv, parsePy2("")).some((r) => r.win)) fail(lv, "empty program wins");
  const specs = [lv, ...(lv.tests ?? [])];
  const outs = specs.map((m) => (m.out ?? []).join("\n"));
  if (outs.some((o) => o) && new Set(outs).size !== outs.length) fail(lv, "two maps expect the same printed answer, so a typed-in answer could pass");
  if (outs[0]) {
    const cheat = parse(`while not at_flag():\n    forward()\nprint(${JSON.stringify(outs[0])})`, "cheat");
    if (cheat && runPy2All(lv, cheat).every((r) => r.win)) fail(lv, "printing map 1's answer wins everywhere");
  }
  const vars = specs.map((m) => JSON.stringify(m.vars ?? {}));
  if (vars.some((v) => v !== "{}") && new Set(vars).size !== vars.length) fail(lv, "two maps give the same data variables");
  if (lv.tests?.length) {
    const sigs = new Set(specs.map((m) => m.heights.join("|") + m.objects.join("|")));
    if (sigs.size !== specs.length) fail(lv, "two test maps are identical");
  }
  if (lv.tag === "Debug" || lv.starter) {
    if (lv.tag === "Debug" && !lv.starter) fail(lv, "debug level without a starter program");
    const st = lv.starter ? parse(lv.starter, "starter") : null;
    if (st && py2Wins(lv, st)) fail(lv, "starter program already wins");
  }
  if (lv.island > 12 && !(lv.mustFail ?? []).length) fail(lv, "World 3 and later levels need a mustFail program (the simpler idea that must lose)");
  for (const [i, src] of (lv.mustFail ?? []).entries()) {
    const p = parse(src, `mustFail ${i + 1}`);
    if (p && py2Wins(lv, p)) fail(lv, `mustFail program ${i + 1} wins, so the lesson isn't needed`);
  }
  void maps;
  return `par ${lv.par} lines${lv.tests ? `, ${lv.tests.length + 1} maps` : ""}${outs[0] ? ", checks output" : ""}`;
}

function checkCode(lv) {
  for (const m of checkCodeExtras(lv)) fail(lv, m);
  if (lv.py2) return checkPy2(lv);
  const maps = [lv, ...(lv.tests ?? [])].map((m, i) => checkMap(lv, m, i ? `test ${i}` : "map", true));
  lostReachable(lv, maps[0]);
  let prog;
  try {
    prog = parsePython(lv.solution);
  } catch (e) {
    return fail(lv, `solution does not parse: ${e.message}`);
  }
  const ch = noChanges();
  for (const b of maps[0].build) ch.placed.add(`${b.x},${b.z}`);
  const blocks = countBlocks(prog);
  if (blocks !== lv.par) fail(lv, `par is ${lv.par} but the solution has ${blocks} blocks`);
  const res = runAll(lv, prog, ch);
  res.forEach((r, i) => !r.win && fail(lv, `solution fails on ${i ? `test ${i}` : "the main map"}: ${r.message} (${r.failPath})`));
  if (runAll(lv, { main: [], fns: {} }, ch).every((r) => r.win)) fail(lv, "empty program wins");

  const { pal, conds } = needs(prog);
  for (const p of pal)
    if (!lv.palette.includes(p) && !(p === "if" && lv.palette.includes("ifelse")) && !(p === "until" && lv.palette.includes("while")))
      fail(lv, `solution uses "${p}" but the palette doesn't offer it`);
  for (const c of conds) if (!(lv.conds ?? []).includes(c)) fail(lv, `solution uses sensor "${c}" but conds doesn't offer it`);
  if (lv.palette.some((p) => ["if", "ifelse", "while"].includes(p)) && !(lv.conds ?? []).length) fail(lv, "offers If/While but no sensors (conds)");

  const acts = lv.palette.filter((p) => ["F", "L", "R", "J", "M"].includes(p));
  if (lv.palette.includes("rep") && !lv.tests) {
    const flat = shortestFlat(maps[0], acts, ch, Math.min(lv.par + 1, 40));
    if (flat !== null && flat <= lv.par) fail(lv, `offers loops but a flat program of ${flat} blocks already fits par ${lv.par}`);
  }
  if (lv.tests?.length) {
    const sigs = new Set([lv, ...lv.tests].map((m) => m.heights.join("|") + m.objects.join("|")));
    if (sigs.size !== lv.tests.length + 1) fail(lv, "two test maps are identical");
    const firstFlat = res[0].steps.filter((s) => s.event !== "win").map((s) => s.event + s.state.dir).join(",");
    if (res.every((r) => r.steps.filter((s) => s.event !== "win").map((s) => s.event + s.state.dir).join(",") === firstFlat))
      fail(lv, "every test map takes the same moves, so sensors aren't needed");
  }
  if (lv.tag === "Debug") {
    if (!lv.starter) fail(lv, "debug level without a starter program");
    else {
      try {
        const st = parsePython(lv.starter);
        if (runAll(lv, st, ch).every((r) => r.win)) fail(lv, "starter program already wins");
      } catch (e) {
        if (!lv.python) fail(lv, `starter does not parse: ${e.message}`);
      }
    }
  }
  if (maps[0].build.length) {
    if (shortestFlat(maps[0], acts, noChanges(), 30) !== null) fail(lv, "can be solved without building the bridge");
    if (maps[0].ore.length < maps[0].build.length) fail(lv, "not enough ore to build every spot");
    for (const b of maps[0].build) if (heightAt(maps[0], ch, b.x, b.z) !== (lv.buildHeight ?? 1)) fail(lv, "build height mismatch");
  }
  if (lv.swarm && lv.tests?.some((t) => t.heights.join() !== lv.heights.join())) fail(lv, "swarm tests must share the main map's heights");
  return `par ${lv.par}${lv.tests ? `, ${lv.tests.length + 1} maps` : ""}`;
}

function checkSort(lv) {
  checkMap(lv, lv, "map", false);
  const ids = new Set(lv.baskets.map((b) => b.id));
  const feats = new Set(lv.features.map((f) => f.id));
  for (const it of lv.items) {
    if (!ids.has(it.truth)) fail(lv, `item ${it.name} has unknown basket ${it.truth}`);
    for (const f of feats) if (typeof it.f[f] !== "number") fail(lv, `item ${it.name} is missing ${f}`);
  }
  const s = sortScore(lv.items, lv.solution);
  if (s.acc < lv.target) fail(lv, `solution only reaches ${(s.acc * 100).toFixed(0)}% (target ${lv.target * 100}%)`);
  if (lv.solution.rules.length > lv.maxRules) fail(lv, "solution uses more rules than maxRules");
  for (const r of lv.solution.rules) if (!feats.has(r.feat) || !ids.has(r.basket)) fail(lv, "solution rule uses unknown feature/basket");
  const start = lv.starter ?? { rules: [], otherwise: lv.baskets[0].id };
  const st = sortScore(lv.items, start);
  if (st.acc >= lv.target) fail(lv, "the starting rules already win");
  return `${lv.items.length} items, ${(s.acc * 100).toFixed(0)}% with ${lv.solution.rules.length} rules`;
}

function checkTrain(lv) {
  checkMap(lv, lv, "map", false);
  const cls = new Set(lv.classes.map((c) => c.id));
  for (const p of [...lv.start, ...lv.test, ...(lv.exam ?? []), ...lv.solution.add]) {
    if (!cls.has(p.c)) fail(lv, `point with unknown class ${p.c}`);
    if (p.x < 0 || p.x > 10 || p.y < 0 || p.y > 10) fail(lv, "point outside 0..10");
  }
  const ex = lv.start.map((p) => ({ ...p }));
  for (const r of lv.solution.relabel ?? []) ex[r.i].c = r.c;
  ex.push(...lv.solution.add);
  if (lv.solution.add.length > lv.maxAdd) fail(lv, "solution adds more examples than maxAdd");
  const t = knnScore(lv.test, ex, lv.k);
  if (t.acc < lv.target) fail(lv, `solution scores ${(t.acc * 100).toFixed(0)}% on the test set (target ${lv.target * 100}%)`);
  if (lv.exam) {
    const e = knnScore(lv.exam, ex, lv.k);
    if (e.acc < lv.target) fail(lv, `solution scores ${(e.acc * 100).toFixed(0)}% on the exam`);
  }
  if (knnScore(lv.test, lv.start, lv.k).acc >= lv.target) fail(lv, "Nano's starting examples already reach the target");
  if (lv.solution.relabel?.length && !lv.canRelabel) fail(lv, "solution relabels but canRelabel is off");
  return `${(t.acc * 100).toFixed(0)}% with ${lv.solution.add.length} new examples`;
}

function checkReward(lv) {
  checkMap(lv, lv, "map", false);
  const m = parseMaze(lv.maze);
  if (lv.maze.join("").split("S").length !== 2 || lv.maze.join("").split("F").length !== 2) fail(lv, "maze needs one S and one F");
  const { st } = trainQ(m, freshQ(m), lv.solution, lv.solution.episodes);
  const r = testQ(m, st, lv.solution, lv.maxSteps);
  if (r.end !== "flag") fail(lv, `solution rewards don't teach Nano the way out (${r.end} after ${lv.solution.episodes} tries)`);
  if (lv.solution.episodes > lv.maxEpisodes) fail(lv, "solution needs more tries than maxEpisodes");
  for (const s of lv.sliders) {
    const v = lv.solution[s.id];
    if (v < s.min || v > s.max) fail(lv, `solution ${s.id}=${v} is outside its slider`);
  }
  if (lv.tag === "Debug") {
    const bad = trainQ(m, freshQ(m), lv.start, lv.maxEpisodes * 3);
    if (testQ(m, bad.st, lv.start, lv.maxSteps).end === "flag") fail(lv, "the starting rewards already work");
  }
  return `flag in ${r.steps} steps after ${lv.solution.episodes} tries`;
}

function checkChat(lv) {
  checkMap(lv, lv, "map", false);
  const ids = lv.intents.map((i) => i.id);
  for (const m of [...lv.train, ...lv.test]) if (!ids.includes(m.intent)) fail(lv, `message "${m.text}" has unknown intent`);
  const s = chatScore(lv.test, ids, lv.solution);
  if (s.acc < lv.target) {
    const wrong = s.results.filter((r) => r.intent !== r.m.intent).map((r) => `"${r.m.text}"→${r.intent}`);
    fail(lv, `solution scores ${(s.acc * 100).toFixed(0)}% (target ${lv.target * 100}%): ${wrong.join("; ")}`);
  }
  if (wordCount(lv.solution) > lv.maxWords) fail(lv, `solution uses ${wordCount(lv.solution)} words, maxWords is ${lv.maxWords}`);
  if (chatScore(lv.test, ids, lv.start).acc >= lv.target) fail(lv, "starting keywords already win");
  const overlap = lv.test.filter((t) => lv.train.some((r) => r.text.toLowerCase() === t.text.toLowerCase()));
  if (overlap.length) fail(lv, "test messages must be different from training messages");
  return `${(s.acc * 100).toFixed(0)}% with ${wordCount(lv.solution)} keywords`;
}

function checkLab(lv) {
  checkMap(lv, lv, "map", false);
  const r = checkTestLab(lv);
  for (const m of r.problems) fail(lv, m);
  return r.info;
}

const soon = [];
for (const isl of ISLANDS) {
  if (only && isl.id !== only) continue;
  if (!isl.levels.length) {
    soon.push(isl.id);
    continue;
  }
  console.log(`Island ${isl.id} · ${isl.name}${isl.levels.length === 5 && isl.id > READY_COUNT ? ` (stays "Coming soon" until island ${READY_COUNT + 1} has its 5 levels)` : ""}`);
  if (isl.levels.length !== 5) {
    fail({ n: isl.id * 5 - 4, island: isl.id, idx: 0, title: isl.name }, `has ${isl.levels.length} levels, needs 5`);
    continue;
  }
  const tags = isl.levels.map((l) => l.tag).join(",");
  if (tags !== "Tutorial,Practice,Twist,Debug,Boss") fail({ n: isl.id * 5 - 4, island: isl.id, idx: 0, title: isl.name }, `tags are ${tags}`);
  for (const lv of isl.levels) {
    const before = problems;
    let info = "";
    try {
      if (lv.kind === "code") info = checkCode(lv);
      else if (lv.kind === "sort") info = checkSort(lv);
      else if (lv.kind === "train") info = checkTrain(lv);
      else if (lv.kind === "reward") info = checkReward(lv);
      else if (lv.kind === "chat") info = checkChat(lv);
      else if (lv.kind === "testlab") info = checkLab(lv);
      else fail(lv, `unknown kind ${lv.kind}`);
    } catch (e) {
      fail(lv, `crashed: ${e.stack}`);
    }
    if (lv.hints?.length !== 3) fail(lv, "needs exactly 3 hints");
    const a = lv.ai;
    if (a.answer === -1) {
      if (!a.whyEach || a.whyEach.length !== a.options.length) fail(lv, "opinion card needs whyEach for every option");
    } else if (!(a.answer >= 0 && a.answer < a.options.length)) fail(lv, "AI card answer out of range");
    const text = JSON.stringify(lv);
    if (/[฀-๿]/.test(text)) fail(lv, "EP mode: text must be English only");
    if (problems === before) console.log(`  ✓ L${lv.n} ${lv.kind.padEnd(6)} ${lv.title} — ${info}`);
  }
}

if (soon.length) console.log(`Coming soon (no levels yet, skipped): ${soon.length} island${soon.length > 1 ? "s" : ""} (${soon.join(", ")})`);

// ---------------------------------------------------------------- chips and arenas
if (!only) {
  console.log("Power Chips");
  const ids = new Set();
  for (const c of CHIPS) {
    const before = problems;
    const tag = { n: 0, island: "chip", idx: c.id, title: c.name };
    if (ids.has(c.id)) fail(tag, "duplicate id");
    ids.add(c.id);
    try {
      const raw = rawEnergy(c);
      if (c.energy >= raw) fail(tag, `costs ${c.energy} but blocks cost ${raw}: a chip must save energy`);
    } catch (e) {
      fail(tag, `code does not parse: ${e.message}`);
    }
    if (/[฀-๿]/.test(JSON.stringify(c))) fail(tag, "EP mode: text must be English only");
    if (problems === before) console.log(`  ✓ ${c.icon} ${c.name} ⚡${c.energy} (blocks ⚡${rawEnergy(c)}, unlock ${c.unlock})`);
  }
  console.log("Arenas");
  for (const a of ARENAS) {
    const before = problems;
    const lv = arenaLevel(a);
    const tag = { n: lv.n, island: "arena", idx: a.id, title: a.name };
    const sub = { ...lv, n: tag.n, island: tag.island, idx: tag.idx };
    if (lv.n <= ISLANDS.length * 5) fail(tag, `arena level number ${lv.n} collides with real level numbers`);
    [...a.rounds, a.mystery].forEach((m, i) => checkMap(sub, m, i === a.rounds.length ? "mystery" : `round ${i + 1}`, true));
    for (const id of a.chips) {
      const c = chipById(id);
      if (!c) fail(tag, `unknown chip ${id}`);
      else if (c.unlock > a.id) fail(tag, `chip ${id} unlocks after ${c.unlock} bosses, but the arena opens after ${a.id}`);
    }
    let sol, riv;
    try {
      sol = parseWithChips(a.solution);
      riv = parseWithChips(a.rival.program);
    } catch (e) {
      fail(tag, `program does not parse: ${e.message}`);
      continue;
    }
    const used = new Set();
    const walk = (list) =>
      list.forEach((b) => {
        if (b.k === "call") used.add(b.f);
        if (b.k === "rep" || b.k === "while") walk(b.body);
        if (b.k === "if") {
          walk(b.then);
          if (b.else) walk(b.else);
        }
      });
    walk(sol.main);
    for (const f of used) if (!a.chips.includes(f)) fail(tag, `solution uses chip ${f} that the arena doesn't offer`);
    const { pal, conds } = needs({ main: sol.main, fns: {} });
    pal.delete("fn"); // chip calls look like function calls
    for (const p of pal)
      if (!a.palette.includes(p) && !(p === "if" && a.palette.includes("ifelse")) && !(p === "until" && a.palette.includes("while")))
        fail(tag, `solution uses "${p}" but the palette doesn't offer it`);
    for (const c of conds) if (!(a.conds ?? []).includes(c)) fail(tag, `solution uses sensor "${c}" but conds doesn't offer it`);
    const e = energyOf(sol);
    const r = rivalEnergy(a);
    if (e > a.battery) fail(tag, `solution needs ⚡${e}, battery is ${a.battery}`);
    if (e >= r) fail(tag, `solution ⚡${e} doesn't beat the rival ⚡${r}`);
    const res = runAll(lv, sol);
    res.forEach((x, i) => !x.win && fail(tag, `solution fails round ${i + 1}: ${x.message}`));
    const m = runProgram(mysteryMap(a), sol);
    if (!m.win) fail(tag, `solution fails the Mystery Round: ${m.message}`);
    runAll(lv, riv).forEach((x, i) => !x.win && fail(tag, `rival fails round ${i + 1}: ${x.message}`));
    if (a.id > 1) {
      const sig = (x) => x.steps.filter((s) => s.event !== "win").map((s) => s.event + s.state.dir).join(",");
      if (res.every((x) => sig(x) === sig(res[0]))) fail(tag, "every round takes the same moves, so a memorised path would win");
    }
    if (a.hints.length !== 3) fail(tag, "needs exactly 3 hints");
    if (/[฀-๿]/.test(JSON.stringify(a))) fail(tag, "EP mode: text must be English only");
    if (problems === before)
      console.log(`  ✓ Arena ${a.id} ${a.name}: ${a.rounds.length} rounds + mystery, solution ⚡${e} / battery ${a.battery}, rival ⚡${r}`);
  }
}

// ---------------------------------------------------------------- skill map and creator mode
if (!only) {
  console.log("\nSkills and Creator Mode");
  const tag = { n: 0, island: 0, idx: 0, title: "skills/creator" };
  const before = problems;
  for (const k of SKILLS) if (!k.levels.length) fail(tag, `skill ${k.id} has no levels`);
  for (const l of ALL_LEVELS) if (!SKILLS.some((k) => k.id !== "efficiency" && k.levels.includes(l))) fail(tag, `level ${l.n} trains no skill`);
  const all = Object.fromEntries(ALL_LEVELS.map((l) => [l.n, { done: true, parStar: true, first: 9, bestBlocks: 5 }]));
  if (skillScores(all).some((x) => x.pct !== 100)) fail(tag, "finishing every level should master every skill");
  if (skillScores({}).some((x) => x.pct !== 0)) fail(tag, "a new save should have 0% in every skill");
  if (!growth(all).length) fail(tag, "growth() found nothing");

  const g = starterGrid();
  if (checkGrid(g)) fail(tag, `starter map invalid: ${checkGrid(g)}`);
  const spec = gridToSpec(g);
  if (JSON.stringify(gridToSpec(specToGrid(spec))) !== JSON.stringify(spec)) fail(tag, "grid <-> map round trip changed the map");
  const win = runProgram(parseCustom(spec), parsePython("for i in range(5):\n    forward()"));
  if (!win.win) fail(tag, `starter map not solvable: ${win.message}`);
  // the player's island must never look like a path to Nano at the bottom edge
  const edge = specToGrid(spec);
  edge[3].forEach((c) => (c.o = ""));
  edge[7][1] = { h: 1, o: "F" };
  edge[7][2] = { h: 1, o: "S" };
  edge[7][3] = { h: 1, o: "" };
  // facing the bottom edge: wins only if path_ahead is false there (right turn, then the flag)
  const sens = runProgram(parseCustom(gridToSpec(edge)), parsePython(["if path_ahead():", "    left()", "else:", "    right()", "forward()"].join("\n")));
  if (!sens.win) fail(tag, "player island is visible to Nano's sensors");
  const noNano = specToGrid(spec);
  noNano[3][1].o = "";
  if (!checkGrid(noNano)) fail(tag, "checkGrid accepted a map with no Nano");
  const floating = specToGrid(spec);
  floating[0][0].o = "R";
  if (!checkGrid(floating)) fail(tag, "checkGrid accepted a rock on water");
  const pal = knownPalette({});
  if (pal.join("") !== "FLRJM") fail(tag, `new players should know only actions, got ${pal.join(",")}`);
  if (!knownPalette(Object.fromEntries(ALL_LEVELS.map((l) => [l.n, { done: true }]))).includes("ifelse")) fail(tag, "finished players should know If / else");
  const lv = customCodeLevel({ name: "Test", ...spec, par: 5, solution: "" }, pal);
  if (runAll(lv, parsePython("for i in range(5):\n    forward()")).some((x) => !x.win)) fail(tag, "custom code level does not run");
  if (/[^ -~]/.test([...NAME_A, ...NAME_B].join(""))) fail(tag, "EP mode: level name words must be English only");
  if (lv.n <= ISLANDS.length * 5) fail(tag, `custom level number ${lv.n} collides with real level numbers`);
  if (problems === before) console.log(`  ✓ ${SKILLS.length} skills cover all ${ALL_LEVELS.length} levels; Creator Mode maps, checks and palettes work`);
}

// ---------------------------------------------------------------- My Blocks (functions with inputs)
if (!only) {
  console.log("\nMy Blocks");
  const tag = { n: 0, island: 0, idx: 0, title: "my blocks" };
  const before = problems;
  const py = (src, known) => {
    try {
      return parsePython(src, known);
    } catch (e) {
      fail(tag, `does not parse: ${JSON.stringify(src)}: ${e.message}`);
      return null;
    }
  };
  // round trips: print -> parse -> print gives the same text
  const roundTrip = (src, what) => {
    const p = py(src);
    if (!p) return;
    const once = toPython(p);
    const again = py(once);
    if (again && toPython(again) !== once) fail(tag, `${what}: Python round trip changed the program`);
    if (again && countBlocks(again) !== countBlocks(p)) fail(tag, `${what}: round trip changed the block count`);
  };
  const HOP = "def jump_over(n):\n    for i in range(n):\n        jump()\n    forward()\n\ndef hop(a, b):\n    jump_over(a)\n    for i in range(b):\n        forward()\n\nhop(2, 3)\njump_over(1)";
  roundTrip(HOP, "inputs");
  const hp = py(HOP);
  if (hp && (hp.params?.hop?.join() !== "a,b" || hp.params?.jump_over?.join() !== "n" || JSON.stringify(hp.main[0].args) !== "[2,3]" || hp.fns.jump_over[0].n !== "n"))
    fail(tag, "inputs, arguments or range(n) were not read right");
  if (hp && !toPython(hp).includes("def hop(a, b):\n    jump_over(a)")) fail(tag, "toPython lost an input");
  for (const l of ALL_LEVELS) if (l.kind === "code" && !l.py2) roundTrip(l.solution, `L${l.n} solution`);

  // the simulator: 5 squares from Nano to the flag on the starter map
  const map = parseCustom(gridToSpec(starterGrid()));
  const sim = (src) => runProgram(map, py(src) ?? { main: [], fns: {} });
  const WALK = "def walk(n):\n    for i in range(n):\n        forward()\n\n";
  const cases = [
    [WALK + "walk(2)\nwalk(3)", true, 5, "two calls with numbers"],
    [WALK + "walk(2)\nwalk(2)", false, 4, "input decides the repeat count"],
    [WALK + "def twice(k):\n    walk(k)\n    walk(k)\n\ntwice(2)\nforward()", true, 5, "nested call passing its input on"],
    ["def grid(a, b):\n    for i in range(a):\n        for i in range(b):\n            forward()\n\ngrid(1, 5)", true, 5, "two inputs, nested repeats"],
    ["def grid(a, b):\n    for i in range(a):\n        for i in range(b):\n            forward()\n\ngrid(2, 2)", false, 4, "two inputs multiply"],
  ];
  for (const [src, win, moves, what] of cases) {
    const r = sim(src);
    const n = r.steps.filter((x) => x.event === "move" || x.event === "gear").length;
    if (r.win !== win || n !== moves) fail(tag, `${what}: expected win=${win} with ${moves} moves, got win=${r.win} with ${n} (${r.message})`);
  }
  if (sim("def spin(n):\n    spin(n)\n\nspin(1)").reason !== "loop") fail(tag, "endless calls must stop as a loop");
  const inFn = sim(WALK + "walk(2)\nwalk(3)").steps.map((x) => x.path);
  if (!inFn.includes("f:walk:0/b:0")) fail(tag, "steps inside a function must point at the function's blocks");

  // block counts: a call is 1, each definition counts once
  const cnt = py(WALK + "walk(2)\nwalk(3)");
  if (cnt && countBlocks(cnt) !== 4) fail(tag, `countBlocks with inputs: expected 4, got ${countBlocks(cnt)}`);

  // friendly errors
  const errs = [
    ["def walk():\n    forward()\n\nwalk(2)", "has no inputs"],
    [WALK + "walk()", "needs 1 number"],
    ["def hop(a, b):\n    forward()\n\nhop(1)", "needs 2 numbers"],
    ["def forward():\n    left()", "already a Nano command"],
    ["def range(n):\n    left()", "Python word"],
    ["def a(n, m, k):\n    left()", "at most 2 inputs"],
    ["def a(n, n):\n    left()", "same name"],
    ["def a(i):\n    left()", "used for something else"],
    ["def a():\n    left()\n\ndef a():\n    right()", "already made a()"],
    ["for i in range(n):\n    forward()", "only works inside a function"],
    ["def a(n):\n    for i in range(x):\n        forward()", "you can use n"],
    ["forward(3)", "doesn't take a number"],
    [WALK + "walk(25)", "1 to 20"],
    [WALK + "walk(steps)", "only works inside a function"],
    [WALK + "wlk(2)", "Did you mean walk()"],
    ["def constructor():\n    left()", "special word"],
    ["def a(toString):\n    left()", "used for something else"],
  ];
  for (const [src, want] of errs) {
    try {
      parsePython(src);
      fail(tag, `expected an error "${want}" for ${JSON.stringify(src)}`);
    } catch (e) {
      if (!(e instanceof PyError) || !e.message.includes(want)) fail(tag, `expected "${want}", got "${e.message}"`);
    }
  }
  try {
    parsePython("def dash():\n    forward()", ["dash"]);
    fail(tag, "a block named like a power chip must be refused");
  } catch (e) {
    if (!e.message.includes("power chip")) fail(tag, `chip name clash: got "${e.message}"`);
  }

  // block names
  for (const ok of ["hop", "zig_zag", "walk2"]) if (checkBlockName(ok)) fail(tag, `name ${ok} should be fine: ${checkBlockName(ok)}`);
  for (const bad of ["h", "1hop", "Hop", "hop-on", "forward", "path_ahead", "dash", "range", "constructor", MY_MOVE, "stupid_hop", "abcdefghijklmnopq"])
    if (!checkBlockName(bad)) fail(tag, `name ${bad} should be refused`);
  if (!checkBlockName("hop", ["hop"])) fail(tag, "a name already in the program should be refused");

  // the library: a block travels with the blocks it calls and counts toward par where it lands
  const lib = py(WALK + "def square(k):\n    for i in range(4):\n        walk(k)\n        right()\n\nsquare(2)");
  if (lib) {
    const saved = { id: "t", ...makeMyBlock(lib, "square") };
    if (!saved.code.includes("def walk(n):") || saved.params.join() !== "k") fail(tag, "a saved block must bring the blocks it calls");
    if (!loadMyBlock(saved)) fail(tag, "a saved block must load again");
    const into = addMyBlock({ main: [], fns: { [MY_MOVE]: [] } }, saved);
    if (!("prog" in into) || countBlocks(into.prog) !== 5 || into.prog.params?.square?.join() !== "k") fail(tag, "copying a saved block into a program went wrong");
    // calls already placed for an empty block of the same name get a number for each input
    const placed = addMyBlock({ main: [{ k: "call", f: "square" }], fns: { square: [] } }, saved);
    if (!("prog" in placed) || JSON.stringify(placed.prog.main[0].args) !== "[2]") fail(tag, "calls to a filled-in empty block must get its inputs");
    const clash = addMyBlock(py("def walk(n):\n    left()\n\nwalk(1)"), saved);
    if (!("error" in clash)) fail(tag, "a different block with the same name must not be overwritten");
    if (fitsLevel(loadMyBlock(saved), ["F", "fn"], [])) fail(tag, "a block with Repeat must not fit a level without Repeat");
    if (!fitsLevel(loadMyBlock(saved), ["F", "R", "rep", "fn"], [])) fail(tag, "the block should fit a level that has its blocks");
    const renamed = renameInCode(saved.code, "walk", "stride");
    const rp = py(renamed);
    if (!rp || rp.fns.walk || !rp.fns.stride || !renamed.includes("        stride(k)")) fail(tag, "renaming a saved block's helper must rename its calls too");
  }
  if (problems === before) console.log("  ✓ inputs parse, print, run (nested and in Repeat) and count right; errors, names and the library work");
}

// ---------------------------------------------------------------- Team Island (two robots)
{
  const before = problems;
  const failT = (tag, msg) => {
    problems++;
    console.log(`  ✗ ${tag}: ${msg}`);
  };
  TEAM_LEVELS.forEach((lv, i) => {
    const tag = `Team ${lv.id} ${lv.name}`;
    if (lv.id !== i + 1) failT(tag, "team level ids must be 1, 2, 3, ...");
    const t = parseTeam(lv);
    const rows = lv.heights.length, cols = lv.heights[0].length;
    if (lv.objects.length !== rows || lv.objects.some((r) => r.length !== cols) || lv.heights.some((r) => r.length !== cols)) failT(tag, "heights and objects must be the same size");
    const count = (c) => lv.objects.join("").split(c).length - 1;
    if ([..."NESW"].reduce((n, c) => n + count(c), 0) !== 1 || [..."nesw"].reduce((n, c) => n + count(c), 0) !== 1) failT(tag, "needs exactly one Nano and one Bolt");
    if (count("F") !== 1 || count("V") !== 1 || count("P") !== 1) failT(tag, "needs one flag each and one player start");
    lv.objects.forEach((row, z) =>
      [...row].forEach((c, x) => {
        if (c !== "." && lv.heights[z][x] === ".") failT(tag, `'${c}' at ${x},${z} is on water`);
      }),
    );
    if (count("o") > 0 !== count("D") > 0) failT(tag, "buttons and gates come together");
    if (/[^ -~]/.test([lv.name, lv.mission, lv.learn, lv.tip].join(""))) failT(tag, "EP mode: English only");
    const progs = lv.solution.map((s) => parsePython(s));
    for (const p of progs) {
      for (const c of (p.main.length ? flatten(p) ?? [] : [])) if (!lv.palette.includes(c.c)) failT(tag, `solution uses ${c.c}, not in the palette`);
    }
    const r = runTeam(t, progs);
    if (!r.win) failT(tag, `reference programs don't win: ${r.message}`);
    if (teamBlocks(progs) !== lv.par) failT(tag, `par ${lv.par} but the reference uses ${teamBlocks(progs)} blocks`);
    if (teamShortest(t, lv.palette) === null) failT(tag, "the solver found no way to win");
    for (const m of lv.mustFail ?? []) if (runTeam(t, m.map((s) => parsePython(s))).win) failT(tag, "a must-fail program pair wins");
    if (!lv.intro && !(lv.mustFail ?? []).length) failT(tag, "every level after the tutorial needs a must-fail pair (the lesson must matter)");
    const solo = [soloReach(t, 0, lv.palette), soloReach(t, 1, lv.palette)];
    if (t.gates.length && solo[0] && solo[1]) failT(tag, "a gate level must need teamwork: one robot can't finish alone");
  });
  // the rules themselves
  const tiny = parseTeam({ ...TEAM_LEVELS[1], solution: ["", ""] });
  const crash = runTeam(tiny, ["for i in range(4):\n    forward()", "for i in range(4):\n    forward()"].map((s) => parsePython(s)));
  if (crash.win || crash.reason !== "crash") failT("Team rules", "robots meeting in one square must bump");
  if (problems === before) console.log(`  ✓ ${TEAM_LEVELS.length} Team Island levels: solvable, par right, teamwork needed`);
}

// ---------------------------------------------------------------- Avatar Studio (wardrobe)
{
  const before = problems;
  const failW = (tag, msg) => {
    problems++;
    console.log(`  ✗ Wardrobe ${tag}: ${msg}`);
  };
  const HEX = /^#[0-9a-f]{6}$/i;
  const COLOUR_KINDS = ["shirt", "pants", "hair", "shoes", "nano", "eyes"];
  const saveSrc = readFileSync(new URL("../src/lib/botopia/save.ts", import.meta.url), "utf8");
  const ids = new Set();
  const pairs = new Set();
  for (const i of SHOP) {
    if (ids.has(i.id)) failW(i.id, "duplicate id");
    ids.add(i.id);
    if (pairs.has(`${i.kind}=${i.value}`)) failW(i.id, `another ${i.kind} item has the same value`);
    pairs.add(`${i.kind}=${i.value}`);
    if (STYLE_LISTS[i.kind]) {
      if (!STYLE_LISTS[i.kind].includes(i.value)) failW(i.id, `"${i.value}" is not a known ${i.kind} id`);
    } else if (COLOUR_KINDS.includes(i.kind)) {
      if (!HEX.test(i.value)) failW(i.id, `"${i.value}" is not a #rrggbb colour`);
    } else failW(i.id, `unknown kind ${i.kind}`);
    const locks = [i.skill, i.team, i.badge].filter(Boolean).length;
    if (locks > 1) failW(i.id, "earned in more than one way");
    if (locks && i.price !== 0) failW(i.id, "earned gear must not have a Bits price");
    if (i.price < 0 || i.price > 400) failW(i.id, `price ${i.price} is off the fair curve (0-400)`);
    if (i.badge && !saveSrc.includes(`id: "${i.badge}"`)) failW(i.id, `badge "${i.badge}" does not exist`);
    if (/[^ -~]/.test(i.name)) failW(i.id, "EP mode: item names English only");
  }
  for (const [kind, list] of Object.entries(STYLE_LISTS))
    for (const v of list) if (!SHOP.some((i) => i.kind === kind && i.value === v)) failW(kind, `"${v}" has no shop item`);
  // defaults: valid, and free for everyone
  if (JSON.stringify(cleanLook(DEFAULT_LOOK)) !== JSON.stringify(DEFAULT_LOOK)) failW("defaults", "DEFAULT_LOOK does not survive cleanLook");
  if (!SKIN_TONES.includes(DEFAULT_LOOK.skin) || SKIN_TONES.some((c) => !HEX.test(c))) failW("defaults", "skin tones must be colours and include the default");
  for (const [k, v] of Object.entries(DEFAULT_LOOK)) {
    if (k === "skin") continue;
    const it = SHOP.find((i) => i.kind === k && i.value === v);
    if (!it || it.price !== 0 || it.skill || it.team || it.badge) failW("defaults", `default ${k} "${v}" must be a free shop item`);
  }
  // old saves (before styles) keep their colours and get the new fields
  const old = { skin: "#8d5a3b", hair: "#e2b84d", shirt: "#7c4dff", pants: "#26292e", hat: "crown", nano: "#f0c24b", eyes: "#ffb020" };
  const up = cleanLook(old);
  if (Object.entries(old).some(([k, v]) => up[k] !== v) || up.top !== DEFAULT_LOOK.top || up.back !== DEFAULT_LOOK.back) failW("old save", "an old look does not merge onto the defaults");
  // the 3D avatar: every style looks different from the base (an unknown id would quietly draw the default)
  const sig = (b) => {
    const out = [];
    b.root.traverse((o) => o.isMesh && out.push(`${o.parent === b.root ? "" : o.parent.position.toArray()}|${o.position.toArray()}|${o.geometry.parameters.width},${o.geometry.parameters.height},${o.geometry.parameters.depth}|${o.material.color.getHexString()}`));
    return out.sort().join(";");
  };
  const bot = new Blocky();
  const base = { ...DEFAULT_LOOK, hat: "none" };
  bot.setLook(base);
  const baseSig = sig(bot);
  const baseParts = bot.partCount();
  for (const i of SHOP) {
    if (i.kind === "nano" || i.kind === "eyes" || base[i.kind] === i.value) continue;
    bot.setLook({ ...base, [i.kind]: i.value });
    if (sig(bot) === baseSig) failW(i.id, "the 3D avatar draws it the same as the default (not rendered?)");
  }
  bot.setLook(base);
  if (bot.partCount() !== baseParts || sig(bot) !== baseSig) failW("avatar", "changing looks leaves extra meshes behind");
  // play together: the server keeps every shop look and cleans junk
  const player = (look) => cleanPlayer({ id: "verify1234", name: "Tester", emoji: "🙂", look });
  for (const i of SHOP) {
    const p = player({ ...DEFAULT_LOOK, [i.kind]: i.value });
    if (p?.look[i.kind] !== i.value) failW(i.id, "cleanPlayer drops it");
  }
  const junk = player({ hairStyle: "<b>", face: 42, top: "constructor", hat: "toString", shirt: "red", shoes: "#12345", back: null, held: "rocket", extra: "x" });
  if (JSON.stringify(junk?.look) !== JSON.stringify(DEFAULT_LOOK)) failW("cleanPlayer", `junk must become the default look, got ${JSON.stringify(junk?.look)}`);
  if (JSON.stringify(player("not a look")?.look) !== JSON.stringify(DEFAULT_LOOK)) failW("cleanPlayer", "a missing look must become the default");
  if (player(old)?.look.skin !== old.skin) failW("cleanPlayer", "a look from an older tablet loses its colours");
  if (problems === before) console.log(`  ✓ ${SHOP.length} Avatar Studio items: known ids, drawn in 3D, fair prices, safe for play together`);
}

// ---------------------------------------------------------------- Practice Arcade (generated)
const SEEDS = 150;
if (!only) {
  console.log("\nPractice Arcade");
  for (const t of TOPICS) {
    const before = problems;
    const t0 = Date.now();
    const seen = new Set();
    TIERS.forEach((tier, ti) => {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const tag = `${t.id} ${tier} seed ${seed}`;
        let lv;
        try {
          lv = practiceLevel(t.id, ti, seed);
        } catch (e) {
          problems++;
          console.log(`  ✗ ${tag}: ${e.message}`);
          continue;
        }
        seen.add(lv.solution + lv.heights.join("") + lv.objects.join("") + JSON.stringify(lv.vars ?? {}));
        for (const m of checkPractice(lv)) fail(lv, `${tag} (${lv.practice.kind}): ${m}`);
        // Predict asks about one map and is never coded, so the par rules don't apply to it
        if (lv.practice.kind !== "predict") {
          const n = problems;
          checkCode(lv);
          if (problems > n) console.log(`    (${tag}, ${lv.practice.kind})`);
        }
        if (seed % 10 === 0 && JSON.stringify(practiceLevel(t.id, ti, seed)) !== JSON.stringify(lv)) fail(lv, `${tag}: the same seed made a different puzzle`);
      }
    });
    if (problems === before) console.log(`  ✓ ${t.icon} ${t.name}: ${TIERS.length * SEEDS} puzzles, ${seen.size} different (${Date.now() - t0} ms)`);
  }
  // adaptive tiers: 3 clean wins go up, 2 struggles go down, never past Easy or Expert
  const rec = blankPractice();
  const moves = [];
  for (const o of ["clean", "clean", "ok", "clean", "struggle", "struggle", "struggle", "struggle"]) moves.push(adaptTier(rec, o));
  if (moves.join() !== "0,0,0,1,0,-1,0,0" || rec.tier !== 0) {
    problems++;
    console.log(`  ✗ adaptive tiers moved ${moves.join()} (tier ${rec.tier})`);
  }
  rec.tier = rec.top = EXPERT;
  for (let i = 0; i < 6; i++) adaptTier(rec, "clean");
  if (rec.tier !== EXPERT) {
    problems++;
    console.log("  ✗ adaptive tiers went past Expert");
  }
  // every topic opens after an island that exists
  for (const t of TOPICS) if (!ISLANDS[t.island - 1] || ISLANDS[t.island - 1].world !== t.world) {
    problems++;
    console.log(`  ✗ ${t.id}: island ${t.island} is not in World ${t.world}`);
  }
}

// ---------------------------------------------------------------- engine extras and Test Lab (sample levels)
// The sample levels (scripts/fixtures, not in any island) must pass every check, the game's rules must
// judge them the way the lesson needs, and a broken copy of each must be caught by the check it targets.
if (!only) {
  console.log("\nEngine extras and Test Lab (sample levels)");
  for (const lv of EXTRA_FIXTURES) {
    const before = problems;
    let info = "";
    try {
      info = lv.kind === "testlab" ? checkLab(lv) : checkCode(lv);
    } catch (e) {
      fail(lv, `crashed: ${e.stack}`);
    }
    if (lv.hints?.length !== 3) fail(lv, "needs exactly 3 hints");
    if (problems === before) console.log(`  ✓ L${lv.n} ${lv.kind.padEnd(7)} ${lv.title} — ${info}`);
  }
  const fx = (title) => structuredClone(EXTRA_FIXTURES.find((l) => l.title === title));
  const expect = (label, ok) => {
    if (ok) return;
    problems++;
    console.log(`  ✗ ${label}`);
  };
  const leap = fx("Leap Year Lab"), total = fx("Total Trouble"), claim = fx("Biggest Claim");
  const tally = fx("Tally Trail Sample"), pack = fx("Backpack Sample"), grotto = fx("Guess Grotto Sample"), show = fx("Showcase Sample");
  // the rules, as the child meets them
  const atRules = problems;
  const one = runLab(leap, [{ args: ["2000"], want: "True" }]);
  expect("testlab: one test catches only the 400-rule robot", !one.win && one.caughtBy.join() === "0,-1,-1");
  const yellow = runLab(leap, [...leap.solution.slice(0, 2), { args: ["2022"], want: "True" }]);
  expect("testlab: a wrong expected answer is a yellow row and can't win", !yellow.win && yellow.rows[2].res?.wrong && yellow.rows[2].res.real.out === "False");
  expect("testlab: the authored tests win", runLab(leap, leap.solution).win && runLab(total, total.solution).win && runLab(claim, claim.solution).win);
  expect("testlab: a claim that holds doesn't win break mode", !runLab(claim, [{ args: ["[1, 5]"] }]).win);
  expect("testlab: missing-partition hint suggests an empty list", /empty/.test(missingPartition(total, runLab(total, total.starter).rows) ?? ""));
  expect("testlab: missing-partition hint suggests a negative number", /negative/.test(missingPartition(claim, runLab(claim, [{ args: ["[1, 5]"] }, { args: ["[3]"] }]).rows) ?? ""));
  expect("testlab: inputs outside the domain are refused", !!runLab(total, [{ args: ["[10]"], want: "10" }]).rows[0].error);
  expect('testlab: "true" gets a capital-letter tip', /capital/.test(parseLit("true").error ?? ""));
  expect("testlab: curly iPad quotes read as straight ones", parseLit("\u201cab\u201d").v === "ab" && parseLit("\u2018ab\u2019").v === "ab");
  expect("testlab: dictionary answers compare like Python ==", gives({ out: "{'b': 2, 'a': 1}" }, parseLit('{"a": 1, "b": 2}').v) && !gives({ out: "{'a': 2}" }, parseLit('{"a": 1}').v));
  expect("testlab: literals print back the Python way", litRepr(parseLit(`[1, "a", {"k": None}, False]`).v) === "[1, 'a', {'k': None}, False]");
  const counted = parsePython("for i in range(4):\n    forward()\n    counter += 1\ncounter = 0");
  expect("counter: Python round-trip", toPython(parsePython(toPython(counted))) === toPython(counted) && countBlocks(counted) === 4);
  const noCount = runAll(tally, parsePython("while not at_flag():\n    forward()"))[0];
  expect("counter: reaching the flag with the wrong count says so", !noCount.win && noCount.reason === "counter" && /says 0 and the goal is 4/.test(noCount.message));
  expect("counter: count steps carry the counter for Nano's screen", runAll(tally, parsePython(tally.solution))[1].steps.filter((st) => st.event === "count").pop()?.counter === 6);
  const flat = parsePython(pack.mustFail[0]);
  expect("parRequired: the long program reaches the flag but the backpack stops it", runAll(pack, flat)[0].win && /backpack only holds 2 blocks/.test(extraRules(pack, countBlocks(flat), new Set()) ?? ""));
  const slow = levelPy2(grotto, parsePy2(grotto.mustFail[0]));
  expect("oracle: the linear scan runs out of time on the big secret", !slow[0].win && /ran out of time/.test(slow[0].message) && slow[1].win);
  expect("oracle: a child's own def can't replace the oracle", levelPy2(grotto, parsePy2(`def guess(x):\n    return "mine"\nprint(guess(737))`))[0].output[0] === "yes");
  expect("open check: printing anything is fine, but the features are required", py2Wins(show, parsePy2(show.solution)) && !py2Wins(show, parsePy2(`print("hi")\n${show.mustFail[0]}`)));
  // broken copies: each must be caught by the check aimed at it
  const broken = (label, problemsOf, re) => expect(`broken copy not caught: ${label}`, problemsOf().some((m) => re.test(m)));
  const lab = (lv, edit) => () => (edit(lv), checkTestLab(lv).problems);
  const code = (lv, edit) => () => (edit(lv), checkCodeExtras(lv));
  broken("a solution that misses a mutant", lab(fx("Leap Year Lab"), (l) => ((l.solution = l.solution.slice(1)), (l.parCases = 2))), /doesn't catch mutant 1/);
  broken("a wrong expected answer", lab(fx("Leap Year Lab"), (l) => (l.solution[1].want = "True")), /expects True but the reference gives False/);
  broken("an equivalent mutant", lab(fx("Leap Year Lab"), (l) => l.mutants.push({ code: "def is_leap(year):\n    return year % 400 == 0 or (year % 4 == 0 and year % 100 != 0)", hint: "x" })), /equivalent mutant/);
  broken("two mutants with the same bug", lab(fx("Leap Year Lab"), (l) => l.mutants.push({ code: "def is_leap(year):\n    return year % 4 == 0", hint: "x" })), /mutants 2 and 4 give the same answers/);
  broken("a parCases above the fewest tests", lab(fx("Total Trouble"), (l) => (l.solution.push({ args: ["[1]"], want: "1" }), (l.parCases = 3))), /parCases should be 2/);
  broken("a test outside the domain", lab(fx("Total Trouble"), (l) => (l.solution[1].args = ["[10]"])), /solution test 2: xs must be a list/);
  broken("a counterexample that doesn't break the claim", lab(fx("Biggest Claim"), (l) => (l.solution = [{ args: ["[1, 5]"] }])), /no solution test breaks the claim/);
  broken("break mode with parCases above 1", lab(fx("Biggest Claim"), (l) => ((l.parCases = 2), l.solution.push({ args: ["[1]"] }))), /parCases must be 1/);
  broken("a solution test with a missing input", lab(fx("Leap Year Lab"), (l) => (l.solution[0].args = [])), /solution test 1 has 0 inputs/);
  broken("a claim broken by every input", lab(fx("Biggest Claim"), (l) => (l.violates = "def violates(xs, out):\n    return True")), /every sampled input breaks the claim/);
  broken("a counter level without a goal", code(fx("Tally Trail Sample"), (l) => delete l.counterGoal), /no counterGoal/);
  broken("a block mustFail that wins", code(fx("Tally Trail Sample"), (l) => l.mustFail.push(l.solution)), /mustFail program 3 wins/);
  broken("parRequired without a longer program", code(fx("Backpack Sample"), (l) => (l.mustFail = [])), /parRequired needs a mustFail/);
  broken("an oracle level without a slow program", code(fx("Guess Grotto Sample"), (l) => (l.mustFail = ["forward()\nprint(1)"])), /runs out of time/);
  broken("an oracle with a built-in's name", code(fx("Guess Grotto Sample"), (l) => (l.oracle.name = "len")), /must be a new lowercase name/);
  broken("an unknown open-check feature", code(fx("Showcase Sample"), (l) => l.check.uses.push("lambda")), /unknown feature "lambda"/);
  broken("an open check the solution fails", code(fx("Showcase Sample"), (l) => l.check.uses.push("while")), /doesn't pass the open check/);
  if (problems === atRules) console.log("  ✓ the rules judge the samples as the lessons need, and every broken copy is caught");
}

console.log(
  problems
    ? `\n${problems} problem(s)`
    : `\nAll Botopia levels verified (${ALL_LEVELS.length} playable levels on ${READY_COUNT} islands, ${ISLANDS.length - READY_COUNT} islands coming soon, ${CHIPS.length} chips, ${ARENAS.length} arenas, ${SKILLS.length} skills, Creator Mode, ${TEAM_LEVELS.length} team levels${only ? "" : `, ${TOPICS.length} practice topics`}).`,
);
process.exit(problems ? 1 : 0);
