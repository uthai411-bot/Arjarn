"use client";

// Counts real study time for the gentle break note (lib/session-break.ts). Mounted once in the layout.
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { IDLE_MS, recordStudy } from "@/lib/session-break";
import { getActiveProfileId } from "@/lib/storage";

const LEARNING = /^\/(school|english|journey|mission|prep)(\/|$)/;
const TICK_MS = 15_000;

export default function StudyClock() {
  const path = usePathname();
  const learning = LEARNING.test(path ?? "");
  useEffect(() => {
    if (!learning) return;
    let touched = Date.now();
    const touch = () => {
      touched = Date.now();
    };
    const tick = () => {
      const id = getActiveProfileId();
      if (id && document.visibilityState === "visible" && Date.now() - touched < IDLE_MS) recordStudy(id);
    };
    const events = ["pointerdown", "keydown", "scroll"] as const;
    for (const e of events) window.addEventListener(e, touch, { passive: true, capture: true });
    tick();
    const timer = window.setInterval(tick, TICK_MS);
    return () => {
      window.clearInterval(timer);
      for (const e of events) window.removeEventListener(e, touch, { capture: true });
    };
  }, [learning]);
  return null;
}
