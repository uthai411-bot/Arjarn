// Cloud accounts: every /api/account/* endpoint, written once over a small SQL interface and used in
// two places:
// - on Cloudflare, inside the Accounts Durable Object (accounts-do.ts, SQLite storage);
// - on the home computer (`next dev`), by a route handler over node:sqlite (dev-store.ts).
// Relative imports only: wrangler bundles this file for the Durable Object.
//
// A family = guardians (parents, up to MAX_GUARDIANS) + child profiles. Everyone signs in with a
// username and password. Independent accounts (a teen with no parent) are a family with zero
// guardians whose only child owns it; they are off unless the owner sets ALLOW_INDEPENDENT_ACCOUNTS.
// See docs/accounts.md.

import { dummyVerify, hashKey, hashRecovery, newRecoveryCode, randomId, randomToken, sameText, sha256hex, verifyKey } from "./crypto.ts";
import {
  BACKUPS_KEPT,
  checkAge,
  MAX_OWN_AGE,
  checkAvatar,
  checkName,
  checkUsername,
  childMayWrite,
  isChildId,
  isClientKey,
  isItemKey,
  MAX_BODY,
  MAX_CHILD_BYTES,
  MAX_CHILDREN,
  MAX_GUARDIANS,
  MAX_ITEM,
  MAX_ITEMS,
  MAX_SAVE_BODY,
} from "./rules.ts";
import { type Points, pointsOf } from "../school/points.ts";
import { PLANS, isPlanId, type PlanId } from "./plans.ts";
import {
  NO_ENTITLEMENT,
  aiDailyQuota,
  applyEvent,
  effectivePlan,
  maxChildrenFor,
  tick,
  trialEndsSoon,
  type Access,
  type BillingEvent,
  type Entitlement,
  type Source,
  type Status,
} from "./membership.ts";
import { createCheckout, handleWebhook, type BillingProvider } from "./billing/index.ts";
import { FAKE_ACTIONS, type FakeAction, type FakeProvider } from "./billing/fake.ts";

export type SqlVal = string | number | null;
export type Row = Record<string, SqlVal>;
export interface Sql {
  all<T = Row>(q: string, ...p: SqlVal[]): T[];
  run(q: string, ...p: SqlVal[]): void;
  /** runs f atomically: everything or nothing */
  tx<T>(f: () => T): T;
}

export interface Config {
  /** owner-only admin reset (wrangler secret ADMIN_RESET_TOKEN); unset = admin endpoint off */
  adminToken?: string;
  /** ALLOW_INDEPENDENT_ACCOUNTS: people may sign up with no parent, for the free English ladder (docs/accounts.md) */
  allowIndependent: boolean;
  /** INDEPENDENT_MIN_AGE: self-declared minimum age for an independent account (default 13) */
  independentMinAge: number;
  /** MEMBERSHIP_ENABLED: plans, gating and billing (off = every family has everything, nothing is shown) */
  membershipEnabled?: boolean;
  /** the payment provider adapter; none = checkout says "not available yet" (manual grants still work) */
  billing?: BillingProvider;
  serverIterations?: number;
  now?: () => number;
}

export const COOKIE = "bt_session";
const DAY = 86_400_000;
const SHORT_SESSION = 12 * 3_600_000;
const LIFE = { child: 365 * DAY, parent: 90 * DAY } as const;

export interface SessionInfo {
  sid: string;
  familyId: string;
  userId: string;
  kind: "parent" | "child";
  selfManaged: boolean;
  independent: boolean;
}

interface UserRow {
  id: string;
  family_id: string;
  kind: "parent" | "child";
  username: string;
  name: string;
  avatar: string;
  age: number | null;
  pw: string;
  recovery: string | null;
  self_managed: number;
  save_ver: number;
  created: number;
}

class HttpError extends Error {
  status: number;
  body: Record<string, unknown>;
  constructor(status: number, error: string, extra: Record<string, unknown> = {}) {
    super(error);
    this.status = status;
    this.body = { error, ...extra };
  }
}

const fail = (status: number, error: string, extra?: Record<string, unknown>): never => {
  throw new HttpError(status, error, extra);
};

