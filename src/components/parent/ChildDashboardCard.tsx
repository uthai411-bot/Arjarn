"use client";

import { useState } from "react";
import { Language, Profile } from "@/types";
import { careersData } from "@/lib/careers";
import { deriveTierKey } from "@/lib/tiers";
import { stageStatus, totalMissionsCompleted, totalStars } from "@/lib/progress";
import { getMinutesThisWeek } from "@/lib/activity";
import { getProfileSessions } from "@/lib/transcripts";
import { t, tx } from "@/lib/i18n";
import { getThumb } from "@/lib/board/thumbs";

/** The career missions (Doctor, IT Engineer, Scientist ...): one card in the Games tab. */
export function JourneyCard({ profile, language }: { profile: Profile; language: Language }) {
  const career = careersData[profile.career];
  const tierKey = deriveTierKey(profile.age);
  const stages = career.tiers[tierKey].stages;
  const currentStageIndex = stages.findIndex((stage, i) => stageStatus(profile, profile.career, stages, i) !== "completed");
  const currentStage = stages[currentStageIndex === -1 ? stages.length - 1 : currentStageIndex];
  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm">
      <p className="font-extrabold text-navy">
        {career.emoji} {tx(language, `เส้นทางอาชีพ: ${career.name_th}`, `Career Journey: ${career.name_en}`)}
      </p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label={t("minutesThisWeek", language)} value={getMinutesThisWeek(profile.id).toString()} />
        <Stat label={t("missionsCompleted", language)} value={totalMissionsCompleted(profile).toString()} />
        <Stat label={t("stars", language)} value={totalStars(profile).toString()} />
      </div>
      <p className="mt-3 text-sm text-navy">
        {t("currentStage", language)}: <b>{currentStage.emoji} {language === "th" ? currentStage.title_th : currentStage.title_en}</b>
      </p>
    </div>
  );
}

/** Every chat with an AI teacher, newest first. */
export function ChatHistory({ profile, language }: { profile: Profile; language: Language }) {
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
  const [shown, setShown] = useState(10);
  // opening a chat without writing anything leaves an empty one: not worth a line here
  const all = getProfileSessions(profile.id)
    .filter((s) => s.messages.length > 0)
    .reverse();
  const sessions = all.slice(0, shown);
  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm">
      <h3 className="text-lg font-extrabold text-navy">{tx(language, `${profile.name} ถามครู AI เรื่องอะไรบ้าง`, `What ${profile.name} asked the AI teachers`)}</h3>
      <p className="mb-3 text-sm text-muted">{tx(language, "แตะเพื่ออ่านบทสนทนาทั้งหมด", "Tap one to read the whole chat.")}</p>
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
                  className="flex min-h-12 w-full items-center justify-between gap-3 px-3 py-2 text-left"
                >
                  <span className="text-sm font-semibold text-navy">{session.topic}</span>
                  <span className="text-xs text-muted">
                    {new Date(session.startedAt).toLocaleDateString(language === "th" ? "th-TH" : "en-GB", { day: "numeric", month: "short" })}
                  </span>
                </button>
                {expandedSessionId === session.id && (
                  <div className="flex flex-col gap-2 border-t border-white px-3 py-2">
                    {session.messages.map((message, i) => (
                      <div key={i}>
                        {message.board && <BoardThumb childId={profile.id} id={message.board} language={language} />}
                        <p
                          className={`whitespace-pre-wrap text-sm ${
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
      {all.length > shown && (
        <button type="button" onClick={() => setShown(shown + 20)} className="mt-3 min-h-11 rounded-xl bg-soft px-4 text-sm font-bold text-navy">
          {tx(language, `ดูเพิ่ม (เหลือ ${all.length - shown})`, `Show more (${all.length - shown} left)`)}
        </button>
      )}
    </div>
  );
}

/** Clears the career missions of one child, after a second tap. */
export function ResetProgress({ profileId, language, onResetProgress }: { profileId: string; language: Language; onResetProgress: (profileId: string) => void }) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  return (
    <div>
      <p className="mb-2 text-sm text-muted">{tx(language, "ลบเฉพาะภารกิจในเส้นทางอาชีพ คะแนนในโรงเรียนและเกมไม่หาย", "Only the Career Journey missions are deleted. School scores and the game stay.")}</p>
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
                  onResetProgress(profileId);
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
            className="min-h-11 rounded-xl bg-[#fff0f0] px-4 text-sm font-bold text-[#c0262a]"
          >
            {t("resetProfile", language)}
          </button>
        )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-soft px-3 py-2 text-center">
      <p className="text-lg font-extrabold text-navy">{value}</p>
      <p className="text-xs font-semibold text-muted">{label}</p>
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
