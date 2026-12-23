// Finds teacher-led class beats that point at something the child cannot see.
//   node scripts/audit-board.mjs [course ...]      (default: every course that has lectures in content-review/lecture)
// A beat is "pointing" when its words refer to a passage, table, picture, code, clue list, etc.
// ("read", "look at", "the passage", "this sentence", "above"...). It is fine when the beat itself has a board (`show`) or when
// a board is still up from earlier in the same part (the class keeps the last board until the next one or the next part).
// Prints every pointing beat with no board at all, plus the beats whose board is only inherited (the "sticky" ones) as a count.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(ROOT, "content-review", "lecture");
const courses = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(dir).filter((d) => /^g\d+-/.test(d) && existsSync(join(dir, d)));
const POINT =
  /\b(read (the|this|that|these|it|along|each|aloud|on)|look (at|again|closely|back)|look,|see (the|how|what|that|this|if)|(the|this|that|these|those|our|your|my) (passage|paragraph|extract|poem|story|text|sentences?|table|picture|diagram|graph|chart|map|code|program|clues?|list|board|example|timeline|line|lines|stanza|speech|letter|email|poster|advert|headline|article|quote|equation|formula|expression|figure|image|data|results?|rows?|columns?|cells?|numbers?)\b.*\b(above|below|here|on the board|on screen|shows?|says|tells?|uses?|has|have)|on the board|on screen|above|below|here is|here are|here's|shown|as you can see|you can see)\b/i;
let total = 0;
let bad = 0;
for (const course of courses) {
  const cdir = join(dir, course);
  if (!existsSync(cdir)) continue;
  let n = 0;
  let inherited = 0;
  const rows = [];
  for (const f of readdirSync(cdir).filter((x) => /^t\d+\.json$/.test(x)).sort()) {
    const beats = JSON.parse(readFileSync(join(cdir, f), "utf8"));
    let board = null;
    beats.forEach((b, i) => {
      if ("part" in b) return void (board = null);
      if (b.show) board = i;
      const words = [b.text, b.ask, b.yes, b.no].filter(Boolean).join(" ");
      n++;
      if (!POINT.test(words)) return;
      total++;
      if (b.show) return;
      if (board !== null) return void inherited++;
      bad++;
      rows.push(`  ${f.slice(0, -5)} #${i}: ${words.slice(0, 110)}`);
    });
  }
  console.log(`${course}: ${n} beats, ${inherited} point at an inherited board, ${rows.length} point at nothing`);
  rows.forEach((r) => console.log(r));
}
console.log(`\n${total} pointing beats, ${bad} with no board at all`);
