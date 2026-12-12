import { handleQuiz } from "@/lib/api/quiz";
import { devGate } from "@/lib/account/dev-store";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const blocked = await devGate(req);
  if (blocked) return blocked;
  return handleQuiz(req, process.env.ANTHROPIC_API_KEY);
}
