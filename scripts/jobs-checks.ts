// Dream Jobs City checks for scripts/verify-botopia.mjs: every case has a known engine and valid data
// and can be solved at every tier (using the same rule functions as the game), first-aid cases start
// with "Tell an adult", nothing names a real drug, a dose or a dangerous chemical, anything that could
// be tried at home says "with an adult", Gadget Park stays on toy batteries (no plugs, sockets or
// lasers), the Wild Lab never harms, traps or takes an animal home, and each job has 10 cases with
// matching constellation stars. Broken copies of the data must be caught.

import { JOBS, ALL_CASES, TITLES } from "../src/lib/botopia/jobs/jobs.ts";
import { JOB_BADGES } from "../src/lib/botopia/jobs/badges.ts";
import { ENGINES, TIERS, shows, txt, type Job, type JobCase, type Puzzle, type Tier, type Txt } from "../src/lib/botopia/jobs/types.ts";
import {
  clueCauses,
  clueLimit,
  clueProved,
  clueTools,
  mixHits,
  mixIngredients,
  mixValue,
  ruledOutBy,
  shuffled,
  simHits,
  simResult,
  simSliders,
  simStart,
  solveClue,
  solveMix,
  solveSlider,
  solveStep,
  starsFor,
  stepExtras,
  stepIsNext,
  stepList,
} from "../src/lib/botopia/jobs/engines.ts";
import { autoTier, caseOpen, cleanJobs, favourite, fairDone, freshJobs, recordCase, titleIdx, TASTERS } from "../src/lib/botopia/jobs/state.ts";

export const CASES_PER_JOB = 10;
const MAX_TEXT = 200;
const SUBJECTS = ["biology", "chemistry", "firstaid", "measurement", "reasoning", "health", "physics", "ecology", "coding"];
const BODIES = ["blob", "bot", "fluff", "kid", "dragon", "potion", "bug", "sprout"];

/** Real medicines and dosing words: Doctor medicines are pretend ("Bubble Syrup", "Star Spray"). */
export const DRUG_DENY = [
  "paracetamol", "acetaminophen", "ibuprofen", "aspirin", "amoxicillin", "penicillin", "antibiotic", "codeine", "morphine",
  "insulin", "tylenol", "advil", "calpol", "nurofen", "panadol", "benadryl", "antihistamine", "steroid", "cortisone", "inhaler",
  "prescription", "pharmacy", "dosage", "overdose", "tablet", "capsule", "pill", "injection", "vaccine", "syringe", "opioid", "melatonin",
];
/** "5 mg", "2 tablets", "10 ml of medicine" and similar. */
export const DOSE_RE = /\b\d+(\.\d+)?\s*(mg|mcg|µg|milligrams?|micrograms?|tablets?|pills?|capsules?|drops? of|ml of (medicine|syrup))\b/i;
/** Dangerous chemicals and mixes: the Potion Lab is kitchen-safe only. */
export const CHEM_DENY = [
  "bleach", "ammonia", "chlorine", "hydrochloric", "sulfuric", "sulphuric", "nitric", "drain cleaner", "oven cleaner", "lye", "caustic",
  "sodium hydroxide", "hydrogen peroxide", "peroxide", "petrol", "gasoline", "kerosene", "lighter fluid", "explosive", "explode",
  "gunpowder", "firework", "mercury", "lead paint", "acetone", "nail polish remover", "rubbing alcohol", "methanol", "toxic", "poison",
  "cigarette lighter", "magnesium", "potassium", "lithium", "battery acid", "dry ice", "pesticide", "weed killer", "fertiliser", "fertilizer",
];
/** No gore in the clinic. */
export const GORE_DENY = ["blood everywhere", "bleeding", "gore", "guts", "wound gush", "gash", "dead", "die", "dying", "kill", "surgery", "scalpel", "needle"];
/** Words that mean a case could be tried in a kitchen: such Potion Lab cases must say "with an adult". */
const KITCHEN_RE = /vinegar|baking soda|salt|sugar|cabbage|soap|oil|honey|syrup|boil|steam|heat|warm|freezer/i;
/** Things a child could try at home or outdoors, per job: such cases must say "with an adult" too.
 *  (The clinic has its own "tell an adult" note; the Potion Lab uses KITCHEN_RE above.) */
