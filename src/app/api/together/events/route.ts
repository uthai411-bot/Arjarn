// Play together on the home computer: a live stream of room events (Server-Sent Events).
// On Cloudflare, worker.ts sends these to the RoomsHub Durable Object instead.

import { serveEvents } from "@/lib/together/serve";
import { devGate } from "@/lib/account/dev-store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const blocked = await devGate(req);
  if (blocked) return blocked;
  return serveEvents(req);
}
