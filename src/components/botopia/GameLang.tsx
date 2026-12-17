"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";
import { syncGameLang } from "@/lib/botopia/lang";
import { loadThaiNames } from "@/lib/botopia/world";

/**
 * Reads the child's profile language once the page has hydrated (server and first paint are English so they
 * match), tells the level loader, and for Thai swaps in the Thai island and level names (a small file).
 * The screens below then start over once, so no word stays in English.
 */
export default function GameLang({ children }: { children: ReactNode }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (syncGameLang() === "th") void loadThaiNames().then(() => setV(1));
  }, []);
  return <Fragment key={v}>{children}</Fragment>;
}
