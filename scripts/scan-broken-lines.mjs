// Finds spoken class lines that look cut off: no ending punctuation, or starting mid-sentence (lowercase / digit fragment).
//   node scripts/scan-broken-lines.mjs [course ...]
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(ROOT, "content-review", "lecture");
const courses = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(dir).filter((d) => /^g\d+-/.test(d) && !d.endsWith(".mjs"));
let n = 0;
for (const c of courses) {
  const cd = join(dir, c);
  if (!existsSync(cd)) continue;
  for (const f of readdirSync(cd).filter((x) => /^t\d+\.json$/.test(x)).sort()) {
    const beats = JSON.parse(readFileSync(join(cd, f), "utf8"));
    beats.forEach((b, i) => {
      if ("part" in b) return;
      for (const k of ["text", "ask", "yes", "no"]) {
        const t = b[k];
        if (typeof t !== "string" || !t.trim()) continue;
        const plain = t.replace(/\[\[|\]\]/g, "").trim();
        const bad = !/[.!?:)"”'’…]$/.test(plain) ? "no end" : /^[a-z0-9,;]/.test(plain) && k !== "ask" && !/^\d+[ .,)%]/.test(plain) ? "starts mid-sentence" : /^\d{1,2}\.\s/.test(plain) || /\b[a-z]{1,3}\.\s*$/.test(plain) && false ? "stray number" : "";
        if (k === "text" && /^\d+\.?$/.test(plain)) { n++; console.log(`${c}/${f.slice(0, -5)} #${i} ${k} (stray): ${plain}`); continue; }
        if (bad) { n++; console.log(`${c}/${f.slice(0, -5)} #${i} ${k} (${bad}): ${plain.slice(0, 90)}`); }
      }
    });
  }
}
console.log(`\n${n} suspect lines`);
