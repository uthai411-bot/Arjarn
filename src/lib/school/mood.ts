// The mood tables and tone guess shared by the lessons' read-aloud (school/voice.ts) and the game's
// (game/narrate.ts, botopia/voice.ts). Pure data and functions: no browser, no network.

import type { Mood } from "./types.ts";

export type Tone = Mood | "normal" | "story";

// [rate, pitch, volume] per tone for the device voice and the Thai server voice. Small pitch moves keep it
// human; rate and volume carry the energy.
export const TONES: Record<Tone, [number, number, number]> = {
  hype: [1.1, 1.16, 1],
  excited: [1.03, 1.1, 1],
  curious: [0.95, 1.08, 0.95],
  suspense: [0.82, 0.93, 0.8],
  calm: [0.9, 1, 0.9],
  sad: [0.86, 0.92, 0.85],
  story: [0.93, 0.99, 0.95],
  normal: [0.98, 1.03, 1],
};

// [rate %, pitch Hz] added to the speaker's own values: the story rises and falls with the mood.
export const EN_MOOD: Record<Tone, [number, number]> = {
  hype: [8, 6],
  excited: [4, 4],
  curious: [-2, 3],
  suspense: [-14, -5],
  calm: [-5, -2],
  sad: [-8, -4],
  story: [-3, 0],
  normal: [0, 0],
};

/** Tone of one sentence when the writer didn't set one. */
export function guess(p: string, narrator: boolean): Tone {
  const words = p.split(/\s+/).length;
  if (/\.\.\.|…/.test(p)) return "suspense";
  if (p.endsWith("!")) return words <= 5 || /[A-Z]{3,}/.test(p) ? "hype" : "excited";
  if (p.endsWith("?")) return "curious";
  return narrator ? "story" : "normal";
}
