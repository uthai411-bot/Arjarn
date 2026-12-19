// Estimates the learning hours in Botopia School courses (a planning tool, not the parent-page meter, which
// uses real time on task). Assumptions: reading 130 words/min, class and story read aloud 140 words/min,
// 20 s per class check-in, 45 s per practice question, lesson notes read once.
// Usage: node scripts/school-hours.mjs [grade ...]   (default: every grade 1-12, core courses only)
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const DIR = join(new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"), "public", "school");
const wc = (t) => String(t ?? "").replace(/\[\[[^\]]*\]\]/g, "x").split(/\s+/).filter(Boolean).length;
const lessonWords = (blocks = []) =>
  blocks.reduce((n, b) => n + wc(b.text) + wc(b.title) + (b.steps ?? []).reduce((a, s) => a + wc(s), 0) + (b.terms ?? []).reduce((a, x) => a + wc(x.term) + wc(x.meaning), 0), 0);

function minutes(t) {
  const deep = t.practice.length >= 10;
  const quiz = t.episode?.length && t.practice.length > 5 && !deep ? 5 : t.practice.length;
  const talk = [...(t.episode ?? []), ...(t.teach ?? [])];
  const said = talk.reduce((n, b) => n + wc(b.text) + wc(b.ask), 0);
  const asks = (t.teach ?? []).filter((b) => b.ask).length;
  const base = said / 140 + asks / 3 + lessonWords(t.lesson) / 130 + (quiz * 45) / 60 + (t.story ? (t.story.hook.length + t.story.ending.length) * 8 / 60 : 0);
  const extra = (t.levels ?? []).reduce((n, l) => n + (l.practice.length * 45) / 60, 0);
  return { base, extra };
}

const FAMILIES = ["math", "english", "science", "computing", "thai", "social"];
const grades = process.argv.slice(2).map(Number).filter(Boolean);
const want = grades.length ? grades : Array.from({ length: 12 }, (_, i) => i + 1);
const rows = [];
for (const g of want) {
  const row = { g };
  let base = 0, extra = 0;
  for (const f of FAMILIES) {
    const file = join(DIR, `g${g}-${f}.json`);
    if (!existsSync(file)) { row[f] = "-"; continue; }
    const c = JSON.parse(readFileSync(file, "utf8"));
    let b = 0, e = 0;
    for (const u of c.units) for (const t of u.topics) { const m = minutes(t); b += m.base; e += m.extra; }
    row[f] = `${((b + e) / 60).toFixed(1)}`;
    base += b; extra += e;
  }
  row.base_h = (base / 60).toFixed(1);
  row.rounds_h = (extra / 60).toFixed(1);
  row.total_h = ((base + extra) / 60).toFixed(1);
  rows.push(row);
}
console.table(rows);
