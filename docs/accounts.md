# Cloud accounts

Families sign in, and each child's progress is saved in the cloud, so a child can play on any device
and a parent can follow along from their own phone. Code: `src/lib/account/` (server and browser),
`src/components/account/` (screens), `worker.ts`. Checks: `npm run verify:accounts`.

## How it works

- **A family** = one or more guardians (parents, up to 4) + child profiles (up to 8). Everyone signs in
  with a **username and password**. There is no email.
- **Parent sign-up** (`/` → "Create a family account") shows a **recovery code** once
  (`XXXX-XXXX-XXXX-XXXX`). The parent writes it down or prints it.
- **Children** are added by a parent in the parent area: nickname, username, password, age, picture,
  career, language. A child signs in on the "Kids" tab. Each device remembers which children signed in
  there, so a young child taps their picture and only types the password. Kids stay signed in for a year
  on that device (unless they untick "Keep me signed in").
- **Parents** sign in on the "Parents" tab. Without "Stay signed in" a parent session ends after 12 hours;
  with it, 90 days (tick it only on your own phone).
- **Parent area** (`/parent`): children (add, edit, reset password, "Hand device to …", remove),
  each child's progress, School, practice, Botopia and Family Schedule (play/learn blocks, +15 min, pause), cloud backups, family switches
  (play together, live talk, read-aloud: they now apply to every family device), the play-together chat
  log from the children's devices, guardians, recovery sheet, signed-in devices, change password, demo
  mode, and "Delete my family's data".
- **Shared tablets.** The old 4-digit parent PIN is gone in real mode. A child's session can't open the
  parent area at all; the parent signs in there (which signs the child out on that device), and
  "Hand device to …" signs the device back in as the child without the child's password. Anything
  sensitive (resetting a password, guardians, recovery sheet, signing out all devices, deleting) asks
  for the parent's password again, so a parent session left open on a tablet can't be misused. The PIN
  still exists in demo mode.
- **Self-managed children** (parent switch, off by default): the child changes their own nickname,
  picture, password and Family Schedule rules from "My settings" on their home page. The parent still sees
  all activity and can switch it back.

## Saving and syncing

The app still writes `localStorage` exactly as before; that is the offline cache. `src/lib/account/sync.ts`
notices every change and, about 8 seconds later (and when the tab is hidden or closed), sends the
signed-in child's changed values to the cloud. On load, every minute and when the tab comes back, it
pulls what other devices saved. A small note at the bottom shows "Saved ☁️" or "Offline, will save later".

Each value is versioned. If two devices change the same value, the newer change wins (last write wins)
and the other copy is kept as a **cloud backup** (the newest 20 per child), which a parent can restore
from the child's progress panel. Values are separate (Botopia save, School progress, tutor chats, screen
time, journey progress...), so a parent changing schedule rules and a child playing never collide.

## What is stored, and why

| Stored | Why |
|---|---|
| Username (lower case), nickname, picture emoji | signing in and showing who is who |
| Age (a number: 4-22 in a family, 12-99 for an own account; never a birth date) | picks the level and grade |
| Password: never stored or sent. The browser stretches it (PBKDF2-SHA256, 300,000 rounds, salted with the username) and sends only the result, which the server hashes again (PBKDF2-SHA256, 10,000 rounds, random 16-byte salt per user) | checking sign-ins |
| Recovery code: only its SHA-256 hash | resetting a forgotten parent password |
| Sessions: SHA-256 of the cookie token, coarse device label ("iPad · Safari"), times | staying signed in, the device list |
| Each child's app data: Botopia save (looks, wardrobe, Build Lab, levels, made games), drafts, School progress, practice results, tutor transcripts (with small thumbnails of working boards sent to the teacher, see docs/working-board.md), journey progress, Family Schedule rules and the last 14 days of schedule records (minutes per block, levels counted), activity minutes, the play-together chat log of their device | cloud save, parent dashboard |
| Family switches (play together, live talk, read-aloud) | parental controls on every device |
| Failed sign-in counters per username and per network address | lockouts |

Not stored in the cloud: email, real names, birthdays, Style Studio photos (they stay on the device,
as the album has always promised), sound/voice/camera preferences, demo-mode data.

## Security choices

- **Passwords**: double stretching above. Cloudflare's free plan allows 10 ms of CPU per request, and
  Workers cap PBKDF2 at 100,000 rounds; 10,000 rounds measured about 6 ms in Node and 4-16 ms (about 7 ms
  typical) in local workerd on this computer, so the expensive 300,000 rounds run in the browser
  (well under a second on a tablet) and the server adds its own salted 10,000. The stored hash records its
  round count, so it can be raised later (hashes are redone at the next sign-in). Comparisons are
  constant-time; unknown usernames do the same hashing work.
