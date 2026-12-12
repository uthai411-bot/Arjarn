// Checks the membership scaffold (src/lib/account/plans.ts, membership.ts, billing/*, service.ts):
// - membership OFF (the default): every gated thing is allowed, no billing endpoint exists, nothing changes;
// - the free-tier table only names things that exist; the plans are complete;
// - status changes driven by the FAKE provider's signed webhooks: checkout, trial, renewal, failed
//   payment, grace, expiry, cancel, refund, plan change; forged and replayed webhooks change nothing;
// - children can't call the billing endpoints; the admin grant needs the owner's token.
// Runs the real AccountService over an in-memory node:sqlite database with a fake clock.
// Run:  npm run verify:membership

import { DatabaseSync } from "node:sqlite";
import { AccountService } from "../src/lib/account/service.ts";
import { nodeSql } from "../src/lib/account/dev-store.ts";
import { clientKey } from "../src/lib/account/crypto.ts";
import { FREE_TIER, GRACE_DAYS, PLANS, PLAN_IDS, TRIAL_REMINDER_DAYS } from "../src/lib/account/plans.ts";
import { NO_ENTITLEMENT, OPEN_ACCESS, STATUSES, aiDailyQuota, applyEvent, can, effectivePlan, maxChildrenFor, tick, trialEndsSoon } from "../src/lib/account/membership.ts";
import { FAKE_SIG_HEADER, fakeProvider } from "../src/lib/account/billing/fake.ts";
import { GRADES, ISLAND_META } from "../src/lib/botopia/curriculum.ts";
import { COURSES } from "../src/lib/school/catalog.ts";
import { JOBS, ALL_CASES } from "../src/lib/botopia/jobs/jobs.ts";
import { BLUEPRINTS } from "../src/lib/botopia/build/blueprints.ts";

let failures = 0;
let passes = 0;
function check(cond, msg) {
  if (cond) passes++;
  else {
    failures++;
    console.error("  FAIL:", msg);
  }
}

const DAY = 86_400_000;
let clock = Date.UTC(2026, 11, 12, 10, 0, 0);
const ADMIN = "test-admin-token-0123456789abcdef";
const ORIGIN = "https://botopia.test";

function makeService(extra = {}) {
  const fake = fakeProvider({ secret: "test-only-not-a-real-secret", now: () => clock });
  const svc = new AccountService(nodeSql(new DatabaseSync(":memory:")), {
    adminToken: ADMIN,
    allowIndependent: false,
    independentMinAge: 13,
    now: () => clock,
    billing: fake,
    ...extra,
  });
  return { svc, fake };
}

/** A browser that keeps its cookie (and signs in again when the fake clock has run past its session). */
function device(svc, ip = "203.0.113.1") {
  let cookie = "";
  let creds = null;
  const call = async (method, path, body, headers = {}) => {
    const r = await raw(method, path, body, headers);
    if (r.status === 401 && creds && path !== "login") {
      await raw("POST", "login", creds);
      return raw(method, path, body, headers);
    }
    return r;
  };
  const raw = async (method, path, body, headers = {}) => {
    const h = { origin: ORIGIN, "sec-fetch-site": "same-origin", "user-agent": "Mozilla/5.0 (iPad) Safari/605", ...headers };
    for (const k of Object.keys(h)) if (h[k] === undefined) delete h[k];
    if (body !== undefined && !h["content-type"]) h["content-type"] = "application/json";
    if (cookie) h.cookie = cookie;
    const res = await svc.handle(new Request(ORIGIN + "/api/account/" + path, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) }), ip);
    for (const c of res.headers.getSetCookie?.() ?? []) {
      const v = c.split(";")[0].split("=")[1];
      cookie = v ? `bt_session=${v}` : "";
    }
    let json = null;
    try {
      json = await res.json();
    } catch {
      /* empty */
    }
    return { status: res.status, json };
  };
  return { call, remember: (c) => (creds = c), get cookie() { return cookie; } };
}

const key = (u, p) => clientKey(u, p, 1000);

