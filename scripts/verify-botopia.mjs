// Verifies every Botopia level before it can ship.
// Run:  npm run verify:botopia            (all islands)
//       npm run verify:botopia -- 3        (only island 3)
//
// Islands
//   - an island with no levels yet is "Coming soon" (the new curriculum islands 21-178 start empty): it is skipped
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
// Bits levels (data representation: lamps, pixels, rle, letters, parity, rgb)
//   - every round is recomputed from its data (lamps add up to the target, runs expand to the picture
//     and are fully squeezed, letter codes match the table, parity is even and finds exactly one
//     flipped bit, colours are reachable bytes); the start never wins; Debug starters have exactly
//     one wrong item (or a lamp row back to front); par fits the fewest taps; Little Bots limits. Sample levels in
//     scripts/fixtures/bits-levels.ts, plus broken copies that must be caught.
// My Blocks (the child's own functions, with up to 2 number inputs)
//   - Python with inputs round-trips; every World 1 solution prints back to the same program
//   - inputs reach Repeat and nested calls in the simulator; block counts and error messages;
//     block names are checked; saved blocks copy into a program (and count toward par)
// Engine extras and Test Lab (sample levels in scripts/fixtures, checks in botopia-extras-checks.ts)
//   - counter goals, parRequired (a longer mustFail must be stopped by the backpack), block mustFail,
//     oracles (the slow mustFail runs out of time), open checks; Test Lab: authored tests catch every
//     mutant with the fewest tests possible, break-mode counterexamples really break the claim
//   - broken copies of every sample level must be caught by the check aimed at them
//   - the move rules: Jump hops in place on flat ground (moves only one step up or down), Mine with
//     no rock ahead stops the run ("nodig") in blocks and typed Python, open checks ignore empty
//     bodies and unused functions and see the newer Python features, and every level's avatar
//     starts on land (no "Splash!" when a level opens)
// Power Chips
//   - every chip parses, uses no other chip, and costs less energy than building it from blocks
// Arenas (one per island)
//   - maps are valid; the solution only uses the chips / blocks / sensors on offer, fits the battery,
//     wins every round AND the Mystery Round, and uses less energy than the rival
//   - the rival's program wins every round; rounds really differ
// Build Lab (build-lab-checks.ts)
//   - item and blueprint data (known items, 2-4 variants per slot, stats that matter, valid shapes),
//     every recipe item in a crate, the starter box builds a car, every blueprint finishable from
//     crates, the weakest build finishes every course; broken copies of the data are caught
// Dream Jobs City (jobs-checks.ts)
//   - every case has a known engine and valid data and can be solved at every tier (with the same
//     rule functions the game uses); first-aid cases start with "Tell an adult"; a deny-list of real
//     drug names, doses and dangerous chemicals; 10 cases and 10 constellation stars per job
// Avatar Studio (wardrobe)
//   - every shop item has a known style id or a #rrggbb colour, every style id is in the shop, the
//     default look is valid and free, earned gear can't be bought, prices stay on the fair curve
//   - the 3D avatar draws every style differently (no silent fallback) and rebuilding a look doesn't
//     pile up meshes; old saves get the new style fields; the play-together server keeps every
//     shop look and turns junk into the default
//   - the Style Studio catalogue is big (120+ styles) with a generous free starter set in every part,
//     every style id has a 3D renderer, renamed items still exist, every colour shows on the avatar,
//     looks stay small (whatever is sent), old faces become the new parts, poses and backdrops are unique
//   - the Fashion Show: no voting for yourself, 1-3 stars only, walkers in turn, the show ends when
//     everyone voted, stars stay secret until the end, leaving players don't block it
// the FULL levels (pages ship only the light index in world.ts; it is checked against these below)
import { ISLANDS, ALL_LEVELS, READY_COUNT, PLAY_ORDER } from "../src/lib/botopia/world-full.ts";
import { ISLANDS as INDEX_ISLANDS, ALL_LEVELS as INDEX_LEVELS, LOST_LEVELS, loadLevel } from "../src/lib/botopia/world.ts";
import { stale as staleLevelIndex, infoOf } from "./gen-level-index.mjs";
import { GRADES, ISLAND_META } from "../src/lib/botopia/curriculum.ts";
import { computePath, defaultStartGrade, levelOpenIn, nextAfter } from "../src/lib/botopia/progress.ts";
import { render as renderCurriculum } from "./gen-curriculum.mjs";
// Curriculum and progression (16 grades, 178 islands)
//   - curriculum.ts, islands/index.ts and docs/botopia-islands.json match docs/botopia-curriculum.json
//     (regenerated and compared), every grade's island ids exist, the play order holds every island
//     exactly once, islands 1-20 keep their names, badges and worlds, island badge ids are unique
//   - the progression rules on synthetic saves: a fresh child's start, an old save (side trails),
//     the grade limit, Next / Continue, demo mode
// Practice Arcade (generated puzzles)
//   - 150 seeds per topic per tier: every puzzle builds, passes its own generation checks
//     (checkPractice) and the island-level checks above, and the same seed gives the same puzzle
import { avatarStart, parseLevel } from "../src/lib/botopia/levels.ts";
import { parsePython, countBlocks, toPython, PyError } from "../src/lib/botopia/program.ts";
import { checkBlockName, makeMyBlock, loadMyBlock, addMyBlock, fitsLevel, renameInCode, MY_MOVE } from "../src/lib/botopia/myblocks.ts";
import { parsePy2, py2Options, runPy2, runPy2All } from "../src/lib/botopia/py2.ts";
import { heightAt, runAll, runProgram, shortestFlat, noChanges } from "../src/lib/botopia/sim.ts";
import { ARENAS, arenaLevel, rivalEnergy, mysteryMap } from "../src/lib/botopia/arena.ts";
import { CHIPS, chipById, energyOf, parseWithChips, rawEnergy } from "../src/lib/botopia/chips.ts";
import { SKILLS, skillScores, growth } from "../src/lib/botopia/skills.ts";
import { starterGrid, gridToSpec, specToGrid, checkGrid, parseCustom, knownPalette, customCodeLevel, NAME_A, NAME_B } from "../src/lib/botopia/custom.ts";
import {
  checkRules,
  checkRuleSetup,
  cleanRules,
  cleanMade,
  cleanGames,
  checkGame,
  customWins,
  defaultRules,
  gamesWithout,
  gamesLostWith,
  nextGameLevel,
  advanceGame,
  rulesOf,
  GAME_A,
  GAME_B,
  GAME_C,
  GAME_STORIES,
  GOALS,
  THEMES,
  PAL_NAME,
} from "../src/lib/botopia/custom.ts";
import { customPyWins, madeStillWins, relaxMade } from "../src/lib/botopia/custom-py.ts";
import { parseTeam, runTeam, teamBlocks, teamShortest, soloReach, flatten } from "../src/lib/botopia/team.ts";
import { TEAM_LEVELS } from "../src/lib/botopia/team-levels.ts";
import { sortScore, knnScore, parseMaze, freshQ, trainQ, testQ, chatScore, wordCount } from "../src/lib/botopia/labs.ts";
import { readFileSync } from "node:fs";
import { checkBitsLevel, initialAnswer, solutionOf, isSolved, wrongItems, feedback, readout, minMoves } from "../src/lib/botopia/bits.ts";
import { BITS_FIXTURES } from "./fixtures/bits-levels.ts";
import { SHOP, DEFAULT_LOOK, STYLE_LISTS, SKIN_TONES, COLOURS, SHOWS_COLOUR, RENAMED_ITEMS, POSES, BACKDROPS, cleanLook } from "../src/lib/botopia/looks.ts";
import { cleanPlayer, roomLooks, isCode, normCode, cleanSignal, CODE_CHARS, MAX_SDP } from "../src/lib/together/protocol.ts";
import { showAct, showLeave, showView, SHOW_THEMES } from "../src/lib/together/show.ts";
import { Blocky } from "../src/components/botopia/avatar.ts";
import { RENDERERS } from "../src/components/botopia/wear.ts";
import { TOPICS, TIERS, EXPERT, practiceLevel, checkPractice, adaptTier, blankPractice } from "../src/lib/botopia/practice.ts";
import { checkPredict, describeTruth, predictTruth, predictRight } from "../src/lib/botopia/predict.ts";
import { PREDICT_SAMPLES } from "./fixtures/predict-levels.ts";
// Engine extras (counter, parRequired, mustFail on blocks, oracle, open checker) and the Test Lab kind
import { blockFeatures, extraRules, py2Features } from "../src/lib/botopia/rules.ts";
import { levelPy2, py2Wins } from "../src/lib/botopia/rules-py2.ts";
import { checkCodeExtras, checkTestLab } from "./botopia-extras-checks.ts";
import { gives, litRepr, missingPartition, parseLit, runLab } from "../src/lib/botopia/testlab.ts";
import { EXTRA_FIXTURES } from "./fixtures/extras-levels.ts";
import { checkProject, isTestFile, joinFiles, projectFiles, splitFiles, starterText, testNames } from "../src/lib/botopia/project.ts";
import { PROJECT_SAMPLES } from "./fixtures/project-levels.ts";
import { checkBuildLab } from "./build-lab-checks.ts";
import { JOB_BADGES } from "../src/lib/botopia/jobs/badges.ts";
import { checkJobs } from "./jobs-checks.ts";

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

