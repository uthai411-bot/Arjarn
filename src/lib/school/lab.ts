// Prompt Lab (Botopia School, AI subject): the child writes a short prompt, a real model answers, they improve it.
// Which levels have a lab is listed here (content-as-config); the server checks against the same list.
// Switch: on unless a parent turned it off for this child (parent-only, like the AI subject switch).
import { getMode } from "@/lib/mode";
import { loadProfiles, saveProfile } from "@/lib/storage";
import { schedule as syncSoon } from "@/lib/account/sync";
import type { Profile } from "@/types";
import type { LabDef } from "./lab-core";

export * from "./lab-core";

export const labAllowed = (p: Profile | null | undefined) => p?.promptLab !== false;

/** Parent area only. */
export function setLabAllowed(profileId: string, on: boolean) {
  const p = loadProfiles().find((x) => x.id === profileId);
  if (!p) return;
  const next: Profile = { ...p };
  if (on) delete next.promptLab;
  else next.promptLab = false;
  saveProfile(next);
  if (getMode() === "real") syncSoon(300);
}