/** A family: a parent device, one child device. */
async function family(svc, name = "mom.home") {
  const parent = device(svc);
  const r = await parent.call("POST", "signup", { username: name, key: await key(name, "parent pw 123"), name: "Mom", stay: false });
  check(r.status === 200, `sign up ${name} (${r.status} ${JSON.stringify(r.json)})`);
  const kidName = name.replace(".home", ".kid");
  const c = await parent.call("POST", "children", { username: kidName, key: await key(kidName, "kid pw 1"), name: "Kid", age: 8, avatar: "🦊" });
  check(c.status === 200, "add a child");
  const kid = device(svc);
  const k = await kid.call("POST", "login", { username: kidName, key: await key(kidName, "kid pw 1"), stay: true });
  check(k.status === 200, "child signs in");
  parent.remember({ username: name, key: await key(name, "parent pw 123"), stay: true });
  kid.remember({ username: kidName, key: await key(kidName, "kid pw 1"), stay: true });
  const me = (await parent.call("GET", "me")).json;
  return { parent, kid, pkey: await key(name, "parent pw 123"), familyId: me.familyId, childId: c.json.child.id };
}

// ------------------------------------------------------------------ plans and the free-tier table
console.log("plans and free tier");
{
  for (const id of ["free", "family_monthly", "family_yearly", "school"]) check(PLAN_IDS.includes(id), `plan ${id} exists`);
  for (const p of Object.values(PLANS)) {
    check(p.id in PLANS && PLANS[p.id] === p, `${p.id}: id matches its key`);
    check(Number.isInteger(p.maxChildren) && p.maxChildren >= 1 && p.maxChildren <= 40, `${p.id}: max children`);
    check(Number.isInteger(p.aiTutorDailyPerChild) && p.aiTutorDailyPerChild >= 0, `${p.id}: AI quota`);
    check(p.content === "all" || p.content === "free_tier", `${p.id}: content`);
    check(p.priceTHB === null || (p.priceTHB > 0 && p.pricePlaceholder === true) || p.priceTHB > 0, `${p.id}: price`);
    check(p.forSale ? p.priceTHB !== null && p.interval !== null : true, `${p.id}: a plan for sale has a price and a period`);
  }
  check(PLANS.family_monthly.maxChildren === 4 && PLANS.family_yearly.maxChildren === 4, "family plans: 4 children");
  check(!PLANS.free.forSale && !PLANS.school.forSale, "free and school are not sold");
  check(Object.values(PLANS).filter((p) => p.forSale).every((p) => p.pricePlaceholder), "every price is still marked as a placeholder (owner decides)");

  const graded = new Set(GRADES.flatMap((g) => g.islands));
  for (const id of FREE_TIER.islands) check(ISLAND_META[id] && graded.has(id), `free island ${id} exists in the curriculum`);
  check(new Set(FREE_TIER.islands).size === FREE_TIER.islands.length, "no free island listed twice");
  for (const g of GRADES) check(FREE_TIER.islands.includes(g.islands[0]), `${g.id}: its first island is free`);
  for (const id of FREE_TIER.schoolCoursesFree) check(COURSES.some((c) => c.id === id), `free course ${id} exists`);
  check(Number.isInteger(FREE_TIER.schoolLevelsPerCourse) && FREE_TIER.schoolLevelsPerCourse >= 0, "school free levels is a count");
  for (const id of FREE_TIER.jobCases) check(ALL_CASES.some((c) => c.id === id), `free case ${id} exists`);
  for (const j of JOBS) check(j.cases.some((c) => FREE_TIER.jobCases.includes(c.id)), `job ${j.id}: one case is free`);
  for (const b of FREE_TIER.build) check(BLUEPRINTS.some((x) => x.id === b), `free blueprint ${b} exists`);
  check(typeof FREE_TIER.liveRooms === "boolean", "live rooms flag");
  check(TRIAL_REMINDER_DAYS === 3, "trial reminder 3 days before");
}

