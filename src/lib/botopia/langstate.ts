// The game language as a tiny shared value (no imports, so voice.ts and world.ts can both read it).
// lang.ts sets it from the child's profile.
export type Lang = "en" | "th";
let current: Lang = "en";
export const getLang = (): Lang => current;
export const setLang = (l: Lang): void => {
  current = l;
};
