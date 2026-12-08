import { notFound } from "next/navigation";
import LessonView from "@/components/prep/LessonView";
import { findSubject } from "@/lib/prep/subjects";

export default async function PrepLessonPage({ params }: { params: Promise<{ subject: string; topic: string }> }) {
  const { subject, topic } = await params;
  const info = findSubject(subject);
  if (!info || !/^[a-z0-9-]+$/.test(topic)) notFound();
  return <LessonView key={topic} subject={info.id} topicId={topic} />;
}
