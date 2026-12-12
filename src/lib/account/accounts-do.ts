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
}

export const flagOn = (v: string | undefined): boolean => /^(1|true|yes|on)$/i.test(v ?? "");
export const minAge = (v: string | undefined): number => {
  const n = Number(v);
  return Number.isInteger(n) && n >= 13 && n <= 22 ? n : 13;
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
    });
  }

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    // worker-only: who is signed in (worker.ts builds this request itself; it is not reachable from outside)
    if (url.hostname === "accounts.internal" && url.pathname === "/session") {
      return Response.json({ session: await this.service.session(req.headers.get("cookie")) });
    }
    return this.service.handle(req, req.headers.get("x-client-ip") ?? "unknown");
  }
}