/** Project levels (several files, tests, an entry that drives Nano): see src/lib/botopia/project.ts. */
function checkProjectLevel(lv) {
  const spec = lv.project;
  [lv, ...(lv.tests ?? [])].forEach((m, i) => checkMap(lv, m, i ? `test ${i}` : "map", true));
  if (!lv.python) fail(lv, "project levels must be typed Python (python: true)");
  if (lv.starter !== undefined) fail(lv, "project levels start from their files' code: remove starter");
  const names = spec.files.map((f) => f.name);
  if (new Set(names).size !== names.length) fail(lv, "two project files have the same name");
  for (const n of names) if (!/^[a-z_][a-z0-9_]*\.py$/.test(n)) fail(lv, `file name "${n}" must look like name.py`);
  const entry = spec.files.find((f) => f.name === spec.entry);
  if (!entry) fail(lv, `entry file ${spec.entry} is not in files`);
  else if (entry.editable || isTestFile(entry.name)) fail(lv, "the entry file must be read-only and not a test file");
  const editable = spec.files.filter((f) => f.editable);
  if (!editable.length) fail(lv, "a project needs at least one editable file");
  const sol = splitFiles(lv.solution);
  for (const f of editable) if (sol[f.name] === undefined) fail(lv, `solution has no ${f.name} (join the editable files with joinFiles)`);
  for (const n of Object.keys(sol)) if (!editable.some((f) => f.name === n)) fail(lv, `solution has ${n}, which is not an editable file`);
  const report = (text) => checkProject(lv, text);
  const r = report(lv.solution);
  const say = (x) =>
    x.error
      ? x.error.message
      : x.missing.length
        ? `missing tests ${x.missing.join(", ")}`
        : x.tests.find((t) => !t.pass)
          ? `test ${x.tests.find((t) => !t.pass).name} fails: ${x.tests.find((t) => !t.pass).message}`
          : x.ownProblem ?? (x.maps ? (x.maps.find((m) => !m.win)?.message ?? x.why ?? "wins") : "no tests");
  if (!r.win) fail(lv, `solution does not win: ${say(r)}`);
  if (!r.tests.length) fail(lv, "a project needs at least one test_ function");
  if (r.lines !== lv.par) fail(lv, `par is ${lv.par} but the solution's editable files have ${r.lines} lines`);
  if (spec.own) {
    const f = spec.files.find((x) => x.name === spec.own.file);
    if (!f || !f.editable || !isTestFile(f.name)) fail(lv, "own.file must be an editable test file");
    if (!(spec.own.min >= 1)) fail(lv, "own.min must be 1 or more");
    for (const n of Object.keys(spec.own.catch ?? {})) if (!names.includes(n)) fail(lv, `own.catch names ${n}, which is not a file`);
  }
  // the lesson is needed: the start, an empty module and every mustFail program lose
  if (report(null).win) fail(lv, "the starting files already win");
  const empty = joinFiles(Object.fromEntries(editable.filter((f) => !isTestFile(f.name)).map((f) => [f.name, "pass"])));
  if (report(empty).win) fail(lv, "empty modules win");
  if (lv.tag === "Debug" && starterText(spec) === lv.solution) fail(lv, "debug level starts with the solution");
  if (lv.island > 12 && !(lv.mustFail ?? []).length) fail(lv, "World 3 and later levels need a mustFail program (the simpler idea that must lose)");
  for (const [i, src] of (lv.mustFail ?? []).entries()) {
    for (const n of Object.keys(splitFiles(src))) if (!editable.some((f) => f.name === n)) fail(lv, `mustFail ${i + 1} has ${n}, which is not an editable file`);
    if (!Object.keys(splitFiles(src)).length) fail(lv, `mustFail ${i + 1} has no file marks (use joinFiles)`);
    if (report(src).win) fail(lv, `mustFail program ${i + 1} wins, so the lesson isn't needed`);
  }
  // deleting a read-only test file's test is impossible (locked); deleting a starting test in an editable file is caught
  for (const f of editable.filter((x) => isTestFile(x.name) && testNames(x.code).length)) {
    const cut = joinFiles({ ...sol, [f.name]: "pass" });
    if (report(cut).win) fail(lv, `deleting the starting tests in ${f.name} still wins`);
  }
  const specs = [lv, ...(lv.tests ?? [])];
  const outs = specs.map((m) => (m.out ?? []).join("\n"));
  if (outs.some((o) => o) && new Set(outs).size !== outs.length) fail(lv, "two maps expect the same printed answer, so a typed-in answer could pass");
  const vars = specs.map((m) => JSON.stringify(m.vars ?? {}));
  if (vars.some((v) => v !== "{}") && new Set(vars).size !== vars.length) fail(lv, "two maps give the same data variables");
  void projectFiles;
  return `project: ${spec.files.length} files (${editable.length} editable), ${r.tests.length} tests${spec.own ? ` (${r.tests.filter((t) => t.own).length} own)` : ""}, par ${lv.par} lines, ${specs.length} map${specs.length > 1 ? "s" : ""}`;
}

function checkPy2(lv) {
  if (lv.project) return checkProjectLevel(lv);
  const maps = [lv, ...(lv.tests ?? [])].map((m, i) => checkMap(lv, m, i ? `test ${i}` : "map", true));
  if (!lv.python) fail(lv, "World 2 levels must be typed Python (python: true)");
  const parse = (src, what) => {
    try {
      return parsePy2(src, py2Options(lv));
    } catch (e) {
      fail(lv, `${what} does not parse: ${e.message}`);
      return null;
    }
  };
  const prog = parse(lv.solution, "solution");
  if (!prog) return;
  if (prog.lines !== lv.par) fail(lv, `par is ${lv.par} but the solution has ${prog.lines} lines`);
  levelPy2(lv, prog).forEach((r, i) => !r.win && fail(lv, `solution fails on ${i ? `test ${i}` : "the main map"}: ${r.message} (${r.failPath})`));
  if (runPy2All(lv, parsePy2("", py2Options(lv))).some((r) => r.win)) fail(lv, "empty program wins");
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
  console.log(`Island ${isl.id} · ${isl.name} (${isl.gradeId})`);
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
      else if (lv.kind === "predict") info = checkPredictLevel(lv);
      else if (lv.kind === "bits") info = checkBits(lv);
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
    const sig = (x) => x.steps.filter((s) => s.event !== "win").map((s) => s.event + s.state.dir).join(",");
    if (res.every((x) => sig(x) === sig(res[0]))) fail(tag, "every round takes the same moves, so a memorised path would win");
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
  for (const k of SKILLS) if (k.soon !== !k.levels.length) fail(tag, `skill ${k.id}: "coming soon" must mean it has no levels`);
  if (new Set(SKILLS.map((k) => k.id)).size !== SKILLS.length) fail(tag, "two skills share an id");
  for (const l of ALL_LEVELS) if (!SKILLS.some((k) => k.id !== "efficiency" && k.levels.some((x) => x.n === l.n))) fail(tag, `level ${l.n} trains no skill (a Grade 7-12 code level needs py2Tags such as "var", "logic" or "algo"; any other level needs an island strand some skill in skills.ts counts)`);
  const all = Object.fromEntries(ALL_LEVELS.map((l) => [l.n, { done: true, parStar: true, first: 9, bestBlocks: 5 }]));
  if (skillScores(all).some((x) => !x.skill.soon && x.pct !== 100)) fail(tag, "finishing every level should master every skill");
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
  if (problems === before) console.log(`  ✓ ${SKILLS.filter((k) => !k.soon).length} skills (+${SKILLS.filter((k) => k.soon).length} coming soon) cover all ${ALL_LEVELS.length} levels; Creator Mode maps, checks and palettes work`);
}

