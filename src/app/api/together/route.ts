// Play together on the home computer: every action a child takes in a room (see protocol.ts).
// On Cloudflare, worker.ts sends these to the RoomsHub Durable Object instead.

import { serveOp } from "@/lib/together/serve";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  return serveOp(req);
}
