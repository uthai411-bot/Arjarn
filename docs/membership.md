# Membership (prepared, switched OFF)

Botopia may charge families later: web payments first (a Thai payment gateway such as Omise, 2C2P or
GB Prime Pay), then Apple / Google in-app purchases once the iPad and Android apps exist
(`docs/botopia-platform-plan.md` sections 3 and 4). Everything that doesn't need a payment provider is
built and tested now, so switching on later is configuration plus one provider adapter.

**Today it is off.** With `MEMBERSHIP_ENABLED` unset, every family has everything exactly as before:
`can()` answers yes to everything, AI limits are the old family cap, no plan, price or lock is shown,
and the billing endpoints answer "not found". Checks: `npm run verify:membership`.

## How it works

| Piece | File | What it does |
|---|---|---|
| Plans and free tier | `src/lib/account/plans.ts` | data only: `free`, `family_monthly`, `family_yearly`, `school` (later); price placeholders in THB, max children, AI tutor messages per child per day, trial days; `FREE_TIER` lists what free families get |
| Rules | `src/lib/account/membership.ts` | the entitlement, how billing events and time change it (`applyEvent`, `tick`), and `can(family, feature)` |
| Storage | `src/lib/account/service.ts` (Accounts Durable Object) | tables `entitlements` (one row per family), `entitlement_history` (last 100 changes), `billing_events` (provider event ids seen once), `checkouts`, `ai_turns` |
| Billing interface | `src/lib/account/billing/` | `types.ts` the `BillingProvider` interface; `index.ts` `createCheckout`, `handleWebhook` (signature check first), `cancel`, `portalUrl`; `fake.ts` the fake provider for `next dev` and the checks |
| Browser | `src/lib/account/access.ts`, `src/components/account/MembersGate.tsx`, `MembersLock.tsx`, `MembershipCard.tsx` | the family's access from `/api/account/me`; the gentle "Members get this" card; the parent's membership card |
| Worker | `worker.ts` | when on: play-together rooms need a plan with rooms; the AI tutor counts each child's daily quota (`/ai-turn` in the Accounts object) |
| Owner tool | `scripts/admin-grant-plan.mjs` | grant a plan by hand (friends, testers) or take it back |

**Entitlement per family**: plan, status, period end, trial end, cancel-at-period-end, source
(`web | apple | google | manual`), the provider's customer and subscription ids (opaque strings; never
card data), updated time, and a history of every change (why: webhook event, time, parent cancel,
admin grant).

**Statuses**

| Status | Access | Becomes |
|---|---|---|
| `none` | free plan | a checkout or a manual grant |
| `trialing` | the plan | `active` when the first payment arrives (`renewed`), `expired` when the trial ends unpaid |
| `active` | the plan | `past_due` on a failed payment; `grace` when the period ends with no renewal notice (manual grants simply end: `expired`) |
| `past_due` | the plan (a failed card never locks a child out mid-week) | `active` on payment; `grace` when the period ends |
| `grace` | the plan for `GRACE_DAYS` (7, placeholder) after the period end | `active` on payment, else `expired` |
| `canceled` | the plan until the period ends (no renewal) | `expired` at the period end; `active` if the parent resumes |
| `expired` | free plan | a new checkout (no second trial) |

Time-based changes happen whenever the entitlement is read (no timers). Refunds end access at once.
Events are idempotent: each provider event id is applied once; events for unknown families are dropped;
webhooks can never make a manual grant.

**Where `can()` is asked** (all data-driven; edit `FREE_TIER`, not code):
the Botopia level page and the Grade Map (islands), a School level (`TopicView`), a Dream Jobs case,
a Build Lab garage and test, play-together rooms (Team Island panel, Build Lab together, the room
client, and the worker/dev routes on the server), and the AI tutor quota (server).
The content itself is static files, so the gate is a friendly lock, not DRM; AI and rooms (the things that
cost money) are enforced on the server.

## Default free tier (PLACEHOLDER, easy to edit in `plans.ts`)

