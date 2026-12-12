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
  /** ALLOW_INDEPENDENT_ACCOUNTS: teens may sign up with no parent (off until the owner has legal advice) */
  allowIndependent: boolean;
  /** INDEPENDENT_MIN_AGE: self-declared minimum age for an independent account (default 13) */
  independentMinAge: number;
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

export const DEFAULT_SETTINGS = { together: true, liveVoice: false, readAloud: true };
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
];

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

    if (m !== "GET" && m !== "HEAD" && path !== "admin/reset-parent") this.sameOrigin(req);

    if (path === "features" && m === "GET") return Response.json(this.features());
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
    return fail(404, "not_found");
  }

  private features() {
    return { independent: this.cfg.allowIndependent, minAge: this.cfg.independentMinAge };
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

  /** A teen with no parent. Off unless ALLOW_INDEPENDENT_ACCOUNTS is set (see docs/accounts.md). */
  private async signupIndependent(b: Record<string, unknown>, ip: string, req: Request, cookies: string[]) {
    if (!this.cfg.allowIndependent) fail(404, "not_found");
    this.checkLocks(`signup:${ip}`);
    const age = checkAge(b.age);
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
  private async adminReset(req: Request, ip: string) {
    const token = this.cfg.adminToken;
    if (!token || token.length < 16) return fail(404, "not_found");
    this.checkLocks(`admin:${ip}`);
    const given = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
    if (!sameText(await sha256hex(given), await sha256hex(token))) {
      this.hit(`admin:${ip}`, "admin");
      return fail(403, "forbidden");
    }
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
      const a = checkAge(b.age);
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
    const ids = this.sql.all<{ id: string }>(`SELECT id FROM users WHERE family_id = ?`, s.familyId).map((r) => r.id);
    this.sql.tx(() => {
      for (const id of ids) this.deleteUser(id);
      this.sql.run(`DELETE FROM sessions WHERE family_id = ?`, s.familyId);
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
}
