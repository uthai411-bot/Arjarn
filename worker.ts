// Cloudflare entry. Every page is a ready-made file in out/ (built by `npm run cf:build`, a static
// Next.js export), served by Cloudflare without running this code. The worker only runs for the
// paths listed in wrangler.jsonc "run_worker_first": the API and the family-game pages.

import { movedTo } from "./redirect-worker";
import { handleQuiz } from "./src/lib/api/quiz";
import { handleTutor } from "./src/lib/api/tutor";

export { RoomsHub } from "./src/lib/together/hub-do";
export { AiQuota } from "./src/lib/api/ai-quota-do";

interface Env {
  ASSETS: { fetch(req: Request): Promise<Response> };
  ROOMS: { idFromName(name: string): unknown; get(id: unknown): { fetch(req: Request): Promise<Response> } };
  QUOTA: { idFromName(name: string): unknown; get(id: unknown): { fetch(req: Request): Promise<Response> } };
  ANTHROPIC_API_KEY?: string;
}

/** Only our own pages may call the AI, within the daily cap (see ai-quota-do.ts). */
async function aiAllowed(req: Request, env: Env): Promise<Response | null> {
  const url = new URL(req.url);
  const origin = req.headers.get("origin");
  const site = req.headers.get("sec-fetch-site");
  if ((origin && new URL(origin).host !== url.host) || (site && site !== "same-origin")) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }
  const ip = req.headers.get("cf-connecting-ip") ?? "unknown";
  const stub = env.QUOTA.get(env.QUOTA.idFromName("ai"));
  const r = (await (await stub.fetch(new Request(`https://quota/check?ip=${encodeURIComponent(ip)}`))).json()) as { ok: boolean; why?: string };
  return r.ok ? null : Response.json({ error: r.why ?? "limit" }, { status: 429 });
}

/** Adds a finished call's estimated cost to this month's total. */
function spend(env: Env, ctx: Ctx) {
  return (usd: number) => {
    const stub = env.QUOTA.get(env.QUOTA.idFromName("ai"));
    const p = stub.fetch(new Request(`https://quota/spend?usd=${usd.toFixed(6)}`));
    ctx.waitUntil(p.catch(() => undefined));
    return p;
  };
}

interface Ctx {
  waitUntil(p: Promise<unknown>): void;
}

// The old address. Normally the separate redirect worker (redirect-worker.ts) answers it; this is a
// fallback in case it ever reaches this worker (only on the worker-first paths above).
const OLD_HOST = /^ajarn\.[\w-]+\.workers\.dev$/;

// Family levels and games live on each tablet: one ready-made page serves them all (UrlRoutes.tsx).
const FAMILY = /^\/botopia\/(play|game)\/[\w-]{1,40}\/[\w-]{1,40}\/?$/;

const worker = {
  async fetch(req: Request, env: Env, ctx: Ctx): Promise<Response> {
    const url = new URL(req.url);
    const path = url.pathname;
    if (OLD_HOST.test(url.hostname)) return Response.redirect(movedTo(req.url), 301);

    if (path === "/api/together" || path === "/api/together/events") {
      // every room lives in one Durable Object, so all tablets see the same rooms
      const stub = env.ROOMS.get(env.ROOMS.idFromName("family"));
      const to = path === "/api/together" ? "/op" : "/events";
      return stub.fetch(new Request(`https://rooms${to}${url.search}`, req));
    }
    if ((path === "/api/tutor" || path === "/api/quiz") && req.method === "POST") {
      const blocked = await aiAllowed(req, env);
      if (blocked) return blocked;
      const onUsage = spend(env, ctx);
      return path === "/api/tutor" ? handleTutor(req, env.ANTHROPIC_API_KEY, onUsage) : handleQuiz(req, env.ANTHROPIC_API_KEY, onUsage);
    }
    if (path === "/api/ai-usage" && req.method === "GET") {
      // Estimated AI spend this month (numbers only), for the parent to check.
      return env.QUOTA.get(env.QUOTA.idFromName("ai")).fetch(new Request("https://quota/status"));
    }
    if (path.startsWith("/api/")) return new Response("Not found", { status: 404 });

    const fam = FAMILY.exec(path);
    if (fam) return env.ASSETS.fetch(new Request(new URL(`/botopia/${fam[1]}/_/_`, url), req));

    return env.ASSETS.fetch(req);
  },
};

export default worker;
