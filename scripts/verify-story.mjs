// Checks the story arcs: every Grade 1-4 island has exactly one story, cards and cast ids line up, text is paired.
import { ARCS } from "../src/lib/botopia/story.ts";
import { GRADES } from "../src/lib/botopia/curriculum.ts";
import { SCENES } from "../src/lib/botopia/scenes-data.ts";
const bad = [];
const seen = new Set();
const cardIds = new Set();
for (const a of ARCS) {
  const cast = new Set(["nano", ...a.cast.map((c) => c.id)]);
  const cards = new Set(a.cards.map((c) => c.id));
  for (const c of a.cards) { if (cardIds.has(c.id)) bad.push(`duplicate card ${c.id}`); cardIds.add(c.id); if (!c.emoji || !c.name.th || !c.name.en || !c.blurb.th || !c.blurb.en) bad.push(`card ${c.id} incomplete`); }
  if (a.cards.length !== a.islands.length + 1) bad.push(`${a.id}: expected ${a.islands.length + 1} cards, has ${a.cards.length}`);
  if (!cards.has(a.finaleCard)) bad.push(`${a.id}: finale card missing`);
  const lines = (arr, what) => { if (!arr.length) bad.push(`${a.id} ${what}: no lines`); for (const l of arr) { if (!cast.has(l.who)) bad.push(`${a.id} ${what}: unknown speaker ${l.who}`); if (!l.th?.trim() || !l.en?.trim()) bad.push(`${a.id} ${what}: empty text`); if (!/[\u0E00-\u0E7F]/.test(l.th)) bad.push(`${a.id} ${what}: Thai line without Thai: ${l.th}`); } };
  for (const s of a.islands) {
    if (seen.has(s.island)) bad.push(`island ${s.island} in two arcs`); seen.add(s.island);
    if (!cards.has(s.card)) bad.push(`${a.id} island ${s.island}: unknown card ${s.card}`);
    lines(s.intro, `i${s.island} intro`); lines(s.outro, `i${s.island} outro`);
    if (s.intro.length < 2 || s.intro.length > 4) bad.push(`i${s.island}: intro has ${s.intro.length} lines`);
    if (!SCENES[s.island]) bad.push(`island ${s.island}: no scene`);
  }
  lines(a.finale, "finale");
}
for (const g of GRADES.filter((g) => ["G1", "G2", "G3", "G4"].includes(g.id))) for (const id of g.islands) if (!seen.has(id)) bad.push(`island ${id} (${g.id}) has no story`);
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log(`✓ story: ${ARCS.length} arcs, ${seen.size} islands, ${cardIds.size} cards, scenes for all`);
