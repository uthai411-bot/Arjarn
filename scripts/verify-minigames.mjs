// verify:minigames: checks the pure logic of the mini-games (run with node --experimental-strip-types).
import assert from "node:assert/strict";
import * as m from "../src/lib/botopia/minigames.ts";

const fresh = (hooks) => ({ bits: 0, motivation: hooks ? { hooks: true, breakMin: 20 } : undefined });
let checks = 0;
const ok = (c, msg) => { assert.ok(c, msg); checks++; };

// levels and scoring
ok(m.levelFromGrade("G1") === 0 && m.levelFromGrade("G4") === 1 && m.levelFromGrade("G9") === 2 && m.levelFromGrade(undefined) === 0, "levelFromGrade");
ok(m.starsOf(0) === 1 && m.starsOf(60) === 2 && m.starsOf(100) === 3, "stars never below 1");
ok(m.percentOf([1, 1, 1], 3) === 100 && m.percentOf([0.3], 3) === 10, "percent");

// rewards: caps, gentle vs hooks
for (const stars of [1, 2, 3]) ok(m.rawBits(stars, true, false) > m.rawBits(stars, false, false), "hooks pay more");
for (const hooks of [false, true]) {
  const s = fresh(hooks);
  let total = 0;
  for (let i = 0; i < 200; i++) total += m.applyMiniResult(s, "bug", 100, 3, "2026-12-18").bits;
  ok(total === (hooks ? m.DAILY_CAP_HOOKS : m.DAILY_CAP_GENTLE) && s.bits === total, "daily cap holds (hooks=" + hooks + ")");
  const r = m.applyMiniResult(s, "bug", 100, 3, "2026-12-19");
  ok(r.bits > 0 && s.minis.today.date === "2026-12-19", "cap resets next day");
}
{
  const s = fresh(false);
  m.applyMiniResult(s, "order", 50, 1, "d");
  const r = m.applyMiniResult(s, "order", 90, 3, "d");
  ok(r.newBest && r.best === 90 && r.plays === 2, "best kept");
  ok(m.applyMiniResult(s, "order", 10, 1, "d").best === 90, "worse score does not lower best");
}
ok(m.rewardFor(3, 100, false, false) === 0, "no negative reward");

// generators
for (let seed = 1; seed <= 300; seed++) {
  for (const lv of [0, 1, 2]) {
    const rng = m.makeRng(seed * 7 + lv);
    const o = m.genOrder(lv, rng);
    ok(o.steps.length === m.orderCount(lv) && !m.orderCorrect(o, o.shown) && m.orderCorrect(o, o.shown.slice().sort((a, b) => a - b)), "order solvable and shuffled");
    const p = m.genPattern(lv, rng);
    ok(p.options.includes(p.answer) && new Set(p.options).size === p.options.length && p.options.length >= 3, "pattern options");
    ok(p.seq.length >= p.unit.length * 2 && p.answer === p.unit[p.seq.length % p.unit.length], "pattern answer continues the loop");
    const b = m.genBinary(lv, rng);
    ok(b.target >= 1 && b.target <= 2 ** b.lamps - 1 && b.lamps === m.binaryLamps(lv), "binary target in range");
    const on = b.values.map((v) => ((b.target & v) !== 0));
    ok(m.binaryValue(b.values, on) === b.target, "binary reachable");
    const r = m.genRoute(lv, rng);
    const sol = m.solveRoute(r);
    ok(sol && sol.length === r.best && m.runRoute(r, sol).status === "flag" && sol.length <= r.maxMoves, "route solvable with arrows");
    ok(r.rocks.every((c) => !(c.x === r.start.x && c.y === r.start.y) && !(c.x === r.flag.x && c.y === r.flag.y)), "rocks off start and flag");
    ok(m.runRoute(r, []).status === "short", "empty plan is a gentle miss");
  }
}
for (const lv of [0, 1, 2]) ok(m.bugParams(lv).bugs >= 8 && m.bugParams(lv).stayMs >= 1000, "bug params gentle");
ok(m.MINI_GAMES.length >= 5, "five games");
console.log(`verify:minigames ok (${checks} checks)`);
