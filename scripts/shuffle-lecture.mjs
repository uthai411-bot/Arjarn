// Spreads the right answer over the option slots in teacher-led class files (writers tend to put it first).
//   node scripts/shuffle-lecture.mjs g8-science [g9-science ...]
// Deterministic (seeded by course, topic and beat number), so re-running gives the same order.
// Asks whose options point at each other ("both", "all of the above", "the first one") are left alone.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const POINTS = /\b(both|neither|above|below|none of|all of (these|them|the)|a and b|options? [a-d])\b|\bthe (first|second|third|last) (one|option|answer)\b/i;
const seed = (s) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)), ((h ^= h >>> 16) >>> 0) / 4294967296);
};
let moved = 0;
let kept = 0;
for (const course of process.argv.slice(2)) {
  const dir = join(ROOT, "content-review", "lecture", course);
  if (!existsSync(dir)) throw new Error(`no folder ${dir}`);
  for (const f of readdirSync(dir).filter((x) => /^t\d+\.json$/.test(x))) {
    const path = join(dir, f);
    const raw = readFileSync(path, "utf8");
    const beats = JSON.parse(raw);
    beats.forEach((b, i) => {
      if (!b.ask) return;
      if (b.options.some((o) => POINTS.test(o)) || POINTS.test(b.yes + " " + b.no)) return void kept++;
      const rnd = seed(`${course}/${f}/${i}`);
      const idx = b.options.map((_, k) => k);
      for (let k = idx.length - 1; k > 0; k--) {
        const j = Math.floor(rnd() * (k + 1));
        [idx[k], idx[j]] = [idx[j], idx[k]];
      }
      const right = b.options[b.answer];
      b.options = idx.map((k) => b.options[k]);
      b.answer = b.options.indexOf(right);
      moved++;
    });
    const eol = raw.includes("\r\n") ? "\r\n" : "\n";
    writeFileSync(path, JSON.stringify(beats, null, 2).replace(/\n/g, eol) + eol);
  }
}
console.log(`shuffled ${moved} asks, left ${kept} that refer to other options`);
