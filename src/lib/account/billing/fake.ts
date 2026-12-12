// The FAKE payment provider: for `next dev` and scripts/verify-membership.mjs only. No money moves.
// It behaves like a real gateway from the service's point of view: a checkout URL, then a webhook
// signed with HMAC-SHA256 over the raw body, which the service verifies before changing anything.
// The "secret" is random per dev-server start (never a real key). The Accounts Durable Object on
// Cloudflare never creates this provider (accounts-do.ts), so it can't hand out free memberships live.

import { sameText } from "../crypto.ts";
import type { BillingEvent, BillingEventType, Entitlement } from "../membership.ts";
import { isPlanId } from "../plans.ts";
import type { BillingProvider, CheckoutRequest } from "./types.ts";

const DAY = 86_400_000;
export const FAKE_SIG_HEADER = "x-fake-signature";
export const FAKE_WEBHOOK_PATH = "/api/account/billing/webhook/fake";

/** What the dev parent screen (and the checks) can make happen. */
export type FakeAction = "renew" | "fail" | "expire" | "refund";
export const FAKE_ACTIONS: FakeAction[] = ["renew", "fail", "expire", "refund"];

async function hmacHex(secret: string, body: string): Promise<string> {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(body)));
  return [...sig].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const periodMs = (interval: "month" | "year" | null) => (interval === "year" ? 365 : 30) * DAY;

export interface FakeProvider extends BillingProvider {
  /** The webhook the "gateway" sends when the parent pays on the fake checkout page. */
  completeCheckout(req: CheckoutRequest, origin: string): Promise<Request>;
  /** A webhook for a later event: renewal, failed payment, expiry, refund. */
  simulate(familyId: string, e: Entitlement, action: FakeAction, origin: string, interval: "month" | "year" | null): Promise<Request>;
  /** Sign any body (the checks use it to send forged and replayed webhooks). */
  sign(body: string): Promise<string>;
}

export function fakeProvider(opts: { secret: string; now: () => number }): FakeProvider {
  let seq = 0;
  const eventId = () => `fake_evt_${opts.now()}_${++seq}`;
  const request = async (origin: string, events: BillingEvent[]) => {
    const body = JSON.stringify({ events });
    return new Request(origin + FAKE_WEBHOOK_PATH, {
      method: "POST",
      headers: { "content-type": "application/json", [FAKE_SIG_HEADER]: await hmacHex(opts.secret, body) },
      body,
    });
  };
  return {
    id: "fake",
    source: "web",
    testOnly: true,

    async createCheckout(req) {
      // a real gateway returns its hosted page; the fake one is a box on our own parent page
      return { url: `/parent/?fake_checkout=${encodeURIComponent(req.checkoutId)}`, providerRef: `fake_cs_${req.checkoutId}` };
    },

    async verifyWebhook(req, raw) {
      const given = req.headers.get(FAKE_SIG_HEADER) ?? "";
      return /^[0-9a-f]{64}$/.test(given) && sameText(given, await hmacHex(opts.secret, raw));
    },

    parseWebhook(raw) {
      let v: unknown;
      try {
        v = JSON.parse(raw);
      } catch {
        return [];
      }
      const list = v && typeof v === "object" && Array.isArray((v as { events?: unknown }).events) ? (v as { events: unknown[] }).events : [];
      const out: BillingEvent[] = [];
      for (const x of list) {
        if (!x || typeof x !== "object") continue;
        const e = x as Record<string, unknown>;
        if (typeof e.eventId !== "string" || typeof e.familyId !== "string" || typeof e.type !== "string") continue;
        out.push({
          eventId: e.eventId,
          familyId: e.familyId,
          type: e.type as BillingEventType,
          plan: isPlanId(e.plan) ? e.plan : undefined,
          periodEnd: typeof e.periodEnd === "number" ? e.periodEnd : undefined,
          trialEnd: typeof e.trialEnd === "number" ? e.trialEnd : undefined,
          source: "web",
          customerId: typeof e.customerId === "string" ? e.customerId : undefined,
          subscriptionId: typeof e.subscriptionId === "string" ? e.subscriptionId : undefined,
        });
      }
      return out;
    },

    async cancel(familyId) {
      // a real gateway: call its API, then its webhook confirms; the fake one confirms at once
      return { ok: true, events: [{ eventId: eventId(), familyId, type: "cancel_requested" }] };
    },

    async portalUrl() {
      return null; // the fake gateway has no receipts page
    },

    async completeCheckout(req, origin) {
      const now = opts.now();
      const trialEnd = req.trialDays > 0 ? now + req.trialDays * DAY : null;
      const ev: BillingEvent = req.current && req.current.subscriptionId
        ? { eventId: eventId(), familyId: req.familyId, type: "plan_changed", plan: req.plan.id }
        : {
            eventId: eventId(),
            familyId: req.familyId,
            type: "checkout_completed",
            plan: req.plan.id,
            trialEnd,
            periodEnd: trialEnd ?? now + periodMs(req.plan.interval),
            customerId: req.customerId ?? `fake_cus_${req.familyId}`,
            subscriptionId: `fake_sub_${req.checkoutId}`,
          };
      return request(origin, [ev]);
    },

    async simulate(familyId, e, action, origin, interval) {
      const now = opts.now();
      const type: BillingEventType = action === "renew" ? "renewed" : action === "fail" ? "payment_failed" : action === "expire" ? "expired" : "refunded";
      const base = Math.max(now, e.periodEnd ?? now);
      return request(origin, [{ eventId: eventId(), familyId, type, periodEnd: action === "renew" ? base + periodMs(interval) : undefined }]);
    },

    sign: (body) => hmacHex(opts.secret, body),
  };
}
