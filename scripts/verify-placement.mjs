// node --experimental-strip-types scripts/verify-placement.mjs
// Unit tests for src/lib/school/placement.ts (the English placement staircase).
import { begin, record, done, estimate, startBand, pick, skippedLevels, wantsThaiAll, MAX_ITEMS } from "../src/lib/school/placement.ts";

let n = 0;
const eq = (a, b, m) => {
  n++;
  if (JSON.stringify(a) !== JSON.stringify(b)) {
    console.error(`FAIL ${m}: got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`);
    process.exit(1);
  }
};
const it = (band, i = 0) => ({ id: `b${band}-${i}`, band, skill: ["sound", "vocab", "grammar", "listen", "read"][i % 5] });

// begin: first item is one band below the guess
eq(begin("never").band, 0, "never");
eq(begin("little").band, 0, "little");
eq(begin("some").band, 2, "some");
eq(begin("lot").band, 4, "lot");

// up one, two rights in a row at the same band = +2, wrong = -1, skip = -1
let s = begin("some");
s = record(s, it(2), "right");
eq(s.band, 3, "right +1");
s = record(s, it(3, 1), "right");
eq(s.band, 5, "second right in a row, +2");
s = record(s, it(5, 2), "right");
s = record(s, it(7, 3), "wrong");
eq(s.band, 6, "wrong -1");
s = record(s, it(6, 4), "skip");
eq(s.band, 5, "skip -1");
let t = begin("little");
t = record(t, it(3), "right");
t = record(t, it(4, 1), "right");
eq(t.band, 6, "second right in a row = +2");
// clamps
let c = begin("never");
c = record(c, it(0), "wrong");
eq(c.band, 0, "floor");
let top = { ...begin("lot"), band: 9 };
top = record(top, it(9), "right");
eq(top.band, 9, "ceiling");

// reversals + stopping
let r = begin("some");
const path = ["right", "right", "wrong", "right", "wrong", "wrong", "right", "wrong", "right", "wrong"];
path.forEach((o, i) => {
  r = record(r, { id: `x${i}`, band: r.band, skill: "vocab" }, o);
});
eq(r.asked.length, 10, "ten asked");
eq(r.reversals.length >= 2, true, "reversals counted");
eq(done(r), true, "stops at 10 with 2 reversals");
let few = begin("some");
for (let i = 0; i < 9; i++) few = record(few, { id: `y${i}`, band: few.band, skill: "vocab" }, "right");
eq(done(few), false, "9 straight rights: keeps going");
for (let i = 0; i < 5; i++) few = record(few, { id: `z${i}`, band: few.band, skill: "vocab" }, "right");
eq(done(few), true, "cap at 14");
eq(few.asked.length >= MAX_ITEMS, true, "cap reached");
// 3 skips in a row end it and give band 0
let sk = begin("some");
for (let i = 0; i < 3; i++) sk = record(sk, { id: `s${i}`, band: sk.band, skill: "vocab" }, "skip");
eq(done(sk), true, "3 skips stop");
eq(estimate(sk), 0, "3 skips = band 0");
// estimate: mean of reversals, rounded down; start = estimate - 1
const fake = { band: 4, asked: [], reversals: [5, 4, 5], dir: 1 };
eq(estimate(fake), 4, "mean of reversals floor (14/3=4.67)");
eq(startBand(4), 3, "start one lower");
eq(startBand(0), 0, "start floor");
// fallback: 2 of the last 3 right
const fb = { band: 3, asked: [{ id: "a", band: 2, skill: "vocab", outcome: "right" }, { id: "b", band: 3, skill: "vocab", outcome: "wrong" }, { id: "c", band: 3, skill: "vocab", outcome: "right" }], reversals: [], dir: 0 };
eq(estimate(fb), 3, "2 of last 3 right: highest band");
// thai help rule
eq(wantsThaiAll(40, 1), true, "40 y, band 1");
eq(wantsThaiAll(40, 2), false, "40 y, band 2");
eq(wantsThaiAll(35, 0), false, "35 is not over 35");
eq(wantsThaiAll(12, 0), false, "child");
// pick: unseen first, rotates skills, falls back
const bank = [];
for (let b = 0; b < 10; b++) for (let i = 0; i < 12; i++) bank.push({ id: `p${b}-${i}`, band: b, skill: ["sound", "vocab", "grammar", "listen", "read"][i % 5] });
const st = { band: 3, asked: [{ id: "p3-0", band: 3, skill: "sound", outcome: "right" }, { id: "p3-1", band: 3, skill: "vocab", outcome: "right" }], reversals: [], dir: 1 };
const got = pick(bank, st, ["p3-2"], () => 0);
eq(got.band, 3, "picks the band");
eq(["sound", "vocab"].includes(got.skill), false, "rotates skill");
eq(got.id === "p3-2", false, "prefers unseen");
eq(pick([], st), null, "empty bank");
// skippedLevels
eq(skippedLevels([{ id: "en-pre", topics: ["t01", "t02", "t03"] }, { id: "en-a1", topics: ["t01", "t02"] }], { course: "en-a1", topic: "t02" }), { "en-pre": ["t01", "t02", "t03"], "en-a1": ["t01"] }, "skipped across courses");
eq(skippedLevels([{ id: "en-pre", topics: ["t01", "t02"] }], { course: "en-pre", topic: "t01" }), {}, "start at the first level skips nothing");
console.log(`placement: ${n} checks ok`);
