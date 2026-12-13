import { notFound } from "next/navigation";
import { PrepLessonRoute } from "@/components/prep/PrepRoutes";
import { SUBJECTS, findSubject } from "@/lib/prep/subjects";

// One prebuilt page per subject ("_") for all its lessons (public/prep/<subject>/topics.json):
// out/_redirects serves it for every /prep/<subject>/lesson/<topic>, and PrepLessonRoute reads the
// lesson id from the address (docs/cloudflare.md).
export function generateStaticParams() {
  return SUBJECTS.map((s) => ({ subject: s.id, topic: "_" }));
}

export default async function PrepLessonPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params;
  const info = findSubject(subject);
  if (!info) notFound();
  return <PrepLessonRoute subject={info.id} />;
}
