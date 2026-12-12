import type { Metadata } from "next";
import JobsScreen from "@/components/botopia/jobs/JobsScreen";

export const metadata: Metadata = { title: "Dream Jobs City" };

export default function BotopiaJobsPage() {
  return <JobsScreen />;
}
