"use client";

import { useEffect, useRef, useState } from "react";
import { Language } from "@/types";

interface Props {
  durationMinutes: number;
  label: string;
  emoji: string;
  appName?: string;
  appUrl?: string;
  language: Language;
  onComplete: () => void;
}

export default function ActivityTimer({
  durationMinutes,
  label,
  emoji,
  appName,
  appUrl,
  language,
  onComplete,
}: Props) {
  const totalSeconds = durationMinutes * 60;
  const [remaining, setRemaining] = useState(totalSeconds);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          setRunning(false);
          onComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current!);
  }, [running, onComplete]);

  const progress = 1 - remaining / totalSeconds;
  const m = Math.floor(remaining / 60);
  const s = remaining % 60;
  const timeStr = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;

  const radius = 28;
  const circ = 2 * Math.PI * radius;

  return (
    <div className="flex items-center gap-4 rounded-2xl bg-soft p-4">
      {/* Mini circular progress */}
      <div className="relative shrink-0">
        <svg width="72" height="72" viewBox="0 0 72 72">
          <circle cx="36" cy="36" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="6" />
          <circle
            cx="36"
            cy="36"
            r={radius}
            fill="none"
            stroke="#5B4FCF"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - progress)}
            transform="rotate(-90 36 36)"
            style={{ transition: "stroke-dashoffset 1s linear" }}
          />
          <text x="36" y="40" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1e293b">
            {running ? timeStr : `${durationMinutes}:00`}
          </text>
        </svg>
      </div>

      <div className="flex flex-1 flex-col gap-2">
        <p className="font-bold text-navy">
          {emoji} {label}
        </p>
        {appName && appUrl && (
          <a
            href={appUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-fit rounded-full bg-white px-3 py-1 text-xs font-semibold text-purple shadow-sm"
          >
            {language === "th" ? "เปิดแอป" : "Open app"} ↗ {appName}
          </a>
        )}
        {appName && !appUrl && (
          <p className="text-xs text-muted">
            {language === "th" ? "เปิด" : "Open"} {appName}{" "}
            {language === "th" ? "แล้วกดเริ่มเมื่อพร้อม" : "then press start when ready"}
          </p>
        )}
        {!running && remaining === totalSeconds && (
          <button
            type="button"
            onClick={() => setRunning(true)}
            className="w-fit rounded-full bg-purple px-4 py-2 text-sm font-bold text-white"
          >
            {language === "th" ? "▶ เริ่ม" : "▶ Start"} ({durationMinutes}{" "}
            {language === "th" ? "นาที" : "min"})
          </button>
        )}
        {running && (
          <p className="text-sm font-semibold text-purple">
            {language === "th" ? "กำลังนับเวลา..." : "Timer running..."}
          </p>
        )}
        {remaining === 0 && (
          <p className="text-sm font-bold text-green-600">
            {language === "th" ? "✅ เสร็จแล้ว!" : "✅ Done!"}
          </p>
        )}
      </div>
    </div>
  );
}
