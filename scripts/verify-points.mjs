// node --experimental-strip-types scripts/verify-points.mjs
import assert from "node:assert/strict";
import { addPoints, levelOf, pointsOf, pretestPoints, rank, setPoints, startPoints, sum, weekPoints } from "../src/lib/school/points.ts";

const s = (o) => sum(setPoints({ kind: "lesson", score: [12, 12], prev: null, doneToday: false, firstToday: false, ...o }));
assert.equal(s({}), 20 + 10 + 30 + 10, "a perfect lesson");
assert.equal(s({ score: [5, 5] }), s({ score: [40, 40] }), "a short set is worth as much as a long one");
assert.equal(s({ score: [0, 12] }), 10, "finishing always counts");
assert.equal(s({ prev: [12, 12], doneToday: true }), 0, "the same set again today pays nothing");
assert.equal(s({ score: [10, 12], prev: [6, 12], doneToday: true }), 20 + 10, "doing better pays, even today");
assert.ok(s({ kind: "extra" }) > s({}) && s({ kind: "review", prev: [12, 12] }) > 30, "extras pay more");
assert.equal(s({ kind: "check", passedNow: true }), 20 + 10 + 10 + 50);
assert.equal(s({ firstToday: true }), s({}) + 10);

const pre = (o) => sum(pretestPoints({ scope: "t01", passed: true, passedBefore: false, doneToday: false, firstToday: false, ...o }));
assert.deepEqual([pre({}), pre({ scope: "u1" }), pre({ scope: "all" }), pre({ passedBefore: true }), pre({ passed: false }), pre({ passed: false, doneToday: true })], [20, 40, 100, 0, 5, 0]);

const old = { topics: { a: { t01: { best: [12, 12] }, t02: { best: [1, 1], via: "placement" } } }, checks: { a: { passed: true } } };
assert.equal(startPoints(old), 60 + 50, "earlier work counts, skipped topics do not");
assert.deepEqual(pointsOf({}), { total: 0, days: {} });
let p = pointsOf(old);
for (let i = 1; i <= 90; i++) p = addPoints(p, new Date(Date.UTC(2026, 0, i)).toISOString().slice(0, 10), 1);
assert.equal(p.total, 110 + 90);
assert.equal(Object.keys(p.days).length, 60);

// 2026-12-28 is a Monday
assert.equal(weekPoints({ "2026-12-27": 5, "2026-12-28": 7, "2026-12-30": 1, "2027-01-04": 9 }, "2026-12-30"), 8);
assert.equal(weekPoints({ "2026-12-21": 3, "2026-12-27": 5 }, "2026-12-27"), 8);

assert.deepEqual([0, 99, 100, 299, 300, 1000].map((n) => levelOf(n).level), [1, 1, 2, 2, 3, 5]);
assert.deepEqual(levelOf(150), { level: 2, from: 100, to: 300 });
assert.deepEqual(rank([{ points: 5 }, { points: 9 }, { points: 9 }, { points: 0 }]).map((r) => r.place), [1, 1, 3, 4]);
console.log("points ok");
