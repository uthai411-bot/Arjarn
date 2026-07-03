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
}

export function exportFamilyData(): void {
  const profilesRaw = window.localStorage.getItem(PROFILES_KEY);
  const profiles: Profile[] = profilesRaw ? JSON.parse(profilesRaw) : [];
  const transcriptsRaw = window.localStorage.getItem(TRANSCRIPTS_KEY);

  const activity: Record<string, unknown> = {};
  for (const profile of profiles) {
    const raw = window.localStorage.getItem(ACTIVITY_PREFIX + profile.id);
    if (raw) activity[profile.id] = JSON.parse(raw);
  }

  const payload: FamilyExport = {
    exportedAt: new Date().toISOString(),
    profiles,
    transcripts: transcriptsRaw ? JSON.parse(transcriptsRaw) : {},
    activity,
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
  });
}
