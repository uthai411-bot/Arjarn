// Botopia — Power Chips: ready-made command blocks Nano can equip, like picking gear in a game.
// Every chip is a small program (a function) the child can look inside but not change. Chips cost
// battery energy; smart chips cost more. Each chip has things it is strong at and a weakness, so
// the child has to think about WHICH commands make Nano better on each arena.
//
// Energy rules (used by the Arenas):
//   plain action block = 1   Repeat = 1   Repeat until / Repeat while / If = 2 (sensors use battery)
//   calling a chip = the chip's energy (always cheaper than building the same thing from blocks)

import { parsePython, type Block, type Program } from "./program.ts";

export type Tier = "common" | "rare" | "epic" | "legendary";

export interface Chip {
  /** Python function name */
  id: string;
  name: string;
  icon: string;
  tier: Tier;
  energy: number;
  /** what it does, in one sentence */
  does: string;
  strong: string;
  weak: string;
  /** 1..5 bars shown on the chip card */
  reach: number;
  smart: number;
  /** number of island bosses beaten before the chip unlocks */
  unlock: number;
  /** the chip's program body (Python subset, no def line) */
  code: string;
}

export const TIER_STYLE: Record<Tier, { label: string; color: string; glow: string }> = {
  common: { label: "Common", color: "#5b8def", glow: "#dfe9ff" },
  rare: { label: "Rare", color: "#12a37f", glow: "#d9f7ee" },
  epic: { label: "Epic", color: "#8e44ec", glow: "#efe2ff" },
  legendary: { label: "Legendary", color: "#e08a00", glow: "#fff1cc" },
};