// ---------------------------------------------------------------- Game Maker (level rules and games)
// Synthetic made levels and saves: the rules judge programs the way the maker set them, games
// survive deleted levels, and saves from before rules and games still load and play.
if (!only) {
  console.log("\nGame Maker (level rules and games)");
  const before = problems;
  const expect = (label, ok) => {
    if (ok) return;
    problems++;
    console.log(`  ✗ ${label}`);
  };
  // the starter strip with a gear one step off the path: (3,2), above the strip
  const g = starterGrid();
  g[2][3] = { h: 1, o: "G" };
  const spec = gridToSpec(g);
  const straight = parsePython("for i in range(5):\n    forward()");
  const flat5 = parsePython("forward()\nforward()\nforward()\nforward()\nforward()");
  const viaGear = parsePython(["forward()", "forward()", "left()", "forward()", "right()", "right()", "forward()", "left()", "forward()", "forward()", "forward()"].join("\n"));
  const all = ["F", "L", "R", "J", "M", "rep", "until", "while", "if", "ifelse", "fn"];
  const rules = (r) => ({ goal: "gears", blocks: all, backpack: null, theme: "meadow", night: false, ...r });
  const lv = (r) => ({ id: "L1", name: "Test", ...spec, par: 2, solution: "", created: "", rules: rules(r) });

  // goal
  const gearGoal = lv({ goal: "gears" });
  const gearRun = runProgram(parseCustom(gearGoal), straight);
  expect("gear goal: reaching the flag without the gear must fail", !gearRun.win && gearRun.reason === "gears" && !customWins(gearGoal, straight));
  expect("gear goal: collecting the gear, then the flag wins", customWins(gearGoal, viaGear));
  expect("flag goal: the gear is a bonus, the flag alone wins", customWins(lv({ goal: "flag" }), straight) && customWins(lv({ goal: "flag" }), viaGear));
  expect("flag goal: the block editor's level agrees (runAll)", runAll(customCodeLevel(lv({ goal: "flag" }), all), straight).every((r) => r.win));
  expect("gear goal: the block editor's level agrees (runAll)", runAll(customCodeLevel(gearGoal, all), straight).every((r) => !r.win));
  expect("an old level without rules still needs every gear", !customWins({ ...spec }, straight) && customWins({ ...spec }, viaGear));
  expect("a gear goal on a map without gears is refused in the Rules step", !!checkRuleSetup(rules({ goal: "gears" }), starterGrid()) && !checkRuleSetup(rules({ goal: "flag" }), starterGrid()));
  expect("default rules pick the gear goal only when the map has gears", defaultRules(all, true).goal === "gears" && defaultRules(all, false).goal === "flag");

  // backpack
  const pack = lv({ goal: "flag", backpack: 4 });
  expect("backpack: a program over the backpack fails", /backpack only holds 4 blocks, and this program has 5/.test(checkRules(pack, flat5) ?? "") && !customWins(pack, flat5));
  expect("backpack: a program that fits wins", checkRules(pack, straight) === null && customWins(pack, straight));

  // allowed blocks
  const noLoops = lv({ goal: "flag", blocks: ["F", "L", "R"] });
  expect("blocks: a block outside the allowed set fails", /don't allow Repeat/.test(checkRules(noLoops, straight) ?? "") && !customWins(noLoops, straight));
  expect("blocks: only allowed blocks may run", checkRules(noLoops, flat5) === null && customWins(noLoops, flat5));
  const ifOnly = parsePython("while not at_flag():\n    if path_ahead():\n        forward()");
  expect("blocks: an If fits an If / else rule, Repeat until fits Repeat while", checkRules(lv({ goal: "flag", blocks: ["F", "while", "ifelse"] }), ifOnly) === null);
  expect("blocks: a level shows only the allowed blocks", customCodeLevel(noLoops, all).palette.join() === "F,L,R");
  expect("blocks: every block has a name for rule messages", all.every((p) => PAL_NAME[p]));

  // Python rules
  const py = lv({ goal: "flag", python: true, backpack: 3 });
  expect("python: a loop in Python wins", customPyWins(py, "for i in range(5):\n    forward()"));
  expect("python: a program over the backpack (in lines) fails", !customPyWins(py, "forward()\nforward()\nforward()\nforward()\nforward()"));
  expect("python: the gear goal holds in Python too", !customPyWins(lv({ goal: "gears", python: true }), "for i in range(5):\n    forward()"));
  expect("python: a Python level refuses block programs", !!checkRules(py, straight) && customCodeLevel(py, all).py2 === true);

  // saves from before rules and games
  const old = { id: "L0", name: "⭐ Tiny Trail", heights: spec.heights, objects: spec.objects, par: 11, solution: toPython(viaGear), created: "2026-01-01" };
  const loaded = cleanMade([old, { id: 5 }, null, { ...old, id: "L9", heights: ["1"], objects: [] }]);
  expect("old saves: a level without rules still loads (junk entries are dropped)", loaded.length === 1 && loaded[0].rules === undefined && loaded[0].name === old.name);
  expect("old saves: it plays as before (every gear, blocks the player knows, meadow by day)", rulesOf(loaded[0]).goal === "gears" && rulesOf(loaded[0]).blocks === null && rulesOf(loaded[0]).theme === "meadow");
  expect("old saves: its stored solution still wins", customWins(loaded[0], parsePython(loaded[0].solution)));
  // Nano's moves changed (Jump hops in place on flat ground, Mine needs a rock): a level saved before
  // that, whose maker's program no longer wins, stays playable without its backpack
  const hopOld = { ...lv({ goal: "flag", backpack: 2 }), id: "L7", par: 2, solution: "for i in range(5):\n    jump()" };
  expect("old moves: a level whose saved program still wins is not flagged", madeStillWins({ ...hopOld, solution: "for i in range(5):\n    forward()" }) && madeStillWins({ ...hopOld, solution: "" }) && madeStillWins(loaded[0]));
  expect("old moves: a saved Jump-only program on flat ground is flagged", !madeStillWins(hopOld));
  const relaxed = relaxMade(hopOld);
  expect("old moves: the flagged level drops its backpack and stays winnable", relaxed.rules.backpack === null && hopOld.rules.backpack === 2 && customWins(relaxed, flat5) && !customWins(hopOld, flat5));
  expect("old moves: a saved Python program that mines at air is flagged", !madeStillWins({ ...hopOld, rules: rules({ goal: "flag", python: true }), solution: "mine()\nfor i in range(5):\n    forward()" }));
  expect("old saves: no games is an empty list", cleanGames(undefined, loaded).length === 0);
  const junk = cleanRules({ goal: "lava", blocks: ["F", "rocket", "rep"], backpack: 9999, theme: "moon", night: "yes" });
  expect("damaged rules are cleaned", junk.goal === "gears" && junk.blocks.join() === "F,rep" && junk.backpack === 40 && junk.theme === "meadow" && junk.night === false);
  const shrunk = cleanMade([{ ...lv({ goal: "flag", backpack: 1 }), par: 5 }, { ...lv({ goal: "flag", backpack: 1 }), id: "L2", par: 99 }]);
  expect("a damaged backpack smaller than the maker's score is grown back (or dropped)", shrunk[0].rules.backpack === 5 && shrunk[1].rules.backpack === null);
  expect("rules survive a save round trip", JSON.stringify(cleanMade(JSON.parse(JSON.stringify([lv({ goal: "flag", backpack: 7, night: true, theme: "city" })])))[0].rules) === JSON.stringify(rules({ goal: "flag", backpack: 7, night: true, theme: "city" })));

  // games
  const made = ["A", "B", "C"].map((id) => ({ ...old, id }));
  const game = { id: "G1", name: "🎮 The Great Robot Quest", story: 2, levels: ["A", "B", "C"], created: "" };
  const pair = { id: "G2", name: "🏆 The Lost Gear Trip", story: 0, levels: ["A", "B"], created: "" };
  expect("games: a good game passes", checkGame(game, made, []) === null);
  expect("games: one level is too few, 6 is too many, twice is refused", !!checkGame({ ...game, levels: ["A"] }, made, []) && !!checkGame({ ...game, levels: ["A", "B", "C", "A", "B", "C"] }, made, []) && !!checkGame({ ...game, levels: ["A", "A"] }, made, []));
  expect("games: at most 6 games", !!checkGame(game, made, Array.from({ length: 6 }, (_, i) => ({ ...game, id: `G${i}` }))));
  const after = gamesWithout([game, pair], "B");
  expect("games: a saved game survives a deleted level", after.length === 1 && after[0].id === "G1" && after[0].levels.join() === "A,C");
  expect("games: a game left with 1 level is removed (and the maker is warned first)", !after.some((x) => x.id === "G2") && gamesLostWith([game, pair], "B").map((x) => x.id).join() === "G2");
  const reloaded = cleanGames([game, pair, { id: "G3", name: "x", story: 99, levels: ["A", "C", "C", "Z"] }, "junk"], made.filter((l) => l.id !== "B"));
  expect("games: loading drops missing levels, repeats and games under 2 levels", reloaded.map((x) => `${x.id}:${x.levels.join("")}:${x.story}`).join() === "G1:AC:2,G3:AC:0");
  let play;
  const steps = [];
  for (const id of ["A", "C", "B"]) {
    const r = advanceGame(game, play, id);
    play = r.play;
    steps.push(r.trophy);
  }
  expect("games: the trophy comes once, after the last level", steps.join() === "false,false,true" && play.done && nextGameLevel(game, play) === null);
  expect("games: next level follows the maker's order", nextGameLevel(game, { cleared: ["A"], done: false }) === "B" && nextGameLevel(game, undefined) === "A");
  expect("games: winning again gives no second trophy", advanceGame(game, play, "A").trophy === false);
  expect("games: a deleted level doesn't block a trophy", advanceGame(after[0], { cleared: ["A"], done: false }, "C").trophy === true);
  expect("games: 8 stories, English word lists", GAME_STORIES.length === 8 && !/[^ -~]/.test([...GAME_A, ...GAME_B, ...GAME_C, ...GAME_STORIES.flatMap((x) => [x.title, x.text]), ...GOALS.map((x) => x.label), ...THEMES.map((x) => x.label)].join("")));
  if (problems === before) console.log("  ✓ goals, backpacks, allowed blocks and Python rules judge programs right; games survive deleted levels; old saves load and play");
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
  const COLOUR_KINDS = COLOURS.filter((k) => k !== "skin");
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
    if (i.badge && !saveSrc.includes(`id: "${i.badge}"`) && !JOB_BADGES.some((b) => b.id === i.badge)) failW(i.id, `badge "${i.badge}" does not exist`);
    if (/[^ -~]/.test(i.name)) failW(i.id, "EP mode: item names English only");
  }
  for (const [kind, list] of Object.entries(STYLE_LISTS)) {
    for (const v of list) if (!SHOP.some((i) => i.kind === kind && i.value === v)) failW(kind, `"${v}" has no shop item`);
    // every style id has its own 3D renderer (no silent fallback to the default)
    if (!RENDERERS[kind]) failW(kind, "no 3D renderer table");
    else for (const v of list) if (!RENDERERS[kind].includes(v)) failW(kind, `"${v}" has no 3D renderer`);
    // a free starter set: every part has at least 2 free choices (so every child looks unique on day one)
    const free = SHOP.filter((i) => i.kind === kind && i.price === 0 && !i.skill && !i.team && !i.badge);
    if (free.length < 2) failW(kind, `only ${free.length} free item(s): the starter set needs at least 2`);
  }
  for (const kind of COLOUR_KINDS) if (SHOP.filter((i) => i.kind === kind && i.price === 0 && !i.skill && !i.team && !i.badge).length < 1) failW(kind, "no free colour");
  const styleItems = SHOP.filter((i) => STYLE_LISTS[i.kind]);
  if (styleItems.length < 120) failW("catalogue", `only ${styleItems.length} style items (want 120+)`);
  const freeStyles = styleItems.filter((i) => i.price === 0 && !i.skill && !i.team && !i.badge && !["none", "plain"].includes(i.value));
  if (freeStyles.length < 50) failW("catalogue", `only ${freeStyles.length} free style items in the starter set (want 50+)`);
  const hairStyles = SHOP.filter((i) => i.kind === "hairStyle");
  if (hairStyles.length < 25) failW("hair", `only ${hairStyles.length} hair styles (hair is the biggest wardrobe)`);
  // things bought before the face split still exist under their new names
  for (const [from, to] of Object.entries(RENAMED_ITEMS)) {
    if (SHOP.some((i) => i.id === from)) failW(from, "renamed item still in the shop under its old id");
    if (!SHOP.some((i) => i.id === to)) failW(from, `renamed to "${to}", which is not in the shop`);
  }
  // every item says how to get it: a price, a skill, team stars or a badge
  for (const i of SHOP) if (typeof i.price !== "number" || !Number.isInteger(i.price)) failW(i.id, "price must be a whole number of Bits");
  for (const list of [POSES, BACKDROPS]) if (new Set(list.map((x) => x.id)).size !== list.length) failW("photos", "pose or backdrop ids must be unique");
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
    if (i.kind === "nano" || i.kind === "eyes") continue;
    // some colours only show with a certain style (tips colour needs tips): compare on that style
    const b = { ...base, ...(SHOWS_COLOUR[i.kind] ?? {}) };
    if (b[i.kind] === i.value) continue;
    bot.setLook(b);
    const bSig = sig(bot);
    bot.setLook({ ...b, [i.kind]: i.value });
    if (sig(bot) === bSig) failW(i.id, "the 3D avatar draws it the same as the default (not rendered?)");
  }
  // every style also draws under a covering hat and with the biggest hair (no crash, no leftovers)
  for (const i of styleItems) {
    try {
      bot.setLook({ ...base, hat: "wizard", hairStyle: "afro", [i.kind]: i.value });
    } catch (e) {
      failW(i.id, `drawing it crashed: ${e.message}`);
    }
  }
  bot.setLook(base);
  if (bot.partCount() !== baseParts || sig(bot) !== baseSig) failW("avatar", "changing looks leaves extra meshes behind");
  // play together: the server keeps every shop look and cleans junk
  const player = (look) => cleanPlayer({ id: "verify1234", name: "Tester", emoji: "🙂", look });
  for (const i of SHOP) {
    const p = player({ ...DEFAULT_LOOK, [i.kind]: i.value });
    if (p?.look[i.kind] !== i.value) failW(i.id, "cleanPlayer drops it");
  }
  const junk = player({
    hairStyle: "<b>", face: 42, top: "constructor", hat: "toString", shirt: "red", shoes: "#12345", back: null, held: "rocket", extra: "x",
    eyeStyle: "__proto__", glasses: ["round"], pet: { kind: "cat" }, clip: "stars ", band: "TIARA", acc: "#ff5ca8ff", iris: "blue", hair2: "", fabric: "plain;", pet2: "dog",
  });
  if (JSON.stringify(junk?.look) !== JSON.stringify(DEFAULT_LOOK)) failW("cleanPlayer", `junk must become the default look, got ${JSON.stringify(junk?.look)}`);
  if (JSON.stringify(player("not a look")?.look) !== JSON.stringify(DEFAULT_LOOK)) failW("cleanPlayer", "a missing look must become the default");
  if (player(old)?.look.skin !== old.skin) failW("cleanPlayer", "a look from an older tablet loses its colours");
  // a look stays small whatever is sent (ids and colours only, never shapes)
  {
    const huge = Object.fromEntries(Array.from({ length: 2000 }, (_, i) => [`k${i}`, "x".repeat(50)]));
    const big = cleanLook({ ...huge, hairStyle: "y".repeat(100000), top: "dress" });
    if (Object.keys(big).length !== Object.keys(DEFAULT_LOOK).length || big.top !== "dress" || big.hairStyle !== DEFAULT_LOOK.hairStyle) failW("cleanLook", "unknown fields must be dropped and long junk ignored");
    let longest = DEFAULT_LOOK;
    for (const [k, list] of Object.entries(STYLE_LISTS)) longest = { ...longest, [k]: [...list].sort((a, b) => b.length - a.length)[0] };
    const bytes = JSON.stringify(cleanLook(longest)).length;
    if (bytes > 1000) failW("cleanLook", `a full look is ${bytes} bytes (keep it under 1000)`);
    // the server accepts a look using every catalogue item at once (one per part)
    const full = cleanLook(Object.fromEntries(Object.keys(STYLE_LISTS).map((k) => [k, SHOP.filter((i) => i.kind === k).at(-1).value])));
    for (const k of Object.keys(STYLE_LISTS)) if (full[k] !== SHOP.filter((i) => i.kind === k).at(-1).value) failW("cleanLook", `drops ${k} in a full look`);
  }
  // old faces become the new parts (an old save or an older tablet still shows what the child picked)
  for (const [face, want] of [["glasses", { glasses: "round", face: "smile" }], ["shades", { glasses: "shades" }], ["freckles", { sticker: "freckles" }], ["stars", { eyeStyle: "stars" }], ["sleepy", { eyeStyle: "sleepy", face: "sleepy" }]]) {
    const up = cleanLook({ ...old, face });
    for (const [k, v] of Object.entries(want)) if (up[k] !== v) failW("old face", `"${face}" should give ${k} = ${v}, got ${up[k]}`);
    if (JSON.stringify(cleanLook(up)) !== JSON.stringify(up)) failW("old face", `"${face}" does not stay the same when cleaned again`);
  }
  if (cleanLook({ ...DEFAULT_LOOK, face: "glasses", eyeStyle: "round" }).glasses !== "none") failW("old face", "a new look (with eyeStyle) must not be treated as old");
  // a room never shows twins: own looks are kept, default looks get different colours
  {
    const mk = (id, look) => ({ id, name: id, emoji: "🙂", look });
    const own = { ...DEFAULT_LOOK, shirt: "#2ecc71" };
    const four = [mk("aaaaaaaa", DEFAULT_LOOK), mk("bbbbbbbb", own), mk("cccccccc", {}), mk("dddddddd", "junk")];
    const rl = roomLooks(four);
    const shirts = four.map((p) => rl[p.id]?.shirt);
    if (new Set(shirts).size !== 4) failW("roomLooks", `players must look different, got shirts ${shirts.join(" ")}`);
    if (JSON.stringify(rl.bbbbbbbb) !== JSON.stringify(cleanLook(own))) failW("roomLooks", "a player's own look must be kept");
    if (JSON.stringify(rl.aaaaaaaa) !== JSON.stringify(DEFAULT_LOOK)) failW("roomLooks", "the first default player keeps the default look");
    if (JSON.stringify(roomLooks(four)) !== JSON.stringify(rl)) failW("roomLooks", "must be the same on every tablet");
  }
  // room codes: 6 characters without look-alikes; live-talk signals are cut to size
  {
    if (/[01OIL]/.test(CODE_CHARS)) failW("room codes", "look-alike characters in CODE_CHARS");
    for (const ok of ["ABC234", "ZZZZZZ", normCode(" abc-234 ")]) if (!isCode(ok)) failW("room codes", `${ok} should be a code`);
    for (const bad of ["1234", "ABCDE", "ABC2340", "ABCD10", "abc234", "ABCDO2", null]) if (isCode(bad)) failW("room codes", `${bad} must not be a code`);
    if (!cleanSignal({ kind: "offer", sdp: "v=0" }) || cleanSignal({ kind: "offer", sdp: "x".repeat(MAX_SDP + 1) }) || cleanSignal({ kind: "hack" }))
      failW("cleanSignal", "offers must be kept and junk or huge ones dropped");
    const ice = cleanSignal({ kind: "ice", candidate: "candidate:1", sdpMid: "0", sdpMLineIndex: 99, extra: "x" });
    if (JSON.stringify(ice) !== JSON.stringify({ kind: "ice", candidate: "candidate:1", sdpMid: "0", sdpMLineIndex: null })) failW("cleanSignal", `ICE not cleaned: ${JSON.stringify(ice)}`);
  }
  // the Fashion Show rules
  {
    const failS = (msg) => failW("Fashion Show", msg);
    const ids = ["aaaa1111", "bbbb2222", "cccc3333"];
    const host = ids[0];
    let st = null;
    const go = (by, op) => {
      const r = showAct(st, ids, host, by, op, 1000);
      if (r.ok) st = r.show;
      return r;
    };
    if (showAct(null, [host], host, host, { act: "start" }).ok) failS("a show needs at least 2 players");
    if (!go(host, { act: "start", theme: 99 }).ok || st.theme !== 0 || st.phase !== "walk") failS("start should work (a bad theme becomes 0)");
    if (go(host, { act: "start", theme: 1 }).ok) failS("only one show at a time");
    if (go(ids[2], { act: "next" }).ok) failS("only the walker (or the room owner) moves the show on");
    if (go(ids[0], { act: "vote", target: ids[1], stars: 3 }).ok) failS("no stars while walking");
    go(ids[0], { act: "next" });
    go(ids[1], { act: "next" });
    if (st.phase !== "walk" || st.turn !== 2) failS("walkers go in turn");
    go(ids[2], { act: "next" });
    if (st.phase !== "vote") failS("after the last walker it's time for stars");
    if (go(ids[0], { act: "vote", target: ids[0], stars: 3 }).ok) failS("you can't give yourself stars");
    for (const bad of [0, 4, 2.5, "3", null]) if (go(ids[0], { act: "vote", target: ids[1], stars: bad }).ok) failS(`${bad} stars must be refused`);
    if (go(ids[0], { act: "vote", target: "zzzz9999", stars: 2 }).ok) failS("stars only for players in the show");
    go(ids[0], { act: "vote", target: ids[1], stars: 3 });
    go(ids[0], { act: "vote", target: ids[2], stars: 1 });
    const mid = showView(st);
    if (Object.keys(mid.stars).length || mid.winners.length || "votes" in mid) failS("stars must stay secret until the end");
    if (mid.voted.join() !== ids[0]) failS(`voted should list who finished, got ${mid.voted}`);
    go(ids[1], { act: "vote", target: ids[0], stars: 2 });
    go(ids[1], { act: "vote", target: ids[2], stars: 2 });
    go(ids[2], { act: "vote", target: ids[0], stars: 1 });
    if (st.phase !== "vote") failS("the show must wait for everyone");
    go(ids[2], { act: "vote", target: ids[1], stars: 3 });
    if (st.phase !== "done") failS("the show ends when everyone has voted");
    if (st.stars[ids[1]] !== 6 || st.winners.join() !== ids[1]) failS(`winner should be ${ids[1]} with 6 stars, got ${JSON.stringify(st.stars)} ${st.winners}`);
    if (!go(ids[2], { act: "close" }).ok || st !== null) failS("anyone can close a finished show");
    // someone leaves mid-show: it goes on without them
    st = null;
    go(host, { act: "start", theme: 2 });
    let left = showLeave(st, ids[0], ids.slice(1));
    if (!left || left.order.includes(ids[0]) || left.order[left.turn] !== ids[1]) failS("a walker who leaves is skipped");
    left = showLeave(left, ids[1], [ids[2]]);
    if (!left || left.phase === "walk" && left.order[left.turn] !== ids[2]) failS("the show goes on with who is left");
    if (showLeave(left, ids[2], []) !== null) failS("an empty show closes");
    if (SHOW_THEMES.length < 6 || SHOW_THEMES.some((t) => /[^ -~]/.test(t.name))) failS("theme cards: 6+, English names");
  }
  if (problems === before) console.log(`  ✓ ${SHOP.length} Style Studio items (${styleItems.length} styles, ${freeStyles.length} free to start): known ids, drawn in 3D, fair prices, safe for play together; Fashion Show rules`);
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

