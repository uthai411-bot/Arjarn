// Runs every Code Lab (src/lib/school/codelab-core.ts) in real Python (Pyodide) through the same harness the browser
// uses: the worked solution must pass every test, the starter must not, and each lab must belong to a real level.
// Run:  npm run verify:codelab
import { readFileSync } from "node:fs";
import { loadPyodide } from "pyodide";
import { CODE_LABS } from "../src/lib/school/codelab-core.ts";
import { runJs } from "../public/js-worker.mjs";
import { PY_HARNESS } from "../src/lib/game/python/harness.ts";

const py = await loadPyodide();
let fails = 0;
const check = (ok, msg) => { if (!ok) { fails++; console.log("✗ " + msg); } };

function judge(lab, code, runOnly) {
  if (lab.lang === "js") {
    const r = runJs({ code, tests: lab.tests.map((t) => ({ call: t.call, expect: t.expect })), run: !!runOnly });
    return { syntaxError: r.syntaxError, tests: r.tests, error: r.error, stdout: r.stdout };
  }
  py.globals.set("PAYLOAD_JSON", JSON.stringify({ mode: "python", code, tests: lab.tests, mustUse: [], mustNotUse: [], runOnly, stepLimit: 2_000_000 }));
  return JSON.parse(py.runPython(PY_HARNESS));
}
const bad = (r) => !!r.syntaxError || r.tests.some((t) => !t.pass);

for (const [key, lab] of Object.entries(CODE_LABS)) {
  const [course, topic] = key.split("/");
  const c = JSON.parse(readFileSync(`public/school/${course}.json`, "utf8"));
  check(c.units.flatMap((u) => u.topics).some((t) => t.id === topic), `${key}: the level exists`);
  check(/^g(?:[7-9]|1[0-2])-ai$/.test(course), `${key}: code labs start at Grade 7`);
  check(lab.task.en && lab.task.th && lab.hint.en && lab.hint.th && lab.tests.length >= 1 && lab.solution.trim() && lab.starter.trim(), `${key}: config complete`);
  const sol = judge(lab, lab.solution);
  check(!bad(sol), `${key}: the worked solution passes (${JSON.stringify(sol.tests.filter((t) => !t.pass))} ${JSON.stringify(sol.syntaxError ?? "")})`);
  const st = judge(lab, lab.starter);
  check(bad(st), `${key}: the starter must NOT pass yet`);
  const run = judge(lab, lab.solution, {});
  check(!run.error, `${key}: running the solution does not crash (${JSON.stringify(run.error ?? "")})`);
  check(lab.starter.length <= 4000 && lab.solution.length <= 4000, `${key}: fits the editor limit`);
}
console.log(fails ? `${fails} Code Lab check(s) failed.` : `All Code Lab checks passed (${Object.keys(CODE_LABS).length} labs).`);
process.exit(fails ? 1 : 0);
