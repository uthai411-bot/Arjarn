// Puzzle levels: a short run of question rounds (pick one, type an answer, put in order),
// each followed by an explanation. Used for concept islands (data, networks, systems,
// safety, ethics, efficiency) from Grade 5 up.
//
// Any round with `py` is proven by scripts/verify-puzzle-levels.mjs: that Python program,
// run for real, must print exactly the round's answer (the chosen option's text, the typed
// answer, or the ordered items one per line). Use it for every computable answer.
import type { Line } from "./robotLevels";
import type { LearnCard } from "./codeLevels";

export interface PuzzleTable {
  columns: string[];
  rows: (string | number)[][];
}

interface RoundBase {
  prompt: Line;
  /** Code shown in a monospace box (e.g. "what does this print?"). */
  code?: string;
  table?: PuzzleTable;
  /** Shown after the round is answered: why the answer is right. */
  explain: Line;
  /** Optional nudge for this round. */
  hint?: Line;
  /** Verifier: a Python program that prints the answer. */
  py?: string;
}

export type PuzzleRound =
  | (RoundBase & { kind: "choice"; options: string[]; answer: number })
  | (RoundBase & {
      kind: "input";
      answer: string;
      /** Other accepted spellings. Matching ignores case, spaces and commas unless `exact`. */
      accept?: string[];
      exact?: boolean;
      /** Placeholder, e.g. "binary digits". */
      placeholder?: Line;
    })
  /** `items` are in the correct order; the game shows them shuffled. */
  | (RoundBase & { kind: "order"; items: string[] });

export interface PuzzleLevelData {
  id: string;
  title: Line;
  difficulty: 1 | 2 | 3 | 4 | 5;
  boss?: boolean;
  learn: LearnCard;
  rounds: PuzzleRound[];
  intro: Line;
  win: Line;
  lesson: Line;
}

export function normalizeAnswer(s: string, exact?: boolean): string {
  if (exact) return s.trim();
  return s.trim().toLowerCase().replace(/[\s,]+/g, "");
}

export function isInputCorrect(round: Extract<PuzzleRound, { kind: "input" }>, value: string): boolean {
  const v = normalizeAnswer(value, round.exact);
  return [round.answer, ...(round.accept ?? [])].some((a) => normalizeAnswer(a, round.exact) === v);
}

/** Deterministic shuffle (so a level looks the same each visit), never the solved order. */
export function shuffledOrder(n: number, seed: string): number[] {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const idx = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    const j = Math.abs(h) % (i + 1);
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  if (n > 1 && idx.every((v, i) => v === i)) idx.reverse();
  return idx;
}
