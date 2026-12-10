// Play together on Cloudflare: one Durable Object holds every room in its memory (a family needs
// only a few rooms), using the same code as the home computer. Exported from worker.ts.

import { serveEvents, serveOp } from "./serve";

export class RoomsHub {
  async fetch(req: Request): Promise<Response> {
    const { pathname } = new URL(req.url);
    if (pathname === "/events") return serveEvents(req);
    if (pathname === "/op" && req.method === "POST") return serveOp(req);
    return new Response("Not found", { status: 404 });
  }
}
