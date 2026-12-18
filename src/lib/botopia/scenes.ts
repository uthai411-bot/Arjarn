// Botopia scenes: each island can look and feel different (sky, fog, water, floating specks, light).
// scenes-data.ts holds one Scene per island; the engine reads sceneOf(island) when it builds a level.

import { SCENES } from "./scenes-data.ts";

export type Ambient = "none" | "fireflies" | "bubbles" | "snow" | "stars" | "leaves" | "sparks" | "petals" | "dust";

export interface Scene {
  /** sky colour */
  sky: string;
  /** fog colour (usually near the sky colour) */
  fog: string;
  /** water colour */
  water: string;
  /** night look: darker light and sky (like the old night option) */
  night?: boolean;
  /** floating specks around the island */
  ambient: Ambient;
  ambientColor: string;
  /** sun colour and strength multiplier (1 = normal) */
  sun?: string;
  light?: number;
}

export const sceneOf = (island: number): Scene | undefined => SCENES[island];
