// The game's language: the child's profile language ("th" unless the profile says "en", same rule as
// Botopia School). Level text comes from public/botopia/th (world.ts); screen words use tx() or T().
"use client";

import { useEffect, useState } from "react";
import { getActiveProfile } from "@/lib/storage";
import { setLevelLang, type Lang } from "./world.ts";

export type { Lang };

/** Reads the active profile and tells the level loader (call before levels load). Returns the language. */
export function syncGameLang(): Lang {
  let l: Lang = "th";
  try {
    l = getActiveProfile()?.language === "en" ? "en" : "th";
  } catch {
    /* no storage: Thai, the default */
  }
  if (typeof window !== "undefined") setLevelLang(l);
  return l;
}

/** The language for screen words. Server render and first paint are Thai-neutral: English until mounted. */
export function useGameLang(): Lang {
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLang(syncGameLang());
  }, []);
  return lang;
}

export { tx } from "@/lib/i18n";
