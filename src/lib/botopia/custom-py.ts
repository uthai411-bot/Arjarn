// Botopia — Creator Mode levels played in Python (makers who finished a World 2+ Python level may
// tick "Players write Python"). Pure code with ".ts" imports, so scripts/verify-botopia.mjs can use it.
// Kept apart from custom.ts so the save code does not pull in the Python interpreter.

import { checkBackpack, customWins, rulesOf, withPlayerIsland, type LevelRules, type MadeLevel } from "./custom.ts";
import type { MapSpec } from "./levels.ts";
import { parsePython } from "./program.ts";
import { parsePy2, runPy2, type Py2Program, type Py2Result } from "./py2.ts";

/** Run a Python program on a made level, with the level's goal (gears may be a bonus). */
export function runCustomPy(level: MapSpec & { rules?: LevelRules }, prog: Py2Program): Py2Result {
  return runPy2(withPlayerIsland(level), prog, { gearsOptional: rulesOf(level).goal === "flag" });
}

/** Does Python source win a made level (it parses, fits the backpack and finishes on the flag)? */
export function customPyWins(level: MapSpec & { rules?: LevelRules }, src: string): boolean {
  try {
    const p = parsePy2(src);
    return checkBackpack(level, p.lines) === null && runCustomPy(level, p).win;
  } catch {
    return false;
  }
}

/**
 * Does the maker's saved program still win their level? Nano's moves changed after some levels were
 * saved (Jump now hops in place on flat ground, and Mine with no rock ahead stops the run), so an old
 * program may lose. Levels without a saved program can't be checked and count as fine.
 */
export function madeStillWins(lv: MadeLevel): boolean {
  if (!lv.solution.trim()) return true;
  if (rulesOf(lv).python) return customPyWins(lv, lv.solution);
  try {
    return customWins(lv, parsePython(lv.solution));
  } catch {
    return false;
  }
}

/**
 * A level whose maker's program no longer wins, made playable again: the backpack goes (it was only
 * proven by that program). The map itself stays solvable: the old program's moves, written out one by
 * one with Forward for every flat Jump and without the empty Mines, use only blocks the level allows.
 */
export function relaxMade(lv: MadeLevel): MadeLevel {
  return lv.rules ? { ...lv, rules: { ...lv.rules, backpack: null } } : lv;
}
