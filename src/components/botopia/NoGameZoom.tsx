"use client";

import { useEffect } from "react";

/**
 * Inside the Botopia game, quick taps and two-finger touches must not zoom the page:
 * on an iPad a double tap on a button or a pinch on the joystick zoomed Safari in,
 * and the buttons at the screen edges slid out of view.
 * - touch-action: manipulation on <html> stops double-tap zoom (pan and scroll still work).
 * - Safari's gesturestart is cancelled so a pinch can't zoom in, unless the page is
 *   already zoomed, so the child can always pinch back out.
 * School and the parent pages are untouched (zoom stays available there).
 */
export default function NoGameZoom() {
  useEffect(() => {
    const root = document.documentElement;
    const before = root.style.touchAction;
    root.style.touchAction = "manipulation";
    const onGesture = (e: Event) => {
      const scale = window.visualViewport?.scale ?? 1;
      if (scale <= 1.01) e.preventDefault();
    };
    document.addEventListener("gesturestart", onGesture, { passive: false });
    return () => {
      root.style.touchAction = before;
      document.removeEventListener("gesturestart", onGesture);
    };
  }, []);
  return null;
}
