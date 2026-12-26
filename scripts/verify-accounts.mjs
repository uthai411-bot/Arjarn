// Checks the cloud accounts (src/lib/account): password hashing, sessions, rate limits, username
// rules, cloud-save sync and conflicts, sign-in required on paid/family endpoints, size caps,
// recovery, guardians, admin reset, self-managed children and (flag-gated) independent accounts.
// Runs the real AccountService over an in-memory node:sqlite database, with a fake clock.
// Run:  npm run verify:accounts

import { DatabaseSync } from "node:sqlite";
import { AccountService, readCookie } from "../src/lib/account/service.ts";
import { minAge } from "../src/lib/account/accounts-do.ts";
import { nodeSql } from "../src/lib/account/dev-store.ts";
import { closedToOwnAccount, needFor } from "../src/lib/account/gate.ts";
import { checkName, checkUsername, isItemKey, MAX_SAVE_BODY, MAX_ITEM } from "../src/lib/account/rules.ts";
import { CLIENT_ITERATIONS, SERVER_ITERATIONS, clientKey, hashKey, hashRecovery, newRecoveryCode, normRecovery, sameText, verifyKey } from "../src/lib/account/crypto.ts";

let failures = 0;
let passes = 0;
function check(cond, msg) {
  if (cond) passes++;
  else {
    failures++;
    console.error("  FAIL:", msg);
  }
}

let clock = Date.UTC(2026, 11, 12, 10, 0, 0);
const ADMIN = "test-admin-token-0123456789abcdef";
function makeService(extra = {}) {
  return new AccountService(nodeSql(new DatabaseSync(":memory:")), {
    adminToken: ADMIN,
    allowIndependent: false,
    independentMinAge: 13,
    now: () => clock,
    ...extra,
  });
}

const ORIGIN = "https://botopia.test";
/** A browser: keeps its cookie like a real one would. */
function device(svc, ip = "203.0.113.1") {
  let cookie = "";
  const call = async (method, path, body, headers = {}) => {
    const h = { origin: ORIGIN, "sec-fetch-site": "same-origin", "user-agent": "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) Safari/605", ...headers };
    for (const k of Object.keys(h)) if (h[k] === undefined) delete h[k];
    if (body !== undefined && !h["content-type"]) h["content-type"] = "application/json";
    if (cookie) h.cookie = cookie;
    const res = await svc.handle(new Request(ORIGIN + "/api/account/" + path, { method, headers: h, body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body) }), ip);
    const set = res.headers.getSetCookie?.() ?? [];
    for (const c of set) {
      const v = c.split(";")[0].split("=")[1];
      cookie = v ? `bt_session=${v}` : "";
    }
    let json = null;
    try {
      json = await res.json();
    } catch {
      /* empty */
    }
    return { status: res.status, json, setCookie: set };
  };
  return { call, get cookie() { return cookie; }, set cookie(v) { cookie = v; } };
}

const key = (u, p) => clientKey(u, p, 1000); // fast keys for the checks; the real cost is checked once below

// ------------------------------------------------------------------ crypto
console.log("crypto");
{
  const k1 = await clientKey("Dad.Home", "correct horse");
  const k2 = await clientKey("dad.home", "correct horse");
  check(k1 === k2 && /^[A-Za-z0-9_-]{43}$/.test(k1), "client key is 32 bytes and ignores username case");
  check(k1 !== (await clientKey("dad.home", "correct horsf")), "client key changes with the password");
  check(CLIENT_ITERATIONS >= 300_000, "browser stretches the password at least 300,000 times");
  const t0 = performance.now();
  const h = await hashKey(k1);
  const ms = performance.now() - t0;
  check(h.startsWith(`p2$${SERVER_ITERATIONS}$`), "server hash records its cost");
  check((await verifyKey(k1, h)).ok, "right key verifies");
  check(!(await verifyKey(k2.slice(0, 42) + (k2[42] === "A" ? "B" : "A"), h)).ok, "wrong key fails");
  check((await verifyKey(k1, await hashKey(k1, 2000))).rehash, "an old, cheaper hash asks to be redone");
  const h2 = await hashKey(k1);
  check(h2 !== h, "every hash has its own salt");
  check(sameText("abc", "abc") && !sameText("abc", "abd") && !sameText("abc", "abcd"), "constant-time compare");
  const code = newRecoveryCode();
  check(/^[A-HJKMNP-TV-Z2-9]{4}(-[A-HJKMNP-TV-Z2-9]{4}){3}$/.test(code), "recovery code looks like XXXX-XXXX-XXXX-XXXX");
  check(normRecovery(code.toLowerCase().replace(/-/g, " ")) === normRecovery(code), "recovery code ignores case and spaces");
  check((await hashRecovery(code)) === (await hashRecovery(code.toLowerCase())) && !(await hashRecovery(code)).includes(code), "recovery code stored hashed");
  console.log(`  server PBKDF2 ${SERVER_ITERATIONS} rounds: ${ms.toFixed(1)} ms on this computer (Node)`);
}