// ------------------------------------------------------------------ can(): off = everything; on = the table
console.log("can()");
{
  const all = [
    ...Object.keys(ISLAND_META).map((id) => ({ kind: "island", id: Number(id) })),
    ...COURSES.flatMap((c) => [0, 1, 2, 5, 30].map((level) => ({ kind: "school", course: c.id, level }))),
    ...ALL_CASES.map((c) => ({ kind: "job_case", id: c.id })),
    ...BLUEPRINTS.map((b) => ({ kind: "build", blueprint: b.id })),
    { kind: "live_rooms" },
    { kind: "ai_tutor" },
  ];
  check(all.every((f) => can(OPEN_ACCESS, f)), "membership off: can() allows every island, level, case, blueprint, rooms and AI");
  check(all.every((f) => can(undefined, f) && can(null, f)), "no account (demo mode): everything allowed");
  check(all.every((f) => can({ enabled: false, plan: "free" }, f)), "off even on the free plan: everything allowed");
  check(aiDailyQuota(OPEN_ACCESS) === null && maxChildrenFor(OPEN_ACCESS) === null, "off: AI quota and child limit stay as today");
  const member = { enabled: true, plan: "family_monthly" };
  check(all.every((f) => can(member, f)), "member: everything allowed");
  const free = { enabled: true, plan: "free" };
  check(can(free, { kind: "island", id: 1 }) && !can(free, { kind: "island", id: 2 }), "free: Sprout Isle yes, Loop Mines no");
  check(can(free, { kind: "school", course: COURSES[0].id, level: 1 }) && !can(free, { kind: "school", course: COURSES[0].id, level: 2 }), "free: first 2 School levels");
  check(can(free, { kind: "job_case", id: "doc-ouch" }) && !can(free, { kind: "job_case", id: "doc-boss" }), "free: one case per job");
  check(can(free, { kind: "build", blueprint: "car" }) && !can(free, { kind: "build", blueprint: "spaceship" }), "free: Build Lab car only");
  check(!can(free, { kind: "live_rooms" }) && can(free, { kind: "ai_tutor" }), "free: no rooms; some AI");
  check(aiDailyQuota(free) === PLANS.free.aiTutorDailyPerChild && aiDailyQuota(member) === PLANS.family_monthly.aiTutorDailyPerChild, "AI quota per plan");
}

// ------------------------------------------------------------------ the status machine (pure)
console.log("status machine");
{
  const t0 = clock;
  let e = { ...NO_ENTITLEMENT };
  check(effectivePlan(e) === "free" && STATUSES.includes(e.status), "nobody starts as a member");
  e = applyEvent(e, { eventId: "a", familyId: "f", type: "checkout_completed", plan: "family_monthly", trialEnd: t0 + 7 * DAY, periodEnd: t0 + 7 * DAY }, t0);
  check(e.status === "trialing" && effectivePlan(e) === "family_monthly", "checkout with a trial → trialing");
  check(!trialEndsSoon(e, t0) && trialEndsSoon(e, t0 + 4.5 * DAY), "trial reminder only in the last 3 days");
  check(tick(e, t0 + 8 * DAY).status === "expired", "trial with no payment → expired");
  e = applyEvent(e, { eventId: "b", familyId: "f", type: "renewed", periodEnd: t0 + 37 * DAY }, t0 + 7 * DAY);
  check(e.status === "active" && e.trialEnd === null, "renewal → active");
  e = applyEvent(e, { eventId: "c", familyId: "f", type: "payment_failed" }, t0 + 37 * DAY);
  check(e.status === "past_due" && effectivePlan(e) === "family_monthly", "failed payment → past_due, still open");
  const g = tick(e, t0 + 38 * DAY);
  check(g.status === "grace" && effectivePlan(g) === "family_monthly", "past the period → grace, still open");
  check(tick(g, t0 + (37 + GRACE_DAYS) * DAY).status === "expired", `grace ends after ${GRACE_DAYS} days → expired`);
  const c = applyEvent(applyEvent({ ...NO_ENTITLEMENT }, { eventId: "d", familyId: "f", type: "checkout_completed", plan: "family_yearly", periodEnd: t0 + 365 * DAY }, t0), { eventId: "e", familyId: "f", type: "cancel_requested" }, t0 + DAY);
  check(c.status === "canceled" && c.cancelAtEnd && effectivePlan(c) === "family_yearly", "cancel → open until the period ends");
  check(tick(c, t0 + 366 * DAY).status === "expired", "cancelled period over → expired");
  check(applyEvent(c, { eventId: "f", familyId: "f", type: "resumed" }, t0 + 2 * DAY).status === "active", "resume before the end → active");
  check(applyEvent(c, { eventId: "g", familyId: "f", type: "refunded" }, t0 + 2 * DAY).status === "expired", "refund → expired at once");
  check(applyEvent({ ...NO_ENTITLEMENT }, { eventId: "h", familyId: "f", type: "renewed", periodEnd: t0 }, t0).status === "none", "a renewal for nobody changes nothing");
  const m = applyEvent({ ...NO_ENTITLEMENT }, { eventId: "", familyId: "f", type: "manual_grant", plan: "family_yearly", periodEnd: t0 + 10 * DAY }, t0);
  check(m.status === "active" && m.source === "manual" && tick(m, t0 + 11 * DAY).status === "expired", "manual grant ends on its date (no grace)");
}

