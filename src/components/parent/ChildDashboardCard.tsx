"use client";

import { useState } from "react";
import { Language, Profile } from "@/types";
import { careersData } from "@/lib/careers";
import { deriveTierKey } from "@/lib/tiers";
import { stageStatus, totalMissionsCompleted, totalStars } from "@/lib/progress";
import { currentStreak } from "@/lib/streaks";
import { getMinutesThisWeek } from "@/lib/activity";
import { getProfileSessions } from "@/lib/transcripts";
import { t, tx } from "@/lib/i18n";
import { getThumb } from "@/lib/board/thumbs";

interface ChildDashboardCardProps {
  profile: Profile;
  language: Language;
  onResetProgress: (profileId: string) => void;
}

export default function ChildDashboardCard({
  profile,
  language,
  onResetProgress,
}: ChildDashboardCardProps) {
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const career = careersData[profile.career];
  const tierKey = deriveTierKey(profile.age);
  const stages = career.tiers[tierKey].stages;
  const currentStageIndex = stages.findIndex(
    (stage, i) => stageStatus(profile, profile.career, stages, i) !== "completed"
  );
  const currentStage = stages[currentStageIndex === -1 ? stages.length - 1 : currentStageIndex];

  const sessions = getProfileSessions(profile.id).slice(-10).reverse();

  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <span
          className="flex h-14 w-14 items-center justify-center rounded-full text-3xl"
          style={{ backgroundColor: career.color + "22" }}
        >
          {profile.avatarEmoji}
        </span>
        <div>
          <p className="text-lg font-extrabold text-navy">{profile.name}</p>
          <p className="text-sm text-muted">
            {career.emoji} {language === "th" ? career.name_th : career.name_en}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label={t("minutesThisWeek", language)} value={getMinutesThisWeek(profile.id).toString()} />
        <Stat label={t("missionsCompleted", language)} value={totalMissionsCompleted(profile).toString()} />
        <Stat label={t("stars", language)} value={totalStars(profile).toString()} />
        <Stat label={t("streak", language)} value={`${currentStreak(profile)}🔥`} />
      </div>

      <div className="mt-4 rounded-xl bg-soft px-4 py-3">
        <p className="text-xs font-semibold text-muted">{t("currentStage", language)}</p>
        <p className="text-sm font-bold text-navy">
          {currentStage.emoji} {language === "th" ? currentStage.title_th : currentStage.title_en}
        </p>
      </div>

      <div className="mt-4">
        <p className="mb-2 text-sm font-bold text-navy">{t("recentTopics", language)}</p>
        {sessions.length === 0 ? (
          <p className="text-sm text-muted">{t("noTranscriptsYet", language)}</p>
        ) : (
          <div className="flex flex-col gap-2">
            {sessions.map((session) => (
              <div key={session.id} className="rounded-xl bg-soft">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedSessionId((cur) => (cur === session.id ? null : session.id))
                  }
                  className="flex w-full items-center justify-between px-3 py-2 text-left"
                >
                  <span className="text-sm font-semibold text-navy">{session.topic}</span>
                  <span className="text-xs text-muted">
                    {new Date(session.startedAt).toLocaleDateString()}
                  </span>
                </button>
                {expandedSessionId === session.id && (
                  <div className="flex flex-col gap-2 border-t border-white px-3 py-2">
                    {session.messages.map((message, i) => (
                      <div key={i}>
                        {message.board && <BoardThumb childId={profile.id} id={message.board} language={language} />}
                        <p
                          className={`whitespace-pre-wrap text-xs ${
                            message.role === "user" ? "font-semibold text-navy" : "text-muted"
                          }`}
                        >
                          {message.role === "user" ? "🧒 " : "🦉 "}
                          {message.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4">
        {confirmingReset ? (
          <div className="flex flex-col gap-2 rounded-xl bg-red-50 p-3 text-center">
            <p className="text-xs font-semibold text-red-600">{t("resetConfirm", language)}</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="flex-1 rounded-full bg-white px-3 py-2 text-xs font-bold text-navy"
              >
                {t("cancel", language)}
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetProgress(profile.id);
                  setConfirmingReset(false);
                }}
                className="flex-1 rounded-full bg-red-500 px-3 py-2 text-xs font-bold text-white"
              >
                {t("resetProfile", language)}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingReset(true)}
            className="text-xs font-semibold text-red-500 hover:underline"
          >
            {t("resetProfile", language)}
          </button>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-soft px-3 py-2 text-center">
      <p className="text-lg font-extrabold text-navy">{value}</p>
      <p className="text-[10px] font-semibold text-muted">{label}</p>
    </div>
  );
}

/** The working-board picture a child sent with a teacher check (older pictures are removed to save space). */
function BoardThumb({ childId, id, language }: { childId: string; id: string; language: Language }) {
  const src = getThumb(childId, id);
  if (!src) return <p className="text-[11px] italic text-muted">{tx(language, "(รูปกระดานถูกลบแล้วเพื่อประหยัดพื้นที่)", "(board picture removed to save space)")}</p>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={tx(language, "กระดานทดเลขที่ลูกส่งให้ครูตรวจ", "Working board sent to the teacher")} className="mb-1 max-h-48 rounded-lg border border-white bg-white" />
  );
}
