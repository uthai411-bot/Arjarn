// Cloud accounts on the home computer (`next dev`): the same AccountService over node:sqlite, saved in
// .wrangler/dev-accounts.sqlite (git-ignored), so accounts survive restarting the dev server.
// Server-only: imported by the /api/account route handler, never by pages.

import { mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { AccountService, type Sql, type SqlVal } from "./service.ts";
import { flagOn, minAge } from "./accounts-do.ts";
import { fakeProvider } from "./billing/fake.ts";
import { randomToken } from "./crypto.ts";
import { can } from "./membership.ts";

export function nodeSql(db: DatabaseSync): Sql {
  let depth = 0;
  return {
    all: <T,>(q: string, ...p: SqlVal[]) => db.prepare(q).all(...p) as T[],
    run: (q: string, ...p: SqlVal[]) => {
      db.prepare(q).run(...p);
    },
    tx: <T,>(f: () => T): T => {
      if (depth > 0) return f();
      db.exec("BEGIN");
      depth++;
      try {
        const out = f();
        db.exec("COMMIT");
        return out;
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      } finally {
        depth--;
      }
    },
  };
}

const g = globalThis as unknown as { __accounts?: AccountService };

export function devAccounts(): AccountService {
  if (!g.__accounts) {
    mkdirSync(".wrangler", { recursive: true });
    const db = new DatabaseSync(process.env.AJARN_DEV_ACCOUNTS_DB ?? ".wrangler/dev-accounts.sqlite");
    g.__accounts = new AccountService(nodeSql(db), {
      adminToken: process.env.ADMIN_RESET_TOKEN,
      allowIndependent: flagOn(process.env.ALLOW_INDEPENDENT_ACCOUNTS),
      independentMinAge: minAge(process.env.INDEPENDENT_MIN_AGE),
      membershipEnabled: flagOn(process.env.MEMBERSHIP_ENABLED),
      // the fake payment provider (no money moves), only on the home computer and only when asked for
      billing: process.env.BILLING_PROVIDER === "fake" ? fakeProvider({ secret: randomToken(32), now: () => Date.now() }) : undefined,
    });
  }
  return g.__accounts;
}

/** The client's address as the dev server sees it (only used for rate limits). */
export function devIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
}

/**
 * On the home computer the AI teacher and rooms stay open by default (as before, and so demo-mode
 * browser tests work without an account). Set AJARN_DEV_AUTH=1 in .env.local to require a signed-in
 * family member like on Cloudflare.
 */
export async function devGate(req: Request): Promise<Response | null> {
  if (process.env.AJARN_DEV_AUTH !== "1") return null;
  const s = await devAccounts().session(req.headers.get("cookie"));
  if (s?.independent) return Response.json({ error: "family_only" }, { status: 403 });
  return s ? null : Response.json({ error: "signed_out" }, { status: 401 });
}

/**
 * Membership on the home computer, like worker.ts: when MEMBERSHIP_ENABLED is set and someone is
 * signed in, play-together rooms need a plan that has them and the AI tutor counts against the plan's
 * daily quota. Off (the default) or nobody signed in (demo mode): nothing changes.
 */
export async function devMembership(req: Request, what: "rooms" | "tutor"): Promise<Response | null> {
  if (!flagOn(process.env.MEMBERSHIP_ENABLED)) return null;
  const svc = devAccounts();
  const cookie = req.headers.get("cookie");
  const { access } = await svc.sessionAccess(cookie);
  if (!access) return null;
  if (what === "rooms") return can(access, { kind: "live_rooms" }) ? null : Response.json({ error: "members_only" }, { status: 403 });
  const t = await svc.aiTurn(cookie);
  return t.ok ? null : Response.json({ error: t.why ?? "plan_daily_limit" }, { status: 429 });
}