// ---------------------------------------------------------------- curriculum and progression
if (!only) {
  console.log("\nCurriculum and progression");
  const before = problems;
  const bad = (msg) => {
    problems++;
    console.log(`  ✗ ${msg}`);
  };
  // the generated files must match the JSON (run npm run gen:curriculum after changing it)
  for (const [path, text] of Object.entries(renderCurriculum())) {
    let disk = "";
    try {
      disk = readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
    } catch {
      /* missing: reported below */
    }
    if (disk.replace(/\r\n/g, "\n") !== text) bad(`${path} is out of date: run npm run gen:curriculum`);
  }
  // the light level index pages use must match the full levels (run npm run gen:levels after changing levels)
  for (const path of staleLevelIndex()) bad(`${path} is out of date: run npm run gen:levels`);
  if (INDEX_LEVELS.length !== ALL_LEVELS.length) bad(`level index has ${INDEX_LEVELS.length} levels, the islands ${ALL_LEVELS.length}`);
  for (const [k, isl] of ISLANDS.entries()) {
    const idx = INDEX_ISLANDS[k];
    if (idx.levels.length !== isl.levels.length || idx.name !== isl.name) bad(`island ${k + 1}: index and full data differ`);
    isl.levels.forEach((l, j) => {
      const i = idx.levels[j];
      const { n, island, idx: at, ...entry } = i ?? {};
      const want = { ...infoOf(l), n: l.n, island: l.island, idx: l.idx };
      const sorted = (o) => JSON.stringify(Object.fromEntries(Object.entries(o).sort()));
      if (!i || sorted({ ...entry, n, island, idx: at }) !== sorted(want)) bad(`level ${l.n}: index entry does not match the level`);
    });
  }
  if (LOST_LEVELS.length !== ALL_LEVELS.filter((l) => l.objects.some((r) => r.includes("L"))).length) bad("Lost Gear levels in the index do not match the levels");
  // per-island loading gives the same level as the full data
  for (const n of [1, 101, ALL_LEVELS[ALL_LEVELS.length - 1].n]) {
    const got = await loadLevel(n);
    const want = ALL_LEVELS.find((l) => l.n === n);
    if (JSON.stringify(got) !== JSON.stringify(want)) bad(`loadLevel(${n}) does not give the full level`);
  }
  const ids = GRADES.flatMap((g) => g.islands);
  for (const id of ids) if (!ISLANDS[id - 1] || ISLANDS[id - 1].gradeId !== GRADES.find((g) => g.islands.includes(id)).id) bad(`grade island ${id} does not exist or has the wrong grade`);
  if (PLAY_ORDER.length !== ISLANDS.length || new Set(PLAY_ORDER).size !== ISLANDS.length) bad(`play order has ${PLAY_ORDER.length} entries (${new Set(PLAY_ORDER).size} different) for ${ISLANDS.length} islands`);
  for (const isl of ISLANDS) if (!PLAY_ORDER.includes(isl.id)) bad(`island ${isl.id} is missing from the play order`);
  ISLANDS.forEach((isl, k) => isl.id !== k + 1 && bad(`ISLANDS[${k}] has id ${isl.id}`));
  // saves key levels by number and store badge ids: the first 20 islands must never move
  const FIRST = [
    ["Sprout Isle", "bridge-builder", 1], ["Loop Mines", "loop-legend", 1], ["Sensor Forest", "path-finder", 1], ["Data Farm", "data-farmer", 1],
    ["Nano's Training Hall", "ai-teacher", 1], ["Reward Maze", "maze-master", 1], ["Chatty Harbor", "chat-champ", 1], ["Smart City", "city-hero", 1],
    ["Variable Valley", "variable-voyager", 2], ["Logic Lighthouse", "logic-keeper", 2], ["List Canyon", "list-ranger", 2], ["Neural Peak", "neural-pilot", 2],
    ["Function Forge", "function-smith", 3], ["Search Sands", "search-scout", 3], ["Sort Station", "sort-master", 3], ["Cipher Citadel", "code-breaker", 3],
    ["Dictionary Delta", "data-wrangler", 4], ["Recursion Ridge", "recursion-ranger", 4], ["Graph Galaxy", "path-planner", 4], ["AI Summit", "ai-engineer", 4],
  ];
  FIRST.forEach(([name, badge, world], k) => {
    const isl = ISLANDS[k];
    if (isl.name !== name || isl.badge.id !== badge || isl.world !== world) bad(`island ${k + 1} must stay "${name}" (badge ${badge}, world ${world}), got "${isl.name}" (${isl.badge.id}, world ${isl.world})`);
    if (isl.levels.length !== 5) bad(`island ${k + 1} ${name} lost its levels`);
  });
  const badges = ISLANDS.map((i) => i.badge.id);
  if (new Set(badges).size !== badges.length) bad("two islands share a badge id");
  if (badges.includes("first-steps")) bad('island badge "first-steps" clashes with the First Steps badge');
  if (Object.keys(ISLAND_META).length !== ISLANDS.length) bad("ISLAND_META and the island files disagree");
  // new ids follow the JSON order, so inserting an island there would shift every later id (and saved
  // levels): each island file's header names its island, and that name must still match the id
  for (const isl of ISLANDS.slice(20)) {
    const head = readFileSync(new URL(`../src/lib/botopia/islands/i${isl.id}.ts`, import.meta.url), "utf8").match(/^\/\/ Island (\d+) "([^"]*)"/);
    if (!head) bad(`islands/i${isl.id}.ts must keep its header line: // Island ${isl.id} "${isl.name}" ...`);
    else if (Number(head[1]) !== isl.id || head[2] !== isl.name)
      bad(`islands/i${isl.id}.ts says island ${head[1]} "${head[2]}" but id ${isl.id} is "${isl.name}": an island was inserted, removed or moved in docs/botopia-curriculum.json and every later id shifted (saved levels too). Put it back; never reorder islands there once ids are given out`);
  }

  // progression rules on synthetic saves
  const expect = (ok, msg) => ok || bad(`progression: ${msg}`);
  const done = (...ranges) => Object.fromEntries(ranges.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, k) => [a + k, { done: true }])));
  const g = (id) => GRADES.find((x) => x.id === id).islands;
  const all = () => true;
  const withG1 = (id) => id <= 20 || g("G1").includes(id);
  const first = (id) => (id - 1) * 5 + 1;
  let p;
  // ages
  const ages = [[3, "G1"], [6, "G1"], [7, "G2"], [8, "G3"], [9, "G4"], [12, "G4"], [17, "G4"], [30, "G4"]];
  for (const [age, want] of ages) expect(defaultStartGrade(false, age) === want, `age ${age} should start at ${want}, got ${defaultStartGrade(false, age)}`);
  expect(defaultStartGrade(false, null) === "G4", "no age should start at G4");
  expect(defaultStartGrade(true, 6) === "G1", "a 6-year-old who already played still starts in Little Bots");
  // a 6-year-old who played Sprout Isle before Grade 1 existed: Continue leads into Grade 1, not Grade 4
  p = computePath(done([1, 5]), { startGrade: "G1" }, all);
  expect(p.current === g("G1")[0] && !p.islands[g("G1")[0]].side, "played-before G1 child: Continue goes to the first G1 island");
  // a fresh 6-year-old (G1)
  p = computePath({}, { startGrade: "G1" }, withG1);
  const [m1, m2] = g("G1");
  expect(p.islands[m1].open && !p.islands[m1].side, "fresh G1 child: the first G1 island is open on the main path");
  expect(!p.islands[m2].open && !p.islands[1].open, "fresh G1 child: the second G1 island and Sprout Isle are locked");
  expect(p.current === m1, "fresh G1 child: You are here is on the first G1 island");
  p = computePath(done([first(m1), first(m1) + 4]), { startGrade: "G1" }, withG1);
  expect(p.islands[m2].open && p.islands[m1].done, "beating the first G1 boss opens the second G1 island");
  // while Grade 1 is still being built, a G1 child starts on the first ready island after it
  const old20 = (id) => id <= 20; // the game as it was before the new islands were written
  p = computePath({}, { startGrade: "G1" }, old20);
  expect(p.islands[1].open && PLAY_ORDER.filter((id) => p.islands[id].open).length === 1, "fresh G1 child with no G1 islands ready: only Sprout Isle opens");
  // an old save (levels 1-5 done): starts at G4, G1-G3 become Side Trails, island 2 is the main path
  const old = done([1, 5]);
  p = computePath(old, { startGrade: defaultStartGrade(true, 10) }, all);
  for (const id of [...g("G1"), ...g("G2"), ...g("G3")]) expect(p.islands[id].open && p.islands[id].side, `old save: island ${id} (G1-G3) is an open side trail`);
  expect(p.islands[2].open && !p.islands[2].side, "old save: Loop Mines is open on the main path");
  expect(!p.islands[g("G4")[2]].open, "old save: the island after Loop Mines is still locked");
  expect(p.current === 2 && p.next?.n === 6, "old save: Continue plays level 6");
  p = computePath(old, { startGrade: "G4" });
  expect(p.islands[2].open && !p.islands[3].open, "old save, today's islands: island 2 open, island 3 locked");
  // islands before the furthest progress are side trails (a new island added behind the child)
  p = computePath(done([1, 10], [11, 12]), { startGrade: "G4" }, all);
  const [, , nook, dell] = g("G4");
  expect(p.islands[nook].open && p.islands[dell].open && !p.islands[nook].side && p.islands[3].open, "islands behind the furthest progress open (and are not optional)");
  expect(p.current === nook, "Continue picks up a new island behind the child's progress, in order");
  // the grade limit stops new islands, never started ones
  p = computePath(done([1, 15]), { startGrade: "G4", maxGrade: "G4" }, old20);
  expect(!p.islands[4].open, "grade limit G4: Data Farm (G5) stays closed");
  expect(computePath(done([1, 15]), { startGrade: "G4" }, old20).islands[4].open, "no limit: Data Farm opens after Sensor Forest");
  expect(computePath(done([1, 16]), { startGrade: "G4", maxGrade: "G4" }).islands[4].open, "grade limit never closes an island already started");
  // levels, Next and demo
  p = computePath(old, { startGrade: "G4" });
  expect(levelOpenIn(p, old, ISLANDS[1].levels[0]) && !levelOpenIn(p, old, ISLANDS[1].levels[1]), "only the first level of a new island is open");
  const nx = nextAfter(p, old, ISLANDS[0].levels[4]);
  expect(nx?.newIsland && nx.level.n === 6, "Next after Sprout Isle's boss goes to Loop Mines level 1");
  expect(nextAfter(p, old, ISLANDS[0].levels[1])?.level.n === 3, "Next after level 2 is level 3");
  p = computePath({}, { startGrade: "G1", demo: true });
  expect(ISLANDS.every((i) => p.islands[i.id].open === p.islands[i.id].ready), "demo mode opens every ready island");
  if (problems === before) console.log(`  ✓ ${GRADES.length} grades, ${ISLANDS.length} islands in play order, generated files up to date, progression rules hold`);
}

