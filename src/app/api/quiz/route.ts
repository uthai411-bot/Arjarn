import { handleQuiz } from "@/lib/api/quiz";

export const runtime = "nodejs";

export async function POST(req: Request) {
  return handleQuiz(req, process.env.ANTHROPIC_API_KEY);
}
