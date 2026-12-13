"use client";

import { useEffect } from "react";
import { hush } from "@/lib/botopia/sound";

const GAME_VIEWPORT = "width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover";

/**
 * Inside the Botopia game the page must always fit the screen exactly.
 * On an iPad a double tap or a pinch zoomed Safari in, the buttons at the screen
 * edges slid out of view, and Safari kept that zoom even after a reload.
 * - The viewport tag gets maximum-scale=1 while the game is open: Safari then snaps
 *   any zoom back to 100% and Android browsers can't pinch-zoom the game.
 * - touch-action: manipulation on <html> stops double-tap zoom (pan and scroll still work).
 * - Safari's gesturestart is cancelled so a pinch can't zoom in.
 * - Whenever the zoom drifts above 100% anyway (rotation, returning to the tab),
 *   the viewport tag is written again, which snaps it back.
 * Leaving the game puts the original tag back, so School and the parent pages can zoom.
 * Leaving the game also stops the game music and ambience: School lessons are read aloud
 * and must be heard on their own, without music underneath.
 */
export default function NoGameZoom() {
  useEffect(() => {
    const root = document.documentElement;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
    const added = !meta;
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "viewport";
      document.head.appendChild(meta);
    }
    const tag = meta;
    const original = tag.getAttribute("content") ?? "width=device-width, initial-scale=1";
    let snapTimer = 0;
    const snap = () => {
      // writing a different value first makes Safari re-read the tag and reset the zoom
      tag.setAttribute("content", "width=device-width, initial-scale=1.0001, maximum-scale=1");
      window.clearTimeout(snapTimer);
      snapTimer = window.setTimeout(() => tag.setAttribute("content", GAME_VIEWPORT), 60);
    };
    snap();
    const beforeTouch = root.style.touchAction;
    root.style.touchAction = "manipulation";
    const onGesture = (e: Event) => e.preventDefault();
    let timer = 0;
    const onViewport = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if ((window.visualViewport?.scale ?? 1) > 1.01) snap();
      }, 250);
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") onViewport();
    };
    document.addEventListener("gesturestart", onGesture, { passive: false });
    window.visualViewport?.addEventListener("resize", onViewport);
    window.addEventListener("orientationchange", onViewport);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(snapTimer);
      window.clearTimeout(timer);
      document.removeEventListener("gesturestart", onGesture);
      window.visualViewport?.removeEventListener("resize", onViewport);
      window.removeEventListener("orientationchange", onViewport);
      document.removeEventListener("visibilitychange", onVisible);
      root.style.touchAction = beforeTouch;
      hush();
      if (added) tag.remove();
      else tag.setAttribute("content", original);
    };
  }, []);
  return null;
}