// ---------------------------------------------------------------- predict levels (PRIMM)
// Predict levels (on islands, and the samples in scripts/fixtures/predict-levels.ts)
//   - the program parses and is not empty; text views have a lang and a py2 reference that runs
//   - the true answer is computed by the simulators: choices hold it exactly once, end_tile / facing
//     / count answers are not trivial, output / table programs print, table rows fit the columns
//   - tap_lines: the fixes make the program win (or print what the reference prints), the program
//     fails without them, and every listed line is really needed
//   - Little Bots levels only ask picture questions (end_tile, facing, choose outcomes)
function checkPredictLevel(lv) {
  [lv, ...(lv.tests ?? [])].forEach((m, i) => checkMap(lv, m, i ? `test ${i}` : "map", true));
  for (const m of checkPredict(lv)) fail(lv, m);
  return describeTruth(lv);
}
if (!only) {
  console.log("\nPredict samples (verifier fixtures)");
  const asks = new Set();
  const views = new Set();
  PREDICT_SAMPLES.forEach((s, i) => {
    const lv = { ...s, n: 9000 + i, island: "predict", idx: i + 1 };
    const before = problems;
    const info = checkPredictLevel(lv);
    asks.add(lv.ask);
    views.add(lv.view);
    // the true answer is accepted, and a different answer is not
    const t = predictTruth(lv);
    if (!predictRight(lv, t, t.value)) fail(lv, "the true answer is not accepted");
    if (predictRight(lv, t, lv.ask === "count" ? String(Number(t.value) + 1) : `${t.value}x`)) fail(lv, "a wrong answer is accepted");
    if (problems === before) console.log(`  ✓ ${lv.title} — ${info}`);
  });
  for (const a of ["end_tile", "facing", "count", "output", "choose", "table", "tap_lines"]) if (!asks.has(a)) fail({ n: 0, island: "predict", idx: 0, title: "samples" }, `no sample asks ${a}`);
  for (const v of ["blocks", "typed", "py2", "text"]) if (!views.has(v)) fail({ n: 0, island: "predict", idx: 0, title: "samples" }, `no sample uses the ${v} view`);
  // broken copies of the samples: each must be caught, so an author always gets an error
  const byTitle = (t) => PREDICT_SAMPLES.find((s) => s.title === t);
  const broken = [
    ["no right tile", { ...byTitle("Where will Nano stop?"), choices: ["0,0", "1,0", "3,0"] }, "exactly once"],
    ["two right choices", { ...byTitle("Splash or Flag?"), choices: ["fall", "fall", "win"] }, "same"],
    ["unknown outcome", { ...byTitle("Splash or Flag?"), choices: ["fall", "splash"] }, "not an outcome"],
    ["text without reference", { ...byTitle("Doubling Trace"), reference: undefined }, "reference"],
    ["table columns", { ...byTitle("Doubling Trace"), table: { cols: ["i"], fill: [1] } }, "columns"],
    ["facing without turns", { ...byTitle("Spin Spot"), program: "forward()" }, "never turns"],
    ["little output", { ...byTitle("Big Totals"), little: true }, "Little Bots"],
    ["does not parse", { ...byTitle("Big Totals"), program: "print(" }, "parse"],
    ["empty program", { ...byTitle("Stair Count"), program: "  " }, "empty"],
    ["not a real bug", { ...byTitle("Two Little Bugs"), bugLines: [1, 2, 4], fixes: ["count = 0 + 0", "for i in range(3):", "count = count + 1"] }, "not really a bug"],
    ["no bug at all", { ...byTitle("One Wrong Turn"), program: "forward()\nforward()\nright()\nforward()\nforward()", fixes: ["left()"] }, "already works"],
    ["fix doesn't fix", { ...byTitle("One Wrong Turn"), fixes: ["forward()"] }, "still doesn't"],
    ["tracing copy changes the program", { ...byTitle("Tripling Trace"), program: "x = 1\nfor i in range(3):\n    x = x * 2" }, "plus print lines"],
    ["count past the stepper", { ...byTitle("Stair Count"), heights: ["1".repeat(120)], objects: ["E" + ".".repeat(118) + "F"], program: "for i in range(10):\n    for j in range(10):\n        forward()" }, "stepper"],
    ["moves into the water", { ...byTitle("Splash or Flag?"), little: false, choices: undefined, ask: "count" }, "unclear"],
  ];
  const caughtBefore = problems;
  for (const [what, lv, want] of broken) {
    const got = checkPredict(lv);
    if (!got.some((m) => m.includes(want))) {
      problems++;
      console.log(`  ✗ broken sample "${what}" was not caught (expected "${want}", got ${JSON.stringify(got)})`);
    }
  }
  if (problems === caughtBefore) console.log(`  ✓ ${broken.length} broken samples are caught`);
}