export const DEFAULT_SETTINGS = { together: true, liveVoice: false, readAloud: true, ranking: true };
export type FamilySettings = typeof DEFAULT_SETTINGS;

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS families (id TEXT PRIMARY KEY, created INTEGER NOT NULL, independent INTEGER NOT NULL DEFAULT 0, settings TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, family_id TEXT NOT NULL, kind TEXT NOT NULL, username TEXT NOT NULL UNIQUE,
     name TEXT NOT NULL, avatar TEXT NOT NULL, age INTEGER, pw TEXT NOT NULL, recovery TEXT, self_managed INTEGER NOT NULL DEFAULT 0,
     save_ver INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS users_family ON users(family_id)`,
  `CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, token_hash TEXT NOT NULL UNIQUE, family_id TEXT NOT NULL, user_id TEXT NOT NULL,
     created INTEGER NOT NULL, last_seen INTEGER NOT NULL, expires INTEGER NOT NULL, stay INTEGER NOT NULL, label TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id)`,
  `CREATE INDEX IF NOT EXISTS sessions_family ON sessions(family_id)`,
  `CREATE TABLE IF NOT EXISTS save_items (child_id TEXT NOT NULL, k TEXT NOT NULL, v TEXT, ver INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (child_id, k))`,
  `CREATE INDEX IF NOT EXISTS save_items_ver ON save_items(child_id, ver)`,
  `CREATE TABLE IF NOT EXISTS save_backups (id INTEGER PRIMARY KEY AUTOINCREMENT, child_id TEXT NOT NULL, k TEXT NOT NULL, v TEXT, at INTEGER NOT NULL,
     saved INTEGER NOT NULL, why TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS save_backups_child ON save_backups(child_id, id)`,
  `CREATE TABLE IF NOT EXISTS limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, window_start INTEGER NOT NULL, lock_until INTEGER NOT NULL)`,
  // membership (docs/membership.md): one entitlement per family, its history, provider events seen once,
  // open checkouts, and AI tutor messages per person per day
  `CREATE TABLE IF NOT EXISTS entitlements (family_id TEXT PRIMARY KEY, plan TEXT NOT NULL, status TEXT NOT NULL, period_end INTEGER, trial_end INTEGER,
     cancel_at_end INTEGER NOT NULL DEFAULT 0, source TEXT, customer_id TEXT, subscription_id TEXT, updated INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS entitlement_history (id INTEGER PRIMARY KEY AUTOINCREMENT, family_id TEXT NOT NULL, at INTEGER NOT NULL, plan TEXT NOT NULL,
     status TEXT NOT NULL, source TEXT, why TEXT NOT NULL, ref TEXT)`,
  `CREATE INDEX IF NOT EXISTS entitlement_history_family ON entitlement_history(family_id, id)`,
  `CREATE TABLE IF NOT EXISTS billing_events (id TEXT PRIMARY KEY, at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS checkouts (id TEXT PRIMARY KEY, family_id TEXT NOT NULL, plan TEXT NOT NULL, created INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS ai_turns (user_id TEXT NOT NULL, day TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (user_id, day))`,
];

interface EntRow {
  family_id: string;
  plan: string;
  status: string;
  period_end: number | null;
  trial_end: number | null;
  cancel_at_end: number;
  source: string | null;
  customer_id: string | null;
  subscription_id: string | null;
  updated: number;
}
const HISTORY_KEPT = 100;

/** Rate limits: [window, max, lock] in ms. Username lockouts grow: 30 s, 1, 2, 4 ... up to 60 min. */
const LIMITS = {
  ip: { window: 15 * 60_000, max: 30, lock: 15 * 60_000 },
  signup: { window: DAY, max: 5, lock: DAY },
  admin: { window: 3_600_000, max: 5, lock: 3_600_000 },
};
const USER_FREE_TRIES = 5;

/** A coarse device label for the parent's device list (no version numbers, no fingerprinting). */
export function deviceLabel(ua: string | null): string {
  const u = ua ?? "";
  const dev = /iPad/.test(u) ? "iPad" : /iPhone/.test(u) ? "iPhone" : /Android/.test(u) ? (/Mobile/.test(u) ? "Android phone" : "Android tablet") : /CrOS/.test(u) ? "Chromebook" : /Windows/.test(u) ? "Windows" : /Mac OS X|Macintosh/.test(u) ? "Mac" : /Linux/.test(u) ? "Linux" : "Device";
  const br = /Edg\//.test(u) ? "Edge" : /SamsungBrowser/.test(u) ? "Samsung Internet" : /Firefox|FxiOS/.test(u) ? "Firefox" : /Chrome|CriOS/.test(u) ? "Chrome" : /Safari/.test(u) ? "Safari" : "browser";
  return `${dev} · ${br}`;
}

export function readCookie(header: string | null, name = COOKIE): string | null {
  for (const part of (header ?? "").split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) {
      const val = v.join("=");
      return /^[A-Za-z0-9_-]{43}$/.test(val) ? val : null;
    }
  }
  return null;
}

export class AccountService {
  private sql: Sql;
  private cfg: Config;
  private iter: number | undefined;

  constructor(sql: Sql, cfg: Config) {
    this.sql = sql;
    this.cfg = cfg;
    this.iter = cfg.serverIterations;
    for (const q of SCHEMA) sql.run(q);
  }

  private now(): number {
    return this.cfg.now ? this.cfg.now() : Date.now();
  }

  // ------------------------------------------------------------------ entry points

  /** Handles one /api/account/* request. `ip` comes from Cloudflare (cf-connecting-ip), never the client. */
  async handle(req: Request, ip: string): Promise<Response> {
    const out: string[] = [];
    try {
      const res = await this.route(req, ip, out);
      for (const c of out) res.headers.append("Set-Cookie", c);
      res.headers.set("Cache-Control", "no-store");
      return res;
    } catch (e) {
      if (e instanceof HttpError) {
        const res = Response.json(e.body, { status: e.status, headers: { "Cache-Control": "no-store" } });
        for (const c of out) res.headers.append("Set-Cookie", c);
        return res;
      }
      console.error("accounts:", e instanceof Error ? e.message : "error");
      return Response.json({ error: "server" }, { status: 500 });
    }
  }

  /** Worker-only: who is signed in on this request (for the AI tutor, rooms and other paid or family endpoints). */
  async session(cookieHeader: string | null): Promise<SessionInfo | null> {
    const token = readCookie(cookieHeader);
    if (!token) return null;
    return (await this.lookup(token))?.info ?? null;
  }

  // ------------------------------------------------------------------ routing

  private async route(req: Request, ip: string, cookies: string[]): Promise<Response> {
    const url = new URL(req.url);
    const path = url.pathname.replace(/^\/api\/account\/?/, "").replace(/\/+$/, "");
    const parts = path.split("/");
    const m = req.method;

    // the admin scripts and payment-provider webhooks come from outside our pages (each checks its own token/signature)
    const outside = path === "admin/reset-parent" || path === "admin/grant-plan" || (parts[0] === "billing" && parts[1] === "webhook");
    if (m !== "GET" && m !== "HEAD" && !outside) this.sameOrigin(req);

    if (path === "features" && m === "GET") return Response.json(this.features());
    if (path === "admin/grant-plan" && m === "POST") return this.adminGrant(req, ip);
    if (parts[0] === "billing" && parts[1] === "webhook" && parts.length === 3 && m === "POST") return this.billingWebhook(parts[2], req);
    if (path === "signup" && m === "POST") return this.signup(await this.body(req), ip, req, cookies);
    if (path === "signup-independent" && m === "POST") return this.signupIndependent(await this.body(req), ip, req, cookies);
    if (path === "login" && m === "POST") return this.login(await this.body(req), ip, req, cookies);
    if (path === "recover" && m === "POST") return this.recover(await this.body(req), ip, req, cookies);
    if (path === "admin/reset-parent" && m === "POST") return this.adminReset(req, ip);

    const s = await this.requireSession(req, cookies);
    if (path === "logout" && m === "POST") {
      this.sql.run(`DELETE FROM sessions WHERE id = ?`, s.sid);
      cookies.push(this.clearCookie(req));
      return Response.json({ ok: true });
    }
    if (path === "me" && m === "GET") return Response.json(this.me(s));
    if (parts[0] === "save" && isChildId(parts[1]) && parts.length === 2) {
      this.mayUseSave(s, parts[1]);
      if (m === "GET") return Response.json(this.pull(parts[1], Number(url.searchParams.get("since") ?? 0)));
      if (m === "PUT") return Response.json(this.push(parts[1], await this.body(req, MAX_SAVE_BODY), s));
    }
    if (path === "family/botopia" && m === "GET") return Response.json(this.familyBotopia(s));
    if (path === "family/ranking" && m === "GET") return Response.json(this.familyRanking(s));
    if (path === "password" && m === "POST") return this.changeOwnPassword(s, await this.body(req));
    if (path === "recovery-code" && m === "POST") return this.newRecovery(s, await this.body(req));
    if (path === "sessions" && m === "GET") return Response.json(this.listSessions(s));
    if (parts[0] === "sessions" && parts.length === 2 && m === "DELETE") return this.revokeOne(s, parts[1], req, cookies);
    if (path === "sessions/revoke-all" && m === "POST") return this.revokeAll(s, await this.body(req), req, cookies);
    if (path === "delete-family" && m === "POST") return this.deleteFamily(s, await this.body(req), req, cookies);
    if (path === "link-parent" && m === "POST") return this.linkParent(s, await this.body(req));
    if (parts[0] === "children" && parts.length === 2 && isChildId(parts[1]) && m === "PATCH") return this.editChild(s, parts[1], await this.body(req));

    // ---- guardians only
    if (s.kind !== "parent") fail(403, "parent_only");
    if (path === "children" && m === "POST") return this.addChild(s, await this.body(req));
    if (parts[0] === "children" && isChildId(parts[1])) {
      if (parts[2] === "password" && m === "POST") return this.resetChildPassword(s, parts[1], await this.body(req));
      if (parts.length === 2 && m === "DELETE") return this.removeChild(s, parts[1], await this.body(req));
    }
    if (path === "guardians" && m === "POST") return this.addGuardian(s, await this.body(req));
    if (parts[0] === "guardians" && parts.length >= 2) {
      if (parts[2] === "password" && m === "POST") return this.resetGuardian(s, parts[1], await this.body(req));
      if (parts.length === 2 && m === "DELETE") return this.removeGuardian(s, parts[1], await this.body(req), req, cookies);
    }
    if (path === "switch" && m === "POST") return this.switchToChild(s, await this.body(req), req, cookies);
    if (path === "settings" && m === "PUT") return Response.json(this.putSettings(s, await this.body(req)));
    if (parts[0] === "backups" && isChildId(parts[1])) {
      this.mayUseSave(s, parts[1]);
      if (parts.length === 2 && m === "GET") return Response.json(this.listBackups(parts[1]));
      if (parts[2] === "restore" && m === "POST") return Response.json(this.restoreBackup(parts[1], await this.body(req)));
    }
    // ---- membership and billing: guardians only (children never see prices), and only when switched on
    if (parts[0] === "billing") {
      if (!this.cfg.membershipEnabled) return fail(404, "not_found");
      if (path === "billing" && m === "GET") return Response.json(this.billingSummary(s));
      if (path === "billing/checkout" && m === "POST") return this.billingCheckout(s, await this.body(req), req);
      if (path === "billing/cancel" && m === "POST") return this.billingCancel(s, await this.body(req));
      if (path === "billing/portal" && m === "GET") return this.billingPortal(s);
      if (parts[1] === "fake" && parts.length === 3 && m === "POST") return this.billingFake(s, parts[2], await this.body(req), req);
    }
    return fail(404, "not_found");
  }

  private features() {
    return { independent: this.cfg.allowIndependent, minAge: this.cfg.independentMinAge, membership: !!this.cfg.membershipEnabled };
  }

  /** State-changing requests must come from our own pages (with SameSite=Lax cookies, this stops CSRF). */
  private sameOrigin(req: Request) {
    const host = new URL(req.url).host;
    const origin = req.headers.get("origin");
    const site = req.headers.get("sec-fetch-site");
    if (origin && origin !== "null") {
      let h = "";
      try {
        h = new URL(origin).host;
      } catch {
        /* bad origin */
      }
      if (h !== host) fail(403, "forbidden");
    } else if (origin === "null") fail(403, "forbidden");
    if (site && site !== "same-origin" && site !== "none") fail(403, "forbidden");
    const ct = req.headers.get("content-type") ?? "";
    if (req.method !== "DELETE" && !ct.startsWith("application/json")) fail(415, "json_only");
  }

  private async body(req: Request, cap = MAX_BODY): Promise<Record<string, unknown>> {
    const len = Number(req.headers.get("content-length") ?? 0);
    if (len > cap) fail(413, "too_big");
    let text = "";
    if (req.body) {
      const reader = req.body.getReader();
      const chunks: Uint8Array[] = [];
      let size = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > cap) {
          await reader.cancel().catch(() => undefined);
          fail(413, "too_big");
        }
        chunks.push(value);
      }
      const all = new Uint8Array(size);
      let o = 0;
      for (const c of chunks) {
        all.set(c, o);
        o += c.byteLength;
      }
      text = new TextDecoder().decode(all);
    }
    if (!text) return {};
    try {
      const v = JSON.parse(text);
      if (v && typeof v === "object" && !Array.isArray(v)) return v as Record<string, unknown>;
    } catch {
      /* fall through */
    }
    return fail(400, "bad_json");
  }

  // ------------------------------------------------------------------ rate limits

  private lockedFor(key: string): number {
    const r = this.sql.all<{ lock_until: number }>(`SELECT lock_until FROM limits WHERE key = ?`, key)[0];
    const left = r ? r.lock_until - this.now() : 0;
    return left > 0 ? Math.ceil(left / 1000) : 0;
  }

  /** Counts one event; returns seconds of lockout it caused (0 = none). */
  private hit(key: string, kind: keyof typeof LIMITS | "user"): number {
    const now = this.now();
    const lim = kind === "user" ? { window: 3_600_000, max: USER_FREE_TRIES, lock: 0 } : LIMITS[kind];
    const r = this.sql.all<{ count: number; window_start: number }>(`SELECT count, window_start FROM limits WHERE key = ?`, key)[0];
    const fresh = !r || now - r.window_start > lim.window;
    const count = fresh ? 1 : r.count + 1;
    let lock = 0;
    if (kind === "user") {
      if (count >= USER_FREE_TRIES) lock = Math.min(3_600_000, 30_000 * 2 ** (count - USER_FREE_TRIES));
    } else if (count >= lim.max) lock = lim.lock;
    this.sql.run(
      `INSERT INTO limits (key, count, window_start, lock_until) VALUES (?, ?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET count = excluded.count, window_start = excluded.window_start, lock_until = excluded.lock_until`,
      key,
      count,
      fresh ? now : r.window_start,
      lock ? now + lock : 0,
    );
    // forget stale rows now and then so the table stays small
    if (Math.random() < 0.02) this.sql.run(`DELETE FROM limits WHERE lock_until < ? AND window_start < ?`, now, now - 2 * DAY);
    return Math.ceil(lock / 1000);
  }

  private checkLocks(...keys: string[]) {
    const wait = Math.max(...keys.map((k) => this.lockedFor(k)));
    if (wait > 0) fail(429, "locked", { wait });
  }

  // ------------------------------------------------------------------ sessions

  private async startSession(req: Request, cookies: string[], user: { id: string; family_id: string; kind: string }, stay: boolean) {
    const now = this.now();
    const token = randomToken();
    const life = stay ? LIFE[user.kind === "parent" ? "parent" : "child"] : SHORT_SESSION;
    this.sql.run(
      `INSERT INTO sessions (id, token_hash, family_id, user_id, created, last_seen, expires, stay, label) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      randomId("s"),
      await sha256hex(token),
      user.family_id,
      user.id,
      now,
      now,
      now + life,
      stay ? 1 : 0,
      deviceLabel(req.headers.get("user-agent")),
    );
    cookies.push(this.cookie(req, token, stay ? life : null));
  }

  private secure(req: Request): boolean {
    const u = new URL(req.url);
    return u.protocol === "https:" || u.hostname === "localhost" || u.hostname === "127.0.0.1";
  }

  private cookie(req: Request, token: string, life: number | null): string {
    return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax${this.secure(req) ? "; Secure" : ""}${life ? `; Max-Age=${Math.floor(life / 1000)}` : ""}`;
  }

  private clearCookie(req: Request): string {
    return `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax${this.secure(req) ? "; Secure" : ""}; Max-Age=0`;
  }

  private async lookup(token: string): Promise<{ info: SessionInfo; refreshed: number | null } | null> {
    const now = this.now();
    const r = this.sql.all<{ id: string; family_id: string; user_id: string; created: number; last_seen: number; expires: number; stay: number; kind: string; self_managed: number; independent: number }>(
      `SELECT s.id, s.family_id, s.user_id, s.created, s.last_seen, s.expires, s.stay, u.kind, u.self_managed, f.independent
         FROM sessions s JOIN users u ON u.id = s.user_id JOIN families f ON f.id = s.family_id WHERE s.token_hash = ?`,
      await sha256hex(token),
    )[0];
    if (!r) return null;
    if (r.expires <= now) {
      this.sql.run(`DELETE FROM sessions WHERE id = ?`, r.id);
      return null;
    }
    let refreshed: number | null = null;
    // "stay signed in" sessions slide: used at least once a day, they keep going
    if (now - r.last_seen > DAY) {
      const life = r.stay ? LIFE[r.kind === "parent" ? "parent" : "child"] : 0;
      const expires = r.stay ? now + life : r.expires;
      this.sql.run(`UPDATE sessions SET last_seen = ?, expires = ? WHERE id = ?`, now, expires, r.id);
      if (r.stay) refreshed = life;
    }
    return {
      info: { sid: r.id, familyId: r.family_id, userId: r.user_id, kind: r.kind === "parent" ? "parent" : "child", selfManaged: r.self_managed === 1 || r.independent === 1, independent: r.independent === 1 },
      refreshed,
    };
  }

  private async requireSession(req: Request, cookies: string[]): Promise<SessionInfo> {
    const token = readCookie(req.headers.get("cookie"));
    const found = token ? await this.lookup(token) : null;
    if (!found) {
      if (token) cookies.push(this.clearCookie(req));
      return fail(401, "signed_out");
    }
    if (found.refreshed && token) cookies.push(this.cookie(req, token, found.refreshed));
    return found.info;
  }

  // ------------------------------------------------------------------ users

  private user(id: string): UserRow | undefined {
    return this.sql.all<UserRow>(`SELECT * FROM users WHERE id = ?`, id)[0];
  }

  private familyChild(s: SessionInfo, childId: string): UserRow {
    const c = this.user(childId);
    if (!c || c.kind !== "child" || c.family_id !== s.familyId) fail(404, "no_child");
    return c as UserRow;
  }

  /** Learning points of the family's children, and only the points: never a sibling's scores or mistakes. */
  private familyRanking(s: SessionInfo) {
    if (s.independent || !this.settings(s.familyId).ranking) return { ok: true, members: [] };
    const rows = this.sql.all<{ id: string; v: string | null }>(
      `SELECT u.id AS id, i.v AS v FROM users u LEFT JOIN save_items i ON i.child_id = u.id AND i.k = '@store:ajarn.school.v1' WHERE u.family_id = ? AND u.kind = 'child' ORDER BY u.created`,
      s.familyId,
    );
    const members = rows.map((r) => {
      let pts: Points = { total: 0, days: {} };
      try {
        const p = pointsOf(JSON.parse(r.v ?? "{}") ?? {});
        if (Number.isFinite(p.total) && p.days && typeof p.days === "object") {
          const recent = Object.entries(p.days).filter(([d, n]) => /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(n)).sort(([a], [b]) => (a < b ? -1 : 1)).slice(-14);
          pts = { total: p.total, days: Object.fromEntries(recent) };
        }
      } catch {
        /* unreadable save: no points */
      }
      return { id: r.id, pts };
    });
    return { ok: true, members };
  }

  /** Re-check the signed-in person's password before anything sensitive (shared tablets). */
  private async recheck(s: SessionInfo, key: unknown) {
    if (!isClientKey(key)) fail(400, "password_needed");
    this.checkLocks(`u:${s.userId}`);
    const me = this.user(s.userId) as UserRow;
    const v = await verifyKey(key as string, me.pw, this.iter);
    if (!v.ok) {
      const wait = this.hit(`u:${s.userId}`, "user");
      fail(403, "wrong_password", wait ? { wait } : {});
    }
  }

  private freeUsername(raw: unknown): string {
    const u = checkUsername(raw);
    if (!u.ok) return fail(400, "bad_username", { problem: u.problem });
    if (this.sql.all(`SELECT 1 FROM users WHERE username = ?`, u.username).length) fail(409, "username_taken");
    return u.username;
  }

  private publicChild(c: UserRow, full: boolean) {
    return full
      ? { id: c.id, username: c.username, name: c.name, avatar: c.avatar, age: c.age, selfManaged: c.self_managed === 1 }
      : { id: c.id, name: c.name, avatar: c.avatar, age: c.age };
  }

  private settings(familyId: string): FamilySettings {
    const r = this.sql.all<{ settings: string; independent: number }>(`SELECT settings, independent FROM families WHERE id = ?`, familyId)[0];
    let v: Partial<FamilySettings> = {};
    try {
      v = JSON.parse(r?.settings ?? "{}");
    } catch {
      /* defaults */
    }
    const out = { ...DEFAULT_SETTINGS, ...v };
    // independent accounts never get live voice
    if (r?.independent) out.liveVoice = false;
    return out;
  }

  private me(s: SessionInfo) {
    const me = this.user(s.userId) as UserRow;
    const all = this.sql.all<UserRow>(`SELECT * FROM users WHERE family_id = ? ORDER BY created`, s.familyId);
    const isParent = s.kind === "parent";
    return {
      role: s.kind,
      familyId: s.familyId,
      independent: s.independent,
      selfManaged: s.kind === "child" && s.selfManaged,
      user: { id: me.id, username: me.username, name: me.name, avatar: me.avatar, age: me.age, hasRecovery: !!me.recovery },
      children: all.filter((u) => u.kind === "child").map((c) => this.publicChild(c, isParent || c.id === me.id)),
      guardians: isParent ? all.filter((u) => u.kind === "parent").map((g) => ({ id: g.id, username: g.username, name: g.name, me: g.id === me.id })) : [],
      settings: this.settings(s.familyId),
      features: this.features(),
      membership: this.membershipFor(s),
    };
  }

  // ------------------------------------------------------------------ sign up, sign in, recovery

  private async signup(b: Record<string, unknown>, ip: string, req: Request, cookies: string[]) {
    this.checkLocks(`signup:${ip}`);
    const username = this.freeUsername(b.username);
    if (!isClientKey(b.key)) fail(400, "bad_password");
    const name = checkName(b.name ?? "Parent") ?? "Parent";
    const now = this.now();
    const familyId = randomId("f");
    const code = newRecoveryCode();
    const pw = await hashKey(b.key as string, this.iter);
    const rec = await hashRecovery(code);
    const user = { id: randomId("p"), family_id: familyId, kind: "parent" };
    try {
      this.sql.tx(() => {
        this.sql.run(`INSERT INTO families (id, created, independent, settings) VALUES (?, ?, 0, ?)`, familyId, now, JSON.stringify(DEFAULT_SETTINGS));
        this.sql.run(
          `INSERT INTO users (id, family_id, kind, username, name, avatar, age, pw, recovery, self_managed, save_ver, created) VALUES (?, ?, 'parent', ?, ?, '🧑', NULL, ?, ?, 0, 0, ?)`,
          user.id,
          familyId,
          username,
          name,
          pw,
          rec,
          now,
        );
      });
    } catch {
      fail(409, "username_taken");
    }
    this.hit(`signup:${ip}`, "signup");
    await this.startSession(req, cookies, user, b.stay === true);
    return Response.json({ ok: true, role: "parent", recoveryCode: code });
  }

  /** Someone with no family (a teen or an adult), for the free English ladder. Off unless ALLOW_INDEPENDENT_ACCOUNTS is set (see docs/accounts.md). */
  private async signupIndependent(b: Record<string, unknown>, ip: string, req: Request, cookies: string[]) {
    if (!this.cfg.allowIndependent) fail(404, "not_found");
    this.checkLocks(`signup:${ip}`);
    const age = checkAge(b.age, MAX_OWN_AGE);
    if (age === null) fail(400, "bad_age");
    if ((age as number) < this.cfg.independentMinAge) fail(403, "too_young", { minAge: this.cfg.independentMinAge });
    const username = this.freeUsername(b.username);
    if (!isClientKey(b.key)) fail(400, "bad_password");
    const name = checkName(b.name);
    if (!name) fail(400, "bad_name");
    const avatar = checkAvatar(b.avatar) ?? "🙂";
    const now = this.now();
    const familyId = randomId("f");
    const code = newRecoveryCode();
    const pw = await hashKey(b.key as string, this.iter);
    const rec = await hashRecovery(code);
    const user = { id: randomId("c"), family_id: familyId, kind: "child" };
    const settings = { ...DEFAULT_SETTINGS, liveVoice: false };
    try {
      this.sql.tx(() => {
        this.sql.run(`INSERT INTO families (id, created, independent, settings) VALUES (?, ?, 1, ?)`, familyId, now, JSON.stringify(settings));
        this.sql.run(
          `INSERT INTO users (id, family_id, kind, username, name, avatar, age, pw, recovery, self_managed, save_ver, created) VALUES (?, ?, 'child', ?, ?, ?, ?, ?, ?, 1, 0, ?)`,
          user.id,
          familyId,
          username,
          name,
          avatar,
          age,
          pw,
          rec,
          now,
        );
      });
    } catch {
      fail(409, "username_taken");
    }
    this.hit(`signup:${ip}`, "signup");
    await this.startSession(req, cookies, user, b.stay !== false);
    return Response.json({ ok: true, role: "child", childId: user.id, recoveryCode: code });
  }

  private async login(b: Record<string, unknown>, ip: string, req: Request, cookies: string[]) {
    if (!isClientKey(b.key)) fail(400, "bad_password");
    const u = checkUsername(b.username);
    const name = u.ok ? u.username : String(b.username ?? "").toLowerCase().slice(0, 40);
    this.checkLocks(`ip:${ip}`, `n:${name}`);
    const user = u.ok ? this.sql.all<UserRow>(`SELECT * FROM users WHERE username = ?`, name)[0] : undefined;
    if (user) this.checkLocks(`u:${user.id}`);
    let ok = false;
    let rehash = false;
    if (user) ({ ok, rehash } = await verifyKey(b.key as string, user.pw, this.iter));
    else await dummyVerify(b.key as string, this.iter);
    if (!ok || !user) {
      const w1 = this.hit(`ip:${ip}`, "ip");
      const w2 = this.hit(user ? `u:${user.id}` : `n:${name}`, "user");
      const wait = Math.max(w1, w2);
      return fail(401, "wrong", wait ? { wait } : {});
    }
    this.sql.run(`DELETE FROM limits WHERE key = ?`, `u:${user.id}`);
    if (rehash) this.sql.run(`UPDATE users SET pw = ? WHERE id = ?`, await hashKey(b.key as string, this.iter), user.id);
    await this.startSession(req, cookies, user, b.stay === true);
    return Response.json({ ok: true, role: user.kind, childId: user.kind === "child" ? user.id : null });
  }

  /** Forgot password: username + recovery code + new password. Gives a NEW recovery code and signs out every other device. */
  private async recover(b: Record<string, unknown>, ip: string, req: Request, cookies: string[]) {
    if (!isClientKey(b.key)) fail(400, "bad_password");
    const u = checkUsername(b.username);
    const name = u.ok ? u.username : String(b.username ?? "").toLowerCase().slice(0, 40);
    this.checkLocks(`ip:${ip}`, `r:${name}`);
    const user = u.ok ? this.sql.all<UserRow>(`SELECT * FROM users WHERE username = ?`, name)[0] : undefined;
    const given = await hashRecovery(typeof b.code === "string" ? b.code.slice(0, 40) : "");
    const ok = !!user?.recovery && sameText(given, user.recovery);
    if (!ok || !user) {
      const w1 = this.hit(`ip:${ip}`, "ip");
      const w2 = this.hit(`r:${name}`, "user");
      const wait = Math.max(w1, w2);
      return fail(401, "wrong_code", wait ? { wait } : {});
    }
    const code = newRecoveryCode();
    const pw = await hashKey(b.key as string, this.iter);
    const rec = await hashRecovery(code);
    this.sql.tx(() => {
      this.sql.run(`UPDATE users SET pw = ?, recovery = ? WHERE id = ?`, pw, rec, user.id);
      this.sql.run(`DELETE FROM sessions WHERE user_id = ?`, user.id);
      this.sql.run(`DELETE FROM limits WHERE key IN (?, ?, ?)`, `u:${user.id}`, `r:${name}`, `n:${name}`);
    });
    await this.startSession(req, cookies, user, false);
    return Response.json({ ok: true, role: user.kind, childId: user.kind === "child" ? user.id : null, recoveryCode: code });
  }

  /** Owner only (scripts/admin-reset-parent.mjs): a new recovery code for a parent (or an independent account). */
  /** The owner's ADMIN_RESET_TOKEN (Bearer), with the admin lockout. Unset token = the admin endpoints don't exist. */
  private async adminAuth(req: Request, ip: string) {
    const token = this.cfg.adminToken;
    if (!token || token.length < 16) return fail(404, "not_found");
    this.checkLocks(`admin:${ip}`);
    const given = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
    if (!sameText(await sha256hex(given), await sha256hex(token))) {
      this.hit(`admin:${ip}`, "admin");
      return fail(403, "forbidden");
    }
  }

  private async adminReset(req: Request, ip: string) {
    await this.adminAuth(req, ip);
    const b = await this.body(req);
    const u = checkUsername(b.username);
    if (!u.ok) return fail(400, "bad_username");
    const user = this.sql.all<UserRow & { independent: number }>(
      `SELECT u.*, f.independent FROM users u JOIN families f ON f.id = u.family_id WHERE u.username = ?`,
      u.username,
    )[0];
    if (!user || (user.kind !== "parent" && !user.independent)) return fail(404, "no_such_parent");
    const code = newRecoveryCode();
    this.sql.run(`UPDATE users SET recovery = ? WHERE id = ?`, await hashRecovery(code), user.id);
    this.sql.run(`DELETE FROM limits WHERE key IN (?, ?)`, `u:${user.id}`, `r:${u.username}`);
    return Response.json({ ok: true, username: user.username, recoveryCode: code });
  }

  private async newRecovery(s: SessionInfo, b: Record<string, unknown>) {
    if (s.kind !== "parent" && !s.independent) fail(403, "parent_only");
    await this.recheck(s, b.key);
    const code = newRecoveryCode();
    this.sql.run(`UPDATE users SET recovery = ? WHERE id = ?`, await hashRecovery(code), s.userId);
    return Response.json({ ok: true, recoveryCode: code });
  }

  private async changeOwnPassword(s: SessionInfo, b: Record<string, unknown>) {
    if (s.kind === "child" && !s.selfManaged) fail(403, "ask_parent");
    await this.recheck(s, b.key);
    if (!isClientKey(b.newKey)) fail(400, "bad_password");
    this.sql.run(`UPDATE users SET pw = ? WHERE id = ?`, await hashKey(b.newKey as string, this.iter), s.userId);
    return Response.json({ ok: true });
  }

  // ------------------------------------------------------------------ family management (guardians)

  private async addChild(s: SessionInfo, b: Record<string, unknown>) {
    const count = this.sql.all<{ n: number }>(`SELECT COUNT(*) AS n FROM users WHERE family_id = ? AND kind = 'child'`, s.familyId)[0].n;
    if (count >= MAX_CHILDREN) fail(400, "too_many_children");
    const planMax = maxChildrenFor(this.access(s.familyId));
    if (planMax !== null && count >= planMax) fail(400, "plan_children_limit", { max: planMax });
    const username = this.freeUsername(b.username);
    if (!isClientKey(b.key)) fail(400, "bad_password");
    const name = checkName(b.name);
    if (!name) fail(400, "bad_name");
    const age = checkAge(b.age);
    if (age === null) fail(400, "bad_age");
    const avatar = checkAvatar(b.avatar) ?? "🦁";
    const id = randomId("c");
    const pw = await hashKey(b.key as string, this.iter);
    try {
      this.sql.run(
        `INSERT INTO users (id, family_id, kind, username, name, avatar, age, pw, recovery, self_managed, save_ver, created) VALUES (?, ?, 'child', ?, ?, ?, ?, ?, NULL, 0, 0, ?)`,
        id,
        s.familyId,
        username,
        name,
        avatar,
        age,
        pw,
        this.now(),
      );
    } catch {
      fail(409, "username_taken");
    }
    return Response.json({ ok: true, child: this.publicChild(this.user(id) as UserRow, true) });
  }

  /** Parents edit any child; a self-managed child edits their own nickname and avatar. */
  private editChild(s: SessionInfo, childId: string, b: Record<string, unknown>) {
    const c = this.familyChild(s, childId);
    const parent = s.kind === "parent";
    if (!parent && !(s.selfManaged && s.userId === childId)) fail(403, "parent_only");
    const sets: string[] = [];
    const vals: SqlVal[] = [];
    if (b.name !== undefined) {
      const n = checkName(b.name);
      if (!n) fail(400, "bad_name");
      sets.push("name = ?");
      vals.push(n);
    }
    if (b.avatar !== undefined) {
      const a = checkAvatar(b.avatar);
      if (!a) fail(400, "bad_avatar");
      sets.push("avatar = ?");
      vals.push(a);
    }
    if (b.age !== undefined) {
      if (!parent) fail(403, "parent_only");
      // an adult who linked a parent account keeps their age when the form is saved unchanged
      const a = b.age === c.age ? c.age : checkAge(b.age);
      if (a === null) fail(400, "bad_age");
      sets.push("age = ?");
      vals.push(a);
    }
    if (b.selfManaged !== undefined) {
      if (!parent || typeof b.selfManaged !== "boolean") fail(403, "parent_only");
      sets.push("self_managed = ?");
      vals.push(b.selfManaged ? 1 : 0);
    }
    if (sets.length) this.sql.run(`UPDATE users SET ${sets.join(", ")} WHERE id = ?`, ...vals, c.id);
    return Response.json({ ok: true, child: this.publicChild(this.user(c.id) as UserRow, true) });
  }

  private async resetChildPassword(s: SessionInfo, childId: string, b: Record<string, unknown>) {
    const c = this.familyChild(s, childId);
    await this.recheck(s, b.parentKey);
    if (!isClientKey(b.key)) fail(400, "bad_password");
    let username = c.username;
    if (b.username !== undefined && String(b.username).trim().toLowerCase() !== c.username) username = this.freeUsername(b.username);
    const pw = await hashKey(b.key as string, this.iter);
    try {
      this.sql.run(`UPDATE users SET pw = ?, username = ? WHERE id = ?`, pw, username, c.id);
    } catch {
      fail(409, "username_taken");
    }
    this.sql.run(`DELETE FROM limits WHERE key = ?`, `u:${c.id}`);
    return Response.json({ ok: true, child: this.publicChild(this.user(c.id) as UserRow, true) });
  }

  private async removeChild(s: SessionInfo, childId: string, b: Record<string, unknown>) {
    const c = this.familyChild(s, childId);
    await this.recheck(s, b.parentKey);
    this.sql.tx(() => this.deleteUser(c.id));
    return Response.json({ ok: true });
  }

  private deleteUser(id: string) {
    this.sql.run(`DELETE FROM save_items WHERE child_id = ?`, id);
    this.sql.run(`DELETE FROM save_backups WHERE child_id = ?`, id);
    this.sql.run(`DELETE FROM sessions WHERE user_id = ?`, id);
    this.sql.run(`DELETE FROM limits WHERE key = ?`, `u:${id}`);
    this.sql.run(`DELETE FROM ai_turns WHERE user_id = ?`, id);
    this.sql.run(`DELETE FROM users WHERE id = ?`, id);
  }

  private async addGuardian(s: SessionInfo, b: Record<string, unknown>) {
    await this.recheck(s, b.parentKey);
    const count = this.sql.all<{ n: number }>(`SELECT COUNT(*) AS n FROM users WHERE family_id = ? AND kind = 'parent'`, s.familyId)[0].n;
    if (count >= MAX_GUARDIANS) fail(400, "too_many_guardians");
    const username = this.freeUsername(b.username);
    if (!isClientKey(b.key)) fail(400, "bad_password");
    const name = checkName(b.name ?? "Parent") ?? "Parent";
    const code = newRecoveryCode();
    const id = randomId("p");
    const pw = await hashKey(b.key as string, this.iter);
    const rec = await hashRecovery(code);
    try {
      this.sql.run(
        `INSERT INTO users (id, family_id, kind, username, name, avatar, age, pw, recovery, self_managed, save_ver, created) VALUES (?, ?, 'parent', ?, ?, '🧑', NULL, ?, ?, 0, 0, ?)`,
        id,
        s.familyId,
        username,
        name,
        pw,
        rec,
        this.now(),
      );
    } catch {
      fail(409, "username_taken");
    }
    return Response.json({ ok: true, guardian: { id, username, name }, recoveryCode: code });
  }

  /** One guardian resets the other's password (the way back when someone loses both password and code). */
  private async resetGuardian(s: SessionInfo, id: string, b: Record<string, unknown>) {
    const g = this.user(id);
    if (!g || g.kind !== "parent" || g.family_id !== s.familyId) fail(404, "no_guardian");
    await this.recheck(s, b.parentKey);
    if (!isClientKey(b.key)) fail(400, "bad_password");
    const pw = await hashKey(b.key as string, this.iter);
    this.sql.tx(() => {
      this.sql.run(`UPDATE users SET pw = ? WHERE id = ?`, pw, id);
      if (id !== s.userId) this.sql.run(`DELETE FROM sessions WHERE user_id = ?`, id);
      this.sql.run(`DELETE FROM limits WHERE key = ?`, `u:${id}`);
    });
    return Response.json({ ok: true });
  }

  private async removeGuardian(s: SessionInfo, id: string, b: Record<string, unknown>, req: Request, cookies: string[]) {
    const g = this.user(id);
    if (!g || g.kind !== "parent" || g.family_id !== s.familyId) fail(404, "no_guardian");
    await this.recheck(s, b.parentKey);
    const count = this.sql.all<{ n: number }>(`SELECT COUNT(*) AS n FROM users WHERE family_id = ? AND kind = 'parent'`, s.familyId)[0].n;
    if (count <= 1) fail(400, "last_guardian");
    this.sql.tx(() => this.deleteUser(id));
    if (id === s.userId) cookies.push(this.clearCookie(req));
    return Response.json({ ok: true, signedOut: id === s.userId });
  }

  /** Hand this device to a child without typing their password (the parent is right there). */
  private async switchToChild(s: SessionInfo, b: Record<string, unknown>, req: Request, cookies: string[]) {
    if (!isChildId(b.childId)) fail(400, "no_child");
    const c = this.familyChild(s, b.childId as string);
    this.sql.run(`DELETE FROM sessions WHERE id = ?`, s.sid);
    await this.startSession(req, cookies, c, true);
    return Response.json({ ok: true, role: "child", childId: c.id });
  }

  private putSettings(s: SessionInfo, b: Record<string, unknown>) {
    const cur = this.settings(s.familyId);
    for (const k of Object.keys(DEFAULT_SETTINGS) as (keyof FamilySettings)[]) if (typeof b[k] === "boolean") cur[k] = b[k] as boolean;
    if (s.independent) cur.liveVoice = false;
    this.sql.run(`UPDATE families SET settings = ? WHERE id = ?`, JSON.stringify(cur), s.familyId);
    return { ok: true, settings: cur };
  }

  /** An independent account adds a parent and becomes a normal family; progress stays. */
  private async linkParent(s: SessionInfo, b: Record<string, unknown>) {
    if (!s.independent || s.kind !== "child") fail(403, "not_independent");
    const username = this.freeUsername(b.username);
    if (!isClientKey(b.key)) fail(400, "bad_password");
    const name = checkName(b.name ?? "Parent") ?? "Parent";
    const code = newRecoveryCode();
    const id = randomId("p");
    const pw = await hashKey(b.key as string, this.iter);
    const rec = await hashRecovery(code);
    try {
      this.sql.tx(() => {
        this.sql.run(
          `INSERT INTO users (id, family_id, kind, username, name, avatar, age, pw, recovery, self_managed, save_ver, created) VALUES (?, ?, 'parent', ?, ?, '🧑', NULL, ?, ?, 0, 0, ?)`,
          id,
          s.familyId,
          username,
          name,
          pw,
          rec,
          this.now(),
        );
        this.sql.run(`UPDATE families SET independent = 0 WHERE id = ?`, s.familyId);
        // the teen stays in charge of their own settings until the parent switches that off
        this.sql.run(`UPDATE users SET recovery = NULL, self_managed = 1 WHERE id = ?`, s.userId);
      });
    } catch {
      fail(409, "username_taken");
    }
    return Response.json({ ok: true, guardian: { id, username, name }, recoveryCode: code });
  }

  private listSessions(s: SessionInfo) {
    const rows = this.sql.all<{ id: string; user_id: string; created: number; last_seen: number; label: string; stay: number; name: string; kind: string }>(
      `SELECT s.id, s.user_id, s.created, s.last_seen, s.label, s.stay, u.name, u.kind FROM sessions s JOIN users u ON u.id = s.user_id
        WHERE ${s.kind === "parent" ? "s.family_id" : "s.user_id"} = ? AND s.expires > ? ORDER BY s.last_seen DESC`,
      s.kind === "parent" ? s.familyId : s.userId,
      this.now(),
    );
    return { sessions: rows.map((r) => ({ id: r.id, who: r.name, kind: r.kind, label: r.label, lastSeen: r.last_seen, created: r.created, stay: r.stay === 1, current: r.id === s.sid })) };
  }

  private revokeOne(s: SessionInfo, id: string, req: Request, cookies: string[]) {
    const r = this.sql.all<{ family_id: string; user_id: string }>(`SELECT family_id, user_id FROM sessions WHERE id = ?`, id)[0];
    if (!r || (s.kind === "parent" ? r.family_id !== s.familyId : r.user_id !== s.userId)) return fail(404, "no_session");
    this.sql.run(`DELETE FROM sessions WHERE id = ?`, id);
    if (id === s.sid) cookies.push(this.clearCookie(req));
    return Response.json({ ok: true, signedOut: id === s.sid });
  }

  private async revokeAll(s: SessionInfo, b: Record<string, unknown>, req: Request, cookies: string[]) {
    await this.recheck(s, b.key);
    if (b.scope === "family") {
      if (s.kind !== "parent") fail(403, "parent_only");
      this.sql.run(`DELETE FROM sessions WHERE family_id = ?`, s.familyId);
    } else this.sql.run(`DELETE FROM sessions WHERE user_id = ?`, s.userId);
    cookies.push(this.clearCookie(req));
    return Response.json({ ok: true, signedOut: true });
  }

  /** Deletes the whole family: guardians, children, every cloud save and backup, every session. */
  private async deleteFamily(s: SessionInfo, b: Record<string, unknown>, req: Request, cookies: string[]) {
    if (s.kind !== "parent" && !s.independent) fail(403, "parent_only");
    if (b.confirm !== "DELETE") fail(400, "confirm_needed");
    await this.recheck(s, b.key);
    // stop a paid web subscription first, so a deleted family is never charged again (receipts stay with the provider)
    const ent = this.entitlement(s.familyId);
    if (this.cfg.billing && ent.subscriptionId && ent.source === this.cfg.billing.source && ["trialing", "active", "past_due", "grace"].includes(ent.status)) {
      await this.cfg.billing.cancel(s.familyId, ent).catch(() => undefined);
    }
    const ids = this.sql.all<{ id: string }>(`SELECT id FROM users WHERE family_id = ?`, s.familyId).map((r) => r.id);
    this.sql.tx(() => {
      for (const id of ids) this.deleteUser(id);
      this.sql.run(`DELETE FROM sessions WHERE family_id = ?`, s.familyId);
      this.sql.run(`DELETE FROM entitlements WHERE family_id = ?`, s.familyId);
      this.sql.run(`DELETE FROM entitlement_history WHERE family_id = ?`, s.familyId);
      this.sql.run(`DELETE FROM checkouts WHERE family_id = ?`, s.familyId);
      this.sql.run(`DELETE FROM families WHERE id = ?`, s.familyId);
    });
    cookies.push(this.clearCookie(req));
    return Response.json({ ok: true, deleted: ids.length });
  }

  // ------------------------------------------------------------------ cloud saves

  private mayUseSave(s: SessionInfo, childId: string) {
    this.familyChild(s, childId);
    if (s.kind !== "parent" && s.userId !== childId) fail(403, "not_yours");
  }

  /** Everything that changed since version `since` (deleted values come back as null). */
  private pull(childId: string, since: number) {
    const ver = (this.user(childId) as UserRow).save_ver;
    const from = Number.isFinite(since) && since > 0 && since <= ver ? since : 0;
    const items = this.sql.all<{ k: string; v: string | null; ver: number }>(`SELECT k, v, ver FROM save_items WHERE child_id = ? AND ver > ? ORDER BY ver`, childId, from);
    return { ver, items };
  }

  /**
   * Saves changed values. Each value says which version it was based on: if nobody else saved it
   * since, it is written. If another device did (two tablets, same child), the newer change wins
   * (last write wins, by when it was made) and the other copy is kept in save_backups.
   */
  private push(childId: string, b: Record<string, unknown>, s?: SessionInfo) {
    const list = Array.isArray(b.items) ? b.items : fail(400, "bad_items");
    if ((list as unknown[]).length > 200) fail(413, "too_many_items");
    const now = this.now();
    const clean = (list as unknown[]).map((raw) => {
      const it = raw as Record<string, unknown>;
      if (!it || typeof it !== "object" || !isItemKey(it.k, childId)) return fail(400, "bad_key");
      if (it.v !== null && (typeof it.v !== "string" || it.v.length > MAX_ITEM)) return fail(413, "item_too_big", { k: it.k });
      const base = Number(it.base);
      const at = Number(it.at);
      return { k: it.k as string, v: it.v as string | null, base: Number.isInteger(base) && base >= 0 ? base : 0, at: Number.isFinite(at) ? Math.min(Math.max(at, 0), now) : now };
    });
    const results: { k: string; ver: number; result: "ok" | "replaced" | "kept"; v?: string | null }[] = [];
    this.sql.tx(() => {
      let ver = (this.user(childId) as UserRow).save_ver;
      for (const it of clean) {
        const cur = this.sql.all<{ v: string | null; ver: number; at: number }>(`SELECT v, ver, at FROM save_items WHERE child_id = ? AND k = ?`, childId, it.k)[0];
        if (s && s.kind === "child" && !childMayWrite(it.k, s.selfManaged)) {
          // Family Schedule rules come from the parent area: a child's device gets the cloud copy back
          results.push({ k: it.k, ver: cur?.ver ?? 0, result: "kept", v: cur?.v ?? null });
          continue;
        }
        let result: "ok" | "replaced" | "kept" = "ok";
        if (cur && cur.ver !== it.base) {
          if (cur.v === it.v) {
            results.push({ k: it.k, ver: cur.ver, result: "ok" });
            continue;
          }
          if (it.at >= cur.at) {
            result = "replaced";
            this.backup(childId, it.k, cur.v, cur.at, "replaced by a newer change from another device");
          } else {
            this.backup(childId, it.k, it.v, it.at, "an older change from another device");
            results.push({ k: it.k, ver: cur.ver, result: "kept", v: cur.v });
            continue;
          }
        }
        ver += 1;
        this.sql.run(
          `INSERT INTO save_items (child_id, k, v, ver, at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(child_id, k) DO UPDATE SET v = excluded.v, ver = excluded.ver, at = excluded.at`,
          childId,
          it.k,
          it.v,
          ver,
          it.at,
        );
        results.push({ k: it.k, ver, result });
      }
      const size = this.sql.all<{ n: number; bytes: number }>(`SELECT COUNT(*) AS n, COALESCE(SUM(LENGTH(v)), 0) AS bytes FROM save_items WHERE child_id = ?`, childId)[0];
      if (size.n > MAX_ITEMS) fail(413, "save_too_big");
      if (size.bytes > MAX_CHILD_BYTES) fail(413, "save_too_big");
      this.sql.run(`UPDATE users SET save_ver = ? WHERE id = ?`, ver, childId);
    });
    return { ok: true, ver: (this.user(childId) as UserRow).save_ver, results };
  }

  private backup(childId: string, k: string, v: string | null, at: number, why: string) {
    this.sql.run(`INSERT INTO save_backups (child_id, k, v, at, saved, why) VALUES (?, ?, ?, ?, ?, ?)`, childId, k, v, at, this.now(), why);
    this.sql.run(
      `DELETE FROM save_backups WHERE child_id = ? AND id NOT IN (SELECT id FROM save_backups WHERE child_id = ? ORDER BY id DESC LIMIT ?)`,
      childId,
      childId,
      BACKUPS_KEPT,
    );
  }

  private listBackups(childId: string) {
    const rows = this.sql.all<{ id: number; k: string; at: number; saved: number; why: string; size: number }>(
      `SELECT id, k, at, saved, why, COALESCE(LENGTH(v), 0) AS size FROM save_backups WHERE child_id = ? ORDER BY id DESC`,
      childId,
    );
    return { backups: rows };
  }

  /** Puts a backed-up copy back as the newest version (the current one becomes a backup itself). */
  private restoreBackup(childId: string, b: Record<string, unknown>) {
    const id = Number(b.id);
    const bk = this.sql.all<{ k: string; v: string | null }>(`SELECT k, v FROM save_backups WHERE id = ? AND child_id = ?`, Number.isInteger(id) ? id : -1, childId)[0];
    if (!bk) return fail(404, "no_backup");
    const cur = this.sql.all<{ v: string | null; ver: number }>(`SELECT v, ver FROM save_items WHERE child_id = ? AND k = ?`, childId, bk.k)[0];
    return this.push(childId, { items: [{ k: bk.k, v: bk.v, base: cur?.ver ?? 0, at: this.now() }] });
  }

  /** For the family features in Botopia (team stars, levels made by brothers and sisters): the other
   *  children's Botopia saves only, read-only. Tutor chats and School records stay private. */
  private familyBotopia(s: SessionInfo) {
    const kids = this.sql.all<{ id: string }>(`SELECT id FROM users WHERE family_id = ? AND kind = 'child' AND id != ?`, s.familyId, s.userId);
    return {
      members: kids.map(({ id }) => {
        const k = `ajarn.botopia.v1.${id}`;
        const r = this.sql.all<{ v: string | null; ver: number }>(`SELECT v, ver FROM save_items WHERE child_id = ? AND k = ?`, id, k)[0];
        return { childId: id, k, v: r?.v ?? null, ver: r?.ver ?? 0 };
      }),
    };
  }

  // ------------------------------------------------------------------ membership (docs/membership.md)

  /** The family's entitlement after time has done its work (trial over, grace over...), saved if it changed. */
  private entitlement(familyId: string): Entitlement {
    const r = this.sql.all<EntRow>(`SELECT * FROM entitlements WHERE family_id = ?`, familyId)[0];
    if (!r) return { ...NO_ENTITLEMENT };
    const e: Entitlement = {
      plan: isPlanId(r.plan) ? r.plan : "free",
      status: r.status as Status,
      periodEnd: r.period_end,
      trialEnd: r.trial_end,
      cancelAtEnd: r.cancel_at_end === 1,
      source: (r.source as Source | null) ?? null,
      customerId: r.customer_id,
      subscriptionId: r.subscription_id,
      updated: r.updated,
    };
    const t = tick(e, this.now());
    if (t.status !== e.status) this.putEntitlement(familyId, t, "time");
    return t;
  }

  private putEntitlement(familyId: string, e: Entitlement, why: string, ref: string | null = null) {
    this.sql.tx(() => {
      this.sql.run(
        `INSERT INTO entitlements (family_id, plan, status, period_end, trial_end, cancel_at_end, source, customer_id, subscription_id, updated)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(family_id) DO UPDATE SET plan = excluded.plan, status = excluded.status, period_end = excluded.period_end, trial_end = excluded.trial_end,
           cancel_at_end = excluded.cancel_at_end, source = excluded.source, customer_id = excluded.customer_id, subscription_id = excluded.subscription_id,
           updated = excluded.updated`,
        familyId,
        e.plan,
        e.status,
        e.periodEnd,
        e.trialEnd,
        e.cancelAtEnd ? 1 : 0,
        e.source,
        e.customerId,
        e.subscriptionId,
        this.now(),
      );
      this.sql.run(`INSERT INTO entitlement_history (family_id, at, plan, status, source, why, ref) VALUES (?, ?, ?, ?, ?, ?, ?)`, familyId, this.now(), e.plan, e.status, e.source, why, ref);
      this.sql.run(
        `DELETE FROM entitlement_history WHERE family_id = ? AND id NOT IN (SELECT id FROM entitlement_history WHERE family_id = ? ORDER BY id DESC LIMIT ?)`,
        familyId,
        familyId,
        HISTORY_KEPT,
      );
    });
  }

  /** What the app needs for can(): is membership on, and which plan's content the family has now. */
  access(familyId: string): Access {
    if (!this.cfg.membershipEnabled) return { enabled: false, plan: "free" };
    return { enabled: true, plan: effectivePlan(this.entitlement(familyId)) };
  }

  /** /me: children get only what can() needs (never prices); guardians also get the status and dates. */
  private membershipFor(s: SessionInfo) {
    const a = this.access(s.familyId);
    if (!a.enabled || (s.kind !== "parent" && !s.independent)) return a;
    const e = this.entitlement(s.familyId);
    return {
      ...a,
      status: e.status,
      subscribedPlan: e.plan,
      periodEnd: e.periodEnd,
      trialEnd: e.trialEnd,
      cancelAtEnd: e.cancelAtEnd,
      source: e.source,
      maxChildren: maxChildrenFor(a),
      trialEndsSoon: trialEndsSoon(e, this.now()),
    };
  }

  /** Worker-only (with session()): who is signed in, and the family's access. */
  async sessionAccess(cookieHeader: string | null): Promise<{ session: SessionInfo | null; access: Access | null }> {
    const session = await this.session(cookieHeader);
    return { session, access: session ? this.access(session.familyId) : null };
  }

  /**
   * Worker-only: count one AI tutor message for the signed-in person against their plan's daily quota.
   * Membership off: always allowed and nothing is counted (today's family cap in ai-quota-do.ts applies).
   */
  async aiTurn(cookieHeader: string | null): Promise<{ ok: boolean; limit: number | null; left?: number; why?: string }> {
    const s = await this.session(cookieHeader);
    if (!s) return { ok: false, limit: null, why: "signed_out" };
    const limit = aiDailyQuota(this.access(s.familyId));
    if (limit === null) return { ok: true, limit: null };
    // the family's day: Thailand time (UTC+7)
    const day = new Date(this.now() + 7 * 3_600_000).toISOString().slice(0, 10);
    const used = this.sql.all<{ n: number }>(`SELECT n FROM ai_turns WHERE user_id = ? AND day = ?`, s.userId, day)[0]?.n ?? 0;
    if (used >= limit) return { ok: false, limit, left: 0, why: "plan_daily_limit" };
    this.sql.run(`INSERT INTO ai_turns (user_id, day, n) VALUES (?, ?, 1) ON CONFLICT(user_id, day) DO UPDATE SET n = n + 1`, s.userId, day);
    this.sql.run(`DELETE FROM ai_turns WHERE day < ?`, new Date(this.now() - 3 * DAY).toISOString().slice(0, 10));
    return { ok: true, limit, left: limit - used - 1 };
  }

  /**
   * Worker-only: may this signed-in child use the Prompt Lab? False when a parent switched off the AI subject or the
   * Prompt Lab for them (the parent-only keys "@profile.aiSubject" / "@profile.promptLab" in the child's save).
   * A parent's own session is always allowed (they are testing).
   */
  async labAllowed(cookieHeader: string | null): Promise<{ ok: boolean; why?: string }> {
    const s = await this.session(cookieHeader);
    if (!s) return { ok: false, why: "signed_out" };
    if (s.kind !== "child") return { ok: true };
    const off = this.sql.all<{ k: string }>(
      `SELECT k FROM save_items WHERE child_id = ? AND k IN ('@profile.aiSubject', '@profile.promptLab') AND v = 'false'`,
      s.userId,
    );
    return off.length ? { ok: false, why: "lab_off" } : { ok: true };
  }

  private billingSummary(s: SessionInfo) {
    const e = this.entitlement(s.familyId);
    const p = this.cfg.billing;
    const history = this.sql.all<{ at: number; plan: string; status: string; source: string | null; why: string }>(
      `SELECT at, plan, status, source, why FROM entitlement_history WHERE family_id = ? ORDER BY id DESC LIMIT 20`,
      s.familyId,
    );
    return {
      enabled: true,
      provider: p ? p.id : null,
      testProvider: !!p?.testOnly,
      plans: Object.values(PLANS)
        .filter((x) => x.forSale)
        .map((x) => ({ id: x.id, name: x.name, priceTHB: x.priceTHB, pricePlaceholder: x.pricePlaceholder, interval: x.interval, maxChildren: x.maxChildren, aiTutorDailyPerChild: x.aiTutorDailyPerChild, trialDays: x.trialDays })),
      free: { maxChildren: PLANS.free.maxChildren, aiTutorDailyPerChild: PLANS.free.aiTutorDailyPerChild },
      current: { ...this.membershipFor(s), subscribedPlan: e.plan },
      trialAvailable: !this.hadTrial(s.familyId),
      history,
      // receipts come from the payment provider once one is connected (its portal, or its receipt e-mails)
      receipts: [] as unknown[],
    };
  }

  private hadTrial(familyId: string): boolean {
    return this.sql.all(`SELECT 1 FROM entitlement_history WHERE family_id = ? AND status = 'trialing' LIMIT 1`, familyId).length > 0;
  }

  /** A signed-in guardian (after the password re-check) starts a checkout on the provider's page. */
  private async billingCheckout(s: SessionInfo, b: Record<string, unknown>, req: Request) {
    if (s.kind !== "parent") fail(403, "parent_only");
    await this.recheck(s, b.key);
    if (!isPlanId(b.plan) || !PLANS[b.plan].forSale) return fail(400, "bad_plan");
    const p = this.cfg.billing;
    if (!p) return fail(503, "billing_unavailable");
    const plan = PLANS[b.plan as PlanId];
    const e = this.entitlement(s.familyId);
    const paying = ["trialing", "active", "past_due", "grace"].includes(e.status) && e.source !== "manual";
    if (paying && e.plan === plan.id) return fail(409, "already_on_plan");
    const checkoutId = randomToken(12);
    this.sql.run(`DELETE FROM checkouts WHERE created < ?`, this.now() - DAY);
    this.sql.run(`INSERT INTO checkouts (id, family_id, plan, created) VALUES (?, ?, ?, ?)`, checkoutId, s.familyId, plan.id, this.now());
    const out = await createCheckout(p, s.familyId, plan, {
      checkoutId,
      trialDays: paying || this.hadTrial(s.familyId) ? 0 : plan.trialDays,
      customerId: e.customerId,
      returnUrl: new URL("/parent/", req.url).toString(),
      current: paying ? e : undefined,
    });
    return Response.json({ ok: true, url: out.url, checkoutId });
  }

  /** Cancel = one clear button: no renewal, the family keeps everything until the paid period ends. */
  private async billingCancel(s: SessionInfo, b: Record<string, unknown>) {
    if (s.kind !== "parent") fail(403, "parent_only");
    await this.recheck(s, b.key);
    const e = this.entitlement(s.familyId);
    if (!["trialing", "active", "past_due", "grace"].includes(e.status)) return fail(409, "nothing_to_cancel");
    if (e.source === "apple" || e.source === "google") return fail(409, "cancel_in_store", { source: e.source });
    if (e.source === "manual") {
      this.putEntitlement(s.familyId, applyEvent(e, { eventId: "", familyId: s.familyId, type: "manual_revoke" }, this.now()), "parent_cancel");
      return Response.json({ ok: true, membership: this.membershipFor(s) });
    }
    const p = this.cfg.billing;
    if (!p) return fail(503, "billing_unavailable");
    const r = await p.cancel(s.familyId, e);
    if (!r.ok) return fail(502, "provider_error");
    this.applyEvents(r.events ?? [], "parent_cancel");
    if (!r.events?.length) this.putEntitlement(s.familyId, applyEvent(e, { eventId: "", familyId: s.familyId, type: "cancel_requested" }, this.now()), "parent_cancel");
    return Response.json({ ok: true, membership: this.membershipFor(s) });
  }

  private async billingPortal(s: SessionInfo) {
    const p = this.cfg.billing;
    const e = this.entitlement(s.familyId);
    return Response.json({ ok: true, url: p && e.source === p.source ? await p.portalUrl(s.familyId, e) : null });
  }

  /** Applies provider events once each (replays are ignored); events for unknown families are dropped. */
  private applyEvents(events: BillingEvent[], why: string): number {
    let applied = 0;
    for (const ev of events) {
      if (ev.eventId && this.sql.all(`SELECT 1 FROM billing_events WHERE id = ?`, ev.eventId).length) continue;
      if (!this.sql.all(`SELECT 1 FROM families WHERE id = ?`, ev.familyId).length) continue;
      if (ev.type === "manual_grant" || ev.type === "manual_revoke") continue; // only the admin endpoint grants
      const before = this.entitlement(ev.familyId);
      const after = applyEvent(before, ev, this.now());
      if (ev.eventId) this.sql.run(`INSERT INTO billing_events (id, at) VALUES (?, ?)`, ev.eventId, this.now());
      if (after !== before) {
        this.putEntitlement(ev.familyId, after, `${why}:${ev.type}`, ev.eventId || null);
        applied++;
      }
    }
    return applied;
  }

  /** POST /api/account/billing/webhook/<provider>: verified first, then applied. Works whatever the flag says. */
  private async billingWebhook(id: string, req: Request) {
    const p = this.cfg.billing;
    if (!p || p.id !== id) return fail(404, "not_found");
    const events = await handleWebhook(p, req);
    if (events === null) return fail(401, "bad_signature");
    return Response.json({ ok: true, applied: this.applyEvents(events, "webhook") });
  }

  /** Dev only (the fake provider): "pay" on the fake checkout page, or make time-based events happen. */
  private async billingFake(s: SessionInfo, action: string, b: Record<string, unknown>, req: Request) {
    const p = this.cfg.billing as FakeProvider | undefined;
    if (!p || !p.testOnly || p.id !== "fake") return fail(404, "not_found");
    if (s.kind !== "parent") fail(403, "parent_only");
    const origin = new URL(req.url).origin;
    let hook: Request;
    if (action === "complete") {
      const c = this.sql.all<{ id: string; family_id: string; plan: string }>(`SELECT * FROM checkouts WHERE id = ? AND family_id = ?`, String(b.checkout ?? ""), s.familyId)[0];
      if (!c || !isPlanId(c.plan)) return fail(404, "no_checkout");
      this.sql.run(`DELETE FROM checkouts WHERE id = ?`, c.id);
      const e = this.entitlement(s.familyId);
      const paying = ["trialing", "active", "past_due", "grace"].includes(e.status) && e.source === "web";
      hook = await p.completeCheckout(
        { checkoutId: c.id, familyId: s.familyId, plan: PLANS[c.plan], trialDays: paying || this.hadTrial(s.familyId) ? 0 : PLANS[c.plan].trialDays, customerId: e.customerId, returnUrl: "/parent/", current: paying ? e : undefined },
        origin,
      );
    } else if ((FAKE_ACTIONS as string[]).includes(action)) {
      const e = this.entitlement(s.familyId);
      hook = await p.simulate(s.familyId, e, action as FakeAction, origin, PLANS[e.plan].interval);
    } else return fail(404, "not_found");
    const r = await this.billingWebhook("fake", hook);
    if (!r.ok) return r;
    return Response.json({ ok: true, membership: this.membershipFor(s) });
  }

  /** Owner only (scripts/admin-grant-plan.mjs): give a family a plan by hand (friends, testers), or take it back. */
  private async adminGrant(req: Request, ip: string) {
    await this.adminAuth(req, ip);
    const b = await this.body(req);
    const u = checkUsername(b.username);
    if (!u.ok) return fail(400, "bad_username");
    const user = this.sql.all<UserRow & { independent: number }>(
      `SELECT u.*, f.independent FROM users u JOIN families f ON f.id = u.family_id WHERE u.username = ?`,
      u.username,
    )[0];
    if (!user || (user.kind !== "parent" && !user.independent)) return fail(404, "no_such_parent");
    const e = this.entitlement(user.family_id);
    if (b.revoke === true) {
      if (e.source !== "manual") return fail(409, "not_manual");
      this.putEntitlement(user.family_id, applyEvent(e, { eventId: "", familyId: user.family_id, type: "manual_revoke" }, this.now()), "admin_revoke");
    } else {
      if (!isPlanId(b.plan) || b.plan === "free") return fail(400, "bad_plan");
      const days = b.days === undefined || b.days === null ? null : Number(b.days);
      if (days !== null && !(Number.isInteger(days) && days >= 1 && days <= 3660)) return fail(400, "bad_days");
      if (e.source && e.source !== "manual" && ["trialing", "active", "past_due", "grace", "canceled"].includes(e.status)) return fail(409, "already_paying");
      const ev: BillingEvent = { eventId: "", familyId: user.family_id, type: "manual_grant", plan: b.plan as PlanId, periodEnd: days === null ? null : this.now() + days * DAY };
      this.putEntitlement(user.family_id, applyEvent(e, ev, this.now()), "admin_grant");
    }
    const now = this.entitlement(user.family_id);
    return Response.json({ ok: true, username: user.username, plan: now.plan, status: now.status, periodEnd: now.periodEnd, membershipEnabled: !!this.cfg.membershipEnabled });
  }
}
