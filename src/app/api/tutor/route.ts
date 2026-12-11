import { handleTutor } from "@/lib/api/tutor";

export const runtime = "nodejs";

export async function POST(req: Request) {
  return handleTutor(req, process.env.ANTHROPIC_API_KEY);
}
