// Build Lab checks for scripts/verify-botopia.mjs: blueprint and item data, that every blueprint can
// be finished from the starter box plus crates, that every course can be finished by the weakest
// build (and that stats really matter), and the save helpers. Broken copies of the data must be caught.

import { ITEMS, STARTER_PACK, type ItemDef, type ItemId } from "../src/lib/botopia/build/items.ts";
import { BLUEPRINTS, STAT_MAX, STAT_MIN, cheapestPicks, statsOf, strongestStats, weakestStats, type Blueprint } from "../src/lib/botopia/build/blueprints.ts";
import { CRATES_PER_WAVE, cratesOf, rollItem, seeded } from "../src/lib/botopia/build/crates.ts";
import { addItems, canMake, cleanBuild, fitPart, freshBuild, giveStarter, isComplete, recordTest, takeCrate, type Bag } from "../src/lib/botopia/build/state.ts";
import { TRACKS, autoLap, raceStars } from "../src/lib/botopia/build/race.ts";
import { stormResult, windAt, STORM_SECONDS, type HouseStats } from "../src/lib/botopia/build/storm.ts";
import { COURSES, autoFlight, flightStars, ringsPassed } from "../src/lib/botopia/build/flight.ts";
import { autoMission } from "../src/lib/botopia/build/launch.ts";
import { RACE_MIN_S, buildLeft, buildOp, newBuildRoom } from "../src/lib/together/build-room.ts";
import { MISSIONS, cleanScout, countScout, kindsOf, parseScout, runScout, walk } from "../src/lib/botopia/build/scout.ts";

const SHAPES = ["box", "cyl", "cone", "ball"];
const SIZES: Record<string, number> = { box: 3, cyl: 2, cone: 2, ball: 1 };
const PAINTS = ["main", "accent", "dark", "glass", "metal", "light"];
const CRATE_ZONES = ["plaza", "park", "sky"] as const;
/** a child who opens every crate should finish the simplest build of anything within this many half-hour waves */
export const MAX_WAVES_SIMPLE = 3;
/** ... and be able to make every part of everything within this many */
export const MAX_WAVES_ALL = 80;

