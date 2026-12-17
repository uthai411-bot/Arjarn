"use client";

// Botopia pages arrive as prebuilt HTML that looks ready (the level, the blocks, Run) several
// seconds before the game's code has loaded on a slow phone. Taps in that gap did nothing, so
// children thought buttons were broken. This cover is part of that HTML and goes away the moment
// React takes over the page, so every button that can be seen can also be pressed.

import { useSyncExternalStore } from "react";
import { tx, useGameLang } from "@/lib/botopia/lang";

const noop = () => () => {};

export default function ReadyCover() {
  // false in the prebuilt HTML and while React hydrates it, true right after
  const ready = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  if (ready) return null;
  return <LoadingCover cover />;
}

/** "Getting Botopia ready…" with a spinner: over the page (cover) while it starts, or on the sky
 *  while a screen's code is still loading. */
export function LoadingCover({ cover = false }: { cover?: boolean }) {
  const lang = useGameLang();
  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center ${cover ? "bg-[#8fd3ff]/55 backdrop-blur-[2px]" : "bg-[#8fd3ff]"}`}
      role="status"
      aria-live="polite"
      data-ready-cover
    >
      <div className="flex items-center gap-3 rounded-2xl bg-white px-5 py-3 text-lg font-extrabold text-[#1d2a36] shadow-xl">
        <span
          aria-hidden
          className="inline-block size-6 animate-spin rounded-full border-4 border-[#2f6fe0] border-t-transparent"
        />
        {tx(lang, "กำลังเตรียม Botopia…", "Getting Botopia ready…")}
      </div>
    </div>
  );
}
