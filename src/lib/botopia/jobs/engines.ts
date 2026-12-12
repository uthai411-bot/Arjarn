// Dream Jobs City: the rules of the four mini-game engines, as pure functions. The engine screens use
// them to judge a move, and scripts/jobs-checks.ts uses the same functions (plus the solvers here) to
// prove every case can be solved at every tier.

import { shows, type CluePuzzle, type MixGoal, type MixPuzzle, type SliderPuzzle, type StepPuzzle, type Tier } from "./types.ts";

// ---------------------------------------------------------------- stars (the same rule everywhere)

/** 3 stars: no mistakes and no hint. 2: at most two mistakes, or a hint. 1: finished. Never 0. */
export function starsFor(mistakes: number, hinted: boolean): 1 | 2 | 3 {
  if (mistakes === 0 && !hinted) return 3;
  if (mistakes <= 2) return 2;
  return 1;
}

// ---------------------------------------------------------------- Clue Detective

export const clueTools = (p: CluePuzzle, tier: Tier) => p.tools.filter((t) => shows(t, tier));
export const clueCauses = (p: CluePuzzle, tier: Tier) => p.causes.filter((c) => shows(c, tier));
export const clueLimit = (p: CluePuzzle, tier: Tier): number | null => p.limit?.[tier] ?? null;

/** The used tool whose clue this cause can't explain (null: nothing rules it out yet). */
export function ruledOutBy(p: CluePuzzle, causeId: string, used: string[]): string | null {
  const c = p.causes.find((x) => x.id === causeId);
  if (!c) return null;
  return used.find((t) => !c.fits.includes(t)) ?? null;
}

/** Every other cause on show is ruled out by the clues found so far. */
export function clueProved(p: CluePuzzle, tier: Tier, used: string[]): boolean {
  return clueCauses(p, tier).every((c) => c.id === p.answer || ruledOutBy(p, c.id, used) !== null);
}

/** The most useful tool still unused (rules out the most causes that are still possible). */
export function clueHint(p: CluePuzzle, tier: Tier, used: string[]): string | null {
  const open = clueCauses(p, tier).filter((c) => c.id !== p.answer && ruledOutBy(p, c.id, used) === null);
  let best: string | null = null;
  let bestN = 0;
  for (const t of clueTools(p, tier)) {
    if (used.includes(t.id)) continue;
    const n = open.filter((c) => !c.fits.includes(t.id)).length;
    if (n > bestN) {
      best = t.id;
      bestN = n;
    }
  }
  return best;
}

/** Smallest set of tools that proves the answer (for the checks), or null. */
export function solveClue(p: CluePuzzle, tier: Tier): string[] | null {
  const tools = clueTools(p, tier).map((t) => t.id);
  for (let size = 0; size <= tools.length; size++) {
    const pick = (from: number, chosen: string[]): string[] | null => {
      if (chosen.length === size) return clueProved(p, tier, chosen) ? chosen : null;
      for (let i = from; i < tools.length; i++) {
        const r = pick(i + 1, [...chosen, tools[i]]);
        if (r) return r;
      }
      return null;
    };
    const r = pick(0, []);
    if (r) return r;
  }
  return null;
}

// ---------------------------------------------------------------- Mix & Measure

export type Pours = Record<string, number>;
export const mixIngredients = (p: MixPuzzle, tier: Tier) => p.ingredients.filter((i) => shows(i, tier));
export const maxPours = (p: MixPuzzle) => p.maxPours ?? 9;

/** Meter value for range goals. */
export function mixValue(p: MixPuzzle, goal: MixGoal, pours: Pours): number {
  if (goal.kind !== "range") return 0;
  let v = goal.start;
  for (const i of p.ingredients) v += (pours[i.id] ?? 0) * (i.delta ?? 0);
  return Math.round(v * 100) / 100;
}

/** Same ratio (any multiple), ignoring zeros. */
export function sameRatio(a: Pours, b: Pours): boolean {
  const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => (a[k] ?? 0) > 0 || (b[k] ?? 0) > 0);
  if (!keys.length) return false;
  const k0 = keys[0];
  if (!(a[k0] > 0) || !(b[k0] > 0)) return false;
  return keys.every((k) => (a[k] ?? 0) * b[k0] === (b[k] ?? 0) * a[k0]);
}
const sameCounts = (a: Pours, b: Pours) => {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].every((k) => (a[k] ?? 0) === (b[k] ?? 0));
};

export function mixHits(p: MixPuzzle, goal: MixGoal, pours: Pours): boolean {
  const total = Object.values(pours).reduce((t, n) => t + n, 0);
  if (!total) return false;
  if (goal.kind === "counts") return goal.ratio ? sameRatio(pours, goal.counts) : sameCounts(pours, goal.counts);
  const v = mixValue(p, goal, pours);
  return v >= goal.min && v <= goal.max;
}

/** What the potion looks like now: a named look (colour mixes), the meter band (range goals) or muddy. */
export function mixLook(p: MixPuzzle, goal: MixGoal, pours: Pours, tier: Tier): { color: string; name: string | null } {
  const used = Object.entries(pours).filter(([, n]) => n > 0);
  if (goal.kind === "range") {
    const v = mixValue(p, goal, pours);
    const b = goal.bands.find((x) => v <= x.upTo) ?? goal.bands[goal.bands.length - 1];
    const label = b.label;
    return { color: b.color, name: typeof label === "string" ? label : label[tier] };
  }
  if (!used.length) return { color: "#e8f4ff", name: null };
  const look = p.looks?.find((l) => sameRatio(pours, l.counts));
  if (look) return { color: look.color, name: typeof look.name === "string" ? look.name : look.name[tier] };
  if (used.length === 1) return { color: p.ingredients.find((i) => i.id === used[0][0])?.color ?? "#cccccc", name: null };
  return { color: "#8a6d4b", name: "muddy brown" };
}

