import { notFound } from "next/navigation";
import CourseView from "@/components/school/CourseView";
import { COURSES, findCourse } from "@/lib/school/catalog";

export const dynamicParams = false;
export function generateStaticParams() {
  return COURSES.map((c) => ({ course: c.id }));
}

export default async function SchoolCoursePage({ params }: { params: Promise<{ course: string }> }) {
  const { course } = await params;
  if (!findCourse(course)) notFound();
  return <CourseView courseId={course} />;
}
