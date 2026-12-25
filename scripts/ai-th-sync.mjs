// Keeps the Thai AI edition in step after the English course text changed.
//   node scripts/ai-th-sync.mjs diff g5-ai    re-extracts, reuses every unchanged translation, writes tNN.todo.json for changed strings
//   node scripts/ai-th-sync.mjs fill g5-ai    reads tNN.done.json (Thai strings, same order as the todo) and completes tNN.th.json
// A todo item is { i, p, oldEn, oldTh, newEn }: translate newEn, keeping oldTh's wording where the English did not change.
import { existsSync, readFileSync, writeFileSync, readdirSync, unlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const [mode, id] = process.argv.slice(2);
const dir = join(ROOT, "content-review", "ai-th", id);
const rd = (f) => JSON.parse(readFileSync(join(dir, f), "utf8"));
const names = () => readdirSync(dir).filter((f) => f.endsWith(".src.json")).map((f) => f.replace(".src.json", ""));
if (mode === "diff") {
  const old = {};
  for (const n of names()) old[n] = { src: rd(`${n}.src.json`), th: rd(`${n}.th.json`) };
  execFileSync(process.execPath, [join(ROOT, "scripts", "ai-th.mjs"), "extract", id], { stdio: "ignore" });
  let todoN = 0;
  for (const n of names()) {
    const src = rd(`${n}.src.json`);
    const o = old[n];
    const byPath = new Map(o.src.map((x, i) => [x.p, { s: x.s, th: o.th[i] }]));
    const byText = new Map(o.src.map((x, i) => [x.s, o.th[i]]));
    const th = [], todo = [];
    src.forEach((x, i) => {
      const a = byPath.get(x.p);
      if (a && a.s === x.s) th.push(a.th);
      else if (byText.has(x.s)) th.push(byText.get(x.s));
      else { th.push(null); todo.push({ i, p: x.p, oldEn: a?.s ?? null, oldTh: a?.th ?? null, newEn: x.s }); }
    });
    writeFileSync(join(dir, `${n}.th.json`), JSON.stringify(th, null, 1));
    const tf = join(dir, `${n}.todo.json`);
    if (todo.length) writeFileSync(tf, JSON.stringify(todo, null, 1)); else if (existsSync(tf)) unlinkSync(tf);
    todoN += todo.length;
  }
  console.log(id, "strings to translate:", todoN);
} else if (mode === "fill") {
  let left = 0;
  for (const n of names()) {
    const tf = join(dir, `${n}.todo.json`);
    if (!existsSync(tf)) continue;
    const todo = rd(`${n}.todo.json`), df = join(dir, `${n}.done.json`);
    if (!existsSync(df)) { left += todo.length; console.log("missing", `${n}.done.json`); continue; }
    const done = rd(`${n}.done.json`), th = rd(`${n}.th.json`);
    if (!Array.isArray(done) || done.length !== todo.length || done.some((s) => typeof s !== "string" || !s.trim())) { left += todo.length; console.log("bad", `${n}.done.json`, "needs", todo.length, "strings"); continue; }
    todo.forEach((t, k) => (th[t.i] = done[k]));
    writeFileSync(join(dir, `${n}.th.json`), JSON.stringify(th, null, 1));
    unlinkSync(tf); unlinkSync(df);
  }
  console.log(id, left ? `still ${left} to translate` : "complete");
}
