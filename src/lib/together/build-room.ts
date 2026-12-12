// Play together — the Build Lab part of a room (server side, pure, used by rooms.ts on the home
// computer and in the Cloudflare Durable Object). Three things, each small and checked here:
//   - Team build: one shared build per room. Children claim parts on a task board, give items to a
//     shared team bag, and make parts from it. Who did what is kept, so everyone gets credit.
//   - Live race: the host opens a race, children join, everyone starts on the same "go"; cars are
//     sent a few times a second; finish times are checked against the real time that passed.
//   - Show & Vote: everyone enters a build, each is shown in turn, the others give 1–5 stars (never
//     their own). Names go through checkChat. Prizes are given on each tablet (Bits and badges, for
//     everyone who entered, plus a winner badge); nothing here is money.
// Every list is capped, so a room can never grow big. Relative imports only (wrangler bundles this).

import { BLUEPRINTS, isBlueprintId, slotOf, variantOf, type BlueprintId } from "../botopia/build/blueprints.ts";
import { ITEM_IDS, isItemId, type ItemId } from "../botopia/build/items.ts";
import { checkChat } from "./protocol.ts";

export const MAX_TEAM_EACH = 60;
export const MAX_GIVE = 10;
export const MAX_LOG = 12;
export const MAX_ENTRIES = 4;
export const NAME_MAX = 24;
export const RACE_COUNT_MS = 2400;
/** far faster than the best car can drive the loop (about 14.5 s with the helper) */
export const RACE_MIN_S = 8;
export const RACE_MAX_S = 120;
const POSE_GAP_MS = 150;

export type Bag = Partial<Record<ItemId, number>>;

export interface TeamBuildView {
  bp: BlueprintId | null;
  picks: Record<string, string>;
  made: string[];
  main: string;
  accent: string;
  name: string;
  /** slot -> who is working on it (the task board) */
  claims: Record<string, string>;
  /** slot -> who put the part on */
  by: Record<string, string>;
  bag: Bag;
  /** player -> items given to the team bag */
  gave: Record<string, number>;
  /** "who did what", newest last */
  log: string[];
}

export interface RaceView {
  /** counts races, so a tablet can tell a new one */
  n: number;
  phase: "idle" | "lobby" | "count" | "done";
  /** when the cars go (server ms) */
  at: number;
  racers: string[];
  /** player -> lap time (s) */
  times: Record<string, number>;
  /** player -> blueprint look of their car */
  cars: Record<string, ShowLook>;
}

export interface ShowLook {
  bp: BlueprintId;
  picks: Record<string, string>;
  main: string;
  accent: string;
  name: string;
}

export interface ShowEntry extends ShowLook {
  owner: string;
}

export interface ShowView {
  n: number;
  phase: "idle" | "collect" | "show" | "done";
  entries: ShowEntry[];
  turn: number;
  /** owner -> voter -> stars */
  votes: Record<string, Record<string, number>>;
  winners: string[];
}

export interface BuildRoomView {
  team: TeamBuildView;
  race: RaceView;
  show: ShowView;
}

export interface BuildRoom extends BuildRoomView {
  lastPose: Record<string, number>;
}

export type BuildEvent = { type: "build"; build: BuildRoomView } | { type: "bpose"; id: string; p: [number, number, number, number] };

/** Every Build Lab action is one op "b" with an action name. */
export type BuildOp = { op: "b"; code: string; id: string; a: string; [k: string]: unknown };

export interface BuildCtx {
  id: string;
  name: string;
  host: string;
  members: string[];
  now: number;
}

export type BuildResult = { ok: true; events: BuildEvent[] } | { ok: false; error: string };

const isHex = (v: unknown): v is string => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);

const blankTeam = (): TeamBuildView => ({ bp: null, picks: {}, made: [], main: "#ff8a1f", accent: "#2f6fe0", name: "", claims: {}, by: {}, bag: {}, gave: {}, log: [] });
const blankRace = (n: number): RaceView => ({ n, phase: "idle", at: 0, racers: [], times: {}, cars: {} });
const blankShow = (n: number): ShowView => ({ n, phase: "idle", entries: [], turn: 0, votes: {}, winners: [] });