const HOME_RE: Record<string, RegExp> = {
  physicist: /vinegar|salt|sugar|soap|magnet|batter(y|ies)|bulb|torch|mirror|rubber band|ramp|catapult|parachute|seesaw|domino/i,
  scientist: /snail|woodlice|woodlouse|hedgehog|pond|frogspawn|bird bath|flower|garden|footprint|outdoors/i,
  programmer: /jam|bread|knife|cook|oven|kettle/i,
};
/** Gadget Park is toy batteries only: no mains electricity, no lasers (eyes), nothing hot or sharp. */
export const PHYS_DENY = ["plug socket", "wall socket", "power socket", "mains", "high voltage", "laser", "lightning rod", "fire", "flame", "matches"];
/** Wild Lab: watch gently and put back. Nothing is hurt, trapped or taken home. */
export const WILD_DENY = ["squash", "squish", "stomp", "trap", "pinned", "take it home", "take them home", "keep it forever", "in a jar", "catch and keep", "pull off", "pick up by the"];
/** Jobs whose cases must carry a safety line (data, shown on every case) and what it must say. */
const SAFETY_MUST: Record<string, RegExp> = { doctor: /tell an adult/i, physicist: /toy batter/i, scientist: /gently.*put them back/i };

function texts(t: Txt): string[] {
  return typeof t === "string" ? [t] : [...t];
}

/** Every text string inside a case (for the deny-lists and length checks). */
function caseTexts(c: JobCase): string[] {
  const out: string[] = [c.title, c.who.name, ...texts(c.story), ...texts(c.win), ...texts(c.why), ...texts(c.whatIf), c.discovery.title, ...texts(c.discovery.text)];
  const p = c.puzzle as Puzzle;
  out.push(...texts(p.ask));
  if (p.engine === "clue") {
    for (const t of p.tools) out.push(...texts(t.name), ...texts(t.clue));
    for (const x of p.causes) out.push(...texts(x.name));
  } else if (p.engine === "mix") {
    for (const i of p.ingredients) out.push(...texts(i.name));
    for (const g of p.goals) {
      out.push(...texts(g.text));
      if (g.kind === "range") for (const b of g.bands) out.push(...texts(b.label));
    }
    for (const l of p.looks ?? []) out.push(...texts(l.name));
  } else if (p.engine === "step") {
    for (const s of [...p.steps, ...(p.extras ?? [])]) out.push(...texts(s.text), ...texts(s.why));
  } else if (p.engine === "slider") {
    for (const s of p.sliders) out.push(...texts(s.name), ...Object.values(s.marks ?? {}));
    out.push(...texts(p.show.label));
    if (p.show.kind === "meter") for (const b of p.show.bands) out.push(...texts(b.label));
    for (const g of p.goals) out.push(...texts(g.text));
  }
  return out;
}

