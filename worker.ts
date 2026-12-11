// Cloudflare entry. Every page is a ready-made file in out/ (built by `npm run cf:build`, a static
// Next.js export), served by Cloudflare without running this code. The worker only runs for the
// paths listed in wrangler.jsonc "run_worker_first": the API and the family-game pages.

import { handleQuiz } from "./src/lib/api/quiz";
import { handleTutor } from "./src/lib/api/tutor";

export { RoomsHub } from "./src/lib/together/hub-do";

interface Env {
  ASSETS: { fetch(req: Request): Promise<Response> };
  ROOMS: { idFromName(name: string): unknown; get(id: unknown): { fetch(req: Request): Promise<Response> } };
  ANTHROPIC_API_KEY?: string;
}

// Family levels and games live on each tablet: one ready-made page serves them all (UrlRoutes.tsx).
const FAMILY = /^\/botopia\/(play|game)\/[\w-]{1,40}\/[\w-]{1,40}\/?$/;

const worker = {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const path = url.pathname;

    if (path === "/api/together" || path === "/api/together/events") {
      // every room lives in one Durable Object, so all tablets see the same rooms
      const stub = env.ROOMS.get(env.ROOMS.idFromName("family"));
      const to = path === "/api/together" ? "/op" : "/events";
      return stub.fetch(new Request(`https://rooms${to}${url.search}`, req));
    }
    if (path === "/api/tutor" && req.method === "POST") return handleTutor(req, env.ANTHROPIC_API_KEY);
    if (path === "/api/quiz" && req.method === "POST") return handleQuiz(req, env.ANTHROPIC_API_KEY);
    if (path.startsWith("/api/")) return new Response("Not found", { status: 404 });

    const fam = FAMILY.exec(path);
    if (fam) return env.ASSETS.fetch(new Request(new URL(`/botopia/${fam[1]}/_/_`, url), req));

    return env.ASSETS.fetch(req);
  },
};

export default worker;