// ---------------------------------------------------------------- bits levels (sample fixtures)
// checkBits also runs on real island levels of kind "bits" (see the island loop above).
function checkBits(lv) {
  checkMap(lv, lv, "map", false);
  for (const m of checkBitsLevel(lv)) fail(lv, m);
  let taps = 0;
  let uncounted = false;
  lv.rounds.forEach((r, i) => {
    // the panel's own judging: the solution wins with nothing glowing, the start gets a real explanation
    const start = initialAnswer(r);
    if (!isSolved(r, solutionOf(r)) || wrongItems(r, solutionOf(r)).length) fail(lv, `round ${i + 1}: the panel does not accept the solution`);
    if (!isSolved(r, start) && (!wrongItems(r, start).length || !feedback(r, start) || !readout(r, start))) fail(lv, `round ${i + 1}: a wrong start gets no explanation`);
    const m = minMoves(r);
    if (m === null) uncounted = true;
    else taps += m;
  });
  const modes = [...new Set(lv.rounds.map((r) => r.mode))].join("+");
  return `${lv.rounds.length} round${lv.rounds.length > 1 ? "s" : ""} (${modes}), fewest taps ${taps}${uncounted ? " (+ rle encode)" : ""}${lv.par !== undefined ? `, par ${lv.par}` : ""}`;
}
if (!only) {
  console.log("Bits levels (sample fixtures, on no island)");
  const tagged = (lv, i) => ({ ...lv, n: 0, island: "bits", idx: i + 1 });
  BITS_FIXTURES.forEach((f, i) => {
    const lv = tagged(f, i);
    const before = problems;
    const info = checkBits(lv);
    if (problems === before) console.log(`  ✓ ${lv.tag.padEnd(8)} ${lv.title} — ${info}${lv.little ? ", Little Bots" : ""}`);
  });
  for (const m of ["lamps", "pixels", "rle", "letters", "parity", "rgb"])
    if (BITS_FIXTURES.flatMap((l) => l.rounds).filter((r) => r.mode === m).length < 2) {
      problems++;
      console.log(`  ✗ fixtures need at least 2 ${m} rounds`);
    }
  // broken copies of the samples: each must be caught with a clear message
  const byTitle = (t) => structuredClone(BITS_FIXTURES.find((l) => l.title === t));
  const broken = [
    ["target that the lamps don't make", () => { const l = byTitle("Light It Up"); l.rounds[0].target = 6; return l; }, "target is 6 but the solution lamps 101 make 5"],
    ["start that already wins", () => { const l = byTitle("Light It Up"); l.rounds[1].starter = "011"; return l; }, "the start already wins"],
    ["Little Bots with 4 lamps", () => { const l = byTitle("Light It Up"); Object.assign(l.rounds[2], { cards: 4, solution: "0110" }); return l; }, "at most 3 lamps"],
    ["Debug starter with 3 wrong lamps", () => { const l = byTitle("Wonky Lamps"); l.rounds[0].starter = "001"; return l; }, "this one has 3"],
    ["Debug round without a starter", () => { const l = byTitle("Smudged Codes"); delete l.rounds[1].starter; return l; }, "Debug rounds need a starter"],
    ["runs that don't make the picture", () => { const l = byTitle("Paint by Code"); l.rounds[2].runs[1] = [[1, 3]]; return l; }, 'makes "111" but the picture row is "1111"'],
    ["runs not fully squeezed", () => { const l = byTitle("Paint by Code"); l.rounds[2].runs[1] = [[1, 2], [1, 2]]; return l; }, "side by side"],
    ["colour not in the palette", () => { const l = byTitle("Paint by Code"); l.rounds[1].picture[0] = "030"; return l; }, "may only use digits 0-2"],
    ["letter code off by one", () => { const l = byTitle("Bazaar Bytes"); l.rounds[1].codes[1] = 66; return l; }, 'codes[1] is 66 but "A" is 65'],
    ["colour step that skips 255", () => { const l = byTitle("Bazaar Bytes"); l.rounds[2].step = 50; return l; }, "must divide 255"],
    ["colour step too small to tap", () => { const l = byTitle("Bazaar Bytes"); l.rounds[2].step = 3; return l; }, "at least 15"],
    ["Debug lamps neither one-off nor reversed", () => { const l = byTitle("Mixed-Up Messages"); l.rounds[4].starter = "00110001"; return l; }, "exactly one wrong item"],
    ["rle starter with a colour below 0", () => { const l = byTitle("Smudged Codes"); l.rounds[0].starter[0][0] = [-1, 1]; return l; }, "encode starter needs"],
    ["two flipped parity bits", () => { const l = byTitle("Mixed-Up Messages"); l.rounds[1].bits[3] = "0001"; return l; }, "exactly one bit"],
    ["parity solution with an odd row", () => { const l = byTitle("Checksum Creek"); l.rounds[0].solution = ["11010000"]; return l; }, "odd number of ones"],
    ["par below the fewest taps", () => { const l = byTitle("Palace Numbers"); l.par = 20; return l; }, "the fewest taps are 32"],
    ["par on an rle encode level", () => { const l = byTitle("Checksum Creek"); l.par = 40; return l; }, "par can't be used with rle encode"],
  ];
  let caught = 0;
  for (const [what, make, expect] of broken) {
    const msgs = checkBitsLevel(make());
    if (msgs.some((m) => m.includes(expect))) caught++;
    else {
      problems++;
      console.log(`  ✗ broken sample "${what}" was not caught as "${expect}" (got: ${msgs.join(" | ") || "no problems"})`);
    }
  }
  if (caught === broken.length) console.log(`  ✓ ${caught} broken samples caught with clear messages`);
}

