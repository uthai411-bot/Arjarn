// One Scene per island (Grades 1-4): sky, fog, water, light and floating specks that fit the island name.
// Night scenes keep a fairly bright light so cells, flags and rocks stay easy to see.
import type { Ambient, Scene } from "./scenes.ts";

const S = (sky: string, fog: string, water: string, ambient: Ambient, ambientColor: string, extra: Partial<Scene> = {}): Scene => ({
  sky,
  fog,
  water,
  ambient,
  ambientColor,
  ...extra,
});

export const SCENES: Record<number, Scene> = {
  // ---- Grade 1
  21: S("#9fdcff", "#d4f1ff", "#35a8e8", "petals", "#ffd6e7"), // Hello Meadow: bright morning, drifting petals
  22: S("#ffd9b8", "#ffe9d6", "#45b5c9", "petals", "#ff9ecb", { sun: "#ffe2bd" }), // Twirl Garden: warm garden, pink petals
  23: S("#a9e6c9", "#d8f5e6", "#2fb3a0", "fireflies", "#fff59d", { light: 0.95 }), // Hop Hill: green hills, a few fireflies
  24: S("#bfe9ff", "#e6f7ff", "#5fc8ee", "bubbles", "#ffffff"), // Picnic Point: sunny lakeside, soft bubbles
  25: S("#d3b9a0", "#e5d3c0", "#7aa0a8", "dust", "#e8d2b0", { light: 0.95 }), // Pebble Pit: dusty brown sky
  26: S("#c9a9f5", "#e3d3fb", "#8a6ee0", "sparks", "#fff0a8", { light: 0.95 }), // Wobble Maze: purple dusk, glimmers
  27: S("#ffe3a3", "#fff0cc", "#4fb3d9", "leaves", "#e9c46a", { sun: "#ffe9b0" }), // Basket Barn: golden hay, floating straw
  28: S("#ffc2b8", "#ffe1da", "#ff9a8c", "sparks", "#ffe14d", { sun: "#fff0d0" }), // Sunny Fair: pink-orange fair, sparkles
  // ---- Grade 2
  29: S("#a8f0c6", "#dcfbe8", "#3cc6a6", "fireflies", "#e8ffb0"), // Echo Meadow: minty, glowing dots that echo
  30: S("#7fc79a", "#b9e3c9", "#2a9d8f", "fireflies", "#fff59d", { light: 0.9 }), // Pattern Grove: deep green grove, fireflies
  31: S("#9cc9ff", "#d2e5ff", "#3d7fe0", "dust", "#ffffff"), // Shortcut Steps: cool blue stone steps, light dust
  32: S("#ff9ec9", "#ffd0e6", "#c44bd4", "sparks", "#ffffff", { light: 0.95 }), // Marble Maze: glassy pink and magenta
  33: S("#ffd37a", "#ffe9b8", "#38b6e8", "sparks", "#ff6b6b", { sun: "#fff1c8" }), // Pixel Patch: bright yellow, coloured pixels
  34: S("#8fdcf2", "#cff2fb", "#1ba4d4", "bubbles", "#ffffff"), // Copycat Docks: harbour bubbles
  35: S("#3a2a5c", "#4b3a73", "#3a2f7a", "dust", "#c9a6ff", { night: true, sun: "#d6c2ff" }), // Keep-Going Caves: purple cave glow
  36: S("#ffe27a", "#fff1b3", "#ff8a65", "sparks", "#ff4d6d", { sun: "#fff3c8" }), // Parade Plaza: confetti-yellow parade
  // ---- Grade 3
  37: S("#5aa874", "#9ccfae", "#2b8a6e", "leaves", "#d9a441", { light: 0.88 }), // Trick Tree Hollow: shady hollow, falling leaves
  38: S("#c8a97f", "#e0cdb0", "#7a8f8c", "dust", "#d8c3a0", { light: 0.95 }), // Bumpy Quarry: sandy quarry dust
  39: S("#1c2850", "#2d3a6b", "#14336b", "stars", "#ffe9a0", { night: true, sun: "#ffe7a8" }), // Lamp Lane: evening street, warm lamps
  40: S("#8ad1ee", "#c9ecf9", "#1a9bd0", "bubbles", "#ffffff"), // Puzzle Pier: pier bubbles
  41: S("#7ea5e8", "#bcd0f3", "#4a6fd6", "sparks", "#8ef0ff", { light: 0.95 }), // Router Roads: blue sky, data sparks
  42: S("#c9efa0", "#e6f8cf", "#4ec1a0", "petals", "#ffffff", { sun: "#fff3d0" }), // Teach-a-Bot Orchard: apple blossom
  43: S("#6f7ab5", "#9aa3d0", "#3f4f9a", "dust", "#fff0b0", { light: 0.92 }), // Bug Detective Hall: indoor-blue, dust in lamplight
  44: S("#bde7ff", "#e8f6ff", "#3aa0e8", "sparks", "#ff6bc4", { sun: "#fff4dc" }), // Bridge Builders Fair: breezy fair, pink sparkles
  // ---- Grade 4
  1: S("#a6e7a8", "#d9f7d8", "#3cb8b0", "petals", "#ffffff"), // Sprout Isle: fresh spring green, blossoms
  2: S("#8794a3", "#aab5c2", "#4a6a80", "dust", "#d0d6dc", { light: 0.9 }), // Loop Mines: grey cave sky, stone dust
  3: S("#5fb08a", "#a2d6bd", "#2f9f7a", "fireflies", "#fff59d", { light: 0.9 }), // Sensor Forest: dense forest, fireflies
  45: S("#d2b99a", "#ecdcc5", "#7fb5c9", "leaves", "#a8ce6b", { sun: "#ffe9c8" }), // Nesting Nook: warm brown, nest twigs and leaves
  46: S("#ffe8f2", "#fff3f8", "#59c4d9", "petals", "#ffffff", { sun: "#fff6e6" }), // Daisy Dell: pale pink sky, white daisy petals
  47: S("#9fe3f5", "#d6f5fb", "#16b3dc", "bubbles", "#ffffff", { light: 1.05 }), // Fork Falls: misty waterfall bubbles
  48: S("#0d2b4d", "#1a4170", "#0a3a73", "bubbles", "#7de8ff", { night: true, sun: "#9fd8ff" }), // Bit Bay: deep sea glow, bubbles
  49: S("#1a1740", "#2b2860", "#1a2c6b", "stars", "#ffd36b", { night: true, sun: "#ffd9a0" }), // Lantern Lane: lantern night, stars
  50: S("#3b3a4a", "#5b5a6e", "#47436e", "sparks", "#7dffb0", { light: 0.92 }), // Glitch Gulch: grey gulch, green glitch sparks
  51: S("#ffb36b", "#ffd9b0", "#f06292", "sparks", "#ffe14d", { sun: "#ffe6bd" }), // Carnival Cove: sunset carnival, sparks
};
