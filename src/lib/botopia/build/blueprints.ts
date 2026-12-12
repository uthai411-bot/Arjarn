// Build Lab — blueprints: the things children build (a car, a house, a plane, a spaceship). Plain
// data, no code: a new blueprint needs only an entry here (and a test course that already exists).
//
// A blueprint has part slots. Each slot has 2-4 variants; a variant needs a recipe of items (made
// once, then it stays on the parts shelf for that blueprint and can be swapped for free) and changes
// the stats. Shapes describe the blocky 3D look (model3d.ts draws them): sizes in metres, y is up,
// the front is +z. Paint "main" and "accent" are the two colours the child picks.
//
// scripts/verify-botopia.mjs checks: every recipe uses known items that can be found, every slot has
// a variant, stats stay in range, every blueprint can be finished and every course can be finished
// by the weakest build.

import type { ItemId } from "./items.ts";

export type BlueprintId = "car" | "house" | "plane" | "spaceship";
export type TestKind = "race" | "storm" | "flight" | "launch";
export type Paint = "main" | "accent" | "dark" | "glass" | "metal" | "light" | `#${string}`;

export interface Shape {
  /** box: s = width, height, depth · cyl: s = radius, length · cone: s = radius, height · ball: s = radius */
  k: "box" | "cyl" | "cone" | "ball";
  s: number[];
  at: [number, number, number];
  c: Paint;
  /** cylinders and cones lie along this axis (default y, cones point up / to +x / to +z) */
  axis?: "x" | "y" | "z";
  /** turn around y (radians) */
  rot?: number;
  /** cone sides (4 = a pyramid roof) */
  seg?: number;
  /** a mirrored copy across x = 0 / z = 0 too (4 wheels = mx + mz) */
  mx?: boolean;
  mz?: boolean;
  /** spins while testing (wheels, propellers) */
  spin?: boolean;
}

export interface StatDef {
  id: string;
  name: string;
  icon: string;
  /** one short line for the older children */
  hint: string;
}

export interface Variant {
  id: string;
  name: string;
  icon: string;
  recipe: Partial<Record<ItemId, number>>;
  fx: Record<string, number>;
  shapes: Shape[];
}

export interface Slot {
  id: string;
  name: string;
  icon: string;
  variants: Variant[];
}

export interface Blueprint {
  id: BlueprintId;
  name: string;
  icon: string;
  /** one read-aloud sentence */
  pitch: string;
  test: TestKind;
  stats: StatDef[];
  base: Record<string, number>;
  slots: Slot[];
  colors: string[];
  main: string;
  accent: string;
}

/** Stats show as bars from 1 to 10. */
export const STAT_MIN = 1;
export const STAT_MAX = 10;

const W = "#a86b32"; // wood
const DARK_WOOD = "#7a4a1f";

