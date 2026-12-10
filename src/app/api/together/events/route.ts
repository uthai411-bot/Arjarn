// Play together: a live stream of room events (Server-Sent Events) for one child in one room.

import { toRoomsHub } from "@/lib/together/cf";
import { serveEvents } from "@/lib/together/serve";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  return (await toRoomsHub(req, "/events")) ?? serveEvents(req);
}