const word = (w: string) => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(s|es)?\\b`, "i");

/** Problems with one puzzle at one tier (empty when it can be solved with the game's own rules). */
export function checkPuzzle(c: JobCase, tier: Tier): string[] {
  const out: string[] = [];
  const p = c.puzzle as Puzzle;
  const at = `${c.id} tier ${tier}`;
  if (!ENGINES.includes(p.engine)) return [`${at}: unknown engine "${(p as { engine: string }).engine}"`];
  if (p.engine === "clue") {
    const tools = clueTools(p, tier);
    const causes = clueCauses(p, tier);
    const toolIds = new Set(p.tools.map((t) => t.id));
    if (toolIds.size !== p.tools.length) out.push(`${at}: tool ids must be unique`);
    if (new Set(p.causes.map((x) => x.id)).size !== p.causes.length) out.push(`${at}: cause ids must be unique`);
    for (const x of p.causes) for (const f of x.fits) if (!toolIds.has(f)) out.push(`${at}: cause ${x.id} fits unknown tool "${f}"`);
    if (tools.length < 1) out.push(`${at}: needs at least 1 tool`);
    if (causes.length < 2) out.push(`${at}: needs at least 2 causes to choose from`);
    if (tier === 0 && (tools.length > 3 || causes.length > 3)) out.push(`${at}: little children get at most 3 tools and 3 causes`);
    const ans = causes.find((x) => x.id === p.answer);
    if (!ans) out.push(`${at}: the answer "${p.answer}" is not on show`);
    else for (const t of tools) if (ruledOutBy(p, ans.id, [t.id])) out.push(`${at}: the answer doesn't fit the clue of tool ${t.id}`);
    for (const x of causes) if (x.id !== p.answer && !tools.some((t) => !x.fits.includes(t.id))) out.push(`${at}: nothing can rule out cause ${x.id}`);
    const sol = solveClue(p, tier);
    if (!sol) out.push(`${at}: can't be proved with the tools on show`);
    else if (!clueProved(p, tier, sol)) out.push(`${at}: solver's tests don't prove the answer`);
    const lim = clueLimit(p, tier);
    if (lim !== null) {
      if (!sol || sol.length > lim) out.push(`${at}: can't be proved within ${lim} tests`);
      if (lim >= tools.length) out.push(`${at}: a test limit of ${lim} with ${tools.length} tools means no choosing`);
    }
  } else if (p.engine === "mix") {
    const ings = mixIngredients(p, tier);
    const goal = p.goals[tier];
    if (new Set(p.ingredients.map((i) => i.id)).size !== p.ingredients.length) out.push(`${at}: ingredient ids must be unique`);
    for (const i of p.ingredients) if (!/^#[0-9a-f]{6}$/i.test(i.color)) out.push(`${at}: ingredient ${i.id} colour must be #rrggbb`);
    if (tier === 0 && ings.length > 3) out.push(`${at}: little children get at most 3 ingredients`);
    if (goal.kind === "counts") {
      if (ings.length < 2) out.push(`${at}: a recipe needs at least 2 ingredients to choose from`);
      for (const k of Object.keys(goal.counts)) if (!ings.some((i) => i.id === k)) out.push(`${at}: recipe uses ${k}, which is not on show`);
      for (const l of p.looks ?? []) for (const k of Object.keys(l.counts)) if (!p.ingredients.some((i) => i.id === k)) out.push(`${at}: a look uses unknown ingredient ${k}`);
    } else {
      if (goal.min > goal.max) out.push(`${at}: goal min is above max`);
      for (const i of ings) if (typeof i.delta !== "number") out.push(`${at}: ingredient ${i.id} needs a delta for a meter goal`);
      for (let k = 1; k < goal.bands.length; k++) if (goal.bands[k].upTo <= goal.bands[k - 1].upTo) out.push(`${at}: bands must go up`);
      if (mixHits(p, goal, {})) out.push(`${at}: the empty potion already hits the goal`);
      if (goal.start >= goal.min && goal.start <= goal.max) out.push(`${at}: the start value already hits the goal`);
    }
    const sol = solveMix(p, tier);
    if (!sol) out.push(`${at}: the goal can't be reached`);
    else {
      if (!mixHits(p, goal, sol)) out.push(`${at}: the solver's mix misses the goal`);
      if (goal.kind === "range") {
        const v = mixValue(p, goal, sol);
        const band = goal.bands.find((b) => v <= b.upTo);
        if (!band) out.push(`${at}: the winning value ${v} has no band`);
      }
    }
  } else if (p.engine === "step") {
    const steps = stepList(p, tier);
    const extras = stepExtras(p, tier);
    const ids = [...p.steps, ...(p.extras ?? [])].map((s) => s.id);
    if (new Set(ids).size !== ids.length) out.push(`${at}: step ids must be unique`);
    if (steps.length < 3) out.push(`${at}: needs at least 3 steps`);
    if (tier === 0 && (steps.length > 4 || extras.length > 0)) out.push(`${at}: little children get at most 4 steps and no extra cards`);
    const order = solveStep(p, tier);
    order.forEach((id, k) => {
      if (!stepIsNext(p, tier, k, id)) out.push(`${at}: step ${id} is not accepted at place ${k + 1}`);
    });
    for (const e of extras) if (stepIsNext(p, tier, 0, e.id)) out.push(`${at}: extra card ${e.id} counts as a step`);
    const deck = shuffled([...steps, ...extras].map((s) => s.id), c.id);
    if (deck.length > 1 && deck.every((id, k) => id === order[k])) out.push(`${at}: the shuffled cards are already in order`);
  } else if (p.engine === "slider") {
    const sliders = simSliders(p, tier);
    const sIds = new Set(p.sliders.map((s) => s.id));
    if (sIds.size !== p.sliders.length) out.push(`${at}: slider ids must be unique`);
    for (const t of p.model.terms) if (!sIds.has(t.slider)) out.push(`${at}: the model uses unknown slider ${t.slider}`);
    if (sliders.length < 1) out.push(`${at}: needs at least 1 slider`);
    if (tier === 0 && sliders.length > 1) out.push(`${at}: little children get 1 slider`);
    const start = simStart(p, tier);
    for (const s of p.sliders) {
      if (!(s.min < s.max) || !(s.step > 0)) out.push(`${at}: slider ${s.id} needs min < max and a step`);
      const v = start[s.id];
      if (v < s.min || v > s.max || Math.abs((v - s.min) / s.step - Math.round((v - s.min) / s.step)) > 1e-9) out.push(`${at}: slider ${s.id} starts off its scale`);
    }
    if (simHits(p, tier, start)) out.push(`${at}: the start setting already wins`);
    const sol = solveSlider(p, tier);
    if (!sol) out.push(`${at}: no setting reaches the goal`);
    else if (!simHits(p, tier, sol)) out.push(`${at}: the solver's setting misses the goal`);
    if (p.show.kind === "dots" && (p.model.lo < 0 || p.model.hi > p.show.total)) out.push(`${at}: dots need results between 0 and ${p.show.total}`);
    if (p.show.kind === "meter" && sol && !p.show.bands.some((b) => simResult(p, sol) <= b.upTo)) out.push(`${at}: the winning value has no band`);
  }
  return out;
}

