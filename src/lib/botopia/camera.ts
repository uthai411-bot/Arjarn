// Botopia camera views, like the camera button in a racing game: the child picks how they want to
// see the world. Saved on this device; the engine and the top-bar button both listen here.

export type CamMode = "follow" | "close" | "far" | "top" | "free";

export const CAM_MODES: Array<{ id: CamMode; icon: string; name: string; hint: string }> = [
  { id: "follow", icon: "🎥", name: "Follow", hint: "The camera follows behind you" },
  { id: "close", icon: "👀", name: "Close", hint: "Right over your shoulder" },
  { id: "far", icon: "🔭", name: "Far", hint: "See the whole place" },
  { id: "top", icon: "🛰️", name: "Top", hint: "Bird's eye: great for counting squares" },
  { id: "free", icon: "✋", name: "Free", hint: "Drag to look anywhere; it stays put" },
];

const KEY = "ajarn.botopia.cam";
let mode: CamMode | null = null;
const listeners = new Set<() => void>();

export function getCamMode(): CamMode {
  if (mode === null) {
    let v: string | null = null;
    try {
      v = typeof window === "undefined" ? null : window.localStorage.getItem(KEY);
    } catch {
      // private mode
    }
    mode = CAM_MODES.some((m) => m.id === v) ? (v as CamMode) : "follow";
  }
  return mode;
}

export function setCamMode(m: CamMode): void {
  mode = m;
  try {
    window.localStorage.setItem(KEY, m);
  } catch {
    // private mode: still works for this visit
  }
  listeners.forEach((f) => f());
}

/** The next view in the list (the camera button and the V key). */
export function nextCamMode(): CamMode {
  const i = CAM_MODES.findIndex((m) => m.id === getCamMode());
  const m = CAM_MODES[(i + 1) % CAM_MODES.length].id;
  setCamMode(m);
  return m;
}

export function onCamMode(f: () => void): () => void {
  listeners.add(f);
  return () => listeners.delete(f);
}
