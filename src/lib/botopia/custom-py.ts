// Botopia — Creator Mode levels played in Python (makers who finished a World 2+ Python level may
// tick "Players write Python"). Pure code with ".ts" imports, so scripts/verify-botopia.mjs can use it.
// Kept apart from custom.ts so the save code does not pull in the Python interpreter.

import { checkBackpack, rulesOf, withPlayerIsland, type LevelRules } from "./custom.ts";
import type { MapSpec } from "./levels.ts";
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
