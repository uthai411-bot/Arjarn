import { notFound } from "next/navigation";
import AiGate from "@/components/school/AiGate";
import ReviewView from "@/components/school/ReviewView";
import { COURSES, findCourse } from "@/lib/school/catalog";

export const dynamicParams = false;
export function generateStaticParams() {
  return COURSES.map((c) => ({ course: c.id }));
}

export default async function SchoolReviewPage({ params }: { params: Promise<{ course: string }> }) {
  const { course } = await params;
  if (!findCourse(course)) notFound();
  return (
    <AiGate courseId={course}>
      <ReviewView courseId={course} />
    </AiGate>
  );
}
