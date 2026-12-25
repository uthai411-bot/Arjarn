// Cloud accounts on Cloudflare: one Durable Object with SQLite storage holds every family (accounts,
// sessions, rate limits, cloud saves). Exported from worker.ts; the logic is in service.ts.
// Passwords are hashed here too, so the rate-limit check always runs before any hashing work.

import { AccountService, type Sql, type SqlVal } from "./service.ts";

interface SqlCursor {
  toArray(): Record<string, SqlVal>[];
}
interface DOContext {
  storage: {
    sql: { exec(q: string, ...p: SqlVal[]): SqlCursor };
    transactionSync<T>(f: () => T): T;
  };
}
export interface AccountsEnv {
  ADMIN_RESET_TOKEN?: string;
  ALLOW_INDEPENDENT_ACCOUNTS?: string;
  INDEPENDENT_MIN_AGE?: string;
  /** membership, plans and gating (docs/membership.md); unset = off, every family has everything */
  MEMBERSHIP_ENABLED?: string;
}

export const flagOn = (v: string | undefined): boolean => /^(1|true|yes|on)$/i.test(v ?? "");
export const minAge = (v: string | undefined): number => {
  const n = Number(v);
  return Number.isInteger(n) && n >= 12 && n <= 22 ? n : 13;
};

export class Accounts {
  private service: AccountService;

  constructor(ctx: DOContext, env: AccountsEnv) {
    const sql: Sql = {
      all: <T,>(q: string, ...p: SqlVal[]) => ctx.storage.sql.exec(q, ...p).toArray() as T[],
      run: (q: string, ...p: SqlVal[]) => {
        ctx.storage.sql.exec(q, ...p).toArray();
      },
      tx: (f) => ctx.storage.transactionSync(f),
    };
    this.service = new AccountService(sql, {
      adminToken: env.ADMIN_RESET_TOKEN,
      allowIndependent: flagOn(env.ALLOW_INDEPENDENT_ACCOUNTS),
      independentMinAge: minAge(env.INDEPENDENT_MIN_AGE),
      membershipEnabled: flagOn(env.MEMBERSHIP_ENABLED),
      // billing: no payment provider is connected yet. The fake provider is for `next dev` and the checks
      // only and is never created here. A real adapter (docs/membership.md) is added here with its secrets.
      billing: undefined,
    });
  }

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    // worker-only: who is signed in (worker.ts builds this request itself; it is not reachable from outside)
    if (url.hostname === "accounts.internal" && url.pathname === "/session") {
      return Response.json(await this.service.sessionAccess(req.headers.get("cookie")));
    }
    // worker-only: count one AI tutor message against the plan's daily quota (always ok while membership is off)
    if (url.hostname === "accounts.internal" && url.pathname === "/ai-turn") {
      return Response.json(await this.service.aiTurn(req.headers.get("cookie")));
    }
    // worker-only: may this child use the Prompt Lab (the parent's switches, checked on the server too)
    if (url.hostname === "accounts.internal" && url.pathname === "/lab-allowed") {
      return Response.json(await this.service.labAllowed(req.headers.get("cookie")));
    }
    return this.service.handle(req, req.headers.get("x-client-ip") ?? "unknown");
  }
}
