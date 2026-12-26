// node --experimental-strip-types scripts/verify-study-time.mjs
import assert from "node:assert/strict";
import { IDLE_MS, breakDue, currentStudy, tickStudy } from "../src/lib/study-time.ts";

const MIN = 60_000;
const t0 = 1_800_000_000_000;
/** Study for some minutes, one tick every 15 s, through the saved text as in the app. */
const study = (raw, from, minutes) => {
  let now = from;
  for (let i = 0; i <= minutes * 4; i++) {
    now = from + i * 15_000;
    raw = JSON.stringify(tickStudy(currentStudy(raw, now), now));
  }
  return [raw, now];
};

// signed in days ago (the old bare start time): the note must not be due
assert.equal(currentStudy(String(t0 - 3 * 24 * 60 * MIN), t0).ms, 0);
assert.equal(breakDue(currentStudy(String(t0 - 3 * 24 * 60 * MIN), t0), 20), false);
for (const bad of [null, "", "{", "null", '{"last":"x","ms":1}']) assert.equal(currentStudy(bad, t0).ms, 0);

let [raw, now] = study(null, t0, 19);
assert.equal(breakDue(currentStudy(raw, now), 20), false, "19 minutes");
[raw, now] = study(raw, now, 1);
assert.equal(breakDue(currentStudy(raw, now), 20), true, "20 minutes");
assert.equal(breakDue(currentStudy(raw, now), Infinity), false, "switched off");

// closed: quiet until the child has studied that long again
const s = currentStudy(raw, now);
raw = JSON.stringify({ ...s, closed: s.ms });
assert.equal(breakDue(currentStudy(raw, now), 20), false, "closed");
let [r2, n2] = study(raw, now, 19);
assert.equal(breakDue(currentStudy(r2, n2), 20), false, "19 more");
[r2, n2] = study(r2, n2, 1);
assert.equal(breakDue(currentStudy(r2, n2), 20), true, "20 more");

// a short pause is not study time, a 10-minute pause starts again
assert.ok(tickStudy(currentStudy(raw, now + 9 * MIN), now + 9 * MIN).ms - s.ms <= MIN);
assert.equal(currentStudy(raw, now + IDLE_MS).ms, 0);
console.log("study time ok");
