// Build Lab — the items children find and bring back to build with. Plain data: add an item here,
// use it in a recipe (blueprints.ts) and give it at least one place where it is found.
//
// Where items are found ("zones"):
//   plaza  crates around the Plaza          park   crates in the park north of the Plaza
//   sky    the crate on top of the Sky Run  scout  Scout Bot missions (the robot brings them back)
// Crates come back every half hour (a new "wave"), placed the same way for everyone on that wave.

export type ItemId =
  | "metal" | "gear" | "bolt" | "rubber" | "battery" | "wire" | "wood" | "glass" | "brick"
  | "cloth" | "paint" | "crystal" | "fuel" | "light" | "spring" | "seed" | "magnet";

export type Zone = "plaza" | "park" | "sky" | "scout";

export interface ItemDef {
  id: ItemId;
  name: string;
  icon: string;
  /** crate colour in the 3D world */
  color: string;
  /** how often it is in a crate, per zone (bigger = more often; missing = never there) */
  found: Partial<Record<Zone, number>>;
}

export const ITEMS: ItemDef[] = [
  { id: "metal", name: "Metal plate", icon: "🔳", color: "#9aa7b4", found: { plaza: 3, park: 1 } },
  { id: "gear", name: "Gear", icon: "⚙️", color: "#f5b80f", found: { plaza: 3, scout: 1 } },
  { id: "bolt", name: "Bolt", icon: "🔩", color: "#7d8a97", found: { plaza: 3, park: 1 } },
  { id: "rubber", name: "Rubber", icon: "⚫", color: "#333c46", found: { plaza: 2, park: 2 } },
  { id: "battery", name: "Battery", icon: "🔋", color: "#43c463", found: { plaza: 2, scout: 2 } },
  { id: "wire", name: "Wire", icon: "➰", color: "#e5383b", found: { plaza: 2, scout: 2 } },
  { id: "wood", name: "Wood", icon: "🪵", color: "#a86b32", found: { park: 4, plaza: 1 } },
  { id: "glass", name: "Glass", icon: "🪟", color: "#8fd3ff", found: { plaza: 2, park: 1 } },
  { id: "brick", name: "Brick", icon: "🧱", color: "#c8553d", found: { plaza: 2, park: 2 } },
  { id: "cloth", name: "Cloth", icon: "🧶", color: "#d6457a", found: { park: 2, plaza: 1 } },
  { id: "paint", name: "Paint", icon: "🎨", color: "#7c4dff", found: { plaza: 1, park: 1 } },
  { id: "crystal", name: "Crystal", icon: "💎", color: "#3fd3e6", found: { sky: 1, park: 0.5, scout: 1 } },
  { id: "fuel", name: "Fuel cell", icon: "🧪", color: "#b6e33a", found: { plaza: 1.5, park: 0.5, scout: 2 } },
  { id: "light", name: "Light", icon: "💡", color: "#ffd23f", found: { plaza: 1, park: 1 } },
  { id: "spring", name: "Spring", icon: "🌀", color: "#2f6fe0", found: { park: 1, plaza: 1 } },
  { id: "seed", name: "Seeds", icon: "🌱", color: "#5fc24a", found: { park: 3 } },
  { id: "magnet", name: "Magnet", icon: "🧲", color: "#ff5d5d", found: { plaza: 1, scout: 1 } },
];

export const ITEM_IDS = ITEMS.map((i) => i.id);
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
export const itemDef = (id: string): ItemDef | undefined => BY_ID.get(id as ItemId);
export const isItemId = (id: unknown): id is ItemId => typeof id === "string" && BY_ID.has(id as ItemId);

export const ZONE_TEXT: Record<Zone, { name: string; icon: string; where: string }> = {
  plaza: { name: "Plaza", icon: "🏛️", where: "crates around the Plaza" },
  park: { name: "Park", icon: "🌳", where: "crates in the park (walk north from the Plaza)" },
  sky: { name: "Sky Run", icon: "☁️", where: "the crate on top of the Sky Run" },
  scout: { name: "Scout Bot", icon: "🤖", where: "Scout Bot missions" },
};

/** Where an item is usually found, most likely place first ("Plaza, Park"). */
export function whereFound(id: ItemId): Zone[] {
  const d = BY_ID.get(id);
  if (!d) return [];
  return (Object.entries(d.found) as Array<[Zone, number]>).sort((a, b) => b[1] - a[1]).map(([z]) => z);
}

/** Items a new builder starts with: exactly enough for the simplest car, so the first build is right away. */
export const STARTER_PACK: Partial<Record<ItemId, number>> = { metal: 2, bolt: 2, rubber: 2, gear: 1, wood: 1 };

/** A bag holds at most this many of one item (no hoarding: build something!). */
export const BAG_MAX_EACH = 30;
