// Play together: every action a child takes in a room (see src/lib/together/protocol.ts).

import { toRoomsHub } from "@/lib/together/cf";
import { serveOp } from "@/lib/together/serve";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  return (await toRoomsHub(req, "/op")) ?? serveOp(req);
}