/** Problems with one case (all tiers, safety and text). */
export function checkCase(c: JobCase, jobId: string): string[] {
  const out: string[] = [];
  if (!c.id || !c.title || !c.icon) out.push(`${c.id || "?"}: needs an id, a title and an icon`);
  if (!BODIES.includes(c.who.look.body)) out.push(`${c.id}: unknown critter body "${c.who.look.body}"`);
  for (const col of [c.who.look.color, c.who.look.accent]) if (!/^#[0-9a-f]{6}$/i.test(col)) out.push(`${c.id}: critter colour ${col} must be #rrggbb`);
  if (!c.subjects.length || c.subjects.some((s) => !SUBJECTS.includes(s))) out.push(`${c.id}: subjects must be from ${SUBJECTS.join(", ")}`);
  for (const tier of TIERS) out.push(...checkPuzzle(c, tier));
  // first aid: "Tell an adult" is always step 1
  if (c.firstAid) {
    if (c.puzzle.engine !== "step") out.push(`${c.id}: a first-aid case must be a Step Sequence (so "Tell an adult" comes first)`);
    else
      for (const tier of TIERS) {
        const first = stepList(c.puzzle, tier)[0];
        if (!first || first.id !== "adult" || !/^Tell an adult/.test(txt(first.text, tier))) out.push(`${c.id} tier ${tier}: first-aid step 1 must be "Tell an adult"`);
      }
  }
  const all = caseTexts(c);
  for (const t of all) {
    if (!t || !t.trim()) out.push(`${c.id}: empty text`);
    if (t.length > MAX_TEXT) out.push(`${c.id}: text too long to read aloud (${t.length} > ${MAX_TEXT}): "${t.slice(0, 40)}…"`);
    if (/[฀-๿]/.test(t)) out.push(`${c.id}: game text is English only`);
    if (DOSE_RE.test(t)) out.push(`${c.id}: looks like a dose: "${t}"`);
    for (const w of [...DRUG_DENY, ...CHEM_DENY, ...GORE_DENY]) if (word(w).test(t)) out.push(`${c.id}: "${w}" is not allowed: "${t}"`);
    if (jobId === "physicist") for (const w of PHYS_DENY) if (word(w).test(t)) out.push(`${c.id}: "${w}" is not allowed in Gadget Park (toy batteries only): "${t}"`);
    if (jobId === "scientist") for (const w of WILD_DENY) if (word(w).test(t)) out.push(`${c.id}: "${w}" is not allowed in the Wild Lab (watch gently, put back): "${t}"`);
  }
  if (jobId === "chemist" && all.some((t) => KITCHEN_RE.test(t)) && !c.adult) out.push(`${c.id}: could be tried in a kitchen, so it must say "Do real experiments only with an adult" (adult: true)`);
  const home = HOME_RE[jobId];
  if (home && all.some((t) => home.test(t)) && !c.adult)
    out.push(`${c.id}: could be tried at home or outdoors, so it must say "Do real experiments only with an adult" (adult: true)`);
  return out;
}

/** Problems with one job (cases, stars, order). */
export function checkJob(j: Job): string[] {
  const out: string[] = [];
  if (j.cases.length !== CASES_PER_JOB) out.push(`${j.id}: needs ${CASES_PER_JOB} cases (has ${j.cases.length})`);
  if (j.stars.length !== j.cases.length) out.push(`${j.id}: ${j.stars.length} constellation stars for ${j.cases.length} cases`);
  for (const [x, y] of j.stars) if (!(x >= 0 && x <= 100 && y >= 0 && y <= 100)) out.push(`${j.id}: a star is off the map`);
  j.cases.forEach((c, i) => {
    if (c.n !== i + 1) out.push(`${j.id}: case ${c.id} should be number ${i + 1}`);
  });
  if (j.cases.filter((c) => c.taster).length !== 1) out.push(`${j.id}: needs exactly one taster case for the Career Fair`);
  const boss = j.cases.filter((c) => c.boss);
  if (boss.length !== 1 || boss[0] !== j.cases[j.cases.length - 1]) out.push(`${j.id}: the last case (and only that one) is the boss`);
  if (!/^#[0-9a-f]{6}$/i.test(j.color) || !/^#[0-9a-f]{6}$/i.test(j.bg)) out.push(`${j.id}: colours must be #rrggbb`);
  if (!j.realPath.en || !j.realPath.th) out.push(`${j.id}: needs a real-path note for parents (en and th)`);
  const must = SAFETY_MUST[j.id];
  if (must && !must.test(j.safety ?? "")) out.push(`${j.id}: needs a safety line on every case matching ${must}`);
  if (j.safety && j.safety.length > MAX_TEXT) out.push(`${j.id}: the safety line is too long to read aloud`);
  for (const c of j.cases) out.push(...checkCase(c, j.id));
  return out;
}

export function checkJobsData(jobs: Job[]): string[] {
  const out: string[] = [];
  if (new Set(jobs.map((j) => j.id)).size !== jobs.length) out.push("job ids must be unique");
  const ids = jobs.flatMap((j) => j.cases.map((c) => c.id));
  if (new Set(ids).size !== ids.length) out.push("case ids must be unique across all jobs");
  for (const j of jobs) out.push(...checkJob(j));
  const doctor = jobs.find((j) => j.id === "doctor");
  if (doctor && doctor.cases.filter((c) => c.firstAid).length < 2) out.push("doctor: expected first-aid cases (scrape and broken bone) to be marked firstAid");
  if (doctor && !/medical school/i.test(doctor.realPath.en)) out.push("doctor: the parent note must say a real doctor needs medical school and a licence");
  return out;
}

/** The save helpers: repair, stars, titles, unlocking, Career Fair suggestion. */
function checkState(): string[] {
  const out: string[] = [];
  const junk = cleanJobs({ cases: { nope: { done: true }, "doc-ouch": { done: true, stars: 9, plays: -2 } }, tier: 7, fairSeen: "yes" });
  if (junk.cases.nope || junk.cases["doc-ouch"]?.stars !== 3 || junk.cases["doc-ouch"].plays !== 0 || junk.tier !== null || junk.fairSeen) out.push("cleanJobs doesn't repair a broken save");
  if (cleanJobs(null).tier !== null) out.push("cleanJobs(null) should be fresh");
  const st = freshJobs();
  const doc = JOBS[0];
  if (caseOpen(st, doc, doc.cases[1])) out.push("case 2 should be locked before case 1 is done");
  const r1 = recordCase(st, doc.cases[0].id, 2, 0);
  if (!r1.first || r1.newStars !== 2) out.push("first finish should report first and new stars");
  const r2 = recordCase(st, doc.cases[0].id, 1, 1);
  if (r2.first || r2.newStars !== 0 || st.cases[doc.cases[0].id].stars !== 2) out.push("a worse replay must keep the best stars");
  if (!caseOpen(st, doc, doc.cases[1])) out.push("case 2 should open after case 1");
  if (favourite(st)) out.push("no favourite before every taster is done");
  for (const c of TASTERS) recordCase(st, c.id, 3, 0);
  if (!fairDone(st)) out.push("Career Fair should be done after every taster");
  // replays of one job make it the favourite
  for (let k = 0; k < 3; k++) recordCase(st, TASTERS[TASTERS.length - 1].id, 3, 0);
  if (favourite(st)?.id !== JOBS[JOBS.length - 1].id) out.push("replays should make a job the favourite");
  const full = freshJobs();
  for (const c of doc.cases) recordCase(full, c.id, 3, 2);
  if (TITLES[titleIdx(full, doc)].name !== "Legend") out.push("all cases with 3 stars should be Legend");
  if (TITLES[titleIdx(freshJobs(), doc)].name !== "Trainee") out.push("a new player should be a Trainee");
  if (autoTier(5, undefined) !== 0 || autoTier(7, undefined) !== 1 || autoTier(10, undefined) !== 2 || autoTier(12, "G1") !== 2 || autoTier(null, "G1") !== 0) out.push("autoTier should pick little for 5, middle for 7, big for 10-12");
  if (starsFor(0, false) !== 3 || starsFor(1, false) !== 2 || starsFor(0, true) !== 2 || starsFor(9, true) !== 1) out.push("starsFor rule changed");
  // badges: one set per job, unique ids, and wardrobe items locked to them exist
  const bIds = JOB_BADGES.map((b) => b.id);
  if (new Set(bIds).size !== bIds.length) out.push("job badge ids must be unique");
  for (const j of JOBS) for (const k of ["first", "pro", "expert", "legend"]) if (!bIds.includes(`job-${j.id}-${k}`)) out.push(`missing badge job-${j.id}-${k}`);
  return out;
}

/** Broken copies of the data must be caught (proves the checks really check). */
function checkBroken(): string[] {
  const out: string[] = [];
  const copy = <T>(x: T): T => structuredClone(x);
  const firstAid = copy(ALL_CASES.find((c) => c.firstAid)!);
  if (firstAid.puzzle.engine === "step") firstAid.puzzle.steps.push(firstAid.puzzle.steps.shift()!);
  if (!checkCase(firstAid, "doctor").some((m) => m.includes("Tell an adult"))) out.push("a first-aid case without 'Tell an adult' first was not caught");
  const clue = copy(ALL_CASES.find((c) => c.puzzle.engine === "clue")!);
  if (clue.puzzle.engine === "clue") {
    const all = clue.puzzle.tools.map((t) => t.id);
    clue.puzzle.causes.forEach((x) => (x.fits = all));
  }
  if (!checkCase(clue, "doctor").some((m) => m.includes("rule out"))) out.push("an unsolvable clue case was not caught");
  const mix = copy(ALL_CASES.find((c) => c.puzzle.engine === "mix" && c.puzzle.goals[2].kind === "range")!);
  if (mix.puzzle.engine === "mix") {
    const g = mix.puzzle.goals;
    if (g[2].kind === "range") mix.puzzle.goals = [g[0], g[1], { ...g[2], min: 9999, max: 9999 }];
  }
  if (!checkCase(mix, "chemist").some((m) => m.includes("can't be reached"))) out.push("an unreachable mix goal was not caught");
  const sim = copy(ALL_CASES.find((c) => c.puzzle.engine === "slider")!);
  if (sim.puzzle.engine === "slider") sim.puzzle.goals = [{ min: 999, text: "x" }, sim.puzzle.goals[1], sim.puzzle.goals[2]];
  if (!checkCase(sim, "doctor").some((m) => m.includes("no setting"))) out.push("an unreachable slider goal was not caught");
  const drug = copy(ALL_CASES[0]);
  drug.win = "Take 2 tablets of paracetamol";
  if (checkCase(drug, "doctor").filter((m) => m.includes("not allowed") || m.includes("dose")).length < 2) out.push("a real drug name and dose were not caught");
  const chem = copy(ALL_CASES.find((c) => c.id.startsWith("chem"))!);
  chem.why = "Mix bleach and ammonia";
  if (!checkCase(chem, "chemist").some((m) => m.includes("bleach"))) out.push("a dangerous chemical was not caught");
  const phys = copy(ALL_CASES.find((c) => c.id.startsWith("phys"))!);
  phys.why = "Plug the lamp into the wall socket";
  if (!checkCase(phys, "physicist").some((m) => m.includes("wall socket"))) out.push("a wall socket in Gadget Park was not caught");
  const wild = copy(ALL_CASES.find((c) => c.id.startsWith("sci"))!);
  wild.win = "Put the snail in a jar and take it home";
  if (checkCase(wild, "scientist").filter((m) => m.includes("Wild Lab")).length < 2) out.push("taking a Wild Lab animal home in a jar was not caught");
  const home = copy(ALL_CASES.find((c) => c.id === "phys-magnet")!);
  home.adult = undefined;
  if (!checkCase(home, "physicist").some((m) => m.includes("with an adult"))) out.push("an at-home magnet case without 'with an adult' was not caught");
  const noSafety = copy(JOBS.find((j) => j.id === "scientist")!);
  noSafety.safety = undefined;
  if (!checkJob(noSafety).some((m) => m.includes("safety line"))) out.push("a Wild Lab without its 'put them back' line was not caught");
  const job = copy(JOBS[0]);
  job.stars = job.stars.slice(1);
  job.cases = job.cases.slice(1);
  if (!checkJob(job).some((m) => m.includes("needs 10 cases"))) out.push("a job with 9 cases was not caught");
  const tiered = copy(ALL_CASES.find((c) => c.puzzle.engine === "step" && stepExtras(c.puzzle, 2).length > 0)!);
  if (tiered.puzzle.engine === "step") tiered.puzzle.extras?.forEach((e) => (e.t = 0));
  if (!checkCase(tiered, "doctor").some((m) => m.includes("little children"))) out.push("too many choices for little children was not caught");
  return out;
}

export function checkJobs(): { problems: string[]; info: string } {
  const problems = [...checkJobsData(JOBS), ...checkState(), ...checkBroken()];
  // every element hidden by tier is shown somewhere (no dead data)
  for (const c of ALL_CASES) {
    const p = c.puzzle;
    const parts = p.engine === "clue" ? [...p.tools, ...p.causes] : p.engine === "mix" ? p.ingredients : p.engine === "step" ? [...p.steps, ...(p.extras ?? [])] : p.sliders;
    for (const x of parts) if (!TIERS.some((t) => shows(x, t))) problems.push(`${c.id}: ${(x as { id: string }).id} never shows at any tier`);
  }
  const engines = ENGINES.map((e) => `${ALL_CASES.filter((c) => c.puzzle.engine === e).length} ${e}`).join(", ");
  const perJob = JOBS.map((j) => `${j.id} ${j.cases.length}`).join(", ");
  return { problems, info: `${JOBS.length} jobs (${perJob}), ${ALL_CASES.length} cases (${engines}) solvable at all 3 tiers; first aid, deny-list and constellation checks pass` };
}
