import { notFound } from "next/navigation";
import ExamPlayer from "@/components/prep/ExamPlayer";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { SUBJECTS, findSubject } from "@/lib/prep/subjects";

// One page per exam set, built ahead of time from the set-NNN.json files in public/prep/<subject>.
export const dynamicParams = false;
export function generateStaticParams() {
  return SUBJECTS.flatMap((s) => {
    try {
      return readdirSync(join(process.cwd(), "public", "prep", s.id))
        .map((f) => /^set-(\d+)\.json$/.exec(f))
        .filter((m): m is RegExpExecArray => m !== null)
        .map((m) => ({ subject: s.id, n: String(Number(m[1])) }));
    } catch {
      return [];
    }
  });
}

export default async function PrepSetPage({ params }: { params: Promise<{ subject: string; n: string }> }) {
  const { subject, n } = await params;
  const info = findSubject(subject);
  const number = Number(n);
  if (!info || !Number.isInteger(number) || number < 1 || number > 100) notFound();
  // key: a fresh player per set, so moving to the next set resets its state.
  return <ExamPlayer key={`${info.id}-${number}`} subject={info.id} number={number} />;
}