export const newBuildRoom = (): BuildRoom => ({ team: blankTeam(), race: blankRace(0), show: blankShow(0), lastPose: {} });

export const buildView = (b: BuildRoom): BuildRoomView => ({ team: b.team, race: b.race, show: b.show });

/** A build's look as sent by a tablet: only real slots and variants, safe colours and a checked name. */
export function cleanLookOf(raw: unknown): ShowLook | { error: string } {
  if (!raw || typeof raw !== "object") return { error: "Bad build." };
  const o = raw as Record<string, unknown>;
  if (!isBlueprintId(o.bp)) return { error: "Bad build." };
  const bp = BLUEPRINTS.find((b) => b.id === o.bp)!;
  const picks: Record<string, string> = {};
  const rp = (o.picks && typeof o.picks === "object" ? o.picks : {}) as Record<string, unknown>;
  for (const s of bp.slots) if (typeof rp[s.id] === "string" && variantOf(bp, s.id, rp[s.id] as string)) picks[s.id] = rp[s.id] as string;
  if (Object.keys(picks).length !== bp.slots.length) return { error: "Finish every part first." };
  let name = "";
  if (typeof o.name === "string" && o.name.trim()) {
    const c = checkChat(o.name.slice(0, NAME_MAX));
    if (!c.ok) return { error: c.error };
    if (c.text.includes("★")) return { error: "Let's pick a kind name. 🙂" };
    name = c.text.slice(0, NAME_MAX);
  }
  return { bp: bp.id, picks, main: isHex(o.main) ? o.main : bp.main, accent: isHex(o.accent) ? o.accent : bp.accent, name };
}

function cleanBag(raw: unknown): Bag | null {
  if (!raw || typeof raw !== "object") return null;
  const out: Bag = {};
  let total = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!isItemId(k) || !Number.isInteger(v) || (v as number) <= 0) continue;
    out[k] = v as number;
    total += v as number;
  }
  return total > 0 && total <= MAX_GIVE ? out : null;
}

const note = (t: TeamBuildView, text: string) => (t.log = [...t.log, text].slice(-MAX_LOG));

/** Average stars of an entry (0 when nobody voted). */
export function average(show: ShowView, owner: string): number {
  const v = Object.values(show.votes[owner] ?? {});
  return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : 0;
}

