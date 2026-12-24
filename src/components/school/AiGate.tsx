"use client";

// Shows a calm "your parent turned this off" page instead of an AI course when the parent switched the subject off.
import type { ReactNode } from "react";
import Link from "next/link";
import { aiBlocked } from "@/lib/school/ai-switch";
import { SCHOOL_HREF } from "@/lib/school/catalog";
import { useSchool } from "./shared";

export default function AiGate({ courseId, children }: { courseId: string; children: ReactNode }) {
  const { profile, ready, lang } = useSchool();
  if (!ready || !profile || !aiBlocked(profile, courseId)) return <>{children}</>;
  const th = lang === "th";
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-5xl">🦜</p>
      <p className="text-lg font-bold text-navy">
        {th ? "วิชา AI ปิดอยู่ ผู้ปกครองเป็นคนเปิดให้ได้ ลองเรียนวิชาอื่นก่อนนะ" : "The AI subject is turned off. A grown-up can turn it on. Try another subject for now."}
      </p>
      <Link href={SCHOOL_HREF} className="min-h-12 rounded-2xl bg-purple px-6 py-3 font-extrabold text-white">
        {th ? "กลับไปโรงเรียน" : "Back to school"}
      </Link>
    </div>
  );
}
