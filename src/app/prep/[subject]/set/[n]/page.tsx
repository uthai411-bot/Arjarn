import { notFound } from "next/navigation";
import { PrepSetRoute } from "@/components/prep/PrepRoutes";
import { SUBJECTS, findSubject } from "@/lib/prep/subjects";

// One prebuilt page per subject ("_") for all its exam sets: out/_redirects serves it for every
// /prep/<subject>/set/<n>, and PrepSetRoute reads the number from the address (docs/cloudflare.md).
export function generateStaticParams() {
  return SUBJECTS.map((s) => ({ subject: s.id, n: "_" }));
}

export default async function PrepSetPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params;
  const info = findSubject(subject);
  if (!info) notFound();
  return <PrepSetRoute subject={info.id} />;
}
