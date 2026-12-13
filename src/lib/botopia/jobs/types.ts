// Dream Jobs City: the shapes of jobs and cases. Careers are configuration, never code: a job is a
// data file (cases/*.ts) listed in jobs.ts, and every case picks one of the four reusable mini-game
// engines below. Only relative and type imports, so the verify script (Node) can load these files.

/** 0 = little (about 5: pictures and voice, very few choices), 1 = middle (about 7: simple rules),
 *  2 = big (10-12: numbers, variables and reasoning). */
export type Tier = 0 | 1 | 2;
export const TIERS: readonly Tier[] = [0, 1, 2];

/** One text for every tier, or one per tier [little, middle, big]. */
export type Txt = string | readonly [string, string, string];
export const txt = (t: Txt, tier: Tier): string => (typeof t === "string" ? t : t[tier]);

/** Real subjects a case touches (shown to parents only). */
export type SubjectId = "biology" | "chemistry" | "firstaid" | "measurement" | "reasoning" | "health" | "physics" | "ecology" | "coding";

/** A part of a puzzle that only shows from tier `t` up (and, with `upTo`, only up to that tier). */
interface Tiered {
  t?: Tier;
  upTo?: Tier;
}
export const shows = (x: Tiered, tier: Tier) => (x.t ?? 0) <= tier && tier <= (x.upTo ?? 2);

// ---------------------------------------------------------------- Clue Detective

export interface ClueTool extends Tiered {
  id: string;
  icon: string;
  name: Txt;
  /** what the tool shows when used */
  clue: Txt;
}
export interface ClueCause extends Tiered {
  id: string;
  icon: string;
  name: Txt;
  /** ids of the tools whose clue this cause explains (it must explain every clue to be the answer) */
  fits: string[];
}
export interface CluePuzzle {
  engine: "clue";
  ask: Txt;
  tools: ClueTool[];
  causes: ClueCause[];
  answer: string;
  /** most tools the child may use, per tier (boss cases: choose which tests are worth doing) */
  limit?: readonly [number | null, number | null, number | null];
}

// ---------------------------------------------------------------- Mix & Measure

export interface MixIngredient extends Tiered {
  id: string;
  icon: string;
  name: Txt;
  color: string;
  /** what one pour adds to the meter (range goals) */
  delta?: number;
}
export interface MixBand {
  /** the band covers values up to and including this */
  upTo: number;
  color: string;
  label: Txt;
}
/** Named results of mixing by counts (colours, fizz). `counts` is a ratio: any multiple matches. */
export interface MixLook {
  counts: Record<string, number>;
  color: string;
  name: Txt;
}
export type MixGoal =
  | {
      kind: "counts";
      /** the recipe to hit */
      counts: Record<string, number>;
      /** true: any multiple of the recipe counts (same ratio); false: exactly these counts */
      ratio?: boolean;
      text: Txt;
    }
  | {
      kind: "range";
      start: number;
      min: number;
      max: number;
      unit: string;
      /** show the number (big tier) or only the colour and label */
      numbers: boolean;
      bands: MixBand[];
      text: Txt;
    };
export interface MixPuzzle {
  engine: "mix";
  ask: Txt;
  ingredients: MixIngredient[];
  /** a goal per tier [little, middle, big] */
  goals: readonly [MixGoal, MixGoal, MixGoal];
  /** counts goals: named results (anything else looks muddy) */
  looks?: MixLook[];
  /** most pours of one ingredient (default 9) */
  maxPours?: number;
}

// ---------------------------------------------------------------- Step Sequence

export interface Step extends Tiered {
  id: string;
  icon: string;
  text: Txt;
  /** why this step matters (or, for an extra card, why it is not a step) */
  why: Txt;
}
export interface StepPuzzle {
  engine: "step";
  ask: Txt;
  /** "path": the steps are drawn as a route (blood through pipes, a signal along wires, water through filters) */
  look?: "list" | "path";
  /** in the right order */
  steps: Step[];
  /** cards that are not steps at all */
  extras?: Step[];
}

