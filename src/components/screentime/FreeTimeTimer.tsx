"use client";

import { useEffect, useRef, useState } from "react";
import { Language } from "@/types";
import { recordUsedMinutes } from "@/lib/screentime";

interface Props {
  profileId: string;
  totalMinutes: number;
  language: Language;
  onExpired: () => void;
  onGoBack: () => void;
}

export default function FreeTimeTimer({
  profileId,
  totalMinutes,
  language,
  onExpired,
  onGoBack,
}: Props) {
  const totalSeconds = totalMinutes * 60;
  const [remaining, setRemaining] = useState(totalSeconds);
  const accumulatedRef = useRef(0); // seconds used since last save
  const saveIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Persist usage every 30s so a page refresh can't reset the timer
  useEffect(() => {
    saveIntervalRef.current = setInterval(() => {
      if (accumulatedRef.current > 0) {
        recordUsedMinutes(profileId, accumulatedRef.current / 60);
        accumulatedRef.current = 0;
      }
    }, 30_000);
    return () => {
      clearInterval(saveIntervalRef.current!);
      // Flush remaining on unmount
      if (accumulatedRef.current > 0) {
        recordUsedMinutes(profileId, accumulatedRef.current / 60);
      }
    };
  }, [profileId]);

  // Countdown tick
  useEffect(() => {
    const tick = setInterval(() => {
      setRemaining((prev) => {
        accumulatedRef.current += 1;
        if (prev <= 1) {
          clearInterval(tick);
          recordUsedMinutes(profileId, accumulatedRef.current / 60);
          accumulatedRef.current = 0;
          onExpired();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(tick);
  }, [profileId, onExpired]);

  const progress = 1 - remaining / totalSeconds;
  const m = Math.floor(remaining / 60);
  const s = remaining % 60;
  const timeStr = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;

  const R = 100;
  const circ = 2 * Math.PI * R;

  const urgency = remaining < 300; // < 5 minutes

  return (
    <div className="flex flex-col items-center gap-8 py-8">
      <div className="text-center">
        <p className="text-sm font-semibold text-muted">
          {language === "th" ? "เวลาอิสระที่เหลือ" : "Free time remaining"}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-navy">
          {language === "th" ? "🎮 สนุกได้เลย!" : "🎮 Enjoy your free time!"}
        </h1>
      </div>

      {/* Big circular timer */}
      <div className="relative">
        <svg width="240" height="240" viewBox="0 0 240 240">
          <circle cx="120" cy="120" r={R} fill="none" stroke="#e5e7eb" strokeWidth="14" />
          <circle
            cx="120"
            cy="120"
            r={R}
            fill="none"
            stroke={urgency ? "#ef4444" : "#5B4FCF"}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ * progress}
            transform="rotate(-90 120 120)"
            style={{ transition: "stroke-dashoffset 1s linear, stroke 0.5s" }}
          />
          <text
            x="120"
            y="112"
            textAnchor="middle"
            fontSize="38"
            fontWeight="800"
            fill={urgency ? "#ef4444" : "#1e293b"}
          >
            {timeStr}
          </text>
          <text x="120" y="140" textAnchor="middle" fontSize="14" fill="#64748b">
            {language === "th" ? "เหลืออยู่" : "remaining"}
          </text>
        </svg>
      </div>

      {urgency && (
        <p className="text-center text-sm font-bold text-red-500">
          {language === "th"
            ? "⚠️ ใกล้หมดเวลาแล้ว เตรียมหยุดเล่นได้เลย"
            : "⚠️ Almost done! Start wrapping up."}
        </p>
      )}

      <p className="text-center text-xs text-muted">
        {language === "th"
          ? "ไปเล่นได้เลย เวลาจะนับไปเรื่อยๆ"
          : "Go have fun — the timer keeps running in the background."}
      </p>

      <button
        type="button"
        onClick={onGoBack}
        className="rounded-full bg-soft px-6 py-3 text-sm font-bold text-navy"
      >
        {language === "th" ? "← กลับไปหน้ากิจกรรม" : "← Back to activities"}
      </button>
    </div>
  );
}