// ------------------------------------------------------------------ membership OFF: nothing changes
console.log("membership off");
{
  const { svc } = makeService({ membershipEnabled: false });
  const f = await family(svc, "off.home");
  const feat = await f.parent.call("GET", "features");
  check(feat.json.membership === false, "features: membership false");
  const me = (await f.parent.call("GET", "me")).json;
  check(me.membership && me.membership.enabled === false && !("status" in me.membership), "me: membership disabled, no details");
  for (const [m, p] of [["GET", "billing"], ["POST", "billing/checkout"], ["POST", "billing/cancel"], ["GET", "billing/portal"], ["POST", "billing/fake/complete"]]) {
    const r = await f.parent.call(m, p, m === "POST" ? { plan: "family_monthly", key: f.pkey } : undefined);
    check(r.status === 404, `off: ${m} ${p} → 404 (${r.status})`);
  }
  for (let i = 2; i <= 8; i++) {
    const u = `off.kid${i}`;
    const r = await f.parent.call("POST", "children", { username: u, key: await key(u, "kid pw 1"), name: `K${i}`, age: 8 });
    check(r.status === 200, `off: child ${i} of 8 can still be added`);
  }
  for (let i = 0; i < 30; i++) check((await svc.aiTurn(f.kid.cookie)).ok, "off: AI turns are not counted per child");
  const sa = await svc.sessionAccess(f.kid.cookie);
  check(sa.access.enabled === false && can(sa.access, { kind: "live_rooms" }), "off: the worker's session access allows rooms");
}

