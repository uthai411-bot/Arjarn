import { handleTutor } from "@/lib/api/tutor";
import { devGate, devMembership } from "@/lib/account/dev-store";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const blocked = await devGate(req);
  if (blocked) return blocked;
  const members = await devMembership(req, "tutor");
  if (members) return members;
  return handleTutor(req, process.env.ANTHROPIC_API_KEY);
}
