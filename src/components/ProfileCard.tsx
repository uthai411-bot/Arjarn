"use client";

import { Profile } from "@/types";
import { deriveTierKey, TIER_LABEL } from "@/lib/tiers";
import { t } from "@/lib/i18n";
import { getCareer } from "@/lib/careers";
import { useLongPress } from "@/hooks/useLongPress";

interface ProfileCardProps {
  profile: Profile;
  editMode: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onLongPress: () => void;
}

export default function ProfileCard({
  profile,
  editMode,
  onSelect,
  onEdit,
  onLongPress,
}: ProfileCardProps) {
  const { wasLongPress, ...longPressHandlers } = useLongPress(onLongPress);
  const tierKey = deriveTierKey(profile.age);
  const career = getCareer(profile.career);
  const color = career?.color ?? "#4A5568";
  const careerEmoji = career?.emoji ?? "⭐";
  const careerName = career ? (profile.language === "th" ? career.name_th : career.name_en) : profile.career;

  const handleClick = () => {
    if (wasLongPress()) return;
    if (editMode) {
      onEdit();
    } else {
      onSelect();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      {...longPressHandlers}
      className="group relative flex flex-col items-center gap-3 rounded-3xl p-5 shadow-md transition-transform hover:-translate-y-1 hover:shadow-xl focus-visible:outline-4 focus-visible:outline-purple/50 active:scale-95"
      style={{ backgroundColor: color + "1A", minWidth: 160, minHeight: 200 }}
    >
      {editMode && (
        <span className="absolute -right-2 -top-2 flex h-10 w-10 items-center justify-center rounded-full bg-purple text-xl text-white shadow-lg">
          ✏️
        </span>
      )}
      <div
        className="flex h-24 w-24 items-center justify-center rounded-full text-5xl shadow-inner"
        style={{ backgroundColor: color + "33" }}
      >
        {profile.avatarEmoji}
      </div>
      <div className="text-center">
        <p className="text-xl font-bold text-navy">{profile.name}</p>
        <p className="text-sm text-muted">
          {t("age", profile.language)} {profile.age} · {TIER_LABEL[tierKey][profile.language]}
        </p>
      </div>
      <div
        className="flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold text-white"
        style={{ backgroundColor: color }}
      >
        <span>{careerEmoji}</span>
        <span>{careerName}</span>
      </div>
    </button>
  );
}
