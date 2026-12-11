import { notFound } from "next/navigation";
import LessonView from "@/components/prep/LessonView";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SUBJECTS, findSubject } from "@/lib/prep/subjects";

// One page per lesson, built ahead of time from public/prep/<subject>/topics.json.
export const dynamicParams = false;
export function generateStaticParams() {
  return SUBJECTS.flatMap((s) => {
    try {
      const topics = JSON.parse(readFileSync(join(process.cwd(), "public", "prep", s.id, "topics.json"), "utf8")) as { id: string }[];
      return topics.map((t) => ({ subject: s.id, topic: t.id }));
    } catch {
      return [];
    }
  });
}

export default async function PrepLessonPage({ params }: { params: Promise<{ subject: string; topic: string }> }) {
  const { subject, topic } = await params;
  const info = findSubject(subject);
  if (!info || !/^[a-z0-9-]+$/.test(topic)) notFound();
  return <LessonView key={topic} subject={info.id} topicId={topic} />;
}