- **Rate limits** (in the Accounts Durable Object, checked before any hashing): per username, 5 free
  tries per hour, then a growing cool-down (30 s, 1, 2, 4 ... minutes, up to 1 hour) with a friendly
  message; per network address, 30 failures in 15 minutes lock it for 15 minutes; at most 5 new families
  per address per day; the admin endpoint locks after 5 wrong tokens for an hour.
- **Sessions**: 32-byte random token in a `bt_session` cookie: HttpOnly, Secure, SameSite=Lax, Path=/.
  Only its hash is stored. State-changing requests must be JSON from our own origin (Origin and
  Sec-Fetch-Site checked).
- **Usernames**: 3-20 characters `a-z 0-9 . _ -`, unique whatever the case, no 5+ digit runs (phone
  numbers, birth years), rude words blocked (the chat filter's list, also with 0/1/3/4/5 look-alikes),
  reserved names blocked. Screens tell children to use a nickname, not their real name.
- **Sizes**: request bodies max 8 KB (1 MB for saves); one value max 900 KB; one child's cloud save max
  5 MB and 600 values.
- **Sign-in required**: every `/api/*` path except `/api/account/*` needs a signed-in family member
  (`src/lib/account/gate.ts`): the AI tutor and quiz (this closes the AI budget to strangers; the daily
  per-address cap now counts per family), play-together rooms, and the AI spend (parents only). Each
  family's rooms live in their own Durable Object, so only brothers and sisters can join.
  On the home computer (`next dev`) these stay open unless `AJARN_DEV_AUTH=1` is set.

## Family Schedule (play ⇄ learn loop)

Design: `docs/botopia-platform-plan.md` section 2. Code: `src/lib/schedule/` (`core.ts` pure rules,
`engine.ts` the Session Engine, `events.ts` completion hooks, `suggest.ts` the School level to open),
`src/components/schedule/ScheduleGate.tsx` (what the child sees, mounted around every page in the root
layout) and `src/components/parent/ScheduleCard.tsx` (the parent's settings). Checks: `npm run verify:schedule`.

- **Rules** live in the child's profile (`@profile.schedule`): blocks for weekdays and weekends (play N
  minutes, learn N School levels or N minutes), daily maximum, bedtime (good night until 6:00), which
  subjects count, and whether Botopia coding levels count as learning. Presets: Little (5–6), Middle
  (7–9), Big (10–12). The old screen-time rules (learn first, then free minutes) are read as a schedule
  until a parent saves a new one.
- **Today** is one value per child per day (`ajarn.schedule.<child>.<day>`): seconds per block, levels
  counted per learn block, total seconds, bonus seconds, rewards given. Two devices merge it by taking the
  larger number per block (never adding), so nothing is counted twice. Time counts only while the page is
  visible and the child touched it in the last 3 minutes.
- **Parent's extras** (`@profile.scheduleControl`): +15 min, "real homework done" (counts as the next
  learn block) and pause/resume. The parent's device sends them at once; a child's device picks them up
  at its next pull (every minute while visible, and when the tab comes back), so they take effect within
  about a minute. Schedule values never reload the child's page. The server refuses these values from a
  child's device (it gets the parent's copy back), and refuses rule changes unless the child is
  self-managed.
- While a schedule is on, the old 20-minute "good stopping point" nudges stay quiet (one timer only);
  without a schedule they work as before.

## Recovery options

1. **Recovery code** (from sign-up or the recovery sheet): "Parents" tab → "Forgot your password?".
   Using it sets a new password, gives a new code, and signs that parent out everywhere else.
2. **Second guardian**: add the other parent in the Family tab. Guardians can reset each other's
   password (with their own password).
3. **Recovery sheet**: Account tab → "Print/save recovery sheet" makes a new code (the old one stops
   working) and a printable page with the family's usernames and instructions. No passwords on it.
4. **Children** never need a code: a parent resets a child's password (and can change the username).
5. **Owner admin reset** (last resort, when a parent lost both password and code and has no second
   guardian): see below.

## Admin reset (site owner only)

1. Once: `npx wrangler secret put ADMIN_RESET_TOKEN` and paste a long random value (16+ characters;
   e.g. from a password manager). Keep it in your password manager. It is never in the repository.
   Without it the admin endpoint answers "not found".
