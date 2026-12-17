// Dumps the words a child reads in each Botopia level, for translation into Thai.
//   node scripts/botopia-th-extract.mjs 21 22 23      islands by id
//   node scripts/botopia-th-extract.mjs 21-44         a range
// Writes content-review/botopia-th/src/i<ID>.json. The Thai file goes to public/botopia/th/i<ID>.json with the
// same shape ({ "levels": [ { title, mission, learn, hints, ai } ] }); scripts/verify-botopia-th.mjs checks it.
import fs from "node:fs";
import { ISLAND_DEFS } from "../src/lib/botopia/islands/index.ts";
import { ISLAND_META } from "../src/lib/botopia/curriculum.ts";

const ids = [];
for (const a of process.argv.slice(2)) {
  const m = /^(\d+)-(\d+)$/.exec(a);
  if (m) for (let i = +m[1]; i <= +m[2]; i++) ids.push(i);
  else ids.push(+a);
}
fs.mkdirSync("content-review/botopia-th/src", { recursive: true });
for (const id of ids) {
  const defs = ISLAND_DEFS[id - 1];
  if (!defs?.length) continue;
  const meta = ISLAND_META[id];
  const out = {
    id,
    island: meta?.name,
    grade: meta?.grade,
    cs: meta?.cs,
    levels: defs.map((l) => ({
      kind: l.kind,
      tag: l.tag,
      title: l.title,
      mission: l.mission,
      learn: l.learn,
      hints: l.hints,
      ai: l.ai,
      // context for the translator only (never translated): what the level does
      palette: l.palette,
      solution: typeof l.solution === "string" ? l.solution.slice(0, 700) : undefined,
    })),
  };
  fs.writeFileSync(`content-review/botopia-th/src/i${id}.json`, JSON.stringify(out, null, 1));
}
console.log("wrote", ids.length, "islands");