// ---------------------------------------------------------------- Little Bots mode (ages 6-8)
// Real little levels must pass littleProblems (little palette, <= 12 blocks, <= 10 dots, short
// read-aloud texts, picture AI options, Debug = exactly one wrong block). Sample levels in
// fixtures/little.ts run every check, and broken copies of them must be caught.
{
  const { littleProblems, oneBlockBug, isPicLabel } = await import("../src/lib/botopia/little.ts");
  const { LITTLE_FIXTURES } = await import("../src/lib/botopia/fixtures/little.ts");
  console.log("\nLittle Bots");
  const before = problems;
  for (const lv of ALL_LEVELS.filter((l) => l.little)) for (const m of littleProblems(lv)) fail(lv, `little: ${m}`);
  const kindCheck = { code: checkCode, sort: checkSort, train: checkTrain };
  for (const lv of LITTLE_FIXTURES) {
    const n = problems;
    kindCheck[lv.kind](lv);
    for (const m of littleProblems(lv)) fail(lv, `little: ${m}`);
    if (problems > n) console.log(`    (fixture ${lv.title})`);
  }
  // the Debug glow: which block differs from the solution, and only when exactly one does
  const bug = (a, b) => JSON.stringify(oneBlockBug(parsePython(a), parsePython(b)));
  const glow = [
    ["forward()\nleft()", "forward()\nright()", { kind: "wrong", path: "m:1" }],
    ["forward()\nforward()\nforward()", "forward()\nforward()", { kind: "extra", path: "m:2" }],
    ["forward()\nforward()", "forward()\njump()\nforward()", { kind: "missing", path: "m:1" }],
    ["mine()\nforward()\nforward()", "forward()\nmine()\nforward()", { kind: "moved", path: "m:0" }],
    ["for i in range(4):\n    forward()", "for i in range(3):\n    forward()", { kind: "wrong", path: "m:0" }],
    ["for i in range(4):\n    forward()", "while not at_flag():\n    forward()", { kind: "wrong", path: "m:0" }],
    ["while not at_flag():\n    if rock_ahead():\n        mine()\n        forward()", "while not at_flag():\n    if rock_ahead():\n        mine()\n    forward()", { kind: "moved", path: "m:0/b:0/t:1" }],
    ["def my_move():\n    left()\n    forward()\n\nmy_move()\nmy_move()", "def my_move():\n    right()\n    forward()\n\nmy_move()\nmy_move()", { kind: "wrong", path: "f:my_move:0" }],
    ["forward()\nleft()\nleft()", "forward()\nright()\nright()", null],
    ["forward()", "forward()", null],
  ];
  for (const [a, b, want] of glow)
    if (bug(a, b) !== JSON.stringify(want)) {
      problems++;
      console.log(`  ✗ glow for ${JSON.stringify(a)} vs ${JSON.stringify(b)}: got ${bug(a, b)}, expected ${JSON.stringify(want)}`);
    }
  for (const [label, ok] of [["🍎 apple", true], ["🔴 red", true], ["🙋‍♀️ Ask a grown-up", false], ["apple", false], ["🍎", false], ["🇹🇭 Thailand", true]])
    if (isPicLabel(label) !== ok) {
      problems++;
      console.log(`  ✗ picture label "${label}" should be ${ok ? "accepted" : "refused"}`);
    }
  // every rule must catch a level that breaks it
  const [tut, prac, twist, debug, sort, train] = LITTLE_FIXTURES;
  const broken = [
    ["long mission", { ...tut, mission: "x".repeat(121) }, "mission is 121"],
    ["long hint", { ...tut, hints: [tut.hints[0], "y".repeat(71), tut.hints[2]] }, "hint 2"],
    ["word-only AI option", { ...tut, ai: { ...tut.ai, options: ["You do", "🌧️ The rain"] } }, "AI option 1"],
    ["four AI options", { ...prac, ai: { ...prac.ai, options: [...prac.ai.options, "🐶 Dog"] } }, "2 or 3 pictures"],
    ["while in the palette", { ...twist, palette: [...twist.palette, "while"] }, `palette offers "while"`],
    ["path sensor", { ...twist, conds: ["rockAhead", "pathAhead"] }, `conds offers "pathAhead"`],
    ["11 dots", { ...prac, solution: "for i in range(11):\n    forward()" }, "repeats 11 times"],
    ["13 blocks", { ...tut, par: 13, solution: Array(13).fill("forward()").join("\n") }, "has 13 blocks"],
    ["typed Python", { ...tut, python: true }, "not typed Python"],
    ["two bugs", { ...debug, starter: "forward()\nleft()\nleft()\nforward()\nforward()" }, "exactly ONE wrong block"],
    ["no bug", { ...debug, starter: debug.solution }, "exactly ONE wrong block"],
    ["starter outside palette", { ...debug, starter: "forward()\nforward()\njump()\nforward()\nforward()" }, `starter uses "J"`],
    ["0..5 feature", { ...sort, features: [{ ...sort.features[0], max: 5 }, sort.features[1]] }, "0/1 picture feature"],
    ["word feature", { ...sort, features: [{ ...sort.features[0], label: "red" }, sort.features[1]] }, "feature red label"],
    ["number rule", { ...sort, solution: { rules: [{ feat: "red", op: ">", val: 2, basket: "redb" }], otherwise: "greenb" } }, "can't be shown as a picture"],
    ["word group", { ...train, classes: [{ ...train.classes[0], label: "Apple" }, train.classes[1]] }, "group apple label"],
    ["half-step point", { ...train, solution: { add: [{ x: 4.5, y: 3, c: "melon" }] } }, "whole numbers"],
  ];
  for (const [why, lv, want] of broken)
    if (!littleProblems(lv).some((m) => m.includes(want))) {
      problems++;
      console.log(`  ✗ a little level with ${why} was not caught (expected "${want}")`);
    }
  const real = ALL_LEVELS.filter((l) => l.little).length;
  if (problems === before)
    console.log(`  ✓ ${real} little level${real === 1 ? "" : "s"} and ${LITTLE_FIXTURES.length} samples pass; ${glow.length} glow cases and ${broken.length} broken samples are caught`);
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
  // Jump and Mine: no shortcuts. Jump moves only up one step or down (on flat ground Nano hops in
  // place, a visible hop and no failure); Mine with no rock ahead stops the run gently ("nodig").
  const strip = parseLevel({ heights: [".....", ".1112", "....."], objects: [".....", ".E..F", "....."] });
  const hop = runProgram(strip, parsePython("jump()\nforward()"));
  expect(
    "jump: on flat ground Nano hops in place without failing",
    hop.steps[0].event === "jump" && hop.steps[0].state.x === 1 && hop.steps[0].state.y === 1 && hop.steps[1].state.x === 2 && hop.reason === "noflag",
  );
  expect("jump: climbs one step up", runProgram(strip, parsePython("forward()\nforward()\njump()")).win);
  const downhill = parseLevel({ heights: ["....", ".321", "...."], objects: ["....", ".E.F", "...."] });
  expect("jump: hops down a step (or more)", runProgram(downhill, parsePython("jump()\njump()")).win);
  expect("jump: still too high for two steps up", runProgram(parseLevel({ heights: [".13"], objects: [".EF"] }), parsePython("jump()")).reason === "high");
  expect("jump: a Jump-only loop hops forever on flat ground", runProgram(strip, parsePython("while not at_flag():\n    jump()")).reason === "loop");
  const rocky = parseLevel({ heights: [".....", ".1111", "....."], objects: [".....", ".ER.F", "....."] });
  expect("mine: digs the rock ahead", runProgram(rocky, parsePython("mine()\nforward()\nforward()\nforward()")).win);
  const air = runProgram(rocky, parsePython("mine()\nmine()"));
  expect(
    "mine: no rock ahead stops the run with its own message",
    !air.win && air.reason === "nodig" && air.failPath === "m:1" && air.steps.filter((st) => st.event === "dig").length === 2 && /Nothing to mine there/.test(air.message),
  );
  expect("mine: mining before every step loses", runProgram(rocky, parsePython("while not at_flag():\n    mine()\n    forward()")).reason === "nodig");
  expect("mine: the rock check wins", runProgram(rocky, parsePython("while not at_flag():\n    if rock_ahead():\n        mine()\n    forward()")).win);
  const pyAir = runPy2({ heights: [".1111"], objects: [".ER.F"] }, parsePy2("mine()\nforward()\nmine()"));
  expect("mine: typed Python stops with nodig too", pyAir.reason === "nodig" && pyAir.failPath === "py:3");
  const pyHop = runPy2({ heights: [".1112"], objects: [".E..F"] }, parsePy2("jump()\nforward()\nforward()\njump()"));
  expect("jump: typed Python hops in place on flat ground too", pyHop.win && pyHop.steps[0].event === "jump" && pyHop.steps[0].state.x === 1);
  // the player's avatar starts on land, so no "Splash!" when a level opens
  for (const lv of ALL_LEVELS) {
    if (!lv.heights || !lv.objects) continue;
    const m = parseLevel({ heights: lv.heights, objects: lv.objects, buildHeight: lv.buildHeight });
    const a = avatarStart(m);
    if (!(m.h[a.z]?.[a.x] > 0)) expect(`avatar start of L${lv.n} ${lv.title} is on water`, false);
  }
  expect("avatar: a map with no P starts the avatar on land next to Nano", (() => {
    const a = avatarStart(parseLevel({ heights: ["....", ".11.", "...."], objects: ["....", ".E..", "...."] }));
    return a.x === 2 && a.z === 1;
  })());
  // open checks: a feature counts only when it does something
  const usesB = (src) => blockFeatures(parsePython(src));
  expect("open check: an empty If does not count", !usesB("if rock_ahead():\n    pass\nforward()").has("if"));
  expect("open check: an If with a block inside counts", usesB("if rock_ahead():\n    mine()\nforward()").has("if"));
  expect("open check: an empty Repeat / until does not count", !usesB("for i in range(3):\n    pass\nwhile not at_flag():\n    pass").has("rep") && !usesB("while not at_flag():\n    pass").has("until"));
  expect("open check: an empty or unused My Move does not count", !usesB("def my_move():\n    pass\n\nmy_move()\nforward()").has("fn") && !usesB("def my_move():\n    forward()\n\nforward()").has("fn"));
  expect("open check: If / else needs both sides", usesB("if rock_ahead():\n    mine()\nelse:\n    forward()").has("ifelse") && !usesB("if rock_ahead():\n    mine()\nelse:\n    pass").has("ifelse"));
  const usesP = (src) => py2Features(parsePy2(src, { uni: true }));
  expect("open check: an empty py2 if / for / while / def does not count", (() => {
    const f = usesP("if x:\n    pass\nfor i in range(2):\n    pass\nwhile False:\n    pass\ndef f():\n    pass\nf()\nx = 1");
    return !f.has("if") && !f.has("for") && !f.has("while") && !f.has("def");
  })());
  expect("open check: a def that is never called does not count", !usesP("def f():\n    forward()\nforward()").has("def") && usesP("def f():\n    forward()\nf()").has("def"));
  expect("open check: a method that calls itself through self is recursion", usesP("class A:\n    def go(self, n):\n        if n > 0:\n            self.go(n - 1)\nA().go(2)").has("recursion"));
  expect("open check: print and recursion are seen", (() => {
    const f = usesP("def f(n):\n    if n > 0:\n        f(n - 1)\nf(2)\nprint(1)");
    return f.has("print") && f.has("recursion") && f.has("def") && f.has("if");
  })());
  expect("open check: the new Python features are seen", (() => {
    const src = [
      "import math",
      "class A:",
      "    def go(self):",
      "        return 1",
      "class B(A):",
      "    pass",
      "try:",
      "    x = [i * 2 for i in range(3)]",
      "except ValueError:",
      "    x = []",
      "assert len(x) == 3",
      "f = lambda n: n + 1",
      "s = {1, 2}",
      "t = (1, 2)",
      'print(f"{x[1:2]}", s, t, 1 if x else 2)',
      "raise_it = False",
      "if raise_it:",
      "    raise ValueError()",
    ].join("\n");
    const f = usesP(src);
    const want = ["import", "class", "inherit", "def", "try", "comprehension", "list", "assert", "lambda", "set", "tuple", "fstring", "slice", "ifexpr", "raise"];
    const miss = want.filter((w) => !f.has(w));
    if (miss.length) console.log(`    (missing: ${miss.join(", ")})`);
    return !miss.length && !f.has("dict");
  })());
  expect("open check: the message fits any level", /^Nano made it! To finish this level, use a for loop in your program\.$/.test(extraRules({ ...show, check: { reach: true, uses: ["for"] } }, 1, new Set()) ?? ""));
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
  broken("an unknown open-check feature", code(fx("Showcase Sample"), (l) => l.check.uses.push("yield")), /unknown feature "yield"/);
  broken("an open check the solution fails", code(fx("Showcase Sample"), (l) => l.check.uses.push("while")), /doesn't pass the open check/);
  if (problems === atRules) console.log("  ✓ the rules judge the samples as the lessons need, and every broken copy is caught");
}

// ---------------------------------------------------------------- project levels (sample)
// A multi-file codebase: tests go green or red one by one, lines are named by file, the child's own
// regression test must catch the bug, and broken copies are caught.
if (!only) {
  console.log("\nProject levels (sample)");
  const atP = problems;
  const pfail = (label, ok) => {
    if (ok) return;
    problems++;
    console.log(`  ✗ ${label}`);
  };
  let info = "";
  for (const lv of PROJECT_SAMPLES) info = checkCode(lv);
  const lv = structuredClone(PROJECT_SAMPLES[0]);
  const start = checkProject(lv, null);
  pfail("project: the start shows red tests and no map run", !start.win && start.maps === null && start.tests.some((t) => t.name === "test_one_stall" && !t.pass));
  pfail("project: the start's empty test passes (green and red are per test)", start.tests.find((t) => t.name === "test_empty")?.pass === true);
  const typo = checkProject(lv, joinFiles({ "stall.py": "def total(orders, stall)\n    return 0" }));
  pfail("project: a typo names its file and line", typo.error?.file === "stall.py" && typo.error.line === 1 && /^stall\.py line 1:/.test(typo.error.message));
  const crash = checkProject(lv, joinFiles({ "stall.py": "def total(orders, stall):\n    return orders[0][1]", "test_mine.py": "" }));
  pfail("project: a crash inside a module names the module's line", /stall\.py line 2/.test(crash.tests.find((t) => t.name === "test_empty")?.message ?? ""));
  const sol = splitFiles(lv.solution);
  const weak = checkProject(lv, joinFiles({ ...sol, "test_mine.py": "def test_x():\n    assert total([], \"a\") == 0" }));
  pfail("project: an own test that passes on the buggy code is not enough", !weak.win && /buggy version/.test(weak.ownProblem ?? ""));
  pfail("project: no own test asks for one", /Write 1 more test/.test(checkProject(lv, joinFiles({ "stall.py": sol["stall.py"] })).ownProblem ?? ""));
  const lost = checkProject(lv, joinFiles({ ...sol, "stall.py": sol["stall.py"] + "\nforward()" }));
  pfail("project: a module that walks Nano fails the tests", lost.tests.some((t) => !t.pass && /must not move Nano|went past|flag/.test(t.message)) || !lost.win);
  const off = checkProject(lv, lv.solution);
  pfail("project: the solution wins every map and the maps run the entry", off.win && off.maps.length === 2 && off.maps[1].output.join() === "pie 9,tea 4");
  pfail("project: joinFiles / splitFiles round-trip", JSON.stringify(splitFiles(joinFiles(sol))) === JSON.stringify(sol));
  // broken copies
  const brokenP = (label, edit, re) => {
    const l = structuredClone(PROJECT_SAMPLES[0]);
    edit(l);
    const before = problems;
    const lines = [];
    const orig = console.log;
    console.log = (m) => lines.push(String(m));
    try {
      checkCode(l);
    } finally {
      console.log = orig;
    }
    const caught = problems > before && lines.some((m) => re.test(m));
    problems = before;
    pfail(`project: broken copy "${label}" is caught`, caught);
  };
  brokenP("wrong par", (l) => (l.par = 9), /par is 9/);
  brokenP("an editable entry", (l) => (l.project.files[3].editable = true), /entry file must be read-only/);
  brokenP("a solution missing a file", (l) => (l.solution = joinFiles({ "stall.py": STALL_OF(l) })), /solution has no test_mine\.py/);
  brokenP("a mustFail that wins", (l) => l.mustFail.push(l.solution), /mustFail program 2 wins/);
  brokenP("a starter that already wins", (l) => (l.project.files[0].code = splitFiles(l.solution)["stall.py"], l.project.own = undefined), /starting files already win/);
  brokenP("a starter field", (l) => (l.starter = "x = 1"), /remove starter/);
  if (problems === atP) console.log(`  ✓ ${PROJECT_SAMPLES[0].title} — ${info}; red/green tests, file lines, own regression tests and 6 broken copies checked`);
}
function STALL_OF(l) {
  return splitFiles(l.solution)["stall.py"];
}

// Build Lab (blueprints, items, crates, courses; see build-lab-checks.ts)
{
  console.log("\nBuild Lab");
  const r = checkBuildLab();
  for (const m of r.problems) {
    console.log(`  ✗ Build Lab: ${m}`);
    problems++;
  }
  if (!r.problems.length) console.log(`  ✓ ${r.info}`);
}

// Dream Jobs City (cases, engines, safety; see jobs-checks.ts)
{
  console.log("\nDream Jobs City");
  const r = checkJobs();
  for (const m of r.problems) {
    console.log(`  ✗ Dream Jobs: ${m}`);
    problems++;
  }
  if (!r.problems.length) console.log(`  ✓ ${r.info}`);
}

console.log(
  problems
    ? `\n${problems} problem(s)`
    : `\nAll Botopia levels verified (${ALL_LEVELS.length} playable levels on ${READY_COUNT} islands, ${ISLANDS.length - READY_COUNT} islands coming soon, ${CHIPS.length} chips, ${ARENAS.length} arenas, ${SKILLS.length} skills, Creator Mode, ${TEAM_LEVELS.length} team levels${only ? "" : `, ${TOPICS.length} practice topics`}).`,
);
process.exit(problems ? 1 : 0);