| | Free | Family (monthly / yearly) |
|---|---|---|
| Botopia islands | the first island of every grade (16: G1-G12 and Uni Y1-Y4) | all 178 |
| Botopia School | the first 2 levels of every course | every level |
| Dream Jobs City | 1 case per job (the Career Fair taster: Doctor "doc-ouch", Chemist "chem-colours") | every case |
| Build Lab | car | car, house, plane, spaceship |
| Play-together rooms (incl. live talk) | no | yes |
| AI tutor | 5 messages per child per day | 60 per child per day |
| Children | up to 4 | up to 4 |
| Price | free | ฿199 / month, ฿1,990 / year (**placeholders, not decisions**) |
| Trial | | 7 days, once per family |

Everything else (the Plaza, Arena, practice, Creator Mode, wardrobe, family levels, Team Island levels
played alone, the career journey) stays free. Children never lose progress: a locked island keeps its
stars and opens again when the family is a member. Existing children are never removed when a plan has
a lower child limit; only adding more is refused.

## Parent screens (only when on)

- **Parent area → Account → ⭐ Membership**: current plan and status, renewal / end date, the plans with
  their prices (marked "example price" while `pricePlaceholder` is true), choose / switch plan,
  **Cancel membership** (one clear button; access continues to the end of the paid period; nothing more
  is charged), a receipts placeholder (receipts come from the provider), and, with the fake provider
  only, test buttons (renew, payment fails, expire, refund).
- Buying, switching and cancelling need a signed-in **parent** and the password again (the existing
  re-check), so a child holding a parent's tablet can't buy anything. Children's devices get only
  `{ enabled, plan }` from `/me`: never prices.
- **Trial reminder**: 3 days before a trial ends, the parent area shows a gentle note (no countdown).
- **Locked content** shows "⭐ Members get this": what is locked, that free things and progress stay,
  and "ask a grown-up" (children) or "see the parent area" (parents). No prices, timers, pressure or ads.

## Switching it on

1. Decide and set real prices, trial length, free tier and quotas in `src/lib/account/plans.ts`; set
   `pricePlaceholder: false`. Finish the legal checklist below first.
2. Add a provider adapter (below) and its secrets (`npx wrangler secret put ...`), and create it in
   `src/lib/account/accounts-do.ts` (`billing:`). Point the provider's webhook at
   `https://botopia.samud.ai/api/account/billing/webhook/<provider id>`.
3. Test in the provider's test mode on a staging copy.
4. `MEMBERSHIP_ENABLED=true` as a wrangler var (dashboard or `wrangler.jsonc` `vars`), deploy.
5. Friends and testers: `node scripts/admin-grant-plan.mjs --username <parent> --plan family_yearly [--days 365]`
   (same `ADMIN_RESET_TOKEN` as the admin reset; works before switching on too). `--revoke` takes it back.

Switching it off again is safe: everyone gets everything; entitlements are kept for later.

### Trying it on the home computer

```
MEMBERSHIP_ENABLED=1 BILLING_PROVIDER=fake npx next dev --port 3017
```

Sign up a parent, open Parent area → Account. "Choose this plan" asks for the password and opens the
fake checkout box ("Pay (simulated)"). The test buttons move the subscription through renewal, failed
payment, expiry and refund. Accounts live in `.wrangler/dev-accounts.sqlite` (or `AJARN_DEV_ACCOUNTS_DB`).
The fake provider is never created by the Cloudflare Durable Object.

## Adding a payment provider

Write `src/lib/account/billing/<id>.ts` implementing `BillingProvider` (`types.ts`). No SDK is needed:
these APIs are plain HTTPS + JSON from a Worker (`fetch`), and `crypto.subtle` does the HMAC/JWS checks.
New npm packages need the owner's approval.

- `createCheckout`: create the provider's hosted checkout / subscription page with our `checkoutId`
  and `familyId` in its metadata; return its URL. We never see card numbers.
- `verifyWebhook` (**must** verify; unverified webhooks get 401 and change nothing), then
  `parseWebhook`: map the provider's events to `checkout_completed`, `renewed`, `payment_failed`,
  `plan_changed`, `cancel_requested`, `resumed`, `expired`, `refunded`, with the provider's event id.