// ------------------------------------------------------------------ membership ON with the fake provider
console.log("fake provider flows");
{
  const { svc, fake } = makeService({ membershipEnabled: true });
  const f = await family(svc, "on.home");
  const feat = await f.parent.call("GET", "features");
  check(feat.json.membership === true, "features: membership true");
  let me = (await f.parent.call("GET", "me")).json;
  check(me.membership.enabled && me.membership.plan === "free" && me.membership.status === "none", "new family is on the free plan");
  const kme = (await f.kid.call("GET", "me")).json;
  check(kme.membership.enabled && kme.membership.plan === "free" && !("status" in kme.membership) && !JSON.stringify(kme).includes("priceTHB"), "a child gets only enabled+plan, never prices");

  // children can't call any billing endpoint
  for (const [m, p] of [["GET", "billing"], ["POST", "billing/checkout"], ["POST", "billing/cancel"], ["GET", "billing/portal"], ["POST", "billing/fake/complete"], ["POST", "billing/fake/renew"]]) {
    const r = await f.kid.call(m, p, m === "POST" ? { plan: "family_monthly", key: f.pkey } : undefined);
    check(r.status === 403 && r.json.error === "parent_only", `child: ${m} ${p} → 403 (${r.status})`);
  }
  // a stranger (no session) can't either
  check((await device(svc).call("GET", "billing")).status === 401, "signed out: billing → 401");

  // the AI quota per child
  let okTurns = 0;
  for (let i = 0; i < PLANS.free.aiTutorDailyPerChild + 3; i++) if ((await svc.aiTurn(f.kid.cookie)).ok) okTurns++;
  check(okTurns === PLANS.free.aiTutorDailyPerChild, `free plan: ${PLANS.free.aiTutorDailyPerChild} AI messages per child per day (${okTurns})`);
  check(!(await svc.sessionAccess(f.kid.cookie)).access || !can((await svc.sessionAccess(f.kid.cookie)).access, { kind: "live_rooms" }), "free plan: the worker refuses rooms");

  // checkout needs the password again
  const bad = await f.parent.call("POST", "billing/checkout", { plan: "family_monthly" });
  check(bad.status === 400 && bad.json.error === "password_needed", "checkout without the password re-check → refused");
  const wrong = await f.parent.call("POST", "billing/checkout", { plan: "family_monthly", key: await key("on.home", "nope nope 1") });
  check(wrong.status === 403 && wrong.json.error === "wrong_password", "checkout with a wrong password → refused");
  check((await f.parent.call("POST", "billing/checkout", { plan: "free", key: f.pkey })).status === 400, "free is not a plan you can buy");
  check((await f.parent.call("POST", "billing/checkout", { plan: "school", key: f.pkey })).status === 400, "school is not for sale yet");

  // 1) checkout → trial
  const co = await f.parent.call("POST", "billing/checkout", { plan: "family_monthly", key: f.pkey });
  check(co.status === 200 && co.json.url.startsWith("/parent/?fake_checkout="), "checkout gives the (fake) checkout page");
  const info0 = (await f.parent.call("GET", "billing")).json;
  check(info0.testProvider === true && info0.plans.length === 2 && info0.trialAvailable, "billing summary: test provider, 2 plans for sale, trial available");
  const done = await f.parent.call("POST", "billing/fake/complete", { checkout: co.json.checkoutId });
  check(done.status === 200 && done.json.membership.status === "trialing" && done.json.membership.plan === "family_monthly", "paying on the fake page → trialing");
  check((await f.parent.call("POST", "billing/fake/complete", { checkout: co.json.checkoutId })).status === 404, "a checkout can be completed only once");
  check(can((await svc.sessionAccess(f.kid.cookie)).access, { kind: "live_rooms" }), "trial: rooms open for the child");
  check((await svc.aiTurn(f.kid.cookie)).ok, "trial: the bigger AI quota applies at once");

  // trial reminder 3 days before
  clock += 4.5 * DAY;
  me = (await f.parent.call("GET", "me")).json;
  check(me.membership.trialEndsSoon === true, "trial ends within 3 days → reminder for the parent");
  // trial ends with no payment → expired, back to free; a second checkout gets no new trial
  clock += 3 * DAY;
  me = (await f.parent.call("GET", "me")).json;
  check(me.membership.status === "expired" && me.membership.plan === "free", "trial over without payment → expired, free plan");
  const co2 = await f.parent.call("POST", "billing/checkout", { plan: "family_monthly", key: f.pkey });
  const d2 = await f.parent.call("POST", "billing/fake/complete", { checkout: co2.json.checkoutId });
  check(d2.json.membership.status === "active", "second checkout: no new trial, active at once");
  const end1 = d2.json.membership.periodEnd;

  // 2) renewal
  const ren = await f.parent.call("POST", "billing/fake/renew", {});
  check(ren.json.membership.status === "active" && ren.json.membership.periodEnd > end1, "renewal → period end moves on");

  // 3) failed payment → past_due → grace → expired
  const fl = await f.parent.call("POST", "billing/fake/fail", {});
  check(fl.json.membership.status === "past_due" && fl.json.membership.plan === "family_monthly", "failed payment → past_due, everything still open");
  clock = ren.json.membership.periodEnd + DAY;
  me = (await f.parent.call("GET", "me")).json;
  check(me.membership.status === "grace" && me.membership.plan === "family_monthly", "period over unpaid → grace, still open");
  clock += GRACE_DAYS * DAY;
  me = (await f.parent.call("GET", "me")).json;
  check(me.membership.status === "expired" && me.membership.plan === "free", "grace over → expired, free plan");
  check(!can((await svc.sessionAccess(f.kid.cookie)).access, { kind: "island", id: 2 }), "expired: Loop Mines is for members again");

  // 4) yearly, plan change, cancel (one button, password), runs to the end
  const co3 = await f.parent.call("POST", "billing/checkout", { plan: "family_yearly", key: f.pkey });
  const d3 = await f.parent.call("POST", "billing/fake/complete", { checkout: co3.json.checkoutId });
  check(d3.json.membership.status === "active" && d3.json.membership.plan === "family_yearly", "yearly checkout → active");
  check((await f.parent.call("POST", "billing/checkout", { plan: "family_yearly", key: f.pkey })).json.error === "already_on_plan", "can't buy the plan you have");
  const co4 = await f.parent.call("POST", "billing/checkout", { plan: "family_monthly", key: f.pkey });
  const d4 = await f.parent.call("POST", "billing/fake/complete", { checkout: co4.json.checkoutId });
  check(d4.json.membership.status === "active" && d4.json.membership.plan === "family_monthly", "switching plan → plan_changed, still active");
  check((await f.parent.call("POST", "billing/cancel", {})).status === 400, "cancel needs the password re-check");
  const cn = await f.parent.call("POST", "billing/cancel", { key: f.pkey });
  check(cn.status === 200 && cn.json.membership.status === "canceled" && cn.json.membership.plan === "family_monthly", "cancel → cancelled, open until the period ends");
  check((await f.parent.call("POST", "billing/cancel", { key: f.pkey })).json.error === "nothing_to_cancel", "cancelling twice is harmless");
  clock = cn.json.membership.periodEnd + 1;
  me = (await f.parent.call("GET", "me")).json;
  check(me.membership.status === "expired" && me.membership.plan === "free", "cancelled period over → expired");

  // 5) refund ends it at once
  const co5 = await f.parent.call("POST", "billing/checkout", { plan: "family_monthly", key: f.pkey });
  await f.parent.call("POST", "billing/fake/complete", { checkout: co5.json.checkoutId });
  const rf = await f.parent.call("POST", "billing/fake/refund", {});
  check(rf.json.membership.status === "expired", "refund → expired at once");

  // the history keeps every change
  const info = (await f.parent.call("GET", "billing")).json;
  check(info.history.length >= 10 && info.history.some((h) => h.why === "time") && info.history.some((h) => h.why.includes("payment_failed")), "history records webhook and time changes");
  check(Array.isArray(info.receipts), "receipts list placeholder");

  // webhooks: forged signatures and replays change nothing
  const before = (await f.parent.call("GET", "me")).json.membership.status;
  const body = JSON.stringify({ events: [{ eventId: "evt_forged", familyId: f.familyId, type: "checkout_completed", plan: "family_yearly", periodEnd: clock + 365 * DAY }] });
  const hook = (sig, b = body) => svc.handle(new Request(ORIGIN + "/api/account/billing/webhook/fake", { method: "POST", headers: { "content-type": "application/json", [FAKE_SIG_HEADER]: sig }, body: b }), "198.51.100.9");
  check((await hook("0".repeat(64))).status === 401, "webhook with a wrong signature → 401");
  check((await hook("")).status === 401, "webhook with no signature → 401");
  check((await f.parent.call("GET", "me")).json.membership.status === before, "a forged webhook changed nothing");
  const good = await hook(await fake.sign(body));
  check(good.status === 200 && (await good.json()).applied === 1, "a correctly signed webhook is applied");
  check((await f.parent.call("GET", "me")).json.membership.plan === "family_yearly", "…and the family has the plan");
  const again = await hook(await fake.sign(body));
  check(again.status === 200 && (await again.json()).applied === 0, "the same event again (replay) is ignored");
  const unknown = JSON.stringify({ events: [{ eventId: "evt_other", familyId: "f_nobody", type: "checkout_completed", plan: "family_yearly", periodEnd: clock + DAY }] });
  check((await (await hook(await fake.sign(unknown), unknown)).json()).applied === 0, "events for unknown families are dropped");
  const grantViaHook = JSON.stringify({ events: [{ eventId: "evt_grant", familyId: f.familyId, type: "manual_grant", plan: "school" }] });
  await hook(await fake.sign(grantViaHook), grantViaHook);
  check((await f.parent.call("GET", "me")).json.membership.plan !== "school", "a webhook can't make a manual grant");
  check((await svc.handle(new Request(ORIGIN + "/api/account/billing/webhook/omise", { method: "POST", body: "{}" }), "1.1.1.1")).status === 404, "webhook for a provider that isn't connected → 404");

  // the child limit follows the plan (existing children are kept)
  const { svc: s2 } = makeService({ membershipEnabled: true });
  const g = await family(s2, "lim.home");
  for (let i = 2; i <= PLANS.free.maxChildren; i++) {
    const u = `lim.kid${i}`;
    check((await g.parent.call("POST", "children", { username: u, key: await key(u, "kid pw 1"), name: `K${i}`, age: 8 })).status === 200, `free plan: child ${i}`);
  }
  const over = await g.parent.call("POST", "children", { username: "lim.kid9", key: await key("lim.kid9", "kid pw 1"), name: "K9", age: 8 });
  check(over.status === 400 && over.json.error === "plan_children_limit", "free plan: one more child → plan limit");

  // deleting a family removes its membership rows (and would cancel a paid subscription first)
  const del = await g.parent.call("POST", "delete-family", { key: g.pkey, confirm: "DELETE" });
  check(del.status === 200, "delete family works with membership on");

  // no provider connected (Cloudflare today): checkout says so, nothing else breaks
  const { svc: s3 } = makeService({ membershipEnabled: true, billing: undefined });
  const h = await family(s3, "nop.home");
  const np = await h.parent.call("POST", "billing/checkout", { plan: "family_monthly", key: h.pkey });
  check(np.status === 503 && np.json.error === "billing_unavailable", "no provider: checkout → billing_unavailable");
  check((await h.parent.call("POST", "billing/fake/complete", { checkout: "x" })).status === 404, "no provider: the fake endpoints don't exist");
  check((await h.parent.call("GET", "billing")).json.provider === null, "no provider: summary says so");
}