// ------------------------------------------------------------------ usernames
console.log("usernames");
{
  for (const ok of ["beam", "Fah_Sai", "pai.10", "tao-2014", "abc", "a".repeat(20), "classic", "grass", "bassist", "scrapbook"]) check(checkUsername(ok).ok, `"${ok}" is allowed`);
  const bad = { ab: "length", ["a".repeat(21)]: "length", "ฟ้า": "chars", "hi there": "chars", "...": "chars", "kid12345": "digits", "Admin": "reserved", fuckboy: "rude", "b1tch.x": "rude", "big.ass": "rude", "stup1d": "rude", "dumb_kid": "rude" };
  for (const [u, problem] of Object.entries(bad)) {
    const r = checkUsername(u);
    check(!r.ok && r.problem === problem, `"${u}" refused (${problem}), got ${JSON.stringify(r)}`);
  }
  check(checkUsername("Beam").ok && checkUsername("Beam").username === "beam", "usernames are stored lower case");
  check(checkName("น้องบีม") === "น้องบีม", "Thai nickname allowed");
  check(checkName("call 0812345678") === null && checkName("www.x.com") === null && checkName("stupid") === null, "nicknames with phone numbers, links or rude words refused");
  check(isItemKey("ajarn.botopia.v1.cabcdefghjkmn", "cabcdefghjkmn") && isItemKey("@store:ajarn.school.v1", "cabcdefghjkmn") && isItemKey("@profile.progress", "cabcdefghjkmn"), "child keys accepted");
  check(!isItemKey("ajarn.mode", "cabcdefghjkmn") && !isItemKey("ajarn.parentPinHash", "cabcdefghjkmn") && !isItemKey("ajarn.botopia.v1.cother1234567", "cabcdefghjkmn") && !isItemKey("ajarn.account.sync.cabcdefghjkmn", "cabcdefghjkmn"), "device keys and other children's keys refused");
}

// ------------------------------------------------------------------ endpoints that need a session
console.log("sign-in required");
{
  for (const p of ["/api/tutor", "/api/quiz", "/api/together", "/api/together/events"]) check(needFor(p) === "member", `${p} needs a signed-in family member`);
  check(needFor("/api/ai-usage") === "parent", "AI spend is for parents");
  check(needFor("/api/account/login") === "open" && needFor("/botopia/play/a/b") === "open", "sign-in and pages stay open");
}

