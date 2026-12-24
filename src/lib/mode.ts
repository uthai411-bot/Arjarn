const MODE_KEY = "ajarn.mode";

/**
 * real  = cloud accounts (a family signs in).
 * demo  = the parent's local sample profiles, never synced.
 * guest = the free English ladder without any sign-up: one local learner, progress only in this
 *         browser's localStorage (keys end in ".guest"), never synced, and the server refuses every
 *         /api call without a family session (src/lib/account/gate.ts), so a guest can never reach
 *         the AI tutor, the quiz generator or the paid voice.
 */
export type AppMode = "real" | "demo" | "guest";

export function getMode(): AppMode {
  if (typeof window === "undefined") return "real";
  const v = window.localStorage.getItem(MODE_KEY);
  return v === "demo" || v === "guest" ? v : "real";
}

export function setMode(mode: AppMode): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(MODE_KEY, mode);
}

/** Demo and guest data live in local storage only: no cloud account, no sync, no server calls. */
export const isLocalMode = (): boolean => getMode() !== "real";

/** Every family-data key is suffixed in demo and guest mode, so that data never touches real data. */
export function storageKey(base: string): string {
  const m = getMode();
  return m === "real" ? base : `${base}.${m}`;
}
