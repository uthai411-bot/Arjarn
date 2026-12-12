// Owner only: give a parent who lost BOTH their password and their recovery code a new recovery code.
// They then use "Forgot your password? Use your recovery code" on the sign-in page.
//
// One-time setup (the token is never stored in this repository):
//   npx wrangler secret put ADMIN_RESET_TOKEN     (paste a long random value, at least 16 characters)
//
// Use:
//   node scripts/admin-reset-parent.mjs --username dad.home [--url https://botopia.samud.ai]
//   (local test: --url http://localhost:8787 after `npx wrangler dev`, with ADMIN_RESET_TOKEN in .dev.vars)
//
// The token is read from the ADMIN_RESET_TOKEN environment variable, or asked for without showing it.
// It is never printed. Check who is asking first (e.g. a call with the parent): the new code lets
// whoever holds it set a new password for that account. Independent (no-parent) accounts work too.

import { createInterface } from "node:readline";

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const username = opt("username");
const base = opt("url", "https://botopia.samud.ai").replace(/\/+$/, "");
if (!username) {
  console.error("Usage: node scripts/admin-reset-parent.mjs --username <parent username> [--url https://botopia.samud.ai]");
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

const res = await fetch(`${base}/api/account/admin/reset-parent`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
  body: JSON.stringify({ username }),
});
let body = {};
try {
  body = await res.json();
} catch {
  /* not JSON */
}
if (!res.ok) {
  const why = {
    404: body.error === "no_such_parent" ? "no parent (or independent account) with that username" : "admin reset is off: set ADMIN_RESET_TOKEN with wrangler secret put",
    403: "wrong token",
    429: "too many wrong tokens from this address; wait an hour",
  }[res.status];
  console.error(`Failed (${res.status}): ${why ?? body.error ?? "error"}`);
  process.exit(1);
}
console.log(`New recovery code for @${body.username}: ${body.recoveryCode}`);
console.log("Give it to the parent privately. Their old code no longer works; their password is unchanged until they use this code.");
