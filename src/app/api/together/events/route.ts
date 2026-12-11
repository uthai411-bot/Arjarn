// Play together on the home computer: a live stream of room events (Server-Sent Events).
// On Cloudflare, worker.ts sends these to the RoomsHub Durable Object instead.

import { serveEvents } from "@/lib/together/serve";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  return serveEvents(req);
}
