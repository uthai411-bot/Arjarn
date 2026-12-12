// Cloud accounts on the home computer (`next dev`): the same AccountService over node:sqlite, saved in
// .wrangler/dev-accounts.sqlite (git-ignored), so accounts survive restarting the dev server.
// Server-only: imported by the /api/account route handler, never by pages.

import { mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { AccountService, type Sql, type SqlVal } from "./service.ts";
import { flagOn, minAge } from "./accounts-do.ts";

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
  return s ? null : Response.json({ error: "signed_out" }, { status: 401 });
}
