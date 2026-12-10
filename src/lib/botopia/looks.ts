// Botopia — the avatar's look and everything the Avatar Studio sells.
//
// One place for the style ids, so the save, the 3D avatar and the play-together server all agree.
// Only relative and type imports: the play-together server (wrangler) and the verify script (Node)
// load this file too.
//
// Fair by design: everything is bought with Bits earned by playing, or earned by a skill, a badge or
// the family's team stars. Nothing costs real money, nothing is random, nothing is time-limited.

import type { SkillId } from "./skills.ts";

export const HATS = ["none", "helmet", "cap", "beanie", "phones", "antenna", "visor", "crown"] as const;
export const HAIR_STYLES = ["short", "buzz", "spiky", "long", "bun", "curly", "mohawk"] as const;
export const FACES = ["smile", "grin", "freckles", "sleepy", "glasses", "stars", "shades"] as const;
export const TOPS = ["tee", "hoodie", "overalls", "jacket", "jersey", "labcoat", "armor"] as const;
export const BOTTOMS = ["pants", "shorts", "skirt"] as const;
export const BACKS = ["none", "scarf", "backpack", "cape", "wings", "jetpack"] as const;
export const HELD = ["none", "wrench", "book", "balloon"] as const;

export type Hat = (typeof HATS)[number];
export type HairStyle = (typeof HAIR_STYLES)[number];
export type Face = (typeof FACES)[number];
export type Top = (typeof TOPS)[number];
export type Bottom = (typeof BOTTOMS)[number];
export type Back = (typeof BACKS)[number];
export type Held = (typeof HELD)[number];

/** Colours are "#rrggbb"; styles are ids from the lists above. Style fields are newer, so optional in old saves. */
export interface Look {
  skin: string;
  hair: string;
  shirt: string;
  pants: string;
  hat: string;
  nano: string;
  eyes: string;
  hairStyle?: string;
  face?: string;
  top?: string;
  bottom?: string;
  shoes?: string;
  back?: string;
  held?: string;
}

export const DEFAULT_LOOK: Required<Look> = {
  skin: "#f1c27d",
  hair: "#3b2a20",
  shirt: "#ff8a1f",
  pants: "#2f5fb8",
  hat: "helmet",
  nano: "#d8e4ef",
  eyes: "#26e6ff",
  hairStyle: "short",
  face: "smile",
  top: "tee",
  bottom: "pants",
  shoes: "#2b2f36",
  back: "none",
  held: "none",
};

const HEX = /^#[0-9a-f]{6}$/i;
const COLOURS = ["skin", "hair", "shirt", "pants", "nano", "eyes", "shoes"] as const;
/** Which id list each style field must come from. */
export const STYLE_LISTS = {
  hat: HATS,
  hairStyle: HAIR_STYLES,
  face: FACES,
  top: TOPS,
  bottom: BOTTOMS,
  back: BACKS,
  held: HELD,
} as const;

/** A complete, safe look: unknown fields are dropped, anything odd becomes the default. */
export function cleanLook(raw: unknown): Required<Look> {
  const l = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out = { ...DEFAULT_LOOK };
  for (const k of COLOURS) {
    const v = l[k];
    if (typeof v === "string" && HEX.test(v)) out[k] = v;
  }
  for (const [k, list] of Object.entries(STYLE_LISTS) as Array<[keyof typeof STYLE_LISTS, readonly string[]]>) {
    const v = l[k];
    if (typeof v === "string" && list.includes(v)) out[k] = v;
  }
  return out;
}

// ---------------------------------------------------------------- the shop

/** Every shop kind is the Look field it changes. */
export type ShopKind = "shirt" | "pants" | "hat" | "nano" | "eyes" | "hair" | "hairStyle" | "face" | "top" | "bottom" | "shoes" | "back" | "held";
export interface ShopItem {
  id: string;
  kind: ShopKind;
  name: string;
  price: number;
  value: string;
  /** a small picture for the item card (colours show a swatch instead) */
  icon?: string;
  /** earned by skill, never bought: unlocks when this skill reaches pct % */
  skill?: { id: SkillId; pct: number };
  /** earned by the whole family together: unlocks at this many team stars */
  team?: number;
  /** earned with a badge, never bought */
  badge?: string;
}

