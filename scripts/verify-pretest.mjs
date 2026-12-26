// node --experimental-strip-types scripts/verify-pretest.mjs : every subject, unit and level can give a fair pre-test
import fs from "node:fs";
import { buildPretest, isScope, needToSkip, scopeTopics, testSize } from "../src/lib/school/pretest.ts";

let bad = 0;
let tests = 0;
const fail = (m) => {
  if (bad++ < 20) console.error("✗", m);
};
for (const [n, need] of [[10, 9], [20, 18], [21, 19], [30, 27], [40, 36]]) if (needToSkip(n) !== need) fail(`need ${n}`);
if (isScope("") || isScope("x1") || !isScope("all") || !isScope("u2") || !isScope("t05")) fail("scopes");

for (const f of fs.readdirSync("public/school").filter((x) => /^(g\d|en-).*\.json$/.test(x))) {
  const c = JSON.parse(fs.readFileSync(`public/school/${f}`, "utf8"));
  if (!c.units) continue;
  const topics = c.units.flatMap((u) => u.topics);
  for (const scope of ["all", ...c.units.map((u) => u.id), ...topics.map((t) => t.id)]) {
    const ts = scopeTopics(c, scope);
    const size = testSize(scope, ts.length);
    const test = buildPretest(ts, size);
    tests++;
    const w = `${f} ${scope}`;
    if (test.length !== size) fail(`${w}: ${test.length} of ${size} questions`);
    if (new Set(test.map((x) => `${x.topic.id}|${x.q.id}`)).size !== test.length) fail(`${w}: a question twice`);
    if (test.some((x) => x.q.kind === "write")) fail(`${w}: a self-marked question`);
    if (ts.length <= size && new Set(test.map((x) => x.topic.id)).size !== ts.length) fail(`${w}: a topic is missing`);
  }
}
if (bad) {
  console.error(`${bad} problems`);
  process.exit(1);
}
console.log(`pre-tests ok (${tests} built)`);