/** Applies one Build Lab action. Mutates b; returns the events to send to the room. */
export function buildOp(b: BuildRoom, ctx: BuildCtx, o: Record<string, unknown>): BuildResult {
  const t = b.team,
    race = b.race,
    show = b.show;
  const host = ctx.host === ctx.id;
  const changed = (): BuildResult => ({ ok: true, events: [{ type: "build", build: buildView(b) }] });
  const err = (error: string): BuildResult => ({ ok: false, error });

  switch (o.a) {
    // a tablet that opened the Build Lab after joining asks for the current state
    case "sync":
      return changed();
    // ---------------------------------------------------------------- team build
    case "team": {
      if (o.bp === null) {
        if (!host) return err("Only the room owner can do that.");
        b.team = blankTeam();
        return changed();
      }
      if (!isBlueprintId(o.bp)) return err("Bad build.");
      if (t.bp && t.made.length && !host) return err("Your team is building something already. Ask the room owner.");
      const bp = BLUEPRINTS.find((x) => x.id === o.bp)!;
      // the team bag stays: items given are never lost
      b.team = { ...blankTeam(), bp: bp.id, main: bp.main, accent: bp.accent, bag: t.bag, gave: t.gave };
      note(b.team, `${ctx.name} picked the ${bp.name.toLowerCase()}`);
      return changed();
    }
    case "claim": {
      if (!t.bp || typeof o.slot !== "string") return err("Pick what to build first.");
      const bp = BLUEPRINTS.find((x) => x.id === t.bp)!;
      if (!slotOf(bp, o.slot)) return err("Bad part.");
      const holder = t.claims[o.slot];
      if (o.take) {
        if (holder && holder !== ctx.id && ctx.members.includes(holder)) return err("Someone is working on that part.");
        if (Object.values(t.claims).filter((x) => x === ctx.id).length >= 3) return err("Finish one of your parts first.");
        t.claims[o.slot] = ctx.id;
      } else if (holder === ctx.id) delete t.claims[o.slot];
      return changed();
    }
    case "give": {
      const items = cleanBag(o.items);
      if (!items) return err(`Give 1 to ${MAX_GIVE} items at a time.`);
      let n = 0;
      for (const id of ITEM_IDS) {
        const k = items[id] ?? 0;
        if (!k) continue;
        const before = t.bag[id] ?? 0;
        t.bag[id] = Math.min(MAX_TEAM_EACH, before + k);
        n += t.bag[id]! - before;
      }
      if (!n) return err("The team bag is full of those.");
      t.gave[ctx.id] = (t.gave[ctx.id] ?? 0) + n;
      note(t, `${ctx.name} gave ${n} item${n > 1 ? "s" : ""}`);
      return changed();
    }
    case "make": {
      if (!t.bp || typeof o.slot !== "string" || typeof o.variant !== "string") return err("Pick what to build first.");
      const bp = BLUEPRINTS.find((x) => x.id === t.bp)!;
      const v = variantOf(bp, o.slot, o.variant);
      if (!v) return err("Bad part.");
      const holder = t.claims[o.slot];
      if (holder && holder !== ctx.id && ctx.members.includes(holder)) return err("Someone else is working on that part. Pick another on the task board!");
      const key = `${o.slot}/${o.variant}`;
      if (!t.made.includes(key)) {
        for (const [id, k] of Object.entries(v.recipe) as Array<[ItemId, number]>) if ((t.bag[id] ?? 0) < k) return err("The team bag needs more items for that.");
        for (const [id, k] of Object.entries(v.recipe) as Array<[ItemId, number]>) t.bag[id] = (t.bag[id] ?? 0) - k;
        t.made = [...t.made, key];
      }
      t.picks[o.slot] = o.variant;
      t.by[o.slot] = ctx.id;
      t.claims[o.slot] = ctx.id;
      note(t, `${ctx.name} put on the ${v.name}`);
      return changed();
    }
    case "paint": {
      if (!t.bp || !isHex(o.main) || !isHex(o.accent)) return err("Bad colour.");
      t.main = o.main;
      t.accent = o.accent;
      return changed();
    }
    case "name": {
      if (!t.bp) return err("Pick what to build first.");
      const c = checkChat(typeof o.name === "string" ? o.name.slice(0, NAME_MAX) : "");
      if (!c.ok) return err(c.error);
      if (c.text.includes("★")) return err("Let's pick a kind name. 🙂");
      t.name = c.text.slice(0, NAME_MAX);
      note(t, `${ctx.name} named it "${t.name}"`);
      return changed();
    }

    // ---------------------------------------------------------------- live race
    case "race-open": {
      if (!host) return err("Only the room owner can start a race.");
      b.race = blankRace(race.n + 1);
      b.race.phase = "lobby";
      return changed();
    }
    case "race-join": {
      if (race.phase !== "lobby") return err("Wait for the next race.");
      const car = cleanLookOf(o.car);
      if ("error" in car) return err(car.error);
      if (car.bp !== "car") return err("Bring a car to the race!");
      if (!race.racers.includes(ctx.id)) race.racers = [...race.racers, ctx.id].slice(0, 4);
      race.cars[ctx.id] = car;
      return changed();
    }
    case "race-go": {
      if (!host) return err("Only the room owner can start a race.");
      if (race.phase !== "lobby" || !race.racers.length) return err("Someone has to join the race first.");
      race.phase = "count";
      race.at = ctx.now + RACE_COUNT_MS;
      return changed();
    }
    case "race-pose": {
      if (race.phase !== "count" || !race.racers.includes(ctx.id)) return { ok: true, events: [] };
      if (ctx.now - (b.lastPose[ctx.id] ?? 0) < POSE_GAP_MS) return { ok: true, events: [] };
      b.lastPose[ctx.id] = ctx.now;
      const p = Array.isArray(o.p) ? o.p : [];
      const n = p.slice(0, 4).map((x) => (typeof x === "number" && Number.isFinite(x) && Math.abs(x) < 500 ? Math.round(x * 100) / 100 : NaN));
      if (n.length !== 4 || n.some(Number.isNaN)) return err("Bad pose.");
      return { ok: true, events: [{ type: "bpose", id: ctx.id, p: n as [number, number, number, number] }] };
    }
    case "race-done": {
      if (race.phase !== "count" || !race.racers.includes(ctx.id) || race.times[ctx.id] != null) return err("You are not in this race.");
      const time = typeof o.time === "number" ? Math.round(o.time * 100) / 100 : NaN;
      const real = (ctx.now - race.at) / 1000;
      // a lap can't be faster than the real time since "go" (a little slack for the network)
      if (!(time >= RACE_MIN_S && time <= RACE_MAX_S) || time > real + 3 || time < real - 15) return err("That time doesn't look right.");
      race.times[ctx.id] = time;
      if (race.racers.every((r) => race.times[r] != null || !ctx.members.includes(r))) race.phase = "done";
      return changed();
    }
    case "race-end": {
      if (!host) return err("Only the room owner can do that.");
      b.race = blankRace(race.n);
      return changed();
    }

    // ---------------------------------------------------------------- Show & Vote
    case "show-open": {
      if (!host) return err("Only the room owner can start Show & Vote.");
      b.show = blankShow(show.n + 1);
      b.show.phase = "collect";
      return changed();
    }
    case "show-enter": {
      if (show.phase !== "collect") return err("Wait for the next Show & Vote.");
      const look = cleanLookOf(o.entry);
      if ("error" in look) return err(look.error);
      const rest = show.entries.filter((e) => e.owner !== ctx.id);
      if (rest.length >= MAX_ENTRIES) return err("Show & Vote is full.");
      show.entries = [...rest, { ...look, owner: ctx.id }];
      return changed();
    }
    case "show-start": {
      if (!host) return err("Only the room owner can do that.");
      if (show.phase !== "collect" || show.entries.length < 2) return err("Two builds are needed for Show & Vote.");
      show.phase = "show";
      show.turn = 0;
      return changed();
    }
    case "vote": {
      if (show.phase !== "show") return err("No build is being shown.");
      const e = show.entries[show.turn];
      const stars = o.stars;
      if (!e || !Number.isInteger(stars) || (stars as number) < 1 || (stars as number) > 5) return err("Pick 1 to 5 stars.");
      if (e.owner === ctx.id) return err("You can't vote for your own build. 🙂");
      show.votes[e.owner] = { ...(show.votes[e.owner] ?? {}), [ctx.id]: stars as number };
      return changed();
    }
    case "show-next": {
      if (!host) return err("Only the room owner can do that.");
      if (show.phase !== "show") return err("No build is being shown.");
      if (show.turn < show.entries.length - 1) show.turn++;
      else {
        show.phase = "done";
        const avg = show.entries.map((e) => average(show, e.owner));
        const top = Math.max(...avg);
        show.winners = top > 0 ? show.entries.filter((_, i) => avg[i] === top).map((e) => e.owner) : [];
      }
      return changed();
    }
    case "show-end": {
      if (!host) return err("Only the room owner can do that.");
      b.show = blankShow(show.n);
      return changed();
    }
  }
  return err("Unknown request.");
}

/** A child left the room: free their claims and drop them from the race lobby. */
export function buildLeft(b: BuildRoom, id: string) {
  for (const [slot, who] of Object.entries(b.team.claims)) if (who === id) delete b.team.claims[slot];
  if (b.race.phase === "lobby") {
    b.race.racers = b.race.racers.filter((r) => r !== id);
    delete b.race.cars[id];
  }
  if (b.show.phase === "collect") b.show.entries = b.show.entries.filter((e) => e.owner !== id);
  delete b.lastPose[id];
}
