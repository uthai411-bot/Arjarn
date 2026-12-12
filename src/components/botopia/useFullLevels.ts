"use client";

import { useEffect, useState } from "react";
import type { BotLevel } from "@/lib/botopia/levels";
import { loadLevel, loadedLevel } from "@/lib/botopia/world";

/** The full levels with these numbers, for a screen that shows a few of them (e.g. what each level
 *  taught). Levels whose island is not loaded yet appear once it arrives; unknown numbers are left out. */
export function useFullLevels(ns: number[]): BotLevel[] {
  const key = ns.join(",");
  const [, setLoaded] = useState(0);
  useEffect(() => {
    let live = true;
    const want = key ? key.split(",").map(Number) : [];
    if (want.every((n) => loadedLevel(n))) return;
    Promise.all(want.map((n) => loadLevel(n)))
      .then(() => live && setLoaded((v) => v + 1))
      .catch(() => {}); // offline: the screen simply shows less
    return () => {
      live = false;
    };
  }, [key]);
  return ns.map((n) => loadedLevel(n)).filter((l): l is BotLevel => l !== null);
}
