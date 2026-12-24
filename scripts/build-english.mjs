// node scripts/build-english.mjs en-pre   -> public/school/en-pre.json from content-review/english-course/en-pre/*.json
// Unit files uN.json = { id, title, topics:[...] }; intro.json = { intro, cast }. Units are ordered by number.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
const ROOT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const course = process.argv[2];
if (!/^en-(pre|a1|a2|b1|b2)$/.test(course ?? "")) {
  console.error("usage: node scripts/build-english.mjs en-pre|en-a1|en-a2|en-b1|en-b2");
  process.exit(1);
}
const dir = join(ROOT, "content-review", "english-course", course);
const files = readdirSync(dir).filter((f) => /^u\d+\.json$/.test(f)).sort((a, b) => parseInt(a.slice(1)) - parseInt(b.slice(1)));
const meta = JSON.parse(readFileSync(join(dir, "intro.json"), "utf8"));
const units = files.map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")));
units.forEach((u, i) => {
  if (u.id !== `u${i + 1}`) console.warn(`warning: file ${files[i]} has id ${u.id}; units must be u1, u2, ... in a row`);
});
const out = { id: course, lang: "en", intro: meta.intro, cast: meta.cast, units };
writeFileSync(join(ROOT, "public", "school", `${course}.json`), JSON.stringify(out) + "\n");
console.log(`${course}: ${units.length} units, ${units.reduce((n, u) => n + u.topics.length, 0)} levels -> public/school/${course}.json`);
