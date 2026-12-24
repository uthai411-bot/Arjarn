// "Open every level" switch (Botopia School): off unless a parent turns it on for this child.
// When on, no level inside a course asks for an earlier level first (game.levelOpen). Parent-only, like the other switches.
import { getMode } from "@/lib/mode";
import { loadProfiles, saveProfile } from "@/lib/storage";
import { schedule as syncSoon } from "@/lib/account/sync";
import type { Profile } from "@/types";

export const levelsOpenAll = (p: Profile | null | undefined) => p?.openLevels === true;

/** Parent area only. */
export function setLevelsOpenAll(profileId: string, on: boolean) {
  const p = loadProfiles().find((x) => x.id === profileId);
  if (!p) return;
  const next: Profile = { ...p };
  if (on) next.openLevels = true;
  else delete next.openLevels;
  saveProfile(next);
  if (getMode() === "real") syncSoon(300);
}
