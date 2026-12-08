// Prints a prep set with every answer, solution, trap, check and value removed, for a blind
// solver to answer (see src/lib/prep/AUTHORING.md, "Review").
//   node scripts/prep-blind.mjs math 7 > blind.json
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const [subject, n] = process.argv.slice(2);
if (!subject || !n) {
  console.error("usage: node scripts/prep-blind.mjs <subject> <set number>");
  process.exit(2);
}
const set = JSON.parse(readFileSync(join(ROOT, "public", "prep", subject, `set-${String(n).padStart(3, "0")}.json`), "utf8"));
const blind = {
  id: set.id,
  passages: set.passages,
  questions: set.questions.map((q, i) => ({
    n: i + 1,
    kind: q.kind,
    stem: q.stem,
    ...(q.passage ? { passage: q.passage } : {}),
    ...(q.table ? { table: q.table } : {}),
    ...(q.figure ? { figure: q.figure } : {}),
    ...(q.kind === "choice" ? { options: q.options } : { unit: q.unit }),
  })),
};
process.stdout.write(JSON.stringify(blind, null, 1) + "\n");
