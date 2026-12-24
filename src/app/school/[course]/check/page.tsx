import { notFound } from "next/navigation";
import AiGate from "@/components/school/AiGate";
import CheckView from "@/components/school/CheckView";
import { COURSES, findCourse } from "@/lib/school/catalog";

export const dynamicParams = false;
export function generateStaticParams() {
  return COURSES.map((c) => ({ course: c.id }));
}

export default async function SchoolCheckPage({ params }: { params: Promise<{ course: string }> }) {
  const { course } = await params;
  if (!findCourse(course)) notFound();
  return (
    <AiGate courseId={course}>
      <CheckView courseId={course} />
    </AiGate>
  );
}
