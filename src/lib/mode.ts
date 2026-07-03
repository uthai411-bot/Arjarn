const MODE_KEY = "ajarn.mode";

export type AppMode = "real" | "demo";

export function getMode(): AppMode {
  if (typeof window === "undefined") return "real";
  return window.localStorage.getItem(MODE_KEY) === "demo" ? "demo" : "real";
}

export function setMode(mode: AppMode): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(MODE_KEY, mode);
}

/** Every family-data key is suffixed in demo mode, so demo data never touches real data. */
export function storageKey(base: string): string {
  return getMode() === "demo" ? `${base}.demo` : base;
}
