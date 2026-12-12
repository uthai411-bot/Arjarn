// Play together on the home computer: every action a child takes in a room (see protocol.ts).
// On Cloudflare, worker.ts sends these to the RoomsHub Durable Object instead.

import { serveOp } from "@/lib/together/serve";
import { devGate, devMembership } from "@/lib/account/dev-store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const blocked = await devGate(req);
  if (blocked) return blocked;
  const members = await devMembership(req, "rooms");
  if (members) return members;
  return serveOp(req);
}
