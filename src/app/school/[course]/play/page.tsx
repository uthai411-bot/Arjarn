import { notFound } from "next/navigation";
import AiGate from "@/components/school/AiGate";
import TopicView from "@/components/school/TopicView";
import { COURSES, findCourse } from "@/lib/school/catalog";

// One page per course; the level comes from the URL hash (#t01), read in the browser.
export const dynamicParams = false;
export const generateStaticParams = () => COURSES.map((c) => ({ course: c.id }));

export default async function SchoolPlayPage({ params }: { params: Promise<{ course: string }> }) {
  const { course } = await params;
  if (!findCourse(course)) notFound();
  return (
    <AiGate courseId={course}>
      <TopicView courseId={course} />
    </AiGate>
  );
}