/** Next pour towards the goal (a hint), or "reset" when there is too much of something. */
export function mixHint(p: MixPuzzle, goal: MixGoal, pours: Pours, tier: Tier): string | "reset" | null {
  const sol = solveMix(p, tier);
  if (!sol) return null;
  for (const [id, n] of Object.entries(pours)) if (n > (sol[id] ?? 0)) return "reset";
  return Object.keys(sol).find((id) => (pours[id] ?? 0) < sol[id]) ?? null;
}

/** The fewest pours that hit this tier's goal (for hints and the checks), or null. */
export function solveMix(p: MixPuzzle, tier: Tier): Pours | null {
  const goal = p.goals[tier];
  const ids = mixIngredients(p, tier).map((i) => i.id);
  const cap = maxPours(p);
  let best: Pours | null = null;
  let bestN = Infinity;
  const walk = (i: number, cur: Pours, n: number) => {
    if (n >= bestN) return;
    if (i === ids.length) {
      if (n > 0 && mixHits(p, goal, cur)) {
        best = { ...cur };
        bestN = n;
      }
      return;
    }
    for (let k = 0; k <= cap; k++) {
      cur[ids[i]] = k;
      walk(i + 1, cur, n + k);
    }
    delete cur[ids[i]];
  };
  walk(0, {}, 0);
  if (!best) return null;
  const out: Pours = {};
  for (const [k, v] of Object.entries(best as Pours)) if (v > 0) out[k] = v;
  return out;
}

// ---------------------------------------------------------------- Step Sequence

export const stepList = (p: StepPuzzle, tier: Tier) => p.steps.filter((s) => shows(s, tier));
export const stepExtras = (p: StepPuzzle, tier: Tier) => (p.extras ?? []).filter((s) => shows(s, tier));

/** Is this card the right next step after `placed` steps? */
export function stepIsNext(p: StepPuzzle, tier: Tier, placed: number, id: string): boolean {
  return stepList(p, tier)[placed]?.id === id;
}

/** The order that solves it (for the checks). */
export const solveStep = (p: StepPuzzle, tier: Tier) => stepList(p, tier).map((s) => s.id);

/** Cards in a fixed shuffled order (the same each time for a case, so a replay feels familiar but not solved). */
export function shuffled<T>(xs: T[], seed: string): T[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const r = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  // never hand out the answer already in order
  if (out.length > 1 && out.every((x, i) => x === xs[i])) out.push(out.shift() as T);
  return out;
}

// ---------------------------------------------------------------- Slider Sim

export type Settings = Record<string, number>;
export const simSliders = (p: SliderPuzzle, tier: Tier) => p.sliders.filter((s) => shows(s, tier));
export const simStart = (p: SliderPuzzle, tier: Tier): Settings => ({ ...Object.fromEntries(p.sliders.map((s) => [s.id, s.start])), ...(p.goals[tier].start ?? {}) });

export function simResult(p: SliderPuzzle, v: Settings): number {
  let r = p.model.base;
  for (const t of p.model.terms) r += t.k * (v[t.slider] ?? 0);
  r = Math.max(p.model.lo, Math.min(p.model.hi, r));
  return Math.round(r * 10) / 10;
}

export function simHits(p: SliderPuzzle, tier: Tier, v: Settings): boolean {
  const g = p.goals[tier];
  const r = simResult(p, v);
  return (g.min === undefined || r >= g.min) && (g.max === undefined || r <= g.max);
}

/** Every setting the child can reach at this tier (hidden sliders stay at their start). */
export function simSettings(p: SliderPuzzle, tier: Tier): Settings[] {
  let all: Settings[] = [simStart(p, tier)];
  for (const s of simSliders(p, tier)) {
    const next: Settings[] = [];
    for (const base of all) for (let x = s.min; x <= s.max + 1e-9; x += s.step) next.push({ ...base, [s.id]: Math.round(x * 1000) / 1000 });
    all = next;
  }
  return all;
}

/** A winning setting closest to the start (for hints and the checks), or null. */
export function solveSlider(p: SliderPuzzle, tier: Tier): Settings | null {
  const start = simStart(p, tier);
  const dist = (v: Settings) => simSliders(p, tier).reduce((t, s) => t + Math.abs(v[s.id] - start[s.id]) / s.step, 0);
  let best: Settings | null = null;
  for (const v of simSettings(p, tier)) if (simHits(p, tier, v) && (!best || dist(v) < dist(best))) best = v;
  return best;
}

/** Hint: the slider to move and which way. */
export function simHint(p: SliderPuzzle, tier: Tier, v: Settings): { id: string; dir: 1 | -1 } | null {
  const sol = solveSlider(p, tier);
  if (!sol) return null;
  for (const s of simSliders(p, tier)) if (sol[s.id] !== v[s.id]) return { id: s.id, dir: sol[s.id] > v[s.id] ? 1 : -1 };
  return null;
}
