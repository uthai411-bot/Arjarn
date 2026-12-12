// Cloudflare entry. Every page is a ready-made file in out/ (built by `npm run cf:build`, a static
// Next.js export), served by Cloudflare without running this code. The worker only runs for the
// paths listed in wrangler.jsonc "run_worker_first": the API and the family-game pages.
// Every /api path except /api/account/* needs a signed-in family member (src/lib/account/gate.ts).

import { movedTo } from "./redirect-worker";
import { handleQuiz } from "./src/lib/api/quiz";
import { handleTutor } from "./src/lib/api/tutor";
import { needFor } from "./src/lib/account/gate";
import type { SessionInfo } from "./src/lib/account/service";

export { RoomsHub } from "./src/lib/together/hub-do";
export { AiQuota } from "./src/lib/api/ai-quota-do";
export { Accounts } from "./src/lib/account/accounts-do";

interface Env {
  ASSETS: { fetch(req: Request): Promise<Response> };
  ROOMS: { idFromName(name: string): unknown; get(id: unknown): { fetch(req: Request): Promise<Response> } };
  QUOTA: { idFromName(name: string): unknown; get(id: unknown): { fetch(req: Request): Promise<Response> } };
  ACCOUNTS: { idFromName(name: string): unknown; get(id: unknown): { fetch(req: Request): Promise<Response> } };
  ANTHROPIC_API_KEY?: string;
}

const accounts = (env: Env) => env.ACCOUNTS.get(env.ACCOUNTS.idFromName("accounts"));

// Who is signed in, remembered for 30 s per token in this worker's memory so a busy room does not ask
// the Accounts object on every move. A sign-out reaches every endpoint within 30 s.
const seen = new Map<string, { at: number; s: SessionInfo | null }>();
async function sessionOf(req: Request, env: Env): Promise<SessionInfo | null> {
  const cookie = req.headers.get("cookie") ?? "";
  const token = /(?:^|;\s*)bt_session=([A-Za-z0-9_-]{43})/.exec(cookie)?.[1];
  if (!token) return null;
  const hit = seen.get(token);
  if (hit && Date.now() - hit.at < 30_000) return hit.s;
  const r = await accounts(env).fetch(new Request("https://accounts.internal/session", { headers: { cookie: `bt_session=${token}` } }));
  const s = r.ok ? ((await r.json()) as { session: SessionInfo | null }).session : null;
  if (seen.size > 2000) seen.clear();
  seen.set(token, { at: Date.now(), s });
  return s;
}

/** Only our own pages may call the AI, within the daily cap (see ai-quota-do.ts). */
async function aiAllowed(req: Request, env: Env, familyId: string): Promise<Response | null> {
  const url = new URL(req.url);
  const origin = req.headers.get("origin");
  const site = req.headers.get("sec-fetch-site");
  if ((origin && new URL(origin).host !== url.host) || (site && site !== "same-origin")) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }
  // the per-address daily cap now counts per family (everyone in a home shares one address anyway)
  const stub = env.QUOTA.get(env.QUOTA.idFromName("ai"));
  const r = (await (await stub.fetch(new Request(`https://quota/check?ip=${encodeURIComponent(`family:${familyId}`)}`))).json()) as { ok: boolean; why?: string };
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

    if (path.startsWith("/api/account/")) {
      // accounts, sign-in and cloud saves: the Accounts Durable Object (src/lib/account/service.ts).
      // Only Cloudflare's own idea of the client address is passed on (for rate limits).
      const headers = new Headers(req.headers);
      headers.delete("x-client-ip");
      headers.set("x-client-ip", req.headers.get("cf-connecting-ip") ?? "unknown");
      return accounts(env).fetch(new Request(req, { headers }));
    }

    const need = needFor(path);
    let who: SessionInfo | null = null;
    if (need !== "open") {
      who = await sessionOf(req, env);
      if (!who) return Response.json({ error: "signed_out" }, { status: 401 });
      if (need === "parent" && who.kind !== "parent") return Response.json({ error: "parent_only" }, { status: 403 });
    }

    if (who && (path === "/api/together" || path === "/api/together/events")) {
      // each family's rooms live in their own Durable Object: only brothers and sisters can join
      const stub = env.ROOMS.get(env.ROOMS.idFromName(`family:${who.familyId}`));
      const to = path === "/api/together" ? "/op" : "/events";
      return stub.fetch(new Request(`https://rooms${to}${url.search}`, req));
    }
    if (who && (path === "/api/tutor" || path === "/api/quiz") && req.method === "POST") {
      const blocked = await aiAllowed(req, env, who.familyId);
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