// ------------------------------------------------------------------ family sign-up and sessions
console.log("family, children and sessions");
const svc = makeService();
const dad = device(svc);
let recovery;
let childId;
{
  const r = await dad.call("POST", "signup", { username: "Dad.Home", key: await key("dad.home", "a long password"), stay: true });
  check(r.status === 200 && r.json.role === "parent", "parent signs up");
  recovery = r.json.recoveryCode;
  check(typeof recovery === "string" && recovery.length === 19, "sign-up shows a recovery code once");
  const c = r.setCookie[0] ?? "";
  check(/HttpOnly/.test(c) && /SameSite=Lax/.test(c) && /Secure/.test(c) && /Path=\//.test(c) && /Max-Age=7776000/.test(c), `session cookie is HttpOnly, Secure, SameSite=Lax, 90 days: ${c.replace(/=[\w-]{43}/, "=…")}`);
  const dup = await device(svc).call("POST", "signup", { username: "DAD.home", key: await key("dad.home", "x") });
  check(dup.status === 409, "usernames are unique, whatever the case");
  const rude = await device(svc).call("POST", "signup", { username: "shit.dad", key: await key("shit.dad", "x") });
  check(rude.status === 400 && rude.json.problem === "rude", "rude username refused at sign-up");
  const me = await dad.call("GET", "me");
  check(me.status === 200 && me.json.role === "parent" && me.json.user.username === "dad.home" && me.json.settings.together === true && me.json.settings.liveVoice === false, "me: parent, default family settings");
  const add = await dad.call("POST", "children", { username: "Beam", key: await key("beam", "lion"), name: "น้องบีม", age: 5, avatar: "🦁" });
  check(add.status === 200 && /^c[a-z0-9]{12}$/.test(add.json.child.id), "parent adds a child");
  childId = add.json.child.id;
  const add2 = await dad.call("POST", "children", { username: "fah", key: await key("fah", "fox1"), name: "Fah", age: 7, avatar: "🦊" });
  check(add2.status === 200, "second child");
  const noBirthday = await dad.call("POST", "children", { username: "tiny", key: await key("tiny", "pass"), name: "Tiny", age: 2 });
  check(noBirthday.status === 400 && noBirthday.json.error === "bad_age", "age outside 4-22 refused");
  const badName = await dad.call("POST", "children", { username: "kid.x", key: await key("kid.x", "pass"), name: "0812345678", age: 9 });
  check(badName.status === 400, "nickname that looks like a phone number refused");
}
const beam = device(svc, "203.0.113.1");
{
  const wrongTab = await beam.call("POST", "login", { username: "beam", key: await key("beam", "tiger") });
  check(wrongTab.status === 401 && wrongTab.json.error === "wrong", "wrong child password refused");
  const r = await beam.call("POST", "login", { username: "BEAM", key: await key("beam", "lion"), stay: true });
  check(r.status === 200 && r.json.role === "child" && r.json.childId === childId, "child signs in (username case ignored)");
  check(/Max-Age=31536000/.test(r.setCookie[0] ?? ""), "child stays signed in for a year");
  const me = await beam.call("GET", "me");
  check(me.json.role === "child" && me.json.children.length === 2 && me.json.guardians.length === 0, "child sees family members but not guardians");
  check(!("username" in me.json.children.find((c) => c.id !== childId)), "child does not see siblings' usernames");
  check((await beam.call("POST", "children", { username: "evil", key: await key("evil", "pass"), name: "E", age: 9 })).status === 403, "a child cannot add children");
  check((await beam.call("POST", "password", { key: await key("beam", "lion"), newKey: await key("beam", "lion2") })).status === 403, "a child (not self-managed) cannot change their own password");
  const other = me.json.children.find((c) => c.id !== childId).id;
  check((await beam.call("GET", `save/${other}`)).status === 403, "a child cannot read a sibling's save");
  check((await svc.session(`bt_session=${readCookie(beam.cookie)}`))?.kind === "child", "worker session check sees the child");
  check((await svc.session(null)) === null && (await svc.session("bt_session=" + "x".repeat(43))) === null, "no or fake cookie = signed out");
  const parentOnly = await beam.call("GET", "sessions");
  check(parentOnly.status === 200 && parentOnly.json.sessions.every((s) => s.who === "น้องบีม"), "a child lists only their own devices");
}

// ------------------------------------------------------------------ rate limits
console.log("rate limits");
{
  const svc2 = makeService();
  const p = device(svc2, "198.51.100.7");
  await p.call("POST", "signup", { username: "mum", key: await key("mum", "a long password") });
  const thief = device(svc2, "198.51.100.9");
  const wrong = await key("mum", "guess");
  let last;
  for (let i = 0; i < 5; i++) last = await thief.call("POST", "login", { username: "mum", key: wrong });
  check(last.status === 401 && last.json.wait === 30, `5th wrong password locks the username for 30 s (got ${JSON.stringify(last.json)})`);
  const locked = await thief.call("POST", "login", { username: "mum", key: await key("mum", "a long password") });
  check(locked.status === 429 && locked.json.error === "locked" && locked.json.wait > 0, "even the right password waits during a lockout");
  clock += 31_000;
  const again = await thief.call("POST", "login", { username: "mum", key: wrong });
  check(again.status === 401 && again.json.wait === 60, "next mistake doubles the wait (60 s)");
  clock += 61_000;
  const ok = await device(svc2, "198.51.100.10").call("POST", "login", { username: "mum", key: await key("mum", "a long password") });
  check(ok.status === 200, "after the cool-down the right password works");
  // per address: many usernames from one address
  const bot = device(svc2, "192.0.2.66");
  let r;
  for (let i = 0; i < 30; i++) r = await bot.call("POST", "login", { username: `nobody${i}`, key: wrong });
  check(r.status === 401 && r.json.wait === 900, `30 failures from one address lock it for 15 min (got ${JSON.stringify(r.json)})`);
  const blocked = await bot.call("POST", "login", { username: "mum", key: await key("mum", "a long password") });
  check(blocked.status === 429, "locked address waits");
  check((await device(svc2, "192.0.2.67").call("POST", "login", { username: "mum", key: await key("mum", "a long password") })).status === 200, "other addresses are not affected");
  clock += 16 * 60_000;
  // sign-ups per address
  const spam = device(svc2, "192.0.2.99");
  let s;
  for (let i = 0; i < 6; i++) s = await spam.call("POST", "signup", { username: `fam${i}x`, key: wrong });
  check(s.status === 429, "at most 5 new families per address per day");
}

// ------------------------------------------------------------------ cloud saves and conflicts
console.log("cloud saves");
{
  const tabletA = beam;
  const tabletB = device(svc, "203.0.113.2");
  await tabletB.call("POST", "login", { username: "beam", key: await key("beam", "lion"), stay: true });
  const k = `ajarn.botopia.v1.${childId}`;
  const p1 = await tabletA.call("PUT", `save/${childId}`, { items: [{ k, v: '{"xp":10}', base: 0, at: clock }, { k: "@profile.progress", v: "{}", base: 0, at: clock }] });
  check(p1.status === 200 && p1.json.results.every((x) => x.result === "ok"), "first save written");
  const v1 = p1.json.results[0].ver;
  const pull = await tabletB.call("GET", `save/${childId}?since=0`);
  check(pull.json.items.length === 2 && pull.json.items.find((i) => i.k === k).v === '{"xp":10}', "other tablet pulls it");
  const since = pull.json.ver;
  check((await tabletB.call("GET", `save/${childId}?since=${since}`)).json.items.length === 0, "nothing new since the last pull");
  clock += 1000;
  const a2 = await tabletA.call("PUT", `save/${childId}`, { items: [{ k, v: '{"xp":20}', base: v1, at: clock }] });
  check(a2.json.results[0].result === "ok", "tablet A saves on top of what it had");
  // tablet B still thinks v1 is current and made an OLDER change (offline earlier)
  const b2 = await tabletB.call("PUT", `save/${childId}`, { items: [{ k, v: '{"xp":15}', base: v1, at: clock - 500 }] });
  check(b2.json.results[0].result === "kept" && b2.json.results[0].v === '{"xp":20}', "an older change from another device does not clobber the newer one");
  clock += 1000;
  const b3 = await tabletB.call("PUT", `save/${childId}`, { items: [{ k, v: '{"xp":30}', base: v1, at: clock }] });
  check(b3.json.results[0].result === "replaced", "a newer change wins (last write wins)");
  const future = await tabletB.call("PUT", `save/${childId}`, { items: [{ k, v: '{"xp":31}', base: 0, at: clock + 10 * 86_400_000 }] });
  check(future.json.results[0].result === "replaced", "a device clock in the future is clamped to now");
  const bk = await dad.call("GET", `backups/${childId}`);
  check(bk.status === 200 && bk.json.backups.length === 3 && bk.json.backups.some((b) => b.why.includes("older")), "both losing copies are kept as backups");
  const older = bk.json.backups.find((b) => b.why.includes("older"));
  const rs = await dad.call("POST", `backups/${childId}/restore`, { id: older.id });
  check(rs.status === 200 && rs.json.results[0].result !== "kept", "parent restores a backup");
  const now = await tabletA.call("GET", `save/${childId}?since=0`);
  check(now.json.items.find((i) => i.k === k).v === '{"xp":15}', "restored copy is the current save");
  const del = await tabletA.call("PUT", `save/${childId}`, { items: [{ k: "@profile.progress", v: null, base: now.json.items.find((i) => i.k === "@profile.progress").ver, at: clock }] });
  check(del.json.results[0].result === "ok" && (await tabletB.call("GET", `save/${childId}?since=${now.json.ver}`)).json.items.some((i) => i.k === "@profile.progress" && i.v === null), "deletions sync as null");
  // caps and validation
  check((await tabletA.call("PUT", `save/${childId}`, { items: [{ k: "ajarn.mode", v: "demo", base: 0, at: clock }] })).status === 400, "device keys can't be saved to the cloud");
  check((await tabletA.call("PUT", `save/${childId}`, { items: [{ k, v: "x".repeat(MAX_ITEM + 1), base: 0, at: clock }] })).status === 413, `one value over ${MAX_ITEM} bytes refused`);
  check((await tabletA.call("PUT", `save/${childId}`, "x".repeat(MAX_SAVE_BODY + 10))).status === 413, `save body over ${MAX_SAVE_BODY} bytes refused`);
  check((await tabletA.call("POST", "login", "x".repeat(9000))).status === 413, "any other body over 8 KB refused");
  check((await tabletA.call("POST", "login", "not json")).status === 400, "bad JSON refused");
  check((await tabletA.call("POST", "logout", "{}", { "content-type": "text/plain" })).status === 415, "non-JSON content type refused (no form posts)");
  check((await tabletA.call("POST", "logout", {}, { origin: "https://evil.example" })).status === 403, "cross-site request refused");
  check((await tabletA.call("POST", "logout", {}, { "sec-fetch-site": "cross-site", origin: undefined })).status === 403, "cross-site fetch metadata refused");
  const items = Array.from({ length: 7 }, (_, i) => ({ k: `ajarn.big${i}.${childId}`, v: "y".repeat(800_000), base: 0, at: clock }));
  const big = await tabletA.call("PUT", `save/${childId}`, { items: items.slice(0, 1) });
  check(big.status === 200, "a big value under the cap is fine");
  let total;
  for (let i = 1; i < 7; i++) total = await tabletA.call("PUT", `save/${childId}`, { items: [items[i]] });
  check(total.status === 413 && total.json.error === "save_too_big", "one child's cloud save is capped at 5 MB");
  // family Botopia view
  const fam = await (async () => {
    const f = device(svc, "203.0.113.3");
    await f.call("POST", "login", { username: "fah", key: await key("fah", "fox1") });
    return f.call("GET", "family/botopia");
  })();
  check(fam.status === 200 && fam.json.members.length === 1 && fam.json.members[0].v === '{"xp":15}', "siblings see each other's Botopia save only");

  // family ranking: points only, and only while the family switch is on
  const f = device(svc, "203.0.113.4");
  await f.call("POST", "login", { username: "fah", key: await key("fah", "fox1") });
  const mine = (await f.call("GET", "me")).json.user.id;
  const day = new Date(clock).toISOString().slice(0, 10);
  const school = { topics: { "g4-math": { t01: { best: [3, 12], at: "x", missed: ["secret-question"] } } }, checks: {}, pts: { total: 70, days: { [day]: 70, bad: 5 } } };
  await f.call("PUT", `save/${mine}`, { items: [{ k: "@store:ajarn.school.v1", v: JSON.stringify(school), base: 0, at: clock }] });
  const rk = await f.call("GET", "family/ranking");
  const row = rk.json.members.find((m) => m.id === mine);
  check(rk.status === 200 && rk.json.members.length >= 2 && row.pts.total === 70 && JSON.stringify(row.pts.days) === JSON.stringify({ [day]: 70 }), "family ranking gives every child's points");
  check(!/secret-question|topics|best/.test(JSON.stringify(rk.json)), "family ranking never shows scores or mistakes");
  check((await f.call("PUT", "settings", { ranking: false })).status === 403, "a child cannot switch the ranking");
  await dad.call("PUT", "settings", { ranking: false });
  check((await f.call("GET", "family/ranking")).json.members.length === 0, "ranking off: no points are shared");
  await dad.call("PUT", "settings", { ranking: true });
  check((await device(svc, "203.0.113.5").call("GET", "family/ranking")).status === 401, "ranking needs a sign-in");
}

// ------------------------------------------------------------------ recovery, guardians, admin reset
console.log("recovery and guardians");
{
  const lost = device(svc, "203.0.113.50");
  const wrongCode = await lost.call("POST", "recover", { username: "dad.home", code: "AAAA-BBBB-CCCC-DDDD", key: await key("dad.home", "new password!") });
  check(wrongCode.status === 401, "wrong recovery code refused");
  const r = await lost.call("POST", "recover", { username: "dad.home", code: recovery.toLowerCase(), key: await key("dad.home", "new password!") });
  check(r.status === 200 && r.json.recoveryCode && r.json.recoveryCode !== recovery, "recovery code resets the password and gives a new code");
  check((await dad.call("GET", "me")).status === 401, "recovery signs the parent out everywhere else");
  check((await device(svc).call("POST", "recover", { username: "dad.home", code: recovery, key: await key("dad.home", "z") })).status === 401, "a used recovery code stops working");
  recovery = r.json.recoveryCode;
  const g = await lost.call("POST", "guardians", { username: "mum.home", key: await key("mum.home", "mum password"), parentKey: await key("dad.home", "new password!") });
  check(g.status === 200 && g.json.recoveryCode, "parent adds a second guardian (password re-check)");
  check((await lost.call("POST", "guardians", { username: "x.home", key: await key("x.home", "pw"), parentKey: await key("dad.home", "wrong") })).status === 403, "wrong re-check password refused");
  const mum = device(svc, "203.0.113.51");
  await mum.call("POST", "login", { username: "mum.home", key: await key("mum.home", "mum password") });
  const dadId = (await mum.call("GET", "me")).json.guardians.find((x) => x.username === "dad.home").id;
  const reset = await mum.call("POST", `guardians/${dadId}/password`, { key: await key("dad.home", "fresh start"), parentKey: await key("mum.home", "mum password") });
  check(reset.status === 200, "second guardian resets the first one's password");
  check((await lost.call("GET", "me")).status === 401, "reset guardian is signed out");
  check((await device(svc).call("POST", "login", { username: "dad.home", key: await key("dad.home", "fresh start") })).status === 200, "first guardian signs in with the new password");
  const childReset = await mum.call("POST", `children/${childId}/password`, { key: await key("beam", "new lion"), parentKey: await key("mum.home", "mum password") });
  check(childReset.status === 200 && (await device(svc).call("POST", "login", { username: "beam", key: await key("beam", "new lion") })).status === 200, "parent resets a forgotten child password");
  // admin
  const off = makeService({ adminToken: undefined });
  check((await device(off).call("POST", "admin/reset-parent", { username: "dad.home" }, { authorization: "Bearer x" })).status === 404, "admin reset is off without ADMIN_RESET_TOKEN");
  const adm = device(svc, "192.0.2.200");
  let a;
  for (let i = 0; i < 5; i++) a = await adm.call("POST", "admin/reset-parent", { username: "dad.home" }, { authorization: "Bearer wrong-token" });
  check(a.status === 403, "wrong admin token refused");
  check((await adm.call("POST", "admin/reset-parent", { username: "dad.home" }, { authorization: `Bearer ${ADMIN}` })).status === 429, "admin endpoint locks after 5 wrong tokens");
  const good = await device(svc, "192.0.2.201").call("POST", "admin/reset-parent", { username: "dad.home" }, { authorization: `Bearer ${ADMIN}`, origin: undefined, "sec-fetch-site": undefined });
  check(good.status === 200 && good.json.recoveryCode, "owner gets a new recovery code for a parent");
  check((await device(svc, "192.0.2.201").call("POST", "admin/reset-parent", { username: "beam" }, { authorization: `Bearer ${ADMIN}` })).status === 404, "admin reset is only for parents (children are reset by a parent)");
  const viaAdmin = await device(svc).call("POST", "recover", { username: "dad.home", code: good.json.recoveryCode, key: await key("dad.home", "after admin") });
  check(viaAdmin.status === 200, "parent uses the owner's new code to set a new password");
}

// ------------------------------------------------------------------ self-managed children
console.log("self-managed children");
{
  const p = device(svc);
  await p.call("POST", "login", { username: "dad.home", key: await key("dad.home", "after admin") });
  const kid = device(svc);
  await kid.call("POST", "login", { username: "beam", key: await key("beam", "new lion"), stay: true });
  check((await kid.call("PATCH", `children/${childId}`, { name: "Beamy" })).status === 403, "a normal child can't rename themselves");
  check((await kid.call("PATCH", `children/${childId}`, { selfManaged: true })).status === 403, "a child can't make themselves self-managed");
  check((await p.call("PATCH", `children/${childId}`, { selfManaged: true })).json.child.selfManaged === true, "parent switches a child to self-managed");
  clock += 31_000; // the worker's session cache is not in play here; the service reads the flag every time
  check((await kid.call("PATCH", `children/${childId}`, { name: "Beamy", avatar: "🐯" })).json.child.name === "Beamy", "self-managed child edits their nickname and avatar");
  check((await kid.call("PATCH", `children/${childId}`, { age: 13 })).status === 403, "but not their age");
  check((await kid.call("POST", "password", { key: await key("beam", "new lion"), newKey: await key("beam", "own choice") })).status === 200, "self-managed child changes their own password");
  check((await kid.call("GET", "me")).json.selfManaged === true, "me shows self-managed");
  check((await p.call("GET", `save/${childId}`)).status === 200, "parent still sees a self-managed child's saves and activity");
  // Family Schedule: the rules and today's extras come from the parent area
  const ctl = JSON.stringify({ date: "2026-12-12", extra: 15, homework: 0, paused: false, at: clock });
  const pr = await p.call("PUT", `save/${childId}`, { items: [{ k: "@profile.schedule", v: '{"v":1,"enabled":true}', base: 0, at: clock }, { k: "@profile.scheduleControl", v: ctl, base: 0, at: clock }] });
  check(pr.json.results.every((x) => x.result === "ok"), "parent saves a child's schedule and today's extras");
  const sv = Object.fromEntries(pr.json.results.map((x) => [x.k, x.ver]));
  const kc = await kid.call("PUT", `save/${childId}`, { items: [{ k: "@profile.scheduleControl", v: ctl.replace('"extra":15', '"extra":600'), base: sv["@profile.scheduleControl"], at: clock + 1 }] });
  check(kc.json.results[0].result === "kept" && kc.json.results[0].v === ctl, "a child's device can't give itself extra time (it gets the parent's copy back)");
  const ks = await kid.call("PUT", `save/${childId}`, { items: [{ k: "@profile.schedule", v: '{"v":1,"enabled":false}', base: sv["@profile.schedule"], at: clock + 1 }] });
  check(ks.json.results[0].result === "ok", "a self-managed child edits their own schedule");
  sv["@profile.schedule"] = ks.json.results[0].ver;
  check((await p.call("PATCH", `children/${childId}`, { selfManaged: false })).json.child.selfManaged === false, "parent switches it back");
  check((await kid.call("POST", "password", { key: await key("beam", "own choice"), newKey: await key("beam", "x") })).status === 403, "back to parent-managed");
  const ks2 = await kid.call("PUT", `save/${childId}`, { items: [{ k: "@profile.schedule", v: '{"v":1,"enabled":false,"x":1}', base: sv["@profile.schedule"], at: clock + 2 }] });
  check(ks2.json.results[0].result === "kept" && ks2.json.results[0].v === '{"v":1,"enabled":false}', "a parent-managed child's device can't change the schedule");
  // Botopia School "Videos in lessons": a parent-only switch
  const pv = await p.call("PUT", `save/${childId}`, { items: [{ k: "@profile.lessonVideos", v: "false", base: 0, at: clock + 3 }] });
  check(pv.json.results[0].result === "ok", "parent switches lesson videos off");
  const kv = await kid.call("PUT", `save/${childId}`, { items: [{ k: "@profile.lessonVideos", v: null, base: pv.json.results[0].ver, at: clock + 4 }] });
  check(kv.json.results[0].result === "kept" && kv.json.results[0].v === "false", "a child's device can't switch lesson videos back on");
  // Botopia School "AI subject": a parent-only switch too
  const pa = await p.call("PUT", `save/${childId}`, { items: [{ k: "@profile.aiSubject", v: "false", base: 0, at: clock + 5 }] });
  check(pa.json.results[0].result === "ok", "parent switches the AI subject off");
  const ka = await kid.call("PUT", `save/${childId}`, { items: [{ k: "@profile.aiSubject", v: null, base: pa.json.results[0].ver, at: clock + 6 }] });
  check(ka.json.results[0].result === "kept" && ka.json.results[0].v === "false", "a child's device can't switch the AI subject back on");
  // Prompt Lab: parent-only as well
  const pl = await p.call("PUT", `save/${childId}`, { items: [{ k: "@profile.promptLab", v: "false", base: 0, at: clock + 7 }] });
  check(pl.json.results[0].result === "ok", "parent switches the Prompt Lab off");
  const kl = await kid.call("PUT", `save/${childId}`, { items: [{ k: "@profile.promptLab", v: null, base: pl.json.results[0].ver, at: clock + 8 }] });
  check(kl.json.results[0].result === "kept" && kl.json.results[0].v === "false", "a child's device can't switch the Prompt Lab back on");
  // the Prompt Lab switches are also checked on the server (worker: /lab-allowed)
  check((await svc.labAllowed(`bt_session=${readCookie(kid.cookie)}`)).why === "lab_off", "server refuses the Prompt Lab for a child whose AI subject or Prompt Lab is off");
  check((await svc.labAllowed(`bt_session=${readCookie(p.cookie)}`)).ok === true, "a parent's own session may still test the Prompt Lab");
  check((await svc.labAllowed(null)).ok === false, "no session, no Prompt Lab");
  // "Open every level": parent-only too
  const po = await p.call("PUT", `save/${childId}`, { items: [{ k: "@profile.openLevels", v: "true", base: 0, at: clock + 9 }] });
  check(po.json.results[0].result === "ok", "parent switches open-every-level on");
  const ko = await kid.call("PUT", `save/${childId}`, { items: [{ k: "@profile.openLevels", v: null, base: po.json.results[0].ver, at: clock + 10 }] });
  check(ko.json.results[0].result === "kept" && ko.json.results[0].v === "true", "a child's device can't switch open-every-level off");
  // English ladder switches (Thai help, microphone): parent-only too
  const pe = await p.call("PUT", `save/${childId}`, { items: [{ k: "@profile.english", v: '{"mic":false}', base: 0, at: clock + 11 }] });
  check(pe.json.results[0].result === "ok", "parent sets the English switches");
  const ke = await kid.call("PUT", `save/${childId}`, { items: [{ k: "@profile.english", v: null, base: pe.json.results[0].ver, at: clock + 12 }] });
  check(ke.json.results[0].result === "kept" && ke.json.results[0].v === '{"mic":false}', "a child's device can't change the English switches");
  // devices
  const list = await p.call("GET", "sessions");
  check(list.json.sessions.length >= 3 && list.json.sessions.some((s) => s.label === "iPad · Safari") && list.json.sessions.some((s) => s.current), "parent sees the family's devices");
  const sw = await p.call("POST", "switch", { childId });
  check(sw.status === 200 && (await p.call("GET", "me")).json.role === "child", "parent hands the device to a child (no child password needed)");
  const p2 = device(svc);
  await p2.call("POST", "login", { username: "dad.home", key: await key("dad.home", "after admin") });
  clock += 13 * 3_600_000;
  check((await p2.call("GET", "me")).status === 401, "a parent sign-in without 'stay signed in' ends after 12 hours");
  check((await kid.call("GET", "me")).status === 200, "a child's stay-signed-in session keeps going");
  const p3 = device(svc);
  await p3.call("POST", "login", { username: "dad.home", key: await key("dad.home", "after admin"), stay: true });
  const all = await p3.call("POST", "sessions/revoke-all", { scope: "family", key: await key("dad.home", "after admin") });
  check(all.status === 200 && (await kid.call("GET", "me")).status === 401 && (await p3.call("GET", "me")).status === 401, "sign out all family devices");
}

// ------------------------------------------------------------------ independent accounts (flag)
console.log("independent accounts");
{
  const off = device(svc);
  check((await off.call("POST", "signup-independent", { username: "teen1", key: await key("teen1", "teen password"), name: "T", age: 15 })).status === 404, "independent sign-up is off by default");
  check((await off.call("GET", "features")).json.independent === false, "features say it is off (UI stays hidden)");
  const on = makeService({ allowIndependent: true, independentMinAge: 13 });
  const t = device(on);
  check((await t.call("GET", "features")).json.minAge === 13, "minimum age is configurable (13 here)");
  const young = await t.call("POST", "signup-independent", { username: "kid9", key: await key("kid9", "pw"), name: "K", age: 12 });
  check(young.status === 403 && young.json.error === "too_young", "under the minimum age refused");
  const r = await t.call("POST", "signup-independent", { username: "teen1", key: await key("teen1", "teen password"), name: "Teen", age: 15, avatar: "🐧" });
  check(r.status === 200 && r.json.role === "child" && r.json.recoveryCode, "teen signs up alone and gets a recovery code");
  const me = await t.call("GET", "me");
  check(me.json.independent && me.json.selfManaged && me.json.guardians.length === 0 && me.json.settings.liveVoice === false, "no guardians, self-managed, no live voice");
  check((await t.call("PUT", "settings", { liveVoice: true })).status === 403, "independent account can't use family-settings endpoint");
  check((await t.call("POST", "password", { key: await key("teen1", "teen password"), newKey: await key("teen1", "teen pass 2") })).status === 200, "teen changes their own password");
  const rec = await device(on).call("POST", "recover", { username: "teen1", code: r.json.recoveryCode, key: await key("teen1", "teen pass 3") });
  check(rec.status === 200 && rec.json.role === "child", "teen recovers with their recovery code");
  const adm = await device(on).call("POST", "admin/reset-parent", { username: "teen1" }, { authorization: `Bearer ${ADMIN}` });
  check(adm.status === 200, "owner admin reset works for an independent account");
  const t2 = device(on);
  await t2.call("POST", "login", { username: "teen1", key: await key("teen1", "teen pass 3") });
  await t2.call("PUT", `save/${rec.json.childId}`, { items: [{ k: `ajarn.botopia.v1.${rec.json.childId}`, v: '{"xp":99}', base: 0, at: clock }] });
  const link = await t2.call("POST", "link-parent", { username: "teen.mum", key: await key("teen.mum", "parent password") });
  check(link.status === 200 && link.json.recoveryCode, "Link a parent: adds a guardian with their own recovery code");
  const mum = device(on);
  const ml = await mum.call("POST", "login", { username: "teen.mum", key: await key("teen.mum", "parent password") });
  const mm = await mum.call("GET", "me");
  check(ml.status === 200 && mm.json.role === "parent" && mm.json.children.length === 1 && mm.json.children[0].selfManaged, "now a normal family; the teen stays self-managed");
  check((await mum.call("GET", `save/${rec.json.childId}`)).json.items[0].v === '{"xp":99}', "progress kept after linking");
  check((await t2.call("GET", "me")).json.independent === false, "no longer independent");
  const del = await mum.call("POST", "delete-family", { key: await key("teen.mum", "parent password"), confirm: "DELETE" });
  // the live setting (wrangler.jsonc): from 12, adults too; English only
  const own = makeService({ allowIndependent: true, independentMinAge: 12 });
  const sign = async (u, age) => (await device(own, "198.51.100." + age).call("POST", "signup-independent", { username: u, key: await key(u, "own password"), name: "Own", age })).status;
  check((await sign("own11", 11)) === 403 && (await sign("own12", 12)) === 200, "own accounts start at 12");
  check((await sign("own45", 45)) === 200 && (await sign("own99", 99)) === 200 && (await sign("own100", 100)) === 400, "adults up to 99 can have their own account");
  check(minAge("12") === 12 && minAge("5") === 13 && minAge(undefined) === 13, "minimum age setting: 12 allowed, lower values fall back to 13");
  check(["/api/tutor", "/api/quiz", "/api/tts", "/api/together", "/api/ai-usage"].every(closedToOwnAccount) && !closedToOwnAccount("/api/account/me"), "own accounts reach sign-in and saves only, never the AI, voice or rooms");
  check(del.status === 200 && del.json.deleted === 2, "delete my family's data removes everyone");
  check((await device(on).call("POST", "login", { username: "teen1", key: await key("teen1", "teen pass 3") })).status === 401, "deleted accounts can't sign in");
  check((await device(on).call("POST", "signup", { username: "teen1", key: await key("teen1", "x") })).status === 200, "a deleted username is free again");
}

// ------------------------------------------------------------------ delete family
console.log("delete family");
{
  const p = device(svc);
  await p.call("POST", "login", { username: "dad.home", key: await key("dad.home", "after admin") });
  check((await p.call("POST", "delete-family", { key: await key("dad.home", "after admin") })).status === 400, "delete needs the word DELETE");
  const d = await p.call("POST", "delete-family", { key: await key("dad.home", "after admin"), confirm: "DELETE" });
  check(d.status === 200 && d.json.deleted === 4, "family deleted (2 guardians, 2 children)");
  check((await device(svc).call("POST", "login", { username: "beam", key: await key("beam", "own choice") })).status === 401, "children of a deleted family can't sign in");
}

console.log(failures ? `\n${failures} account check(s) FAILED (${passes} passed)` : `\nAll ${passes} account checks passed.`);
process.exit(failures ? 1 : 0);