export const CHIPS: Chip[] = [
  {
    id: "dash",
    name: "Dash",
    icon: "💨",
    tier: "common",
    energy: 1,
    does: "Moves forward 3 squares.",
    strong: "Long, flat, straight roads",
    weak: "Always moves 3. It can't stop early, turn or climb.",
    reach: 3,
    smart: 0,
    unlock: 1,
    code: "for i in range(3):\n    forward()",
  },
  {
    id: "u_turn",
    name: "U-Turn",
    icon: "🔄",
    tier: "common",
    energy: 1,
    does: "Turns Nano all the way around.",
    strong: "Going back the way you came",
    weak: "It doesn't move at all.",
    reach: 0,
    smart: 0,
    unlock: 1,
    code: "right()\nright()",
  },
  {
    id: "stair_climb",
    name: "Stair Climber",
    icon: "🪜",
    tier: "common",
    energy: 1,
    does: "Jumps forward 3 times.",
    strong: "Stairs: each jump climbs one step up (or hops down)",
    weak: "Always 3 jumps. On flat ground a jump only hops in place.",
    reach: 3,
    smart: 0,
    unlock: 1,
    code: "for i in range(3):\n    jump()",
  },
  {
    id: "drill_strike",
    name: "Drill Strike",
    icon: "⛏️",
    tier: "common",
    energy: 1,
    does: "Mines the square ahead, then steps into it.",
    strong: "One rock in the way",
    weak: "Only one rock. With no rock ahead, Nano stops: there is nothing to mine.",
    reach: 1,
    smart: 0,
    unlock: 2,
    code: "mine()\nforward()",
  },
  {
    id: "runner",
    name: "Runner",
    icon: "🏃",
    tier: "rare",
    energy: 2,
    does: "Keeps moving forward while the path ahead is clear.",
    strong: "Straight roads of ANY length",
    weak: "Stops at rocks, steps and corners. It never turns.",
    reach: 5,
    smart: 2,
    unlock: 2,
    code: "while path_ahead():\n    forward()",
  },
  {
    id: "corner_sense",
    name: "Corner Sensor",
    icon: "🧭",
    tier: "rare",
    energy: 2,
    does: "Turns left if there is a path on the left, otherwise turns right.",
    strong: "Corners that bend either way",
    weak: "It only turns, it never moves. On a straight road it turns the wrong way.",
    reach: 0,
    smart: 3,
    unlock: 3,
    code: "if path_left():\n    left()\nelse:\n    right()",
  },
  {
    id: "smart_drill",
    name: "Smart Drill",
    icon: "🔩",
    tier: "rare",
    energy: 3,
    does: "Mines only if there is a rock ahead, then steps forward.",
    strong: "Roads where rocks may or may not be there",
    weak: "Always steps forward, even into a wall or the water.",
    reach: 1,
    smart: 2,
    unlock: 3,
    code: "if rock_ahead():\n    mine()\nforward()",
  },
  {
    id: "hill_sense",
    name: "Hill Hopper",
    icon: "⛰️",
    tier: "rare",
    energy: 3,
    does: "Walks forward if it can, otherwise jumps.",
    strong: "Bumpy roads with steps",
    weak: "It jumps at corners and walls too. Bonk!",
    reach: 1,
    smart: 2,
    unlock: 3,
    code: "if path_ahead():\n    forward()\nelse:\n    jump()",
  },
  {
    id: "tunnel_borer",
    name: "Tunnel Borer",
    icon: "🌀",
    tier: "epic",
    energy: 3,
    does: "Mines and moves again and again while there is a rock ahead.",
    strong: "A row of rocks, however long",
    weak: "With no rock ahead it does nothing at all.",
    reach: 4,
    smart: 3,
    unlock: 4,
    code: "while rock_ahead():\n    mine()\n    forward()",
  },
  {
    id: "smart_step",
    name: "Smart Step",
    icon: "🧠",
    tier: "epic",
    energy: 4,
    does: "Steps forward if it can. If not, turns toward the open side.",
    strong: "Winding paths, put inside a loop",
    weak: "Rocks and steps look like walls to it, so it turns away.",
    reach: 1,
    smart: 4,
    unlock: 5,
    code: "if path_ahead():\n    forward()\nelse:\n    if path_left():\n        left()\n    else:\n        right()",
  },
  {
    id: "auto_pilot",
    name: "Auto-Pilot",
    icon: "🛰️",
    tier: "legendary",
    energy: 6,
    does: "Does Smart Step again and again until Nano is at the flag.",
    strong: "Any winding path or simple maze, all by itself",
    weak: "Can't mine or jump. You can't add anything inside it.",
    reach: 5,
    smart: 5,
    unlock: 6,
    code:
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()",
  },
  {
    id: "parkour",
    name: "Parkour",
    icon: "🤸",
    tier: "epic",
    energy: 4,
    does: "Turns toward an open side. If both sides are closed, it jumps.",
    strong: "Corners AND steps on narrow paths",
    weak: "It never walks on flat ground by itself, and it jumps into walls at dead ends.",
    reach: 1,
    smart: 4,
    unlock: 7,
    code: "if path_left():\n    left()\nelse:\n    if path_right():\n        right()\n    else:\n        jump()",
  },
  {
    id: "omni_core",
    name: "Omni Core",
    icon: "🌟",
    tier: "legendary",
    energy: 8,
    does: "Auto-Pilot that also mines rocks on the way.",
    strong: "Winding paths and mazes full of rocks",
    weak: "Still can't jump up steps. It's the most expensive chip.",
    reach: 5,
    smart: 5,
    unlock: 7,
    code:
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()",
  },
];

export const CHIP_IDS = CHIPS.map((c) => c.id);

export function chipById(id: string): Chip | undefined {
  return CHIPS.find((c) => c.id === id);
}

let libCache: Record<string, Block[]> | null = null;

/** Every chip's program, parsed once. */
export function chipLib(): Record<string, Block[]> {
  if (!libCache) libCache = Object.fromEntries(CHIPS.map((c) => [c.id, parsePython(c.code).main]));
  return libCache;
}

/** The program with every chip attached, ready to run or show as Python. */
export function withChips(p: Program): Program {
  return { ...p, lib: chipLib() };
}

/** Parse a Python program that may call chips. */
export function parseWithChips(src: string): Program {
  return withChips(parsePython(src, CHIP_IDS));
}

/** Battery energy a program needs (see the rules at the top of this file). */
export function energyOf(p: Program): number {
  const cost = (list: Block[]): number =>
    list.reduce((t, b) => {
      if (b.k === "act" || b.k === "count") return t + 1;
      if (b.k === "call") return t + (chipById(b.f)?.energy ?? 1);
      if (b.k === "rep") return t + 1 + cost(b.body);
      if (b.k === "while") return t + 2 + cost(b.body);
      return t + 2 + cost(b.then) + (b.else ? cost(b.else) : 0);
    }, 0);
  return cost(p.main) + Object.values(p.fns).reduce((t, body) => t + cost(body), 0);
}

/** Energy of the same chip built from plain blocks: shows the child how much the chip saves. */
export function rawEnergy(c: Chip): number {
  return energyOf(parsePython(c.code));
}
