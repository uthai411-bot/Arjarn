import { Profile } from "@/types";

// Real-mode data always lives under these exact (unsuffixed) keys — see mode.ts.
const PROFILES_KEY = "ajarn.profiles";
const TRANSCRIPTS_KEY = "ajarn.transcripts";
const ACTIVITY_PREFIX = "ajarn.activity.";

interface FamilyExport {
  exportedAt: string;
  profiles: unknown;
  transcripts: unknown;
  activity: Record<string, unknown>;
  /** every other real-mode "ajarn.*" value (Botopia saves, game progress, settings, chat log), as
   *  stored, so moving to a new address (e.g. from the home computer to Cloudflare) keeps it all */
  extra?: Record<string, string>;
}

// not carried over: demo data, the mode switch and the parent PIN (set a new PIN on the new address)
const SKIP = new Set(["ajarn.mode", "ajarn.parentPinHash"]);
const carried = (k: string) => k.startsWith("ajarn.") && !k.endsWith(".demo") && !SKIP.has(k) && k !== PROFILES_KEY && k !== TRANSCRIPTS_KEY && !k.startsWith(ACTIVITY_PREFIX);

export function exportFamilyData(): void {
  const profilesRaw = window.localStorage.getItem(PROFILES_KEY);
  const profiles: Profile[] = profilesRaw ? JSON.parse(profilesRaw) : [];
  const transcriptsRaw = window.localStorage.getItem(TRANSCRIPTS_KEY);

  const activity: Record<string, unknown> = {};
  for (const profile of profiles) {
    const raw = window.localStorage.getItem(ACTIVITY_PREFIX + profile.id);
    if (raw) activity[profile.id] = JSON.parse(raw);
  }

  const extra: Record<string, string> = {};
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (k && carried(k)) extra[k] = window.localStorage.getItem(k) ?? "";
  }

  const payload: FamilyExport = {
    exportedAt: new Date().toISOString(),
    profiles,
    transcripts: transcriptsRaw ? JSON.parse(transcriptsRaw) : {},
    activity,
    extra,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `ajarn-family-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export function importFamilyData(file: File): Promise<void> {
  return file.text().then((text) => {
    const data = JSON.parse(text) as FamilyExport;
    if (!Array.isArray(data.profiles)) {
      throw new Error("invalid_family_export");
    }
    window.localStorage.setItem(PROFILES_KEY, JSON.stringify(data.profiles));
    window.localStorage.setItem(TRANSCRIPTS_KEY, JSON.stringify(data.transcripts ?? {}));
    for (const [profileId, minutes] of Object.entries(data.activity ?? {})) {
      window.localStorage.setItem(ACTIVITY_PREFIX + profileId, JSON.stringify(minutes));
    }
    for (const [k, v] of Object.entries(data.extra ?? {})) {
      if (carried(k) && typeof v === "string") window.localStorage.setItem(k, v);
    }
  });
}