// ------------------------------------------------------------------ admin grant needs the owner's token
console.log("admin grant");
{
  const { svc } = makeService({ membershipEnabled: true });
  const f = await family(svc, "friend.home");
  const admin = (token, body, ip = "192.0.2.50") =>
    svc.handle(new Request(ORIGIN + "/api/account/admin/grant-plan", { method: "POST", headers: { "content-type": "application/json", ...(token === null ? {} : { authorization: `Bearer ${token}` }) }, body: JSON.stringify(body) }), ip);
  check((await admin(null, { username: "friend.home", plan: "family_yearly" })).status === 403, "no token → 403");
  check((await admin("wrong-token-wrong-token", { username: "friend.home", plan: "family_yearly" })).status === 403, "wrong token → 403");
  check((await f.parent.call("POST", "admin/grant-plan", { username: "friend.home", plan: "family_yearly" })).status === 403, "a signed-in parent without the token → 403");
  check((await f.parent.call("GET", "me")).json.membership.plan === "free", "nothing granted without the token");
  for (let i = 0; i < 5; i++) await admin("bad-bad-bad-bad-bad", { username: "friend.home", plan: "family_yearly" }, "192.0.2.77");
  check((await admin(ADMIN, { username: "friend.home", plan: "family_yearly" }, "192.0.2.77")).status === 429, "5 wrong tokens lock that address");
  const ok = await admin(ADMIN, { username: "friend.home", plan: "family_yearly", days: 30 });
  const j = await ok.json();
  check(ok.status === 200 && j.plan === "family_yearly" && j.status === "active" && j.periodEnd === clock + 30 * DAY, "right token → manual plan for 30 days");
  const me = (await f.parent.call("GET", "me")).json;
  check(me.membership.plan === "family_yearly" && me.membership.source === "manual", "the family has it, source manual");
  check((await admin(ADMIN, { username: "friend.kid", plan: "family_yearly" })).status === 404, "only parents can be granted");
  check((await admin(ADMIN, { username: "friend.home", plan: "gold" })).status === 400, "unknown plan → 400");
  check((await admin(ADMIN, { username: "friend.home", plan: "family_yearly", days: -1 })).status === 400, "bad days → 400");
  const rv = await admin(ADMIN, { username: "friend.home", revoke: true });
  check(rv.status === 200 && (await rv.json()).status === "expired", "revoke → expired");
  const { svc: off } = makeService({ membershipEnabled: false, adminToken: undefined });
  await family(off, "x.home");
  check((await off.handle(new Request(ORIGIN + "/api/account/admin/grant-plan", { method: "POST", headers: { authorization: `Bearer ${ADMIN}`, "content-type": "application/json" }, body: JSON.stringify({ username: "x.home", plan: "family_yearly" }) }), "1.2.3.4")).status === 404, "no ADMIN_RESET_TOKEN set → endpoint doesn't exist");
}

console.log(`\n${passes} passed, ${failures} failed`);
if (failures) process.exit(1);
