"use client";

import { useState } from "react";
import { Language, Prerequisite, PrerequisiteType } from "@/types";
import { t } from "@/lib/i18n";

const EMOJI_OPTIONS = ["📚", "🎨", "🏃", "🎵", "💻", "📖", "✏️", "🔬", "🎯", "🌱"];

interface Props {
  language: Language;
  onAdd: (p: Prerequisite) => void;
  onCancel: () => void;
}

export default function PrerequisiteEditor({ language, onAdd, onCancel }: Props) {
  const [type, setType] = useState<PrerequisiteType>("timed_activity");
  const [label, setLabel] = useState("");
  const [emoji, setEmoji] = useState("📚");
  const [requiredCount, setRequiredCount] = useState(1);
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [appName, setAppName] = useState("");
  const [appUrl, setAppUrl] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    const prereq: Prerequisite = {
      id: `prereq-${Date.now()}`,
      type,
      label: label.trim(),
      emoji,
      ...(type === "ajarn_mission" ? { requiredCount } : {}),
      ...(type === "timed_activity"
        ? {
            durationMinutes,
            ...(appName.trim() ? { appName: appName.trim() } : {}),
            ...(appUrl.trim() ? { appUrl: appUrl.trim() } : {}),
          }
        : {}),
    };
    onAdd(prereq);
  };

  return (
    <form
      onSubmit={submit}
      className="mt-3 flex flex-col gap-3 rounded-2xl border border-purple/20 bg-white p-4"
    >
      <p className="font-bold text-navy">{t("addActivity", language)}</p>

      {/* Type selector */}
      <div className="flex gap-2">
        {(["ajarn_mission", "timed_activity"] as PrerequisiteType[]).map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => setType(opt)}
            className={`flex-1 rounded-full py-2 text-xs font-bold transition ${
              type === opt ? "bg-purple text-white" : "bg-soft text-navy"
            }`}
          >
            {opt === "ajarn_mission"
              ? language === "th"
                ? "🎓 ภารกิจ Botopia"
                : "🎓 Botopia Mission"
              : language === "th"
              ? "⏱ กิจกรรมจับเวลา"
              : "⏱ Timed Activity"}
          </button>
        ))}
      </div>

      {/* Emoji picker */}
      <div>
        <p className="mb-1 text-xs font-semibold text-muted">{t("activityEmoji", language)}</p>
        <div className="flex flex-wrap gap-2">
          {EMOJI_OPTIONS.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => setEmoji(e)}
              className={`h-9 w-9 rounded-full text-lg ${
                emoji === e ? "ring-2 ring-purple ring-offset-1" : "bg-soft"
              }`}
            >
              {e}
            </button>
          ))}
        </div>
      </div>

      {/* Label */}
      <input
        type="text"
        placeholder={language === "th" ? "เช่น เรียน Khan Academy 20 นาที" : "e.g. Study Khan Academy 20 min"}
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        required
        className="rounded-xl border border-gray-200 px-3 py-2 text-sm"
      />

      {/* Type-specific fields */}
      {type === "ajarn_mission" && (
        <div className="flex items-center gap-3">
          <label className="text-sm font-semibold text-navy">
            {t("requiredCount", language)}
          </label>
          <input
            type="number"
            min={1}
            max={10}
            value={requiredCount}
            onChange={(e) => setRequiredCount(Number(e.target.value))}
            className="w-16 rounded-xl border border-gray-200 px-2 py-1 text-center text-sm"
          />
        </div>
      )}

      {type === "timed_activity" && (
        <>
          <div className="flex items-center gap-3">
            <label className="text-sm font-semibold text-navy">
              {t("durationMinutes", language)}
            </label>
            <input
              type="number"
              min={1}
              max={120}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="w-16 rounded-xl border border-gray-200 px-2 py-1 text-center text-sm"
            />
            <span className="text-sm text-muted">{t("minutesShort", language)}</span>
          </div>
          <input
            type="text"
            placeholder={t("prereqAppName", language)}
            value={appName}
            onChange={(e) => setAppName(e.target.value)}
            className="rounded-xl border border-gray-200 px-3 py-2 text-sm"
          />
          <input
            type="url"
            placeholder={t("prereqAppUrl", language)}
            value={appUrl}
            onChange={(e) => setAppUrl(e.target.value)}
            className="rounded-xl border border-gray-200 px-3 py-2 text-sm"
          />
        </>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          className="flex-1 rounded-full bg-purple py-2 text-sm font-bold text-white"
        >
          {t("save", language)}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-full bg-soft py-2 text-sm font-bold text-navy"
        >
          {t("cancel", language)}
        </button>
      </div>
    </form>
  );
}
