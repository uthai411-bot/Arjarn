// Merges content-review/lecture/<course>/tNN.json into public/school/<course>.json as each topic's `lecture`.
//   node scripts/inject-lecture.mjs g2-math [g3-math ...]
//   ONLY=t01,t05 node scripts/inject-lecture.mjs g4-math     (just those topics)
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ONLY = process.env.ONLY ? process.env.ONLY.split(",") : null;
for (const id of process.argv.slice(2)) {
  const file = join(ROOT, "public", "school", `${id}.json`);
  const raw = readFileSync(file, "utf8");
  const crlf = raw.includes("\r\n");
  const course = JSON.parse(raw);
  const dir = join(ROOT, "content-review", "lecture", id);
  const have = existsSync(dir) ? readdirSync(dir).filter((f) => /^t\d+\.json$/.test(f)) : [];
  let n = 0;
  for (const u of course.units)
    for (const t of u.topics) {
      const f = `${t.id}.json`;
      if (have.includes(f) && (!ONLY || ONLY.includes(t.id))) { t.lecture = JSON.parse(readFileSync(join(dir, f), "utf8")); n++; }
    }
  let out = JSON.stringify(course, null, 2);
  if (crlf) out = out.replace(/\n/g, "\r\n");
  writeFileSync(file, out);
  console.log(`${id}: ${n} lectures merged`);
}
