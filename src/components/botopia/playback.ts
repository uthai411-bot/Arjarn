// Botopia — replaying a program's results in the 3D scene, map after map (island levels and the
// Practice Arcade share this).

import type { BotopiaEngine } from "./engine";
import type { SimResult } from "@/lib/botopia/sim";

export type TestState = "wait" | "run" | "ok" | "bad";

/**
 * Shows each map's run one after another and stops at the first map that fails. A never-ending loop
 * only shows its first `cap` steps. `done(i)` runs after map i has played (e.g. to show its output).
 * Returns the failed map's index, -1 when every map passed, or null when Stop was pressed.
 */
export async function playMaps(
  e: BotopiaEngine,
  results: SimResult[],
  o: {
    shown: () => number;
    show: (i: number) => void;
    ms: number;
    cap: number;
    setActive: (path: string | null) => void;
    setStates: (s: TestState[]) => void;
    done?: (i: number) => void;
  },
): Promise<number | null> {
  const states = results.map((): TestState => "wait");
  for (let i = 0; i < results.length; i++) {
    if (i !== o.shown()) o.show(i);
    else e.resetNano();
    states[i] = "run";
    o.setStates([...states]);
    const r = results[i];
    const finished = await e.play([r.reason === "loop" ? r.steps.slice(0, o.cap) : r.steps], o.ms, o.setActive);
    o.setActive(null);
    if (!finished) return null;
    o.done?.(i);
    states[i] = r.win ? "ok" : "bad";
    o.setStates([...states]);
    if (!r.win) return i;
    if (i < results.length - 1) await new Promise((res) => window.setTimeout(res, 700));
  }
  return -1;
}
