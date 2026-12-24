"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Profile } from "@/types";
import { loadProfiles, saveProfiles, setActiveProfileId } from "@/lib/storage";
import { t } from "@/lib/i18n";
import ProfileCard from "@/components/ProfileCard";
import ProfileEditModal from "@/components/ProfileEditModal";
import AccountEntry from "@/components/account/AccountEntry";
import { getMode, setMode, type AppMode } from "@/lib/mode";

const MAX_PROFILES = 6;

function blankProfile(): Profile {
  return {
    id: `profile-${Date.now()}`,
    name: "",
    avatarEmoji: "🦁",
    age: 7,
    career: "doctor",
    language: "th",
    progress: {},
    createdAt: new Date().toISOString(),
  };
}

export default function Home() {
  const router = useRouter();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [editMode, setEditMode] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [isNewProfile, setIsNewProfile] = useState(false);
  // real mode: cloud accounts (sign in / create a family); demo mode: the local sample profiles below
  const [mode, setModeState] = useState<AppMode | null>(null);

  useEffect(() => {
    // localStorage isn't available during SSR, so profiles must load post-mount.
    const m = getMode();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setModeState(m);
    if (m === "guest") window.location.replace("/english");
    if (m === "demo") setProfiles(loadProfiles());
  }, []);

  const uiLang = "th";

  const handleSelect = (profile: Profile) => {
    setActiveProfileId(profile.id);
    router.push("/journey");
  };

  const handleEditRequest = (profile: Profile) => {
    setEditingProfile(profile);
    setIsNewProfile(false);
  };

  const handleAddProfile = () => {
    setEditingProfile(blankProfile());
    setIsNewProfile(true);
  };

  const handleSave = (profile: Profile) => {
    const exists = profiles.some((p) => p.id === profile.id);
    const next = exists
      ? profiles.map((p) => (p.id === profile.id ? profile : p))
      : [...profiles, profile];
    setProfiles(next);
    saveProfiles(next);
    setEditingProfile(null);
  };

  const handleRemove = (id: string) => {
    const next = profiles.filter((p) => p.id !== id);
    setProfiles(next);
    saveProfiles(next);
    setEditingProfile(null);
  };

  if (mode === null) return <div className="min-h-screen bg-background" />;
  if (mode === "real") return <AccountEntry />;

  return (
    <div className="flex min-h-screen flex-col items-center bg-background px-4 py-10 sm:py-16">
      <h1 className="mb-1 text-3xl font-extrabold text-navy sm:text-4xl">Botopia</h1>
      <p className="mb-8 text-lg font-semibold text-muted sm:text-xl">
        {t("whoIsLearning", uiLang)}
      </p>

      <div className="grid w-full max-w-3xl grid-cols-2 place-items-center gap-4 sm:grid-cols-3 sm:gap-6">
        {profiles.map((profile) => (
          <ProfileCard
            key={profile.id}
            profile={profile}
            editMode={editMode}
            onSelect={() => handleSelect(profile)}
            onEdit={() => handleEditRequest(profile)}
            onLongPress={() => setEditMode(true)}
          />
        ))}

        {profiles.length < MAX_PROFILES && (
          <button
            type="button"
            onClick={handleAddProfile}
            className="flex min-h-[200px] w-full flex-col items-center justify-center gap-2 rounded-3xl border-4 border-dashed border-soft text-muted transition hover:border-purple hover:text-purple"
            style={{ minWidth: 160 }}
          >
            <span className="text-4xl">➕</span>
            <span className="text-sm font-bold">{t("addProfile", uiLang)}</span>
          </button>
        )}
      </div>

      <div className="mt-10 flex flex-col items-center gap-2">
        {editMode ? (
          <button
            type="button"
            onClick={() => setEditMode(false)}
            className="rounded-full bg-purple px-6 py-3 font-bold text-white shadow-md"
          >
            {t("done", uiLang)}
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setEditMode(true)}
              className="rounded-full bg-soft px-6 py-3 font-bold text-navy"
            >
              {t("editProfiles", uiLang)}
            </button>
            <p className="text-xs text-muted">{t("longPressHint", uiLang)}</p>
            <button
              type="button"
              onClick={() => {
                setMode("real");
                window.location.replace("/");
              }}
              className="mt-4 rounded-full px-4 py-2 text-sm font-bold text-purple underline"
            >
              {uiLang === "th" ? "ออกจากโหมดสาธิต (เข้าสู่ระบบ)" : "Leave demo mode (sign in)"}
            </button>
          </>
        )}
      </div>

      {editingProfile && (
        <ProfileEditModal
          profile={editingProfile}
          isNew={isNewProfile}
          onSave={handleSave}
          onRemove={handleRemove}
          onClose={() => setEditingProfile(null)}
        />
      )}
    </div>
  );
}
