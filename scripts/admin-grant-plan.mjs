// Owner only: give a family a membership plan by hand (friends, testers, a school trial), or take it back.
// No payment is involved; the family's history records "admin_grant". See docs/membership.md.
//
// Uses the same ADMIN_RESET_TOKEN as scripts/admin-reset-parent.mjs (a wrangler secret, never in this repository):
//   npx wrangler secret put ADMIN_RESET_TOKEN
//
// Use:
//   node scripts/admin-grant-plan.mjs --username dad.home --plan family_yearly [--days 365] [--url https://botopia.samud.ai]
//   node scripts/admin-grant-plan.mjs --username dad.home --revoke
//   (no --days = no end date; local test: --url http://localhost:3017 with `next dev`, or http://localhost:8787 with `npx wrangler dev`)
//
// The token is read from the ADMIN_RESET_TOKEN environment variable, or asked for without showing it. It is never printed.
// A grant works whether membership is switched on or not (it is ready for the day it is).

import { createInterface } from "node:readline";

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : fallback;
};
const username = opt("username");
const plan = opt("plan");
const days = opt("days");
const revoke = args.includes("--revoke");
const base = opt("url", "https://botopia.samud.ai").replace(/\/+$/, "");
if (!username || (!plan && !revoke) || (plan && revoke)) {
  console.error("Usage: node scripts/admin-grant-plan.mjs --username <parent username> (--plan family_monthly|family_yearly|school [--days N] | --revoke) [--url https://botopia.samud.ai]");
  process.exit(2);
}

async function askHidden(question) {
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  rl._writeToOutput = (s) => {
    if (s.startsWith(question)) process.stdout.write(question);
  };
  return new Promise((resolve) => rl.question(question, (a) => (rl.close(), process.stdout.write("\n"), resolve(a.trim()))));
}

const token = process.env.ADMIN_RESET_TOKEN || (await askHidden("ADMIN_RESET_TOKEN (not shown): "));
if (!token) {
  console.error("No token given.");
  process.exit(2);
}

const res = await fetch(`${base}/api/account/admin/grant-plan`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
  body: JSON.stringify(revoke ? { username, revoke: true } : { username, plan, days: days === undefined ? null : Number(days) }),
});
let body = {};
try {
  body = await res.json();
} catch {
  /* not JSON */
}
if (!res.ok) {
  const why = {
    404: body.error === "no_such_parent" ? "no parent (or independent account) with that username" : "admin endpoints are off: set ADMIN_RESET_TOKEN with wrangler secret put",
    403: "wrong token",
    429: "too many wrong tokens from this address; wait an hour",
    400: body.error === "bad_plan" ? "unknown plan (family_monthly, family_yearly or school)" : body.error === "bad_days" ? "--days must be a whole number from 1 to 3660" : body.error,
    409: body.error === "already_paying" ? "this family already pays through a payment provider; nothing changed" : body.error === "not_manual" ? "this family's plan was not granted by hand, so it can't be revoked here" : body.error,
  }[res.status];
  console.error(`Failed (${res.status}): ${why ?? body.error ?? "error"}`);
  process.exit(1);
}
const until = body.periodEnd ? `until ${new Date(body.periodEnd).toISOString().slice(0, 10)}` : "with no end date";
console.log(revoke ? `@${body.username}: manual plan taken back (status ${body.status}).` : `@${body.username}: ${body.plan} granted ${until} (status ${body.status}).`);
if (!body.membershipEnabled) console.log("Note: membership is switched off on this site, so every family has everything anyway; the grant applies once it is switched on.");
