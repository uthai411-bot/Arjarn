// Re-orders a course from a plan file. Topic ids never change (children's saves use them); units are rebuilt.
//   node scripts/apply-order.mjs content-review/ordering/plan/<course>.json [more plans...]
//   DRY=1 node scripts/apply-order.mjs plan.json     (check only, write nothing)
// Plan ("units" may be left out to keep the current order and change only "needs"): { "course": "g3-math",
//         "units": [ { "title": "Numbers to 10,000", "topics": ["t01","t02"] }, ... ],   // every topic exactly once
//         "needs": { "t05": ["t03"], "t09": [] } }   // optional: REPLACES the map `needs` of those topics ([] removes them)
// Unit overlays (land, icon) in the map move with the unit that supplies most of the new unit's topics.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DRY = !!process.env.DRY;
const rd = (f) => {
  const raw = readFileSync(f, "utf8");
  return { data: JSON.parse(raw), crlf: raw.includes("\r\n") };
};
const wr = (f, o) => {
  let out = JSON.stringify(o.data, null, 2);
  if (o.crlf) out = out.replace(/\n/g, "\r\n");
  writeFileSync(f, out);
};
let bad = 0;
for (const pf of process.argv.slice(2)) {
  const plan = JSON.parse(readFileSync(pf, "utf8"));
  const id = plan.course;
  const cf = join(ROOT, "public", "school", `${id}.json`);
  const mf = join(ROOT, "public", "school", "map", `${id}.json`);
  const c = rd(cf);
  const m = rd(mf);
  const byId = new Map();
  const unitOf = new Map();
  for (const u of c.data.units) for (const t of u.topics) (byId.set(t.id, t), unitOf.set(t.id, u.id));
  plan.units ??= c.data.units.map((u) => ({ title: u.title, topics: u.topics.map((t) => t.id) }));
  const errs = [];
  const seen = new Set();
  for (const u of plan.units) for (const t of u.topics) (!byId.has(t) && errs.push(`unknown topic ${t}`), seen.has(t) && errs.push(`duplicate ${t}`), seen.add(t));
  for (const t of byId.keys()) if (!seen.has(t)) errs.push(`missing ${t}`);
  const order = plan.units.flatMap((u) => u.topics);
  const pos = new Map(order.map((t, i) => [t, i]));
  const needs = (t) => (plan.needs && t in plan.needs ? plan.needs[t] : m.data.topics?.[t]?.needs ?? []);
  for (const t of order) for (const n of needs(t)) {
    if (!byId.has(n)) errs.push(`${t} needs unknown ${n}`);
    else if (pos.get(n) >= pos.get(t)) errs.push(`${t} needs ${n}, which is not earlier in the new order`);
  }
  if (errs.length) {
    console.log(`✗ ${id}: ${errs.join("; ")}`);
    bad++;
    continue;
  }
  const oldUnits = m.data.units ?? {};
  const oldTitle = new Map(c.data.units.map((u) => [u.id, u.title]));
  const newUnits = plan.units.map((u, i) => {
    const count = {};
    for (const t of u.topics) count[unitOf.get(t)] = (count[unitOf.get(t)] ?? 0) + 1;
    const src = Object.entries(count).sort((a, b) => b[1] - a[1])[0][0];
    return { src, title: u.title ?? oldTitle.get(src), id: `u${i + 1}`, topics: u.topics.map((t) => byId.get(t)) };
  });
  const mapUnits = {};
  for (const nu of newUnits) mapUnits[nu.id] = { ...(oldUnits[nu.src] ?? {}) };
  if (DRY) {
    console.log(`✓ ${id}: ${c.data.units.length} → ${newUnits.length} units (dry run)`);
    continue;
  }
  c.data.units = newUnits.map(({ id: uid, title, topics }) => ({ id: uid, title, topics }));
  m.data.units = mapUnits;
  if (plan.needs)
    for (const [t, n] of Object.entries(plan.needs)) {
      m.data.topics[t] ??= {};
      if (n.length) m.data.topics[t].needs = n;
      else delete m.data.topics[t].needs;
    }
  wr(cf, c);
  wr(mf, m);
  console.log(`✓ ${id}: ${newUnits.length} units`);
}
process.exit(bad ? 1 : 0);
