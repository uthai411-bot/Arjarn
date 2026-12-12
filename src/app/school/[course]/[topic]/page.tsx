import { notFound } from "next/navigation";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import TopicView from "@/components/school/TopicView";
import { COURSES, findCourse } from "@/lib/school/catalog";

// One page per topic, built ahead of time from public/school/<course>.json.
export const dynamicParams = false;
export function generateStaticParams() {
  const out = COURSES.flatMap((c) => {
    try {
      const data = JSON.parse(readFileSync(join(process.cwd(), "public", "school", `${c.id}.json`), "utf8")) as {
        units: { topics: { id: string }[] }[];
      };
      return data.units.flatMap((u) => u.topics.map((t) => ({ course: c.id, topic: t.id })));
    } catch {
      return [];
    }
  });
  // A static export needs at least one page per dynamic route.
  return out.length ? out : [{ course: COURSES[0].id, topic: "t01" }];
}

export default async function SchoolTopicPage({ params }: { params: Promise<{ course: string; topic: string }> }) {
  const { course, topic } = await params;
  if (!findCourse(course) || !/^t\d{2}$/.test(topic)) notFound();
  return <TopicView key={topic} courseId={course} topicId={topic} />;
}