2. Make sure the person really is that parent (e.g. a call; ask for their children's nicknames).
3. Run `node scripts/admin-reset-parent.mjs --username <their username>` (add `--url` for another
   address). It asks for the token without showing it (or reads `ADMIN_RESET_TOKEN` from the
   environment) and prints a new recovery code.
4. Give the code to the parent privately. They use "Forgot your password? Use your recovery code".

To test locally: put `ADMIN_RESET_TOKEN=...` in `.dev.vars` (git-ignored), `npx wrangler dev`, then
`node scripts/admin-reset-parent.mjs --username ... --url http://localhost:8787`.

## Deleting a family's data

Parent area → Account → "Delete my family's data" (type DELETE, then the parent password). This deletes
every guardian, child, cloud save, backup, session and lockout record of that family at once; the
usernames become free again. Removing one child (Children → Remove) deletes that child's cloud data.
Data cached on a device is removed from that device when the family is deleted there, and from other
devices the next time they open the app (the session is gone, so they go back to the sign-in page;
"applyMe" also removes children a parent deleted). The owner can delete a family on request by signing
in with them, or with a recovery code from the admin reset.

## Own accounts (no parent), for the free English ladder

Owner's decision 2026-12-25: anyone aged **12 or older** (adults too, up to 99) may make their own account and
learn Sky Bus English free, with no parent. Settings in `wrangler.jsonc` `vars`: `ALLOW_INDEPENDENT_ACCOUNTS`
("true"; remove it to close sign-up, existing accounts keep working) and `INDEPENDENT_MIN_AGE` (12-22, "12").

- **What it opens:** `/home`, `/english`, the placement test and the five ladder courses, with cloud saving.
- **What stays closed:** the AI teacher, quiz maker, server voice, play-together rooms and AI spend. The server
  refuses them (`closedToOwnAccount` in `gate.ts`, used by `worker.ts`); the screens hide them (`soloLearner()` in
  `src/lib/mode.ts`). Everything a stranger can sign up for therefore costs nothing in AI calls.
- **What it is:** a family with no guardians whose only member owns it (self-managed), with a recovery code at
  sign-up and the owner admin reset. "Link a parent" in My settings adds a guardian and turns it into a normal
  family (everything opens, progress stays). They can print a recovery sheet, sign out all devices and delete
  the account.
- **Guest progress** on the same device can be moved into the new account at sign-up (`moveGuestProgress`).
- **Age is self-declared** and the form asks people under 20 to tell a parent first. **Legal check still open:**
  the age at which a child may agree alone differs by country (COPPA in the US: 13; GDPR: 13-16; Thailand's PDPA
  has guardian-consent rules for minors). The minimum of 12 is the owner's choice, not legal advice.

## Membership (prepared, switched OFF)

Plans, a free tier, per-family entitlements, a provider-agnostic billing interface (with a fake provider
for development) and the parent's membership card are built and tested (`npm run verify:membership`) but
**off**: with `MEMBERSHIP_ENABLED` unset every family has everything and nothing is shown. How it works,
how to switch it on, the free-vs-member table and the legal checklist: `docs/membership.md`.

## Demo mode and development

- **Demo mode** (`ajarn.mode = "demo"`, every key suffixed `.demo`) needs no account and never syncs.
  "Try the demo" on the sign-in page and the switch in the parent area turn it on; "Leave demo mode" on
  the demo profile page turns it off. All browser tests use it.
- **`next dev`**: `/api/account/*` runs the same service over Node's built-in `node:sqlite`, saved in
  `.wrangler/dev-accounts.sqlite` (git-ignored; delete it to start over). `AJARN_DEV_ACCOUNTS_DB`
  picks another file.
- **`npx wrangler dev`** after `npm run cf:build` runs the real Durable Object locally.
- Old saves from before accounts (`ajarn.profiles` with ids like `profile-2`) are not migrated and
  never synced; the first sign-in on such a browser keeps a copy of the old profile list as
  `ajarn.profiles.legacy` and leaves the old saves where they are.

## Where things are

| File | What |
|---|---|
| `src/lib/account/service.ts` | every endpoint (shared by Cloudflare and `next dev`) |
| `src/lib/account/accounts-do.ts` | the `Accounts` Durable Object (SQLite, migration `v3`) |
| `src/lib/account/dev-store.ts`, `src/app/api/account/[...path]/route.ts` | the `next dev` version |
| `src/lib/account/crypto.ts`, `rules.ts`, `gate.ts` | hashing, username/size rules, which paths need sign-in |
| `src/lib/account/client.ts`, `sync.ts`, `session.ts` | browser: API, local account, cloud sync, sign-in/out |
| `src/components/account/*` | sign-in, parent area, child forms, recovery sheet, sync note |
| `src/app/home/page.tsx` | a signed-in child's home |
| `scripts/admin-reset-parent.mjs` | owner admin reset |
| `src/lib/account/plans.ts`, `membership.ts`, `billing/*`, `access.ts` | membership (off), see `docs/membership.md` |
| `scripts/admin-grant-plan.mjs`, `scripts/verify-membership.mjs` | owner manual plan grant; membership checks |
| `scripts/verify-accounts.mjs` | checks |
