import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PracticeScreen from "@/components/botopia/PracticeScreen";
import { TOPICS, topicById } from "@/lib/botopia/practice-topics";

export const dynamicParams = false;
export function generateStaticParams() {
  return TOPICS.map((t) => ({ topic: t.id }));
}

export const metadata: Metadata = { title: "Botopia Practice — AJARN" };

export default async function BotopiaPracticeTopicPage({ params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  const t = topicById(topic);
  if (!t) notFound();
  return <PracticeScreen key={t.id} topicId={t.id} />;
}