// ---------------------------------------------------------------- Slider Sim

export interface SimSlider extends Tiered {
  id: string;
  icon: string;
  name: Txt;
  min: number;
  max: number;
  step: number;
  start: number;
  unit?: string;
  /** words for some values (little children see these instead of numbers) */
  marks?: Record<string, string>;
}
export interface SimBand {
  upTo: number;
  color: string;
  label: Txt;
  icon: string;
}
export interface SimGoal {
  min?: number;
  max?: number;
  text: Txt;
  /** slider start values for this tier (otherwise each slider's own start) */
  start?: Record<string, number>;
}
export interface SliderPuzzle {
  engine: "slider";
  ask: Txt;
  sliders: SimSlider[];
  /** result = clamp(base + sum(k * slider value), lo, hi); a slider hidden at a tier keeps its start */
  model: { base: number; terms: Array<{ slider: string; k: number }>; lo: number; hi: number };
  /** dots: `total` little people/things, `result` of them shown as `on`; meter: the number with bands */
  show: { kind: "dots"; total: number; on: string; off: string; label: Txt } | { kind: "meter"; unit: string; label: Txt; bands: SimBand[] };
  goals: readonly [SimGoal, SimGoal, SimGoal];
}

export type Puzzle = CluePuzzle | MixPuzzle | StepPuzzle | SliderPuzzle;
export type EngineId = Puzzle["engine"];
export const ENGINES: readonly EngineId[] = ["clue", "mix", "step", "slider"];
export const ENGINE_NAME: Record<EngineId, string> = { clue: "Clue Detective", mix: "Mix & Measure", step: "Step Sequence", slider: "Slider Sim" };

// ---------------------------------------------------------------- cases and jobs

/** A simple original critter drawn in SVG (Critter.tsx). */
export interface CritterLook {
  body: "blob" | "bot" | "fluff" | "kid" | "dragon" | "potion" | "bug" | "sprout";
  color: string;
  accent: string;
  eyes?: 1 | 2 | 3;
}

export interface JobCase {
  id: string;
  /** 1-10: the order on the road map */
  n: number;
  title: string;
  icon: string;
  /** who comes in (a patient, a customer) */
  who: { name: string; look: CritterLook };
  /** the case arrives (one or two short sentences) */
  story: Txt;
  puzzle: Puzzle;
  /** the funny happy ending */
  win: Txt;
  /** one line: why it turned out like that */
  why: Txt;
  /** the "Try what-if" question */
  whatIf: Txt;
  /** the page it adds to the Discovery Book */
  discovery: { icon: string; title: string; text: Txt };
  subjects: SubjectId[];
  /** first aid: step 1 must be "Tell an adult" (checked by verify) */
  firstAid?: boolean;
  /** could be tried at home: shows "Do real experiments only with an adult" (checked by verify for
   *  kitchen and at-home words in every job but the clinic) */
  adult?: boolean;
  boss?: boolean;
  /** the short taster case for the Career Fair */
  taster?: boolean;
}

export interface Job {
  id: string;
  name: string;
  district: string;
  icon: string;
  color: string;
  /** soft background colour of the district */
  bg: string;
  pitch: string;
  /** the welcome line on the district's road map */
  hello: string;
  cases: JobCase[];
  /** the constellation: one [x, y] star (0-100) per case, in case order */
  stars: Array<readonly [number, number]>;
  /** a line for parents about the real job (shown only on the parent page) */
  realPath: { en: string; th: string };
  /** what the Career Fair says when this job seems to be the favourite */
  love: string;
  /** a make-believe reminder shown on every case of this job (e.g. "tell an adult", "watch animals gently") */
  safety?: string;
  /** the Start button of a Mix & Measure case (default "🧩 Start") */
  mixStart?: string;
}

/** A district of the city that is not built yet (shown as "coming soon"). */
export interface FutureDistrict {
  icon: string;
  name: string;
  job: string;
  pitch: string;
}