export const BLUEPRINTS: Blueprint[] = [
  {
    id: "car",
    name: "Car",
    icon: "🚗",
    pitch: "Build a car, then race it on the track!",
    test: "race",
    stats: [
      { id: "speed", name: "Speed", icon: "💨", hint: "Top speed on the straights." },
      { id: "grip", name: "Grip", icon: "🧲", hint: "Holds the road in the bends." },
      { id: "weight", name: "Weight", icon: "🏋️", hint: "Heavy cars push through grass but start slower." },
    ],
    base: { speed: 2, grip: 2, weight: 3 },
    colors: ["#e5383b", "#ff8a1f", "#ffd23f", "#43c463", "#2f6fe0", "#7c4dff", "#ff5ca8", "#1d2a36", "#f2f4f7"],
    main: "#e5383b",
    accent: "#ffd23f",
    slots: [
      {
        id: "chassis",
        name: "Frame",
        icon: "🛠️",
        variants: [
          { id: "kart", name: "Kart frame", icon: "🛠️", recipe: { metal: 1, bolt: 1 }, fx: { speed: 1 }, shapes: [{ k: "box", s: [1.3, 0.15, 2.3], at: [0, 0.42, 0], c: "metal" }] },
          {
            id: "steel",
            name: "Steel frame",
            icon: "🏗️",
            recipe: { metal: 3, bolt: 2 },
            fx: { grip: 1, weight: 2 },
            shapes: [
              { k: "box", s: [1.5, 0.25, 2.5], at: [0, 0.42, 0], c: "#5d6b7a" },
              { k: "box", s: [1.56, 0.08, 0.2], at: [0, 0.58, 1.15], c: "dark", mz: true },
            ],
          },
          {
            id: "light",
            name: "Light frame",
            icon: "🪶",
            recipe: { metal: 2, spring: 1, magnet: 1 },
            fx: { speed: 2, weight: -1 },
            shapes: [
              { k: "box", s: [1.2, 0.1, 2.3], at: [0, 0.42, 0], c: "accent" },
              { k: "box", s: [0.1, 0.12, 2.3], at: [0.55, 0.5, 0], c: "metal", mx: true },
            ],
          },
        ],
      },
      {
        id: "wheels",
        name: "Wheels",
        icon: "🛞",
        variants: [
          { id: "basic", name: "Basic wheels", icon: "⚫", recipe: { rubber: 2 }, fx: { grip: 1 }, shapes: [{ k: "cyl", s: [0.32, 0.22], at: [0.75, 0.32, 0.85], c: "dark", axis: "x", mx: true, mz: true, spin: true }] },
          {
            id: "sport",
            name: "Sport wheels",
            icon: "🏁",
            recipe: { rubber: 2, gear: 1 },
            fx: { grip: 2, speed: 1 },
            shapes: [
              { k: "cyl", s: [0.34, 0.26], at: [0.76, 0.34, 0.85], c: "dark", axis: "x", mx: true, mz: true, spin: true },
              { k: "cyl", s: [0.18, 0.28], at: [0.76, 0.34, 0.85], c: "accent", axis: "x", mx: true, mz: true, spin: true },
            ],
          },
          {
            id: "big",
            name: "Big wheels",
            icon: "🚙",
            recipe: { rubber: 3, spring: 1 },
            fx: { grip: 3, weight: 1 },
            shapes: [
              { k: "cyl", s: [0.46, 0.32], at: [0.82, 0.46, 0.85], c: "dark", axis: "x", mx: true, mz: true, spin: true },
              { k: "cyl", s: [0.2, 0.34], at: [0.82, 0.46, 0.85], c: "metal", axis: "x", mx: true, mz: true, spin: true },
            ],
          },
        ],
      },
      {
        id: "engine",
        name: "Engine",
        icon: "⚙️",
        variants: [
          {
            id: "pedal",
            name: "Pedal motor",
            icon: "🚲",
            recipe: { gear: 1, bolt: 1 },
            fx: { speed: 1 },
            shapes: [
              { k: "box", s: [0.45, 0.3, 0.4], at: [0, 0.65, -0.8], c: "#7d8a97" },
              { k: "cyl", s: [0.16, 0.06], at: [0.26, 0.7, -0.8], c: "#f5b80f", axis: "x", spin: true },
            ],
          },
          {
            id: "battery",
            name: "Battery motor",
            icon: "🔋",
            recipe: { battery: 1, wire: 1, gear: 1 },
            fx: { speed: 3 },
            shapes: [
              { k: "box", s: [0.65, 0.36, 0.5], at: [0, 0.68, -0.82], c: "#43c463" },
              { k: "box", s: [0.2, 0.1, 0.2], at: [0, 0.91, -0.82], c: "light" },
            ],
          },
          {
            id: "turbo",
            name: "Turbo engine",
            icon: "🔥",
            recipe: { battery: 2, wire: 1, crystal: 1 },
            fx: { speed: 5, weight: 1 },
            shapes: [
              { k: "box", s: [0.75, 0.42, 0.6], at: [0, 0.72, -0.82], c: "#e5383b" },
              { k: "cyl", s: [0.1, 0.5], at: [0.22, 0.72, -1.2], c: "metal", axis: "z", mx: true },
              { k: "box", s: [0.3, 0.12, 0.3], at: [0, 0.98, -0.82], c: "#3fd3e6" },
            ],
          },
        ],
      },
      {
        id: "seat",
        name: "Seat",
        icon: "💺",
        variants: [
          {
            id: "wood",
            name: "Wooden seat",
            icon: "🪑",
            recipe: { wood: 1 },
            fx: {},
            shapes: [
              { k: "box", s: [0.5, 0.1, 0.5], at: [0, 0.55, -0.15], c: W },
              { k: "box", s: [0.5, 0.5, 0.1], at: [0, 0.8, -0.4], c: W },
            ],
          },
          {
            id: "racing",
            name: "Racing seat",
            icon: "🏎️",
            recipe: { cloth: 2, bolt: 1 },
            fx: { grip: 1 },
            shapes: [
              { k: "box", s: [0.56, 0.14, 0.55], at: [0, 0.56, -0.15], c: "accent" },
              { k: "box", s: [0.56, 0.7, 0.14], at: [0, 0.9, -0.42], c: "accent" },
              { k: "box", s: [0.1, 0.3, 0.5], at: [0.28, 0.7, -0.15], c: "dark", mx: true },
            ],
          },
        ],
      },
      {
        id: "body",
        name: "Body",
        icon: "🚘",
        variants: [
          {
            id: "buggy",
            name: "Open buggy",
            icon: "🛻",
            recipe: { metal: 1 },
            fx: {},
            shapes: [
              { k: "box", s: [1.3, 0.28, 0.7], at: [0, 0.62, 0.75], c: "main" },
              { k: "box", s: [1.1, 0.08, 0.08], at: [0, 1.25, -0.45], c: "metal" },
              { k: "box", s: [0.08, 0.7, 0.08], at: [0.55, 0.9, -0.45], c: "metal", mx: true },
            ],
          },
          {
            id: "box",
            name: "Box body",
            icon: "🚐",
            recipe: { metal: 2, paint: 1 },
            fx: { grip: 1, weight: 1 },
            shapes: [
              { k: "box", s: [1.4, 0.55, 1.0], at: [0, 0.75, 0.62], c: "main" },
              { k: "box", s: [1.2, 0.42, 0.06], at: [0, 1.2, 0.15], c: "glass" },
              { k: "box", s: [0.12, 0.62, 1.6], at: [0.7, 0.75, -0.05], c: "main", mx: true },
            ],
          },
          {
            id: "bullet",
            name: "Bullet body",
            icon: "🚀",
            recipe: { metal: 2, glass: 1, paint: 1 },
            fx: { speed: 2 },
            shapes: [
              { k: "box", s: [1.2, 0.4, 1.2], at: [0, 0.66, 0.55], c: "main" },
              { k: "cone", s: [0.45, 0.6], at: [0, 0.66, 1.45], c: "main", axis: "z" },
              { k: "ball", s: [0.32], at: [0, 0.95, 0.1], c: "glass" },
            ],
          },
        ],
      },
      {
        id: "spoiler",
        name: "Spoiler",
        icon: "🪽",
        variants: [
          { id: "none", name: "No spoiler", icon: "➖", recipe: {}, fx: {}, shapes: [] },
          { id: "fin", name: "Small fin", icon: "🦈", recipe: { metal: 1 }, fx: { grip: 1 }, shapes: [{ k: "box", s: [0.08, 0.38, 0.45], at: [0, 0.88, -1.0], c: "accent" }] },
          {
            id: "wing",
            name: "Big wing",
            icon: "🪽",
            recipe: { metal: 2, bolt: 1 },
            fx: { grip: 2 },
            shapes: [
              { k: "box", s: [1.45, 0.06, 0.38], at: [0, 1.22, -1.08], c: "accent" },
              { k: "box", s: [0.06, 0.45, 0.06], at: [0.5, 0.97, -1.08], c: "dark", mx: true },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "house",
    name: "House",
    icon: "🏠",
    pitch: "Build a house, then test it in a big storm!",
    test: "storm",
    stats: [
      { id: "strength", name: "Strength", icon: "🛡️", hint: "Stands up to wind and rain." },
      { id: "cosy", name: "Cosy", icon: "🧸", hint: "Warm and dry inside." },
      { id: "style", name: "Style", icon: "✨", hint: "Visitors love how it looks." },
    ],
    base: { strength: 2, cosy: 2, style: 2 },
    colors: ["#f2f4f7", "#ffd9a0", "#ff9e7a", "#e5383b", "#8fd3ff", "#2f6fe0", "#b9f2b0", "#43c463", "#c9a0ff", "#7c4dff"],
    main: "#ffd9a0",
    accent: "#2f6fe0",
    slots: [
      {
        id: "floor",
        name: "Floor",
        icon: "🟫",
        variants: [
          { id: "wood", name: "Wood floor", icon: "🪵", recipe: { wood: 1 }, fx: { cosy: 1 }, shapes: [{ k: "box", s: [4.4, 0.24, 4.4], at: [0, 0.12, 0], c: "#c89a5b" }] },
          { id: "stone", name: "Stone floor", icon: "🪨", recipe: { brick: 2 }, fx: { strength: 1 }, shapes: [{ k: "box", s: [4.4, 0.3, 4.4], at: [0, 0.15, 0], c: "#9aa7b4" }] },
          {
            id: "tile",
            name: "Tile floor",
            icon: "🔷",
            recipe: { brick: 1, glass: 1, paint: 1 },
            fx: { style: 2 },
            shapes: [
              { k: "box", s: [4.4, 0.24, 4.4], at: [0, 0.12, 0], c: "#f2f4f7" },
              { k: "box", s: [1, 0.02, 1], at: [1.1, 0.25, 1.1], c: "accent", mx: true, mz: true },
            ],
          },
        ],
      },
      {
        id: "walls",
        name: "Walls",
        icon: "🧱",
        variants: [
          {
            id: "wood",
            name: "Wood walls",
            icon: "🪵",
            recipe: { wood: 2 },
            fx: { cosy: 1, strength: 1 },
            shapes: [
              { k: "box", s: [4, 2.2, 0.2], at: [0, 1.34, 1.9], c: "main", mz: true },
              { k: "box", s: [0.2, 2.2, 3.6], at: [1.9, 1.34, 0], c: "main", mx: true },
              { k: "box", s: [0.24, 2.2, 0.24], at: [1.9, 1.34, 1.9], c: W, mx: true, mz: true },
            ],
          },
          {
            id: "brick",
            name: "Brick walls",
            icon: "🧱",
            recipe: { brick: 4 },
            fx: { strength: 3 },
            shapes: [
              { k: "box", s: [4.1, 2.2, 0.3], at: [0, 1.34, 1.9], c: "main", mz: true },
              { k: "box", s: [0.3, 2.2, 3.6], at: [1.9, 1.34, 0], c: "main", mx: true },
              { k: "box", s: [4.2, 0.2, 4.2], at: [0, 2.4, 0], c: "#c8553d" },
            ],
          },
          {
            id: "glass",
            name: "Glass walls",
            icon: "🪟",
            recipe: { glass: 3, metal: 1 },
            fx: { style: 3, strength: 1 },
            shapes: [
              { k: "box", s: [4, 2.2, 0.12], at: [0, 1.34, 1.9], c: "glass", mz: true },
              { k: "box", s: [0.12, 2.2, 3.6], at: [1.9, 1.34, 0], c: "glass", mx: true },
              { k: "box", s: [0.2, 2.2, 0.2], at: [1.9, 1.34, 1.9], c: "main", mx: true, mz: true },
              { k: "box", s: [4.1, 0.16, 4.1], at: [0, 2.4, 0], c: "main" },
            ],
          },
        ],
      },
      {
        id: "roof",
        name: "Roof",
        icon: "🔺",
        variants: [
          { id: "straw", name: "Straw roof", icon: "🌾", recipe: { cloth: 1, seed: 1 }, fx: { cosy: 1 }, shapes: [{ k: "cone", s: [3.4, 1.7], at: [0, 3.3, 0], c: "#e3c565", seg: 4, rot: Math.PI / 4 }] },
          { id: "tile", name: "Tile roof", icon: "🏠", recipe: { brick: 2, wood: 1 }, fx: { strength: 2 }, shapes: [{ k: "cone", s: [3.5, 1.9], at: [0, 3.4, 0], c: "accent", seg: 4, rot: Math.PI / 4 }] },
          {
            id: "dome",
            name: "Dome roof",
            icon: "🔮",
            recipe: { glass: 2, metal: 1 },
            fx: { style: 2, strength: 1 },
            shapes: [
              { k: "ball", s: [1.9], at: [0, 2.5, 0], c: "glass" },
              { k: "box", s: [0.3, 0.6, 0.3], at: [0, 4.5, 0], c: "accent" },
            ],
          },
        ],
      },
      {
        id: "door",
        name: "Door",
        icon: "🚪",
        variants: [
          { id: "wood", name: "Wood door", icon: "🚪", recipe: { wood: 1 }, fx: {}, shapes: [{ k: "box", s: [0.85, 1.4, 0.1], at: [0, 0.94, 2.05], c: DARK_WOOD }] },
          {
            id: "round",
            name: "Round door",
            icon: "🟢",
            recipe: { wood: 1, paint: 1 },
            fx: { cosy: 1, style: 1 },
            shapes: [
              { k: "cyl", s: [0.6, 0.1], at: [0, 0.85, 2.06], c: "accent", axis: "z" },
              { k: "ball", s: [0.07], at: [0.32, 0.85, 2.14], c: "#ffd23f" },
            ],
          },
          {
            id: "robot",
            name: "Robot door",
            icon: "🤖",
            recipe: { metal: 1, wire: 1, battery: 1 },
            fx: { style: 2, strength: 1 },
            shapes: [
              { k: "box", s: [0.95, 1.5, 0.12], at: [0, 0.99, 2.06], c: "metal" },
              { k: "box", s: [0.7, 0.08, 0.04], at: [0, 1.5, 2.13], c: "light" },
            ],
          },
        ],
      },
      {
        id: "windows",
        name: "Windows",
        icon: "🪟",
        variants: [
          { id: "small", name: "Small windows", icon: "◻️", recipe: { glass: 1 }, fx: { cosy: 1 }, shapes: [{ k: "box", s: [0.55, 0.55, 0.06], at: [1.15, 1.5, 2.04], c: "glass", mx: true }] },
          {
            id: "big",
            name: "Big windows",
            icon: "⬜",
            recipe: { glass: 2 },
            fx: { style: 1, cosy: 1 },
            shapes: [
              { k: "box", s: [0.9, 0.85, 0.06], at: [1.2, 1.45, 2.04], c: "glass", mx: true },
              { k: "box", s: [0.06, 0.85, 1.1], at: [2.04, 1.45, 0], c: "glass", mx: true },
            ],
          },
          {
            id: "shutters",
            name: "Shutter windows",
            icon: "🪟",
            recipe: { glass: 1, wood: 1, spring: 1 },
            fx: { strength: 1, cosy: 1 },
            shapes: [
              { k: "box", s: [0.6, 0.6, 0.06], at: [1.15, 1.5, 2.04], c: "glass", mx: true },
              { k: "box", s: [0.25, 0.7, 0.06], at: [1.6, 1.5, 2.06], c: "accent", mx: true },
              { k: "box", s: [0.25, 0.7, 0.06], at: [0.7, 1.5, 2.06], c: "accent", mx: true },
            ],
          },
        ],
      },
      {
        id: "garden",
        name: "Garden",
        icon: "🌷",
        variants: [
          { id: "grass", name: "Grass yard", icon: "🌱", recipe: { seed: 1 }, fx: { cosy: 1 }, shapes: [{ k: "box", s: [6, 0.1, 2.2], at: [0, 0.05, 3.3], c: "#5fc24a" }] },
          {
            id: "flowers",
            name: "Flower garden",
            icon: "🌷",
            recipe: { seed: 2, paint: 1 },
            fx: { style: 2 },
            shapes: [
              { k: "box", s: [6, 0.1, 2.2], at: [0, 0.05, 3.3], c: "#5fc24a" },
              { k: "ball", s: [0.16], at: [2.4, 0.25, 3.0], c: "#ff5ca8", mx: true },
              { k: "ball", s: [0.16], at: [1.8, 0.25, 3.8], c: "#ffd23f", mx: true },
              { k: "ball", s: [0.16], at: [2.7, 0.25, 4.0], c: "#c9a0ff", mx: true },
            ],
          },
          {
            id: "veggie",
            name: "Veggie patch",
            icon: "🥕",
            recipe: { seed: 2, wood: 1 },
            fx: { cosy: 2 },
            shapes: [
              { k: "box", s: [6, 0.1, 2.2], at: [0, 0.05, 3.3], c: "#5fc24a" },
              { k: "box", s: [1.6, 0.22, 0.4], at: [2.0, 0.15, 3.0], c: "#7a4a1f", mx: true, mz: false },
              { k: "box", s: [1.6, 0.22, 0.4], at: [2.0, 0.15, 3.8], c: "#7a4a1f", mx: true },
              { k: "cone", s: [0.12, 0.35], at: [2.0, 0.4, 3.0], c: "#43c463", mx: true },
              { k: "cone", s: [0.12, 0.35], at: [2.0, 0.4, 3.8], c: "#ff8a1f", mx: true },
            ],
          },
        ],
      },
      {
        id: "lights",
        name: "Lights",
        icon: "💡",
        variants: [
          { id: "none", name: "No lights", icon: "➖", recipe: {}, fx: {}, shapes: [] },
          {
            id: "lanterns",
            name: "Lanterns",
            icon: "🏮",
            recipe: { light: 1 },
            fx: { cosy: 1 },
            shapes: [{ k: "box", s: [0.2, 0.28, 0.2], at: [0.65, 1.95, 2.15], c: "light", mx: true }],
          },
          {
            id: "fairy",
            name: "Fairy lights",
            icon: "✨",
            recipe: { light: 2, wire: 1 },
            fx: { style: 2, cosy: 1 },
            shapes: [
              { k: "ball", s: [0.08], at: [0.4, 2.42, 2.15], c: "light", mx: true },
              { k: "ball", s: [0.08], at: [1.2, 2.42, 2.15], c: "light", mx: true },
              { k: "ball", s: [0.08], at: [2.0, 2.42, 2.15], c: "light", mx: true },
              { k: "ball", s: [0.08], at: [2.15, 2.42, 1.0], c: "light", mx: true },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "plane",
    name: "Plane",
    icon: "✈️",
    pitch: "Build a plane, then fly it through the sky rings!",
    test: "flight",
    stats: [
      { id: "lift", name: "Lift", icon: "🎈", hint: "Climbs up fast." },
      { id: "thrust", name: "Thrust", icon: "💨", hint: "Flies faster." },
      { id: "stability", name: "Steady", icon: "⚖️", hint: "Less wobble in the wind." },
    ],
    base: { lift: 2, thrust: 2, stability: 2 },
    colors: ["#f2f4f7", "#e5383b", "#ff8a1f", "#ffd23f", "#43c463", "#2f6fe0", "#7c4dff", "#ff5ca8", "#1d2a36"],
    main: "#2f6fe0",
    accent: "#ffd23f",
    slots: [
      {
        id: "fuselage",
        name: "Body",
        icon: "🛩️",
        variants: [
          { id: "wood", name: "Wood body", icon: "🪵", recipe: { wood: 2, cloth: 1 }, fx: { stability: 1 }, shapes: [{ k: "box", s: [0.7, 0.7, 3], at: [0, 1, 0], c: "main" }] },
          {
            id: "metal",
            name: "Metal body",
            icon: "🔳",
            recipe: { metal: 3, bolt: 1 },
            fx: { stability: 2 },
            shapes: [
              { k: "box", s: [0.8, 0.8, 3.2], at: [0, 1, 0], c: "metal" },
              { k: "box", s: [0.84, 0.2, 3.24], at: [0, 1, 0], c: "main" },
            ],
          },
          {
            id: "sleek",
            name: "Sleek body",
            icon: "🐬",
            recipe: { metal: 2, glass: 1, paint: 1 },
            fx: { thrust: 1, stability: 1 },
            shapes: [
              { k: "cyl", s: [0.42, 3], at: [0, 1, -0.1], c: "main", axis: "z" },
              { k: "cone", s: [0.42, 0.6], at: [0, 1, 1.7], c: "main", axis: "z" },
            ],
          },
        ],
      },
      {
        id: "wings",
        name: "Wings",
        icon: "🪽",
        variants: [
          { id: "paper", name: "Paper wings", icon: "📄", recipe: { cloth: 2, wood: 1 }, fx: { lift: 1 }, shapes: [{ k: "box", s: [4, 0.08, 0.8], at: [0, 1, 0.3], c: "#f2f4f7" }] },
          {
            id: "long",
            name: "Long wings",
            icon: "🦅",
            recipe: { wood: 2, cloth: 2 },
            fx: { lift: 5, stability: 1 },
            shapes: [
              { k: "box", s: [5.6, 0.1, 0.9], at: [0, 1.05, 0.3], c: "accent" },
              { k: "box", s: [0.1, 0.3, 0.9], at: [2.8, 1.15, 0.3], c: "main", mx: true },
            ],
          },
          {
            id: "swept",
            name: "Swept wings",
            icon: "🛫",
            recipe: { metal: 2, bolt: 1 },
            fx: { lift: 2, thrust: 1 },
            shapes: [{ k: "box", s: [2.2, 0.1, 0.9], at: [1.2, 1, 0], c: "accent", rot: 0.45, mx: true }],
          },
        ],
      },
      {
        id: "tail",
        name: "Tail",
        icon: "🐟",
        variants: [
          {
            id: "small",
            name: "Small tail",
            icon: "🐟",
            recipe: { wood: 1 },
            fx: { stability: 1 },
            shapes: [
              { k: "box", s: [0.08, 0.7, 0.6], at: [0, 1.55, -1.35], c: "accent" },
              { k: "box", s: [1.4, 0.06, 0.5], at: [0, 1.05, -1.35], c: "accent" },
            ],
          },
          {
            id: "twin",
            name: "Twin tail",
            icon: "🐋",
            recipe: { metal: 1, bolt: 1 },
            fx: { stability: 3 },
            shapes: [
              { k: "box", s: [0.08, 0.8, 0.6], at: [0.6, 1.5, -1.35], c: "accent", mx: true },
              { k: "box", s: [1.8, 0.06, 0.55], at: [0, 1.1, -1.35], c: "accent" },
            ],
          },
        ],
      },
      {
        id: "engine",
        name: "Engine",
        icon: "🌀",
        variants: [
          {
            id: "prop",
            name: "Propeller",
            icon: "🌀",
            recipe: { wood: 1, gear: 1 },
            fx: { thrust: 1 },
            shapes: [
              { k: "cyl", s: [0.16, 0.3], at: [0, 1, 1.6], c: "dark", axis: "z" },
              { k: "box", s: [1.4, 0.14, 0.05], at: [0, 1, 1.78], c: W, spin: true },
            ],
          },
          {
            id: "twin",
            name: "Twin propellers",
            icon: "🌀",
            recipe: { gear: 2, battery: 1 },
            fx: { thrust: 3 },
            shapes: [
              { k: "cyl", s: [0.2, 0.7], at: [1.3, 0.9, 0.6], c: "metal", axis: "z", mx: true },
              { k: "box", s: [1, 0.12, 0.05], at: [1.3, 0.9, 1.0], c: "dark", mx: true, spin: true },
            ],
          },
          {
            id: "jet",
            name: "Jet engine",
            icon: "🔥",
            recipe: { metal: 1, fuel: 1, crystal: 1 },
            fx: { thrust: 5, stability: -1 },
            shapes: [
              { k: "cyl", s: [0.32, 1], at: [0, 1, -1.9], c: "metal", axis: "z" },
              { k: "cyl", s: [0.22, 0.1], at: [0, 1, -2.42], c: "light", axis: "z" },
            ],
          },
        ],
      },
      {
        id: "cockpit",
        name: "Cockpit",
        icon: "👀",
        variants: [
          { id: "open", name: "Open seat", icon: "🪑", recipe: { cloth: 1 }, fx: {}, shapes: [{ k: "box", s: [0.5, 0.2, 0.5], at: [0, 1.42, 0.45], c: "dark" }] },
          { id: "bubble", name: "Glass bubble", icon: "🫧", recipe: { glass: 2 }, fx: { stability: 1 }, shapes: [{ k: "ball", s: [0.45], at: [0, 1.38, 0.5], c: "glass" }] },
          {
            id: "computer",
            name: "Pilot computer",
            icon: "🖥️",
            recipe: { wire: 1, battery: 1, light: 1 },
            fx: { stability: 2 },
            shapes: [
              { k: "ball", s: [0.45], at: [0, 1.38, 0.5], c: "glass" },
              { k: "box", s: [0.3, 0.12, 0.12], at: [0, 1.48, 0.85], c: "light" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "spaceship",
    name: "Spaceship",
    icon: "🚀",
    pitch: "Build a spaceship, fly to space and land on the moon!",
    test: "launch",
    stats: [
      { id: "thrust", name: "Thrust", icon: "🔥", hint: "Pushes up hard against gravity." },
      { id: "fuel", name: "Fuel", icon: "⛽", hint: "Burns for longer." },
      { id: "safety", name: "Safety", icon: "🛡️", hint: "Lands safely even when a bit fast." },
    ],
    base: { thrust: 2, fuel: 2, safety: 2 },
    colors: ["#f2f4f7", "#e5383b", "#ff8a1f", "#ffd23f", "#43c463", "#2f6fe0", "#7c4dff", "#ff5ca8", "#1d2a36"],
    main: "#f2f4f7",
    accent: "#e5383b",
    slots: [
      {
        id: "hull",
        name: "Hull",
        icon: "🛢️",
        variants: [
          { id: "tin", name: "Tin hull", icon: "🥫", recipe: { metal: 2, bolt: 1 }, fx: { safety: 1 }, shapes: [{ k: "cyl", s: [0.7, 3], at: [0, 2.2, 0], c: "main" }] },
          {
            id: "steel",
            name: "Steel hull",
            icon: "🛡️",
            recipe: { metal: 4, bolt: 2, magnet: 1 },
            fx: { safety: 3 },
            shapes: [
              { k: "cyl", s: [0.8, 3.1], at: [0, 2.25, 0], c: "main" },
              { k: "cyl", s: [0.82, 0.2], at: [0, 3.2, 0], c: "accent" },
              { k: "cyl", s: [0.82, 0.2], at: [0, 1.3, 0], c: "accent" },
            ],
          },
          {
            id: "crystal",
            name: "Crystal hull",
            icon: "💎",
            recipe: { metal: 2, crystal: 2 },
            fx: { safety: 2, fuel: 1 },
            shapes: [
              { k: "cyl", s: [0.75, 3], at: [0, 2.2, 0], c: "main" },
              { k: "box", s: [0.3, 0.5, 0.3], at: [0, 2.6, 0.72], c: "#3fd3e6" },
            ],
          },
        ],
      },
      {
        id: "fins",
        name: "Fins",
        icon: "🦈",
        variants: [
          {
            id: "small",
            name: "Small fins",
            icon: "🔺",
            recipe: { metal: 1 },
            fx: { safety: 1 },
            shapes: [
              { k: "box", s: [0.5, 0.9, 0.1], at: [0.9, 1.2, 0], c: "accent", mx: true },
              { k: "box", s: [0.1, 0.9, 0.5], at: [0, 1.2, 0.9], c: "accent", mz: true },
            ],
          },
          {
            id: "big",
            name: "Big fins",
            icon: "🦈",
            recipe: { metal: 2, bolt: 1 },
            fx: { safety: 2 },
            shapes: [
              { k: "box", s: [0.8, 1.4, 0.12], at: [1.0, 1.1, 0], c: "accent", mx: true },
              { k: "box", s: [0.12, 1.4, 0.8], at: [0, 1.1, 1.0], c: "accent", mz: true },
            ],
          },
        ],
      },
      {
        id: "rocket",
        name: "Rocket",
        icon: "🔥",
        variants: [
          { id: "spark", name: "Spark rocket", icon: "✨", recipe: { fuel: 1, gear: 1 }, fx: { thrust: 2 }, shapes: [{ k: "cone", s: [0.5, 0.6], at: [0, 0.45, 0], c: "dark" }] },
          {
            id: "twin",
            name: "Twin rocket",
            icon: "🔥",
            recipe: { fuel: 2, wire: 1 },
            fx: { thrust: 4 },
            shapes: [{ k: "cone", s: [0.36, 0.6], at: [0.36, 0.45, 0], c: "dark", mx: true }],
          },
          {
            id: "mega",
            name: "Mega rocket",
            icon: "💥",
            recipe: { fuel: 2, crystal: 1, battery: 1 },
            fx: { thrust: 6 },
            shapes: [
              { k: "cone", s: [0.6, 0.7], at: [0, 0.4, 0], c: "dark" },
              { k: "cyl", s: [0.62, 0.15], at: [0, 0.72, 0], c: "#3fd3e6" },
            ],
          },
        ],
      },
      {
        id: "tank",
        name: "Fuel tank",
        icon: "⛽",
        variants: [
          { id: "small", name: "Small tank", icon: "🧃", recipe: { metal: 1, fuel: 1 }, fx: { fuel: 2 }, shapes: [{ k: "cyl", s: [0.24, 1.4], at: [0.95, 2.6, 0], c: "#b6e33a", mx: true }] },
          { id: "big", name: "Big tank", icon: "🛢️", recipe: { metal: 2, fuel: 2 }, fx: { fuel: 4 }, shapes: [{ k: "cyl", s: [0.32, 2], at: [1.05, 2.4, 0], c: "#b6e33a", mx: true }] },
          {
            id: "super",
            name: "Super tank",
            icon: "🔋",
            recipe: { metal: 2, fuel: 2, crystal: 1 },
            fx: { fuel: 6 },
            shapes: [
              { k: "cyl", s: [0.34, 2.3], at: [1.08, 2.45, 0], c: "#b6e33a", mx: true },
              { k: "cyl", s: [0.34, 2.3], at: [0, 2.45, 1.08], c: "#b6e33a", mz: true },
            ],
          },
        ],
      },
      {
        id: "capsule",
        name: "Capsule",
        icon: "👨‍🚀",
        variants: [
          { id: "pod", name: "Nose pod", icon: "🔺", recipe: { glass: 1, light: 1 }, fx: { safety: 1 }, shapes: [{ k: "cone", s: [0.7, 1.2], at: [0, 4.3, 0], c: "accent" }] },
          {
            id: "bubble",
            name: "Bubble",
            icon: "🫧",
            recipe: { glass: 2, light: 1 },
            fx: { safety: 2 },
            shapes: [
              { k: "ball", s: [0.68], at: [0, 3.9, 0], c: "glass" },
              { k: "box", s: [0.14, 0.4, 0.14], at: [0, 4.75, 0], c: "light" },
            ],
          },
          {
            id: "deck",
            name: "Command deck",
            icon: "🛸",
            recipe: { glass: 2, wire: 1, battery: 1, light: 1 },
            fx: { safety: 3 },
            shapes: [
              { k: "cyl", s: [0.72, 0.6], at: [0, 4.0, 0], c: "glass" },
              { k: "cone", s: [0.72, 0.9], at: [0, 4.75, 0], c: "accent" },
              { k: "ball", s: [0.1], at: [0, 5.25, 0], c: "light" },
            ],
          },
        ],
      },
      {
        id: "legs",
        name: "Landing legs",
        icon: "🦵",
        variants: [
          { id: "peg", name: "Peg legs", icon: "📍", recipe: { metal: 1 }, fx: {}, shapes: [{ k: "box", s: [0.1, 0.9, 0.1], at: [0.62, 0.45, 0.62], c: "metal", mx: true, mz: true }] },
          {
            id: "spring",
            name: "Spring legs",
            icon: "🌀",
            recipe: { metal: 1, spring: 2 },
            fx: { safety: 2 },
            shapes: [
              { k: "box", s: [0.12, 0.9, 0.12], at: [0.65, 0.45, 0.65], c: "metal", mx: true, mz: true },
              { k: "cyl", s: [0.16, 0.3], at: [0.65, 0.3, 0.65], c: "#2f6fe0", mx: true, mz: true },
            ],
          },
          {
            id: "hover",
            name: "Hover pads",
            icon: "🛸",
            recipe: { magnet: 2, battery: 1 },
            fx: { safety: 3 },
            shapes: [
              { k: "box", s: [0.1, 0.7, 0.1], at: [0.65, 0.55, 0.65], c: "metal", mx: true, mz: true },
              { k: "cyl", s: [0.3, 0.1], at: [0.65, 0.12, 0.65], c: "light", mx: true, mz: true },
            ],
          },
        ],
      },
    ],
  },
];

const BY_ID = new Map(BLUEPRINTS.map((b) => [b.id, b]));
export const blueprintOf = (id: string): Blueprint | undefined => BY_ID.get(id as BlueprintId);
export const isBlueprintId = (id: unknown): id is BlueprintId => typeof id === "string" && BY_ID.has(id as BlueprintId);

export const slotOf = (bp: Blueprint, slot: string) => bp.slots.find((s) => s.id === slot);
export const variantOf = (bp: Blueprint, slot: string, v: string) => slotOf(bp, slot)?.variants.find((x) => x.id === v);

/** The cheapest variant of each slot (fewest items): the "weakest build" a course must still let finish. */
export function cheapestPicks(bp: Blueprint): Record<string, string> {
  const n = (v: Variant) => Object.values(v.recipe).reduce((t, k) => t + (k ?? 0), 0);
  return Object.fromEntries(bp.slots.map((s) => [s.id, [...s.variants].sort((a, b) => n(a) - n(b))[0].id]));
}

/** Stats of a build: base plus every chosen variant, kept between 1 and 10. Missing slots add nothing. */
export function statsOf(bp: Blueprint, picks: Record<string, string | undefined>): Record<string, number> {
  const out: Record<string, number> = { ...bp.base };
  for (const s of bp.slots) {
    const v = picks[s.id] ? s.variants.find((x) => x.id === picks[s.id]) : undefined;
    if (!v) continue;
    for (const [k, d] of Object.entries(v.fx)) out[k] = (out[k] ?? 0) + d;
  }
  for (const st of bp.stats) out[st.id] = Math.max(STAT_MIN, Math.min(STAT_MAX, out[st.id] ?? STAT_MIN));
  return out;
}

/** The lowest stats any complete build can have (each stat on its own: the worst case for courses). */
export function weakestStats(bp: Blueprint): Record<string, number> {
  const out: Record<string, number> = {};
  for (const st of bp.stats) {
    let v = bp.base[st.id] ?? STAT_MIN;
    for (const s of bp.slots) v += Math.min(...s.variants.map((x) => x.fx[st.id] ?? 0));
    out[st.id] = Math.max(STAT_MIN, Math.min(STAT_MAX, v));
  }
  return out;
}

/** The highest stats a build can reach (each stat on its own). */
export function strongestStats(bp: Blueprint): Record<string, number> {
  const out: Record<string, number> = {};
  for (const st of bp.stats) {
    let v = bp.base[st.id] ?? STAT_MIN;
    for (const s of bp.slots) v += Math.max(...s.variants.map((x) => x.fx[st.id] ?? 0));
    out[st.id] = Math.max(STAT_MIN, Math.min(STAT_MAX, v));
  }
  return out;
}
