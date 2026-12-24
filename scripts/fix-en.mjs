// node scripts/fix-en.mjs en-b1 : mechanical clean-ups on unit files (cap minWords at 60, unwrap {{th:}} markers that hold no Thai or hold ... / ___)
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const course = process.argv[2];
const d = `content-review/english-course/${course}/`;
let n = 0;
const walk = (o) => {
  if (Array.isArray(o)) return o.forEach(walk);
  if (o && typeof o === "object") {
    if (o.kind === "write" && o.minWords > 60) { o.minWords = 60; n++; }
    for (const k of Object.keys(o)) {
      if (typeof o[k] === "string" && o[k].includes("{{th:"))
        o[k] = o[k].replace(/\{\{th:\s*([^}]*)\}\}/g, (m, x) => (/[\u0E00-\u0E7F]/.test(x) && !/\.\.\.|___|\*\*|__|\[\[/.test(x) ? m : (n++, x.trim())));
      else walk(o[k]);
      if (Array.isArray(o[k])) o[k] = o[k].map((v) => (typeof v === "string" && v.includes("{{th:") ? v.replace(/\{\{th:\s*([^}]*)\}\}/g, (m, x) => (/[\u0E00-\u0E7F]/.test(x) && !/\.\.\.|___|\*\*|__|\[\[/.test(x) ? m : (n++, x.trim()))) : v));
    }
  }
};
for (const f of readdirSync(d).filter((f) => /^u\d+\.json$/.test(f))) {
  const j = JSON.parse(readFileSync(d + f, "utf8"));
  walk(j);
  writeFileSync(d + f, JSON.stringify(j, null, 2) + "\n");
}
console.log("fixed", n);
