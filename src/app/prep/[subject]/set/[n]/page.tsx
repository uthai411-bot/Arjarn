import { notFound } from "next/navigation";
import ExamPlayer from "@/components/prep/ExamPlayer";
import { findSubject } from "@/lib/prep/subjects";

export default async function PrepSetPage({ params }: { params: Promise<{ subject: string; n: string }> }) {
  const { subject, n } = await params;
  const info = findSubject(subject);
  const number = Number(n);
  if (!info || !Number.isInteger(number) || number < 1 || number > 100) notFound();
  // key: a fresh player per set, so moving to the next set resets its state.
  return <ExamPlayer key={`${info.id}-${number}`} subject={info.id} number={number} />;
}
