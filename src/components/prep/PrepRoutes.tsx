"use client";

// /prep/<subject>/set/<n> and /prep/<subject>/lesson/<topic>: one prebuilt page per subject for each
// (built as "_", served for every set and lesson by out/_redirects, see docs/cloudflare.md). The set
// number or lesson id comes from the address in the browser.

import { notFound } from "next/navigation";
import ExamPlayer from "./ExamPlayer";
import LessonView from "./LessonView";
import type { Subject } from "@/lib/prep/types";
import { usePathMatch } from "@/hooks/usePathMatch";

export function PrepSetRoute({ subject }: { subject: Subject }) {
  const m = usePathMatch(new RegExp(`^/prep/${subject}/set/(\\d{1,3})/?$`));
  if (m === undefined) return null;
  const number = m ? Number(m[1]) : NaN;
  if (!Number.isInteger(number) || number < 1 || number > 100) notFound();
  // key: a fresh player per set, so moving to the next set resets its state.
  return <ExamPlayer key={`${subject}-${number}`} subject={subject} number={number} />;
}

export function PrepLessonRoute({ subject }: { subject: Subject }) {
  const m = usePathMatch(new RegExp(`^/prep/${subject}/lesson/([a-z0-9-]{1,80})/?$`));
  if (m === undefined) return null;
  if (!m || m[1] === "_") notFound();
  return <LessonView key={m[1]} subject={subject} topicId={m[1]} />;
}