/** Data checks (items and blueprints): a list of problems, empty when all is well. */
export function checkBuildData(items: ItemDef[], blueprints: Blueprint[]): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const i of items) {
    if (ids.has(i.id)) out.push(`item ${i.id} is listed twice`);
    ids.add(i.id);
    if (!i.name || !i.icon) out.push(`item ${i.id} needs a name and an icon`);
    if (!/^#[0-9a-f]{6}$/i.test(i.color)) out.push(`item ${i.id} colour ${i.color} is not #rrggbb`);
    const zones = Object.entries(i.found).filter(([, w]) => (w ?? 0) > 0);
    if (!zones.length) out.push(`item ${i.id} is never found anywhere`);
  }
  const used = new Set<string>();
  const bpIds = new Set<string>();
  for (const bp of blueprints) {
    if (bpIds.has(bp.id)) out.push(`blueprint ${bp.id} is listed twice`);
    bpIds.add(bp.id);
    if (bp.stats.length !== 3) out.push(`${bp.id}: needs exactly 3 stats`);
    const stat = new Set(bp.stats.map((s) => s.id));
    for (const s of bp.stats) if (typeof bp.base[s.id] !== "number") out.push(`${bp.id}: no base value for stat ${s.id}`);
    if (!bp.colors.includes(bp.main) || !bp.colors.includes(bp.accent)) out.push(`${bp.id}: the default colours must be in its colour list`);
    if (bp.slots.length < 4) out.push(`${bp.id}: needs at least 4 part slots`);
    const slotIds = new Set<string>();
    for (const slot of bp.slots) {
      if (slotIds.has(slot.id)) out.push(`${bp.id}: slot ${slot.id} is listed twice`);
      slotIds.add(slot.id);
      if (slot.variants.length < 2 || slot.variants.length > 4) out.push(`${bp.id}/${slot.id}: needs 2 to 4 variants (has ${slot.variants.length})`);
      const vIds = new Set<string>();
      for (const v of slot.variants) {
        const where = `${bp.id}/${slot.id}/${v.id}`;
        if (vIds.has(v.id)) out.push(`${where} is listed twice`);
        vIds.add(v.id);
        if (v.id.includes("/")) out.push(`${where}: ids may not contain "/"`);
        for (const [item, k] of Object.entries(v.recipe)) {
          used.add(item);
          if (!ids.has(item)) out.push(`${where}: recipe uses unknown item "${item}"`);
          if (!Number.isInteger(k) || (k ?? 0) < 1 || (k ?? 0) > 6) out.push(`${where}: recipe count for ${item} must be 1-6`);
        }
        for (const k of Object.keys(v.fx)) if (!stat.has(k)) out.push(`${where}: changes unknown stat "${k}"`);
        for (const s of v.shapes) {
          if (!SHAPES.includes(s.k)) out.push(`${where}: unknown shape ${s.k}`);
          else if (s.s.length !== SIZES[s.k] || s.s.some((n) => !(n > 0) || n > 8)) out.push(`${where}: a ${s.k} needs ${SIZES[s.k]} sizes between 0 and 8`);
          if (s.at.length !== 3 || s.at.some((n) => !Number.isFinite(n) || Math.abs(n) > 8)) out.push(`${where}: shape position must be 3 numbers within 8 m`);
          if (!PAINTS.includes(s.c) && !/^#[0-9a-f]{6}$/i.test(s.c)) out.push(`${where}: unknown paint ${s.c}`);
        }
        if (Object.keys(v.recipe).length > 0 && v.shapes.length === 0) out.push(`${where}: a part made from items must be visible (no shapes)`);
      }
      // every recipe item can be found in a crate (not only by the Scout Bot), so no build is stuck
      for (const v of slot.variants)
        for (const item of Object.keys(v.recipe)) {
          const d = items.find((i) => i.id === item);
          if (d && !CRATE_ZONES.some((z) => (d.found[z] ?? 0) > 0)) out.push(`${bp.id}/${slot.id}/${v.id}: ${item} is only found by the Scout Bot (it must be in a crate too)`);
        }
    }
    const lo = weakestStats(bp),
      hi = strongestStats(bp);
    for (const s of bp.stats) {
      if (lo[s.id] < STAT_MIN || hi[s.id] > STAT_MAX) out.push(`${bp.id}: stat ${s.id} leaves 1-10`);
      if (hi[s.id] - lo[s.id] < 3) out.push(`${bp.id}: parts barely change ${s.id} (${lo[s.id]}-${hi[s.id]}): stats must matter`);
    }
  }
  for (const i of items) if (!used.has(i.id)) out.push(`item ${i.id} is not used in any recipe`);
  return out;
}

/** Fewest waves until the starter box plus crates make every part in `picks` (null if never within max). */
function wavesFor(bp: Blueprint, picks: Array<[string, string]>, max: number): number | null {
  // the bag cap limits each item, so count every crate item separately (the cap applies only to the bag)
  const need: Partial<Record<ItemId, number>> = {};
  for (const [slot, vid] of picks) {
    const v = bp.slots.find((s) => s.id === slot)?.variants.find((x) => x.id === vid);
    for (const [id, k] of Object.entries(v?.recipe ?? {}) as Array<[ItemId, number]>) need[id] = (need[id] ?? 0) + k;
  }
  const have: Partial<Record<ItemId, number>> = { ...STARTER_PACK };
  const enough = () => (Object.entries(need) as Array<[ItemId, number]>).every(([id, k]) => (have[id] ?? 0) >= k);
  if (enough()) return 0;
  for (let w = 0; w < max; w++) {
    const wave = `2026-01-${String(1 + Math.floor(w / 48)).padStart(2, "0")}#${w % 48}`;
    for (const z of CRATE_ZONES) for (const c of cratesOf(z, wave)) have[c.item] = (have[c.item] ?? 0) + c.count;
    if (enough()) return w + 1;
  }
  return null;
}

export function checkBuildLab(): { problems: string[]; info: string } {
  const out = checkBuildData(ITEMS, BLUEPRINTS);
  const notes: string[] = [];

  // broken copies of the data must be caught
  const broken = (label: string, edit: (bps: Blueprint[], items: ItemDef[]) => void, re: RegExp) => {
    const bps = structuredClone(BLUEPRINTS);
    const items = structuredClone(ITEMS);
    edit(bps, items);
    if (!checkBuildData(items, bps).some((m) => re.test(m))) out.push(`broken copy "${label}" is not caught`);
  };
  broken("unknown item", (b) => (b[0].slots[0].variants[0].recipe = { unobtainium: 1 } as Bag), /unknown item "unobtainium"/);
  broken("one variant", (b) => (b[1].slots[0].variants = b[1].slots[0].variants.slice(0, 1)), /needs 2 to 4 variants/);
  broken("unknown stat", (b) => (b[0].slots[1].variants[0].fx = { flying: 2 }), /unknown stat "flying"/);
  broken("scout-only item", (_, i) => (i.find((x) => x.id === "fuel")!.found = { scout: 2 }), /only found by the Scout Bot/);
  broken("bad shape", (b) => (b[0].slots[0].variants[0].shapes[0].s = [1]), /needs 3 sizes/);
  broken("stats that don't matter", (b) => b[0].slots.forEach((s) => s.variants.forEach((v) => (v.fx = {}))), /stats must matter/);

  // the starter box builds the simplest car right away
  {
    const st = freshBuild();
    giveStarter(st);
    const car = BLUEPRINTS.find((b) => b.id === "car")!;
    for (const [slot, v] of Object.entries(cheapestPicks(car))) if (!fitPart(st, car, slot, v)) out.push(`the starter box can't make the car's ${slot} (${v})`);
    if (!isComplete(car, st.builds.car)) out.push("the starter box doesn't build a whole car");
    if (giveStarter(st)) out.push("the starter box can be given twice");
  }

  // every blueprint can be finished from crates: the simplest build soon, every part eventually
  for (const bp of BLUEPRINTS) {
    const simple = wavesFor(bp, Object.entries(cheapestPicks(bp)), MAX_WAVES_SIMPLE);
    if (simple === null) out.push(`${bp.id}: the simplest build takes more than ${MAX_WAVES_SIMPLE} waves of crates`);
    const all = wavesFor(
      bp,
      bp.slots.flatMap((s) => s.variants.map((v) => [s.id, v.id] as [string, string])),
      MAX_WAVES_ALL,
    );
    if (all === null) out.push(`${bp.id}: every part can't be made within ${MAX_WAVES_ALL} waves of crates`);
    notes.push(`${bp.icon} ${simple ?? "?"}/${all ?? "?"}`);
  }

  // crates: the same wave gives the same crates, the Sky Run crate is a crystal pair, rolls are weighted
  {
    const a = JSON.stringify(cratesOf("plaza", "2026-05-05#3")),
      b = JSON.stringify(cratesOf("plaza", "2026-05-05#3")),
      c = JSON.stringify(cratesOf("plaza", "2026-05-05#4"));
    if (a !== b) out.push("crates differ on the same wave");
    if (a === c) out.push("crates are the same on two waves");
    if (cratesOf("plaza", "x").length !== CRATES_PER_WAVE.plaza) out.push("wrong number of Plaza crates");
    const sky = cratesOf("sky", "2026-05-05#3");
    if (sky.length !== 1 || sky[0].item !== "crystal" || sky[0].count !== 2) out.push("the Sky Run crate should hold 2 crystals");
    const r = seeded("weights");
    const n: Record<string, number> = {};
    for (let i = 0; i < 4000; i++) {
      const id = rollItem("park", r);
      n[id] = (n[id] ?? 0) + 1;
    }
    if ((n.seed ?? 0) < (n.paint ?? 0)) out.push("park crates: common items (seeds) should come more often than rare ones (paint)");
    if (n.gear) out.push("park crates must not hold items not found in the park (gear)");
  }

  // save helpers
  {
    const junk = cleanBuild({ bag: { metal: 9999, nothing: 3, gear: "x" }, builds: { car: { picks: { wheels: "sport" }, made: ["wheels/basic", "wheels/rocket"], main: "red" }, boat: {} }, taken: "no" });
    if (junk.bag.metal !== 30 || "nothing" in junk.bag || junk.bag.gear !== 0) out.push("cleanBuild doesn't cap or drop bag items");
    if (junk.builds.car?.picks.wheels || junk.builds.car?.made.length !== 1 || junk.builds.car?.main !== "#e5383b" || "boat" in junk.builds) out.push("cleanBuild keeps parts that weren't made, unknown parts or bad colours");
    if (JSON.stringify(cleanBuild(null)) !== JSON.stringify(freshBuild())) out.push("cleanBuild(null) is not a fresh state");
    const st = freshBuild();
    const crate = cratesOf("plaza", "w1")[0];
    if (!takeCrate(st, crate, "w1") || takeCrate(st, crate, "w1")) out.push("a crate can be opened twice on one wave");
    if (!takeCrate(st, crate, "w2")) out.push("a crate doesn't come back on the next wave");
    const car = BLUEPRINTS[0];
    if (fitPart(st, car, "engine", "turbo")) out.push("a part was made without its items");
    addItems(st, { battery: 2, wire: 1, crystal: 1 });
    const before = st.bag.battery;
    if (fitPart(st, car, "engine", "turbo") !== "made" || st.bag.battery !== (before ?? 0) - 2) out.push("making a part doesn't use up its recipe");
    if (fitPart(st, car, "engine", "turbo") !== "swapped" || st.bag.battery !== (before ?? 0) - 2) out.push("a part already made isn't free to put back on");
    if (!canMake({}, {})) out.push("a free part (empty recipe) can't be made");
    const r1 = recordTest(st, car, { stars: 1, score: 30, lowerBetter: true });
    const r2 = recordTest(st, car, { stars: 2, score: 25, lowerBetter: true });
    const r3 = recordTest(st, car, { stars: 2, score: 28, lowerBetter: true });
    if (!r1.first || r2.newStars !== 1 || !r2.better || r3.better || st.builds.car?.best !== 25) out.push("recordTest keeps the wrong best lap or stars");
  }

  // courses: the weakest build finishes, better builds do better
  {
    const car = BLUEPRINTS.find((b) => b.id === "car")!;
    for (const t of TRACKS) {
      const weak = autoLap(t, weakestStats(car) as never);
      const simple = autoLap(t, statsOf(car, cheapestPicks(car)) as never);
      const strong = autoLap(t, strongestStats(car) as never);
      if (strong.time < RACE_MIN_S + 4) out.push(`race ${t.id}: the best car is too close to the room race minimum lap (${RACE_MIN_S} s)`);
      if (!weak.done || weak.time > t.limit) out.push(`race ${t.id}: the weakest car doesn't finish (${weak.time} s)`);
      if (!(strong.time < weak.time - 4)) out.push(`race ${t.id}: the strongest car (${strong.time} s) is not clearly faster than the weakest (${weak.time} s)`);
      if (raceStars(t, strong.time) !== 3) out.push(`race ${t.id}: the strongest car can't get 3 stars (${strong.time} s)`);
      if (raceStars(t, simple.time) === 3) out.push(`race ${t.id}: the starter car already gets 3 stars (upgrades must matter)`);
      notes.push(`race ${weak.time}-${strong.time} s`);
    }
    const house = BLUEPRINTS.find((b) => b.id === "house")!;
    const w = stormResult(weakestStats(house) as unknown as HouseStats);
    const s = stormResult(strongestStats(house) as unknown as HouseStats);
    if (w.stars < 1) out.push("storm: the weakest house gets no stars");
    if (s.stars !== 3) out.push("storm: the strongest house can't get 3 stars");
    if (stormResult(statsOf(house, cheapestPicks(house)) as unknown as HouseStats).stars === 3) out.push("storm: the simplest house already gets 3 stars");
    if (windAt(STORM_SECONDS * 0.6) < 8) out.push("storm: the wind never gets strong");
    notes.push(`storm ${w.stars}-${s.stars}★`);
    const plane = BLUEPRINTS.find((b) => b.id === "plane")!;
    for (const c of COURSES) {
      const pw = autoFlight(c, weakestStats(plane) as never);
      const ps = autoFlight(c, strongestStats(plane) as never);
      if (!pw.done) out.push(`flight ${c.id}: the weakest plane doesn't reach the end`);
      if (ringsPassed(pw) < Math.ceil(c.rings.length / 2)) out.push(`flight ${c.id}: the weakest plane with the helper gets only ${ringsPassed(pw)} rings`);
      if (flightStars(c, ps) !== 3) out.push(`flight ${c.id}: the strongest plane can't get 3 stars`);
      if (flightStars(c, pw) === 3) out.push(`flight ${c.id}: the weakest plane already gets 3 stars (stats must matter)`);
      notes.push(`flight ${ringsPassed(pw)}-${ringsPassed(ps)}/${c.rings.length} rings`);
    }
    const ship = BLUEPRINTS.find((b) => b.id === "spaceship")!;
    const mw = autoMission(weakestStats(ship) as never);
    const ms = autoMission(strongestStats(ship) as never);
    if (!mw.orbit) out.push("launch: the weakest spaceship doesn't reach orbit at full thrust");
    if (!mw.land.landed || mw.stars < 1) out.push("launch: the weakest spaceship doesn't land with the helper");
    if (ms.stars !== 3) out.push("launch: the strongest spaceship can't get 3 stars");
    if (mw.stars === 3) out.push("launch: the weakest spaceship already gets 3 stars (stats must matter)");
    notes.push(`moon ${mw.stars}-${ms.stars}★`);
  }

  // Scout Bot missions: the solution wins within par using only the palette, every crate can be
  // reached, the rewards are known items, and the simpler programs the mission teaches past fail.
  {
    const ids = new Set<string>();
    for (const m of MISSIONS) {
      const tag = `scout ${m.id}`;
      if (ids.has(m.id)) out.push(`${tag}: duplicate id`);
      ids.add(m.id);
      const wd = parseScout(m.map);
      if (!wd.crates.length) out.push(`${tag}: no crates`);
      for (const c of wd.crates) if (!walk(wd, wd.home, c)) out.push(`${tag}: crate at ${c} can't be reached`);
      if (m.listOrder && [...m.listOrder].sort((a, b) => a - b).join() !== wd.crates.map((_, i) => i).join()) out.push(`${tag}: listOrder must list every crate once`);
      for (const k of kindsOf(m.solution)) if (!m.palette.includes(k)) out.push(`${tag}: the solution uses "${k}", which isn't in the palette`);
      const r = runScout(m, m.solution);
      if (!r.win) out.push(`${tag}: the solution doesn't win (${r.reason})`);
      if (countScout(m.solution) > m.par) out.push(`${tag}: the solution uses ${countScout(m.solution)} blocks, par is ${m.par}`);
      if (JSON.stringify(cleanScout(m.solution)) !== JSON.stringify(m.solution)) out.push(`${tag}: cleanScout changes the solution`);
      for (const p of m.mustFail) if (runScout(m, p).win) out.push(`${tag}: a program that should fail wins: ${JSON.stringify(p)}`);
      for (const id of Object.keys(m.reward)) if (!ITEMS.some((i) => i.id === id)) out.push(`${tag}: unknown reward item "${id}"`);
    }
    const loop = runScout(MISSIONS[0], [{ k: "while", body: [{ k: "act", a: "nearest" }] }]);
    if (loop.win || !loop.reason) out.push("scout: a loop that never ends must be stopped");
    notes.push(`${MISSIONS.length} scout missions`);
  }

  // Play together (build-room.ts): the server refuses what it must and keeps every list small.
  {
    const b = newBuildRoom();
    const A = "aaaaaaaa1",
      B = "bbbbbbbb2",
      C = "cccccccc3";
    let now = 1_000_000;
    const ctx = (id: string) => ({ id, name: id.slice(0, 1).toUpperCase(), host: A, members: [A, B, C], now });
    const ok = (id: string, o: Record<string, unknown>, what: string) => {
      const r = buildOp(b, ctx(id), o);
      if (!r.ok) out.push(`together: ${what} was refused (${r.error})`);
      return r;
    };
    const no = (id: string, o: Record<string, unknown>, what: string) => {
      if (buildOp(b, ctx(id), o).ok) out.push(`together: ${what} must be refused`);
    };
    ok(A, { a: "team", bp: "car" }, "picking the car");
    ok(A, { a: "claim", slot: "wheels", take: true }, "claiming a part");
    no(B, { a: "claim", slot: "wheels", take: true }, "claiming a part someone has");
    no(B, { a: "make", slot: "wheels", variant: "small" }, "making a part someone else claimed");
    no(B, { a: "give", items: { metal: 11 } }, "giving more than 10 at once");
    no(B, { a: "give", items: { gold: 1 } }, "giving an unknown item");
    const car = BLUEPRINTS.find((x) => x.id === "car")!;
    const v0 = car.slots[0].variants.find((v) => Object.keys(v.recipe).length)!;
    no(B, { a: "make", slot: car.slots[0].id, variant: v0.id }, "making a part with an empty team bag");
    for (const [id, n] of Object.entries(v0.recipe)) ok(B, { a: "give", items: { [id]: n } }, "giving items");
    ok(B, { a: "make", slot: car.slots[0].id, variant: v0.id }, "making a part from the team bag");
    if (b.team.by[car.slots[0].id] !== B || Object.values(b.team.bag).some((n) => n !== 0)) out.push("together: making a part must use the team bag and remember who did it");
    no(C, { a: "name", name: "call 0812345678" }, "a phone number as a build name");
    no(C, { a: "name", name: "stupid car" }, "a rude build name");
    no(C, { a: "paint", main: "red", accent: "#000000" }, "a colour that isn't #rrggbb");
    no(B, { a: "team", bp: "house" }, "a non-owner throwing away the team build");
    for (let i = 0; i < 20; i++) buildOp(b, ctx(C), { a: "give", items: { wood: 1 } });
    if (b.team.log.length > 12) out.push("together: the team log must stay short");
    // race
    no(B, { a: "race-open" }, "a non-owner opening a race");
    ok(A, { a: "race-open" }, "opening a race");
    const look = { bp: "car", picks: Object.fromEntries(car.slots.map((s) => [s.id, s.variants[0].id])), main: "#ff0000", accent: "#00ff00", name: "Zoom" };
    no(B, { a: "race-join", car: { ...look, picks: {} } }, "joining with an unfinished car");
    ok(B, { a: "race-join", car: look }, "joining a race");
    ok(A, { a: "race-go" }, "starting a race");
    now += 2400 + 13_000;
    no(B, { a: "race-done", time: 6 }, "a lap faster than any car can drive");
    no(B, { a: "race-done", time: 20 }, "a lap longer than the time since go");
    ok(B, { a: "race-done", time: 12.5 }, "finishing a race");
    if (b.race.phase !== "done") out.push("together: the race must end when every racer finished");
    // Show & Vote
    ok(A, { a: "show-open" }, "opening Show & Vote");
    ok(A, { a: "show-enter", entry: look }, "entering a build");
    no(A, { a: "show-start" }, "starting Show & Vote with one build");
    ok(B, { a: "show-enter", entry: { ...look, bp: "car" } }, "entering a second build");
    no(C, { a: "show-enter", entry: { ...look, name: "my number is 0812345678" } }, "a build name with a phone number");
    ok(A, { a: "show-start" }, "starting Show & Vote");
    no(A, { a: "vote", stars: 5 }, "voting for your own build");
    no(B, { a: "vote", stars: 6 }, "6 stars");
    ok(B, { a: "vote", stars: 4 }, "voting");
    ok(C, { a: "vote", stars: 5 }, "voting");
    ok(A, { a: "show-next" }, "the next build");
    ok(A, { a: "vote", stars: 3 }, "voting");
    ok(A, { a: "show-next" }, "the results");
    if (b.show.phase !== "done" || b.show.winners.join() !== A) out.push(`together: Show & Vote must pick the highest average (got ${b.show.winners.join()})`);
    buildLeft(b, B);
    if (Object.values(b.team.claims).includes(B)) out.push("together: a child who left must free their parts");
  }

  return { problems: out, info: `${ITEMS.length} items, ${BLUEPRINTS.length} blueprints (waves for simplest/all parts: ${notes.slice(0, BLUEPRINTS.length).join(" ")}), ${notes.slice(BLUEPRINTS.length).join(", ")}, 6 broken copies caught` };
}
