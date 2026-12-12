"use client";

import { useState } from "react";
import { Language, Prerequisite, Profile, ScreenTimeSettings } from "@/types";
import { defaultScreenTimeSettings, saveScreenTimeSettings } from "@/lib/screentime";
import { t } from "@/lib/i18n";
import PrerequisiteEditor from "./PrerequisiteEditor";

interface Props {
  profile: Profile;
  language: Language;
  onChange: (updated: Profile) => void;
}

export default function ScreenTimeSettingsCard({ profile, language, onChange }: Props) {
  const initial = profile.screenTime ?? defaultScreenTimeSettings();
  const [settings, setSettings] = useState<ScreenTimeSettings>(initial);
  const [showEditor, setShowEditor] = useState(false);
  const [saved, setSaved] = useState(false);

  const update = (patch: Partial<ScreenTimeSettings>) => {
    setSettings((s) => ({ ...s, ...patch }));
    setSaved(false);
  };

  const save = () => {
    saveScreenTimeSettings(profile.id, settings);
    onChange({ ...profile, screenTime: settings });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const addPrereq = (p: Prerequisite) => {
    update({ prerequisites: [...settings.prerequisites, p] });
    setShowEditor(false);
  };

  const removePrereq = (id: string) => {
    update({ prerequisites: settings.prerequisites.filter((p) => p.id !== id) });
  };

  return (
    <div className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="font-extrabold text-navy">
          ⏰ {t("screenTimeControl", language)} — {profile.avatarEmoji} {profile.name}
        </h3>
        {/* Toggle switch */}
        <button
          type="button"
          role="switch"
          aria-checked={settings.enabled}
          onClick={() => update({ enabled: !settings.enabled })}
          className={`relative h-8 w-14 shrink-0 rounded-full transition ${
            settings.enabled ? "bg-purple" : "bg-gray-300"
          }`}
        >
          <span
            className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${
              settings.enabled ? "left-7" : "left-1"
            }`}
          />
        </button>
      </div>

      {settings.enabled && (
        <>
          {/* Daily free minutes */}
          <div className="flex items-center gap-3 rounded-2xl bg-soft p-3">
            <span className="text-sm font-semibold text-navy flex-1">
              {t("dailyFreeMinutes", language)}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => update({ dailyFreeMinutes: Math.max(5, settings.dailyFreeMinutes - 5) })}
                className="h-8 w-8 rounded-full bg-white font-bold text-navy shadow-sm"
              >
                −
              </button>
              <span className="w-14 text-center font-extrabold text-purple">
                {settings.dailyFreeMinutes} {t("minutesShort", language)}
              </span>
              <button
                type="button"
                onClick={() => update({ dailyFreeMinutes: Math.min(480, settings.dailyFreeMinutes + 5) })}
                className="h-8 w-8 rounded-full bg-white font-bold text-navy shadow-sm"
              >
                +
              </button>
            </div>
          </div>

          {/* Prerequisites list */}
          <div>
            <p className="mb-2 text-sm font-bold text-navy">
              {t("prerequisites", language)}
            </p>
            <div className="flex flex-col gap-2">
              {settings.prerequisites.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 rounded-xl bg-soft px-4 py-3"
                >
                  <span className="text-xl">{p.emoji}</span>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-navy">{p.label}</p>
                    <p className="text-xs text-muted">
                      {p.type === "ajarn_mission"
                        ? `${p.requiredCount ?? 1} ${language === "th" ? "ภารกิจ Botopia" : "Botopia mission(s)"}`
                        : `${p.durationMinutes ?? 10} ${t("minutesShort", language)}${p.appName ? ` · ${p.appName}` : ""}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removePrereq(p.id)}
                    className="text-xs text-red-400 font-semibold"
                  >
                    {t("removeActivity", language)}
                  </button>
                </div>
              ))}
            </div>

            {!showEditor && (
              <button
                type="button"
                onClick={() => setShowEditor(true)}
                className="mt-3 rounded-full bg-soft px-4 py-2 text-sm font-bold text-purple"
              >
                {t("addActivity", language)}
              </button>
            )}

            {showEditor && (
              <PrerequisiteEditor
                language={language}
                onAdd={addPrereq}
                onCancel={() => setShowEditor(false)}
              />
            )}
          </div>

          {/* Save button */}
          <button
            type="button"
            onClick={save}
            className={`rounded-full py-3 text-sm font-bold transition ${
              saved ? "bg-green-500 text-white" : "bg-purple text-white"
            }`}
          >
            {saved
              ? language === "th"
                ? "✅ บันทึกแล้ว!"
                : "✅ Saved!"
              : t("save", language)}
          </button>
        </>
      )}

      {!settings.enabled && (
        <p className="text-sm text-muted">
          {language === "th"
            ? "เปิดสวิตช์เพื่อตั้งค่าการควบคุมเวลาของลูก"
            : "Toggle on to configure screen time for this child."}
        </p>
      )}
    </div>
  );
}
