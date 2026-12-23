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
const dir = join(ROOT, "content-review", "curriculum-gap", "new", course);
if (!existsSync(dir)) { console.error("no folder " + dir); process.exit(1); }
const cp = join(ROOT, "public", "school", course + ".json");
const mp = join(ROOT, "public", "school", "map", course + ".json");
const raw = readFileSync(cp, "utf8");
const crlf = raw.includes("\r\n");
const c = JSON.parse(raw);
const mraw = existsSync(mp) ? readFileSync(mp, "utf8") : null;
const m = mraw ? JSON.parse(mraw) : { course, units: {}, topics: {} };
const num = (id) => parseInt(id.slice(1), 10);
let n = 0;
for (const f of readdirSync(dir).filter((x) => /^t\d+\.json$/.test(x)).sort()) {
  const d = JSON.parse(readFileSync(join(dir, f), "utf8"));
  const t = d.topic;
  if (!t || t.id !== f.slice(0, -5)) { console.error(`${f}: topic.id must equal the file name`); process.exit(1); }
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
