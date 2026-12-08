import { notFound } from "next/navigation";
import SubjectHome from "@/components/prep/SubjectHome";
import { SUBJECTS, findSubject } from "@/lib/prep/subjects";

export function generateStaticParams() {
  return SUBJECTS.map((s) => ({ subject: s.id }));
}

export default async function PrepSubjectPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params;
  const info = findSubject(subject);
  if (!info) notFound();
  return <SubjectHome subject={info.id} />;
}
