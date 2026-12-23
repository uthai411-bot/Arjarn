// After add-topics: topic ids must follow unit order. Pull every NEW topic (id not in git HEAD) out of mid-course units
// and gather them into units at the end of the course (the unit the writer asked for if it is brand new, else "More to learn").
//   node scripts/fix-new-units.mjs <course> ...
import { execSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const num = (id) => parseInt(id.slice(1), 10);
for (const course of process.argv.slice(2)) {
  const cp = join(ROOT, "public", "school", course + ".json");
  const mp = join(ROOT, "public", "school", "map", course + ".json");
  const raw = readFileSync(cp, "utf8"), crlf = raw.includes("\r\n");
  const c = JSON.parse(raw);
  const head = JSON.parse(execSync(`git show HEAD:public/school/${course}.json`, { cwd: ROOT, maxBuffer: 1 << 29 }).toString());
  const headTopics = new Set(head.units.flatMap((u) => u.topics.map((t) => t.id)));
  const headUnits = new Set(head.units.map((u) => u.id));
  const m = JSON.parse(readFileSync(mp, "utf8"));
  const nt = [];
  for (const u of c.units) { nt.push(...u.topics.filter((t) => !headTopics.has(t.id))); u.topics = u.topics.filter((t) => headTopics.has(t.id)); }
  const unitOf = new Map(), unitDef = new Map();
  for (const t of nt) {
    const f = join(ROOT, "content-review", "curriculum-gap", "new", course, t.id + ".json");
    const spec = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")).unit : null;
    if (spec && typeof spec === "object" && !headUnits.has(spec.id)) { unitOf.set(t.id, spec.id); if (!unitDef.has(spec.id)) unitDef.set(spec.id, spec); }
    else unitOf.set(t.id, "__more");
  }
  // drop units that are not in HEAD (they will be rebuilt) and any empty unit
  const keep = c.units.filter((u) => headUnits.has(u.id) && u.topics.length);
  const maxN = Math.max(0, ...keep.map((u) => num(u.id.replace(/^u/, "t"))), ...[...unitDef.keys()].map((k) => num(k.replace(/^u/, "t"))));
  let moreId = null;
  const out = [...keep];
  const byUnit = new Map();
  for (const t of nt) { const k = unitOf.get(t.id); if (!byUnit.has(k)) byUnit.set(k, []); byUnit.get(k).push(t); }
  const keys = [...byUnit.keys()].sort((a, b) => Math.min(...byUnit.get(a).map((t) => num(t.id))) - Math.min(...byUnit.get(b).map((t) => num(t.id))));
  for (const k of keys) {
    let id = k, def = unitDef.get(k);
    if (k === "__more") { moreId = "u" + (maxN + 1); id = moreId; def = { id, title: "More to learn", intro: "New topics that make this year complete: extra skills and ideas that match what children learn in good schools around the world.", land: "sky", icon: "⭐" }; }
    out.push({ id, title: def.title, topics: byUnit.get(k).sort((a, b) => num(a.id) - num(b.id)), intro: def.intro });
    m.units[id] = { land: def.land || "sky", icon: def.icon || "⭐" };
  }
  // unit ids that are no longer used
  const used = new Set(out.map((u) => u.id));
  for (const k of Object.keys(m.units)) if (!used.has(k)) delete m.units[k];
  // unit ids must be unique and in order of first topic
  c.units = out;
  const nl = (s) => (crlf ? s.replace(/\n/g, "\r\n") : s);
  writeFileSync(cp, nl(JSON.stringify(c, null, 2)));
  writeFileSync(mp, JSON.stringify(m, null, 2));
  console.log(`${course}: ${nt.length} new topics in ${keys.length} unit(s) at the end; ${c.units.length} units`);
}
