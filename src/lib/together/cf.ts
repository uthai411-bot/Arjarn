// On Cloudflare, room requests go to the RoomsHub Durable Object; on the home computer this returns
// null and the route handler serves the room itself.

import { getCloudflareContext } from "@opennextjs/cloudflare";

interface Stub {
  fetch(req: Request): Promise<Response>;
}
interface Namespace {
  idFromName(name: string): unknown;
  get(id: unknown): Stub;
}

export async function toRoomsHub(req: Request, path: "/op" | "/events"): Promise<Response | null> {
  let ns: Namespace | undefined;
  try {
    ns = (getCloudflareContext().env as unknown as { ROOMS?: Namespace }).ROOMS;
  } catch {
    return null; // not on Cloudflare
  }
  if (!ns) return null;
  const stub = ns.get(ns.idFromName("family"));
  return stub.fetch(new Request(`https://rooms${path}${new URL(req.url).search}`, req));
}
