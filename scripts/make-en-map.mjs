// node scripts/make-en-map.mjs en-a1 <rows.json>  -> public/school/map/<course>.json (units' lands + per-topic icon/label/labelTh, needs inside a unit)
import { readFileSync, writeFileSync } from "node:fs";
const [course, rowsFile] = process.argv.slice(2);
const rows = JSON.parse(readFileSync(rowsFile, "utf8")); // { units:[[land,icon],...], topics:[[icon,label,labelTh],...] }
const c = JSON.parse(readFileSync(`public/school/${course}.json`, "utf8"));
const out = { course, units: {}, topics: {} };
let i = 0;
c.units.forEach((u, ui) => {
  out.units[u.id] = { land: rows.units[ui][0], icon: rows.units[ui][1] };
  u.topics.forEach((t, k) => {
    const r = rows.topics[i++];
    if (!r) throw new Error("missing row for " + t.id);
    out.topics[t.id] = { icon: r[0], label: r[1], labelTh: r[2], ...(k ? { needs: [u.topics[k - 1].id] } : {}) };
  });
});
if (i !== rows.topics.length) throw new Error(`rows ${rows.topics.length} != topics ${i}`);
writeFileSync(`public/school/map/${course}.json`, JSON.stringify(out, null, 1) + "\n");
console.log(course, "map ok", i);
