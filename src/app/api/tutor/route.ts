import { handleTutor } from "@/lib/api/tutor";
import { devAccounts, devGate, devIp, devMembership } from "@/lib/account/dev-store";
import { memoryImageGate } from "@/lib/api/board-check";

export const runtime = "nodejs";

// working-board picture checks on the home computer: counted in memory per child (or address in demo mode)
const g = globalThis as unknown as { __boardChecks?: Map<string, number> };
const checks = (g.__boardChecks ??= new Map());

export async function POST(req: Request) {
  const blocked = await devGate(req);
  if (blocked) return blocked;
  const members = await devMembership(req, "tutor");
  if (members) return members;
  const cookie = req.headers.get("cookie");
  const who = cookie && /bt_session=/.test(cookie) ? (await devAccounts().session(cookie))?.userId : undefined;
  return handleTutor(req, process.env.ANTHROPIC_API_KEY, undefined, { imageGate: memoryImageGate(checks, who ? `child:${who}` : `ip:${devIp(req)}`) });
}