type Row = readonly [value: string, name: string, price: number, icon: string, badge?: string];
const styles = (kind: ShopKind, prefix: string, rows: Row[]): ShopItem[] =>
  rows.map(([value, name, price, icon, badge]) => ({ id: `${prefix}-${value}`, kind, name, price, value, icon, ...(badge ? { badge } : {}) }));

// Prices follow one curve: cheap 15-60 Bits, mid 80-160, special 200-400.
export const SHOP: ShopItem[] = [
  ...styles("hat", "hat", [
    ["helmet", "Safety helmet", 0, "⛑️"],
    ["none", "No hat", 0, "🚫"],
    ["cap", "Coder cap", 40, "🧢"],
    ["beanie", "Cosy beanie", 50, "🧶"],
    ["phones", "Headphones", 70, "🎧"],
    ["antenna", "Antenna hat", 90, "📡"],
    ["visor", "VR visor", 140, "🥽"],
    ["crown", "Inventor crown", 260, "👑"],
  ]),
  ...styles("hairStyle", "hairdo", [
    ["short", "Short", 0, "💇"],
    ["buzz", "Buzz cut", 0, "🪒"],
    ["spiky", "Spiky", 30, "⚡"],
    ["long", "Long", 40, "💁"],
    ["bun", "Top bun", 40, "🍡"],
    ["curly", "Curly", 60, "🌀"],
    ["mohawk", "Mohawk", 120, "🦔"],
  ]),
  ...styles("face", "face", [
    ["smile", "Smile", 0, "🙂"],
    ["grin", "Big grin", 0, "😁"],
    ["freckles", "Freckles", 20, "😊"],
    ["sleepy", "Sleepy", 25, "😴"],
    ["glasses", "Round glasses", 60, "🤓"],
    ["stars", "Star eyes", 120, "🤩"],
    ["shades", "Cool shades", 150, "😎"],
  ]),
  ...styles("top", "top", [
    ["tee", "T-shirt", 0, "👕"],
    ["hoodie", "Hoodie", 60, "🧥"],
    ["overalls", "Overalls", 80, "👖"],
    ["jacket", "Zip jacket", 100, "🦺"],
    ["jersey", "Sports jersey", 140, "🎽"],
    ["labcoat", "Lab coat", 0, "🥼", "botopia-legend"],
    ["armor", "Robot armor", 0, "🤖", "arena-champ"],
  ]),
  ...styles("bottom", "bottom", [
    ["pants", "Long pants", 0, "👖"],
    ["shorts", "Shorts", 20, "🩳"],
    ["skirt", "Skirt", 20, "👗"],
  ]),
  ...styles("back", "back", [
    ["none", "Nothing", 0, "🚫"],
    ["scarf", "Striped scarf", 40, "🧣"],
    ["backpack", "Backpack", 60, "🎒"],
    ["cape", "Hero cape", 160, "🦸"],
    ["wings", "Sky wings", 320, "🕊️"],
    ["jetpack", "Jetpack", 0, "🚀", "speedster"],
  ]),
  ...styles("held", "held", [
    ["none", "Empty hands", 0, "✋"],
    ["wrench", "Wrench", 30, "🔧"],
    ["book", "Code book", 40, "📘"],
    ["balloon", "Balloon", 80, "🎈"],
  ]),
  ...[
    ["Orange", "#ff8a1f", 0],
    ["Sky blue", "#29a8e8", 20],
    ["Mint", "#2ec4a0", 20],
    ["Purple", "#7c4dff", 25],
    ["Red", "#e5383b", 25],
    ["Lab white", "#f2f4f7", 35],
  ].map(([n, v, p]) => ({ id: `shirt-${n}`, kind: "shirt" as const, name: `${n} shirt`, price: p as number, value: v as string })),
  ...[
    ["Denim", "#2f5fb8", 0],
    ["Black", "#26292e", 20],
    ["Khaki", "#b59a63", 20],
    ["Green", "#3c8f3a", 25],
  ].map(([n, v, p]) => ({ id: `pants-${n}`, kind: "pants" as const, name: `${n} pants`, price: p as number, value: v as string })),
  ...[
    ["Brown", "#3b2a20", 0],
    ["Black", "#151515", 0],
    ["Blonde", "#e2b84d", 15],
    ["Blue", "#3d7bff", 45],
    ["Pink", "#ff6fb5", 45],
  ].map(([n, v, p]) => ({ id: `hair-${n}`, kind: "hair" as const, name: `${n} hair`, price: p as number, value: v as string })),
  ...[
    ["Dark", "#2b2f36", 0],
    ["White", "#f2f4f7", 20],
    ["Red", "#e5383b", 25],
    ["Sky", "#29a8e8", 25],
    ["Lime", "#8ee04a", 30],
    ["Gold", "#f0c24b", 200],
  ].map(([n, v, p]) => ({ id: `shoes-${n}`, kind: "shoes" as const, name: `${n} shoes`, price: p as number, value: v as string })),
  ...[
    ["Silver", "#d8e4ef", 0],
    ["Sunny yellow", "#ffd23f", 30],
    ["Robot red", "#ef4b4b", 30],
    ["Ocean teal", "#1fb5a8", 40],
    ["Midnight", "#3a3f5c", 50],
    ["Gold", "#f0c24b", 180],
  ].map(([n, v, p]) => ({ id: `nano-${n}`, kind: "nano" as const, name: `${n} paint`, price: p as number, value: v as string })),
  ...[
    ["Cyan", "#26e6ff", 0],
    ["Green", "#6bff6b", 35],
    ["Pink", "#ff7ad9", 35],
    ["Amber", "#ffb020", 35],
  ].map(([n, v, p]) => ({ id: `eyes-${n}`, kind: "eyes" as const, name: `${n} eyes`, price: p as number, value: v as string })),

  // Earned by skill only: Bits can't buy these.
  ...([
    ["shirt", "Loop Legend shirt", "#f0a020", "loops", 100],
    ["eyes", "Sensor glow eyes", "#b6ff3b", "conditions", 100],
    ["hair", "Function pink hair", "#d6457a", "functions", 100],
    ["nano", "Bug Hunter paint", "#5a8f29", "debugging", 100],
    ["pants", "Short-code gold pants", "#d4a017", "efficiency", 50],
    ["shirt", "Data lab shirt", "#0f8b8d", "ai", 100],
    ["nano", "Step-by-step blue", "#4f7cff", "sequence", 100],
  ] as const).map(([kind, name, value, id, pct]) => ({ id: `skill-${id}`, kind, name, price: 0, value, skill: { id, pct } })),
  // Earned by the whole family's stars together.
  { id: "shirt-Team", kind: "shirt", name: "Team shirt", price: 0, value: "#00a6a6", team: 30 },
  { id: "eyes-Star", kind: "eyes", name: "Family star eyes", price: 0, value: "#fff35c", team: 80 },
  { id: "nano-Coral", kind: "nano", name: "Team coral paint", price: 0, value: "#ff7a5c", team: 160 },
  { id: "pants-Team", kind: "pants", name: "Team purple pants", price: 0, value: "#5b3cc4", team: 260 },
];

export const SKIN_TONES = ["#f6d5b0", "#f1c27d", "#d9a066", "#b57a4a", "#8d5a3b", "#5c3a28"];

/** The shop item that sets this field to this value (skin tones are free and have none). */
export const itemFor = (kind: ShopKind, value: string): ShopItem | undefined => SHOP.find((i) => i.kind === kind && i.value === value);
