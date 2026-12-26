"use client";

// Everything about one child, in five tabs: overview, subjects, games, chats with the teachers, settings.
// Reports and settings never share a tab. Used by the cloud parent area and the demo parent page.
import { useState, type ReactNode } from "react";
import { tx } from "@/lib/i18n";
import type { Language, Profile } from "@/types";
import BotopiaParentCard from "./BotopiaParentCard";
import { ChatHistory, JourneyCard, ResetProgress } from "./ChildDashboardCard";
import ChildOverview from "./ChildOverview";
import JobsParentCard from "./JobsParentCard";
import LearningReportCard from "./LearningReportCard";
import PrepResultsCard from "./PrepResultsCard";
import ScheduleCard from "./ScheduleCard";
import SchoolParentCard from "./SchoolParentCard";
import { Fold } from "./parts";

type Tab = "overview" | "school" | "games" | "chat" | "settings";

export default function ChildPanel({
  profile: p,
  language: lang,
  onChange,
  onResetProgress,
  account,
}: {
  profile: Profile;
  language: Language;
  /** A setting of this child was saved (the new profile when the card knows it). */
  onChange: (p?: Profile) => void;
  onResetProgress: (id: string) => void;
  /** Sign-in name, password, device: only for cloud accounts. */
  account?: ReactNode;
}) {
  const [tab, setTab] = useState<Tab>("overview");
  const [course, setCourse] = useState<string | null>(null);
  const tabs: [Tab, string, string][] = [
    ["overview", "📊", tx(lang, "ภาพรวม", "Overview")],
    ["school", "📚", tx(lang, "วิชาเรียน", "Subjects")],
    ["games", "🎮", tx(lang, "เกม", "Games")],
    ["chat", "💬", tx(lang, "แชตครู", "Chats")],
    ["settings", "⚙️", tx(lang, "ตั้งค่า", "Settings")],
  ];
  return (
    <div className="flex flex-col gap-3">
      <div role="tablist" aria-label={tx(lang, `ข้อมูลของ ${p.name}`, `About ${p.name}`)} className="grid grid-cols-5 gap-1 rounded-2xl bg-white p-1 shadow-sm">
        {tabs.map(([id, icon, label]) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={tab === id}
            onClick={() => {
              setCourse(null);
              setTab(id);
            }}
            className={`flex min-h-14 flex-col items-center justify-center rounded-xl text-xs font-bold sm:text-sm ${tab === id ? "bg-purple text-white" : "text-navy"}`}
          >
            <span aria-hidden className="text-lg">
              {icon}
            </span>
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <ChildOverview
          profile={p}
          language={lang}
          onChange={onChange}
          onCourse={(id) => {
            setCourse(id ?? null);
            setTab("school");
          }}
        />
      )}
      {tab === "school" && (
        <>
          <LearningReportCard profileId={p.id} name={p.name} language={lang} first={course} />
          <PrepResultsCard profileId={p.id} name={p.name} language={lang} />
        </>
      )}
      {tab === "games" && (
        <>
          <BotopiaParentCard part="report" profileId={p.id} name={p.name} language={lang} />
          <JourneyCard profile={p} language={lang} />
          <JobsParentCard profileId={p.id} language={lang} name={p.name} career={p.career} onCareerSet={() => onChange()} />
        </>
      )}
      {tab === "chat" && <ChatHistory profile={p} language={lang} />}
      {tab === "settings" && (
        <>
          <Fold title={`📚 ${tx(lang, "บทเรียน", "Lessons")}`} hint={tx(lang, "ชั้นเริ่มต้น วิดีโอ วิชา AI ไมค์", "Starting grade, videos, AI subject, microphone")}>
            <SchoolParentCard profileId={p.id} name={p.name} age={p.age} language={lang} />
          </Fold>
          <Fold title={`☕ ${tx(lang, "เกม รางวัล และเวลาพัก", "Game, rewards and breaks")}`} hint={tx(lang, "ชั้นในเกม รางวัล เตือนให้พัก", "Game grade, rewards, break reminder")}>
            <BotopiaParentCard part="settings" profileId={p.id} name={p.name} language={lang} />
          </Fold>
          <Fold title={`⏰ ${tx(lang, "ตารางเล่น-เรียน", "Family Schedule")}`} hint={tx(lang, "สลับเวลาเล่นกับเรียน เวลานอน", "Play and learning time, bedtime")}>
            <ScheduleCard profile={p} language={lang} onChange={onChange} />
          </Fold>
          {account}
          <Fold title={`🗑️ ${tx(lang, "เริ่มเส้นทางอาชีพใหม่", "Restart the Career Journey")}`} hint={tx(lang, "ลบความคืบหน้าของภารกิจ", "Deletes the mission progress")}>
            <ResetProgress profileId={p.id} language={lang} onResetProgress={onResetProgress} />
          </Fold>
        </>
      )}
    </div>
  );
}
