// Builds content-review/ai/<course>/_course.json and _plan.json from docs/AI-SUBJECT-DESIGN.md (section 2).
// node scripts/plan-ai.mjs   (safe to re-run; never touches topic files)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const md = readFileSync(join(ROOT, "docs", "AI-SUBJECT-DESIGN.md"), "utf8").split(/\r?\n/);

const CAST = {
  a: [{ name: "Mali", emoji: "👧", role: "age 8, asks a question about everything", look: "girl" }, { name: "Ton", emoji: "👦", role: "age 9, loves drawing and building", look: "boy" }, { name: "Bolt", emoji: "🐶", role: "the class puppy, who learns tricks from examples" }],
  b: [{ name: "Nara", emoji: "👧", role: "age 11, editor of the school newspaper", look: "girl" }, { name: "Arjun", emoji: "👦", role: "age 11, fixes every gadget in the club", look: "boy" }, { name: "Pixel", emoji: "🐱", role: "the club cat, who sits on every keyboard" }],
  c: [{ name: "Lin", emoji: "👧", role: "age 13, makes small games", look: "girl" }, { name: "Omar", emoji: "👦", role: "age 13, the tester who finds every bug", look: "boy" }, { name: "Moss", emoji: "🦦", role: "the robotics-club otter mascot" }],
  d: [{ name: "Sana", emoji: "👧", role: "age 15, builds apps for her school", look: "girl" }, { name: "Leo", emoji: "👦", role: "age 15, always asks what could go wrong", look: "boy" }, { name: "Juno", emoji: "🦉", role: "the studio owl, who keeps the notes" }],
  e: [{ name: "Noor", emoji: "👩", role: "junior engineer on an AI product team", look: "girl" }, { name: "Mateo", emoji: "👨", role: "product lead who wants it shipped safely", look: "boy" }],
};
const band = (g) => (g <= 4 ? "a" : g <= 6 ? "b" : g <= 8 ? "c" : g <= 10 ? "d" : "e");
const LAND = ["city", "lab", "forest", "sky", "castle", "island", "mountain", "space", "river", "garden"];
const UICON = ["🦜", "🧠", "💬", "🛠️", "🔒", "🔍", "🧩", "🚀"];
const INTRO = {
  3: "Welcome to AI! You will meet machines that learn from examples, practise asking them clearly, and learn how to stay safe and smart.",
  4: "This year you find out how machines learn from data, write prompts that work, and spot answers that sound right but are not.",
  5: "You will look inside a chatbot, learn to write strong prompts, use AI to study well, and keep your private things private.",
  6: "You will see how AI learns and sees, make prompts that give useful answers, make things with a helper, and use AI honestly.",
  7: "You will look under the hood of language models, write prompts like an engineer, and use AI to write Python that you read, test and fix.",
  8: "You will see how models are trained, design better prompts, defend against prompt injection, and build projects you can explain.",
  9: "You will turn ideas into specs, build web pages and games with AI as your pair-programmer, check code for security, and judge AI output with evidence.",
  10: "You will learn how language-model apps work, call a (mock) model from code, chain prompts, test them, and defend them against misuse.",
  11: "You will build retrieval and agent systems with safe fake tools, practise test-driven development with AI, and review AI-written code.",
  12: "You will design the whole context of an AI product, evaluate and release it like software, think about privacy and responsibility, and finish a capstone.",
};
let g = 0, units = null;
const plans = {};
for (const line of md) {
  let m = line.match(/^\*\*Grade (\d+) \((\d+) topics\)\*\*/);
  if (m) { g = +m[1]; plans[g] = { grade: g, expect: +m[2], units: [] }; units = plans[g].units; continue; }
  if (!g) continue;
  if (/^#{1,4} /.test(line) && !/Band/.test(line) && !/Per-grade/.test(line)) { if (/^## 3/.test(line)) break; }
  m = line.match(/^- Unit (\d+) (.+)$/);
  if (m) { units.push({ id: "u" + m[1], title: m[2].trim(), topics: [] }); continue; }
  m = line.match(/^\s+(\d+)\. (.+)$/);
  if (m && units && units.length) units[units.length - 1].topics.push({ n: +m[1], text: m[2].trim() });
}
for (const gr of Object.keys(plans).map(Number)) {
  const p = plans[gr];
  const n = p.units.reduce((a, u) => a + u.topics.length, 0);
  if (n !== p.expect) { console.error(`grade ${gr}: parsed ${n} topics, design says ${p.expect}`); process.exit(1); }
  const course = `g${gr}-ai`;
  const dir = join(ROOT, "content-review", "ai", course);
  mkdirSync(dir, { recursive: true });
  p.units.forEach((u, i) => { u.land = LAND[(gr + i * 3) % LAND.length]; u.icon = UICON[(gr + i) % UICON.length]; u.intro = ""; });
  for (const u of p.units) for (const t of u.topics) t.id = "t" + String(t.n).padStart(2, "0");
  writeFileSync(join(dir, "_plan.json"), JSON.stringify({ course, grade: gr, units: p.units }, null, 2));
  writeFileSync(join(dir, "_course.json"), JSON.stringify({ id: course, lang: "en", intro: INTRO[gr], cast: CAST[band(gr)], unitDefs: p.units.map(({ id, title, land, icon }) => ({ id, title, land, icon })) }, null, 2));
  console.log(course, n, "topics,", p.units.length, "units");
}
