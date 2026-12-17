// Checks the Thai level text in public/botopia/th against the English levels.
//   node scripts/verify-botopia-th.mjs           every file there (also prints how many islands are done)
//   node scripts/verify-botopia-th.mjs 21 22     only these island ids
import fs from "node:fs";
import { ISLAND_DEFS } from "../src/lib/botopia/islands/index.ts";

const dir = "public/botopia/th";
const THAI = /[ก-๛]/;
const want = process.argv.slice(2).map(Number);
const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^i\d+\.json$/.test(f)) : [];
let bad = 0;
const fail = (id, where, msg) => (console.log(`✗ i${id} ${where}: ${msg}`), bad++);

// words that must survive translation: `code in backticks` and name( ) calls
const tokens = (s) => [...new Set([...(s.match(/`[^`]+`/g) ?? []), ...(s.match(/\b[A-Za-z_]\w*\(\)/g) ?? [])])];

let done = 0;
for (const f of files) {
  const id = Number(f.slice(1, -5));
  if (want.length && !want.includes(id)) continue;
  const en = ISLAND_DEFS[id - 1];
  let th;
  try {
    th = JSON.parse(fs.readFileSync(`${dir}/${f}`, "utf8"));
  } catch (e) {
    fail(id, f, "not valid JSON: " + e.message);
    continue;
  }
  if (!en) { fail(id, f, "no such island"); continue; }
  if (!Array.isArray(th.levels) || th.levels.length !== en.length) { fail(id, f, `needs ${en.length} levels`); continue; }
  const before = bad;
  th.levels.forEach((t, i) => {
    const e = en[i];
    const at = `level ${i + 1} "${e.title}"`;
    const text = (k, a, b, needThai = true) => {
      if (typeof b !== "string" || !b.trim()) return fail(id, at, `${k} missing`);
      if (needThai && !THAI.test(b)) fail(id, at, `${k} has no Thai: ${b.slice(0, 40)}`);
      for (const tok of tokens(a)) if (!b.includes(tok)) fail(id, at, `${k} lost code word ${tok}`);
    };
    text("title", e.title, t.title, false);
    text("mission", e.mission, t.mission);
    text("learn", e.learn, t.learn);
    if (!Array.isArray(t.hints) || t.hints.length !== e.hints.length) fail(id, at, "hints count");
    else e.hints.forEach((h, k) => text(`hint ${k + 1}`, h, t.hints[k]));
    const a = t.ai;
    if (!a) return fail(id, at, "ai missing");
    text("ai.title", e.ai.title, a.title, false);
    text("ai.body", e.ai.body, a.body);
    text("ai.question", e.ai.question, a.question);
    text("ai.why", e.ai.why, a.why);
    if (!Array.isArray(a.options) || a.options.length !== e.ai.options.length) fail(id, at, "options count");
    else e.ai.options.forEach((o, k) => text(`option ${k + 1}`, o, a.options[k], false));
    if (e.ai.whyEach) {
      if (!Array.isArray(a.whyEach) || a.whyEach.length !== e.ai.whyEach.length) fail(id, at, "whyEach count");
      else e.ai.whyEach.forEach((w, k) => text(`whyEach ${k + 1}`, w, a.whyEach[k]));
    }
  });
  if (bad === before) done++;
}
const total = ISLAND_DEFS.filter((d) => d?.length).length;
console.log(bad ? `✗ botopia-th: ${bad} problems` : `✓ botopia-th: ${done} islands checked ok (${files.length} files; ${total} islands in the game)`);
process.exit(bad ? 1 : 0);
