// One-off clean-up of the teacher-led class files: speakable minus signs, long spoken lines split at a sentence end.
//   node scripts/polish-lecture.mjs g1-math [g2-math ...]
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const words = (s) => s.replace(/\[\[[^\]]*\]\]/g, "x").trim().split(/\s+/).filter(Boolean).length;
const speak = (s) => s.replace(/(\d|\)|\]\]) − (\d|\()/g, "$1 minus $2").replace(/(^|[\s(])−(?=\d)/g, "$1minus ");
let changed = 0;
let split = 0;
for (const course of process.argv.slice(2)) {
  const grade = Number(/^g(\d+)/.exec(course)[1]);
  const max = (grade <= 2 ? 16 : grade <= 4 ? 20 : 26) + 4;
  const dir = join(ROOT, "content-review", "lecture", course);
  for (const f of readdirSync(dir).filter((x) => /^t\d+\.json$/.test(x))) {
    const L = JSON.parse(readFileSync(join(dir, f), "utf8"));
    const out = [];
    for (const b of L) {
      if (!("part" in b)) {
        for (const k of ["text", "ask", "yes", "no"]) if (typeof b[k] === "string") { const n = speak(b[k]); if (n !== b[k]) { b[k] = n; changed++; } }
      }
      if (!("part" in b) && !("ask" in b) && words(b.text) > max) {
        // split only after . ! ? followed by a space and a capital/quote, never inside decimals; nothing is dropped
        const sents = b.text.split(/(?<=[.!?])\s+(?=[A-Z"'“(\[0-9])/).map((s) => s.trim()).filter(Boolean);
        if (sents.length >= 2) {
          // split where the first part is closest to half the words
          let best = 1, bestD = 1e9, acc = 0;
          const total = words(b.text);
          for (let i = 1; i < sents.length; i++) {
            acc = words(sents.slice(0, i).join(" "));
            const d = Math.abs(acc - total / 2);
            if (d < bestD) (bestD = d), (best = i);
          }
          const a = sents.slice(0, best).join(" ");
          const c = sents.slice(best).join(" ");
          const first = { ...b, text: a };
          const second = { ...b, text: c };
          delete second.show;
          out.push(first, second);
          split++;
          continue;
        }
      }
      out.push(b);
    }
    writeFileSync(join(dir, f), JSON.stringify(out, null, 1) + "\n");
  }
}
console.log(`minus fixed in ${changed} places, ${split} long lines split`);
