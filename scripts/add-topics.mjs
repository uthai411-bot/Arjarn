// Merge new topics written as separate files into a course and its map overlay.
//   node scripts/add-topics.mjs <course>          (e.g. g4-math)
// Reads content-review/curriculum-gap/new/<course>/tNN.json, each:
//   { "unit": "u10"  |  {"id":"u10","title":"..","intro":"..","land":"sky","icon":"📊"},
//     "topic": { ...a full Topic... },
//     "map": { "icon":"📊", "label":"..", "labelTh":"..", "needs":["t08"] } }
// Same topic id again = replaced, so it is safe to re-run. Keeps CRLF if the course file uses it.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const course = process.argv[2];
if (!course) { console.error("usage: node scripts/add-topics.mjs <course>"); process.exit(1); }
const aiDir = join(ROOT, "content-review", "ai", course);
const dir = existsSync(aiDir) ? aiDir : join(ROOT, "content-review", "curriculum-gap", "new", course);
if (!existsSync(dir)) { console.error("no folder " + dir); process.exit(1); }
const cp = join(ROOT, "public", "school", course + ".json");
const mp = join(ROOT, "public", "school", "map", course + ".json");
// A brand-new course (the AI subject) starts from content-review/ai/<course>/_course.json: {id, lang, intro, cast}.
let raw;
if (existsSync(cp)) raw = readFileSync(cp, "utf8");
else {
  const base = join(dir, "_course.json");
  if (!existsSync(base)) { console.error("no course file and no _course.json in " + dir); process.exit(1); }
  { const b = JSON.parse(readFileSync(base, "utf8")); delete b.unitDefs; raw = JSON.stringify({ ...b, units: [] }, null, 2); }
}
const crlf = raw.includes("\r\n");
const c = JSON.parse(raw);
const baseFile = join(dir, "_course.json");
const unitDefs = existsSync(baseFile) ? (JSON.parse(readFileSync(baseFile, "utf8")).unitDefs || []) : [];
const mraw = existsSync(mp) ? readFileSync(mp, "utf8") : null;
const m = mraw ? JSON.parse(mraw) : { course, units: {}, topics: {} };
const num = (id) => parseInt(id.slice(1), 10);
let n = 0;
for (const f of readdirSync(dir).filter((x) => /^t\d+\.json$/.test(x)).sort()) {
  const d = JSON.parse(readFileSync(join(dir, f), "utf8"));
  const t = d.topic;
  if (!t || t.id !== f.slice(0, -5)) { console.error(`${f}: topic.id must equal the file name`); process.exit(1); }
  if (typeof d.unit === "string" && !c.units.find((x) => x.id === d.unit)) {
    const def = unitDefs.find((x) => x.id === d.unit);
    if (def) d.unit = { ...def, intro: d.unitIntro || `In this unit: ${def.title}.` };
  }
  const uid = typeof d.unit === "string" ? d.unit : d.unit.id;
  let u = c.units.find((x) => x.id === uid);
  if (!u) {
    if (typeof d.unit === "string") { console.error(`${f}: unit ${uid} does not exist; give the unit as an object`); process.exit(1); }
    u = { id: uid, title: d.unit.title, topics: [], intro: d.unit.intro };
    c.units.push(u);
  }
  if (typeof d.unit === "object" && d.unit.land) m.units[uid] = { land: d.unit.land, icon: d.unit.icon || "⭐" };
  for (const x of c.units) x.topics = x.topics.filter((q) => q.id !== t.id);
  u.topics.push(t);
  u.topics.sort((a, b) => num(a.id) - num(b.id));
  if (d.map) m.topics[t.id] = d.map;
  n++;
}
const out = (o) => { const s = JSON.stringify(o, null, 2); return crlf ? s.replace(/\n/g, "\r\n") : s; };
writeFileSync(cp, out(c));
writeFileSync(mp, (mraw && mraw.includes("\r\n")) ? JSON.stringify(m, null, 2).replace(/\n/g, "\r\n") : JSON.stringify(m, null, 2));
console.log(`${course}: merged ${n} topic(s); now ${c.units.reduce((a, u) => a + u.topics.length, 0)} topics`);
