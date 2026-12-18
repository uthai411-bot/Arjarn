// Checks the pure logic of Family Story (src/lib/botopia/familystory.ts).
//   node --experimental-strip-types scripts/verify-familystory.mjs
import {
  BAND_RULES, RELAY_BITS, RELAY_BITS_PER_DAY, TROPHY_EMOJI, arcStatus, awardRelay, bandOf, claimInbox, cleanInbox, collectedTrophies,
  familyArcs, familyTrophies, makePuzzle, makeRelay, runRoute, shortest,
} from "../src/lib/botopia/familystory.ts";

let bad = 0;
const ok = (c, m) => { if (!c) { console.log("FAIL " + m); bad++; } };

// fake arcs (real arcs may be empty while stories are written)
const mk = (id, islands) => ({
  id, title: { th: "ก", en: id }, pitch: { th: "ก", en: id }, emoji: "x", color: "#000", grade: "g1", cast: [],
  cards: islands.map((n) => ({ id: `${id}-c${n}`, name: { th: "ก", en: "c" }, emoji: "x", blurb: { th: "ก", en: "c" } })),
  islands: islands.map((n) => ({ island: n, intro: [], outro: [], card: `${id}-c${n}` })), finale: [], finaleCard: `${id}-c${islands[0]}`,
});
const arcs = Array.from({ length: 10 }, (_, i) => mk(`g1-${"abcdefghij"[i]}`, [i * 2 + 1, i * 2 + 2]));
const kid = (id, age, done) => ({ id, name: id, emoji: "x", age, story: { cards: [], seen: [], done } });

// arc status and family arcs
const a = kid("a", 5, [1, 2, 3, 4]);
const b = kid("b", 7, [1, 2]);
const c = kid("c", 10, [3]);
ok(arcStatus(a.story, arcs[0]).finished && !arcStatus(c.story, arcs[1]).finished, "arc finished");
ok(arcStatus(c.story, arcs[1]).done === 1 && arcStatus(c.story, arcs[1]).total === 2, "partial progress");
const fam = familyArcs([a, b, c], arcs);
ok(fam.length === 1 && fam[0].arc.id === "g1-a" && fam[0].by.length === 2, "only g1-a finished by two");
ok(familyArcs([a], arcs).length === 0, "one child makes no family arc");
ok(familyArcs([a, b], []).length === 0, "no arcs is fine");
ok(arcStatus(undefined, mk("z", [])).finished === false, "empty arc is never finished");
const tr = familyTrophies(arcs);
ok(tr.length === arcs.length && new Set(tr.map((t) => t.id)).size === tr.length, "one unique trophy per arc");
ok(tr.every((t) => t.name.th && t.name.en && t.emoji), "trophy names are bilingual");
ok(TROPHY_EMOJI.length === 8, "eight trophy looks");
ok(collectedTrophies([a, b, c], arcs).join() === "family-g1-a", "collected trophy");

// age bands
ok(bandOf(5) === "tiny" && bandOf(7) === "small" && bandOf(10) === "mid" && bandOf(12) === "big", "bands for 5/7/10/12");

// fair puzzles
for (const band of Object.keys(BAND_RULES)) {
  const r = BAND_RULES[band];
  const lens = [];
  for (let seed = 1; seed <= 300; seed++) {
    const p = makePuzzle(band, seed);
    const s = shortest(p);
    if (s !== p.best || s < r.steps[0] || s > r.steps[1] || p.size !== r.size || p.rocks.length > r.rocks) { ok(false, `${band} seed ${seed} out of rules`); break; }
    if (p.maxCommands < p.best) { ok(false, `${band} not enough commands`); break; }
    lens.push(s);
  }
  ok(lens.length === 300, `${band}: 300 fair puzzles`);
}
ok(BAND_RULES.tiny.steps[1] <= 3 && BAND_RULES.tiny.rocks === 0, "5-year-old: short, no rocks");
ok(BAND_RULES.big.steps[0] > BAND_RULES.mid.steps[1] && BAND_RULES.mid.steps[0] > BAND_RULES.small.steps[1], "bands get harder in steps");
ok(JSON.stringify(makePuzzle("mid", 5)) === JSON.stringify(makePuzzle("mid", 5)), "same seed same puzzle");

// running a route
const p = { band: "tiny", size: 3, start: [0, 0], goal: [2, 1], rocks: [], best: 3, maxCommands: 6 };
ok(runRoute(p, ["R", "R", "D"]).ok, "route reaches goal");
ok(!runRoute(p, ["L"]).ok && runRoute(p, ["L"]).bumped === 0, "edge bump");
ok(!runRoute({ ...p, rocks: [[1, 0]] }, ["R"]).ok, "rock bump");

// relay: 4 siblings
const turns = makeRelay([{ id: "a", age: 5 }, { id: "b", age: 7 }, { id: "c", age: 10 }, { id: "d", age: 12 }, { id: "e", age: 9 }], 42);
ok(turns.length === 4, "relay holds at most 4");
ok(turns.map((t) => t.band).join() === "tiny,small,mid,big", "each child gets own band");
ok(turns[0].puzzle.best < turns[3].puzzle.best, "older child gets a longer route");
ok(makeRelay([{ id: "a", age: 5 }, { id: "b", age: 12 }], 1).length === 2, "two player relay");

// daily caps
const d = "2026-12-18";
let inbox = null;
let total = 0;
for (let i = 0; i < 10; i++) { const r = awardRelay(inbox, d); inbox = r.inbox; total += r.bits; }
ok(total === RELAY_BITS_PER_DAY, `cap ${total}`);
ok(RELAY_BITS * 3 === RELAY_BITS_PER_DAY, "three prizes a day");
ok(awardRelay(inbox, d).bits === 0, "no more today");
const next = awardRelay(inbox, "2026-12-19");
ok(next.bits === RELAY_BITS && next.inbox.pending === RELAY_BITS_PER_DAY + RELAY_BITS, "new day pays again and keeps waiting Bits");
const cl = claimInbox(next.inbox, "2026-12-19");
ok(cl.bits === 20 && cl.inbox.pending === 0 && cl.inbox.paid === RELAY_BITS, "claim empties pending, keeps paid");
ok(cleanInbox("junk", d).pending === 0 && cleanInbox({ paid: -5, pending: "x", date: d }, d).paid === 0, "junk inbox cleaned");

console.log(bad ? `${bad} problem(s)` : "familystory: all checks passed");
process.exit(bad ? 1 : 0);