- `cancel`: stop renewal at the period end. `portalUrl`: the provider's receipts / card page, if any.

Notes per provider (confirm each one's current verification method in its own documentation):
- **Omise** (Opn Payments): schedules / charges API; webhooks are not signed by default, so verify by
  re-fetching the event from the API with the secret key (or use their signature header where offered).
  Card, PromptPay and TrueMoney; PromptPay has no automatic renewal (renew by reminder + new charge).
- **2C2P**: payment token API + recurring; responses and backend notifications are JWT signed with the
  merchant secret: verify the JWT signature.
- **GB Prime Pay**: recurring card + QR; verify the callback with the `checksum` (HMAC-SHA256 of the
  fields with the secret key).
- **Stripe** (if used): Checkout + Billing Portal; verify `Stripe-Signature` (HMAC-SHA256 over
  `timestamp.body` with the endpoint secret, reject old timestamps). `portalUrl` = a Billing Portal session.
- **Apple App Store Server Notifications v2**: Apple POSTs a `signedPayload` (JWS). Verify the x5c
  certificate chain up to Apple's root CA and the signature, then decode `signedTransactionInfo` /
  `signedRenewalInfo`. Map `SUBSCRIBED`, `DID_RENEW`, `DID_FAIL_TO_RENEW` (with/without grace period),
  `EXPIRED`, `DID_CHANGE_RENEWAL_STATUS` (auto-renew off = `cancel_requested`), `REFUND`. Link the family
  with `appAccountToken` (a UUID we set at purchase). `cancel` is not possible from our side
  (`cancel_in_store`): the parent cancels in iOS Settings.
- **Google Play Real-time Developer Notifications (RTDN)**: Pub/Sub push to our endpoint. Verify the push
  (OIDC token in the `Authorization` header, audience = our URL), then call the Play Developer API
  `purchases.subscriptionsv2.get` for the real state (the notification itself is only a hint).
  Link the family with `obfuscatedExternalAccountId`.

### App-store rules (summary, check the current versions before launch)

- Inside the iOS / Android apps, digital content and subscriptions **must** be sold with Apple's /
  Google's in-app purchase (15% for small developers / after year one, else up to 30%). Don't link
  children to the web checkout from inside the app; the anti-steering rules differ by country (US/EU
  changes allow some links, but the Kids Category is stricter).
- Kids Category / Designed for Families: no third-party ads or tracking, a parental gate before any
  purchase or external link (our password re-check is one), clear privacy policy, no manipulative
  purchase prompts.
- A family that pays on the web can use the app (sign in with the same account); an app-store purchase
  is managed and cancelled in the store (`source: apple | google`).

## Before charging: what the owner must decide and do

Business and legal checklist (**have a lawyer review it**):
- [ ] Business registration (sole proprietor or company) and a business bank account.
- [ ] E-commerce registration with the Department of Business Development (DBD, ทะเบียนพาณิชย์อิเล็กทรอนิกส์) and the DBD Registered mark on the site.
- [ ] VAT: register when yearly revenue passes ฿1.8 million (then prices include 7% VAT and receipts become tax invoices). Foreign app-store sales: Apple / Google handle VAT for in-app purchases in Thailand.
- [ ] Income tax on the revenue; keep the provider's receipts (they hold payment records after a family deletes its data).
- [ ] Terms of service, privacy policy, refund and cancellation policy (Thai and English), linked from the parent screens and the checkout.
- [ ] Children's data review: Thailand **PDPA** (guardian consent for minors), US **COPPA**, UK Age Appropriate Design Code, GDPR-K if selling abroad; a data processing agreement with the payment provider.
- [ ] Consumer protection: clear price, renewal period and how to cancel shown before purchase; renewal reminder for yearly plans.
- [ ] Payment provider account (Omise / 2C2P / GB Prime Pay), its KYC, and test mode end to end.
- [ ] Real prices, trial length, free tier and AI quotas (`plans.ts`), and what happens for families who already use everything today (e.g. a free year for early families via the admin grant).
- [ ] Support: a support e-mail, how refunds are handled, and who answers.
- [ ] AI cost per member checked against the price (`/api/ai-usage`).
