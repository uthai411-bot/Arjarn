"use client";

import { useState } from "react";
import { Language, Profile } from "@/types";
import { t } from "@/lib/i18n";
import { listCareers } from "@/lib/careers";

const AVATAR_CHOICES = ["🦁", "🦊", "🐼", "🐯", "🐸", "🐵", "🦄", "🐧", "🐨", "🦉", "🐢", "🦋"];

interface ProfileEditModalProps {
  profile: Profile;
  isNew: boolean;
  onSave: (profile: Profile) => void;
  onRemove: (id: string) => void;
  onClose: () => void;
}

export default function ProfileEditModal({
  profile,
  isNew,
  onSave,
  onRemove,
  onClose,
}: ProfileEditModalProps) {
  const [draft, setDraft] = useState<Profile>(profile);
  const lang = draft.language;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex justify-center">
          <div
            className="flex h-20 w-20 items-center justify-center rounded-full text-4xl"
            style={{ backgroundColor: "#EEF1F8" }}
          >
            {draft.avatarEmoji}
          </div>
        </div>

        <label className="mb-1 block text-sm font-semibold text-muted">
          {t("name", lang)}
        </label>
        <input
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          className="mb-4 w-full rounded-xl border border-soft bg-soft px-4 py-3 text-lg outline-none focus:border-purple"
        />

        <label className="mb-1 block text-sm font-semibold text-muted">
          {t("avatar", lang)}
        </label>
        <div className="mb-4 grid grid-cols-6 gap-2">
          {AVATAR_CHOICES.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => setDraft({ ...draft, avatarEmoji: emoji })}
              className={`flex h-11 w-11 items-center justify-center rounded-xl text-2xl transition ${
                draft.avatarEmoji === emoji ? "bg-purple/20 ring-2 ring-purple" : "bg-soft"
              }`}
            >
              {emoji}
            </button>
          ))}
        </div>

        <label className="mb-1 block text-sm font-semibold text-muted">
          {t("age", lang)}: {draft.age}
        </label>
        <input
          type="range"
          min={4}
          max={22}
          value={draft.age}
          onChange={(e) => setDraft({ ...draft, age: Number(e.target.value) })}
          className="mb-4 w-full accent-purple"
        />

        <label className="mb-1 block text-sm font-semibold text-muted">
          {t("career", lang)}
        </label>
        <div className="mb-1 grid grid-cols-2 gap-2">
          {listCareers().map((career) => (
            <button
              key={career.id}
              type="button"
              onClick={() => setDraft({ ...draft, career: career.id })}
              className={`rounded-xl px-4 py-3 text-sm font-bold transition ${
                draft.career === career.id
                  ? "bg-purple text-white"
                  : "bg-soft text-navy"
              }`}
            >
              {career.emoji} {lang === "th" ? career.name_th : career.name_en}
            </button>
          ))}
        </div>
        <p className="mb-4 text-xs text-muted">{t("careerHint", lang)}</p>

        <label className="mb-1 block text-sm font-semibold text-muted">
          {t("language", lang)}
        </label>
        <div className="mb-6 grid grid-cols-2 gap-2">
          {(["th", "en"] as Language[]).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setDraft({ ...draft, language: l })}
              className={`rounded-xl px-4 py-3 text-sm font-bold transition ${
                draft.language === l ? "bg-purple text-white" : "bg-soft text-navy"
              }`}
            >
              {l === "th" ? "ไทย" : "English"}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl bg-soft px-4 py-3 font-bold text-navy"
          >
            {t("cancel", lang)}
          </button>
          <button
            type="button"
            onClick={() => onSave(draft)}
            className="flex-1 rounded-xl bg-purple px-4 py-3 font-bold text-white"
          >
            {t("save", lang)}
          </button>
        </div>
        {!isNew && (
          <button
            type="button"
            onClick={() => onRemove(draft.id)}
            className="mt-3 w-full rounded-xl px-4 py-2 text-sm font-semibold text-[#EF6461]"
          >
            {t("removeProfile", lang)}
          </button>
        )}
      </div>
    </div>
  );
}
