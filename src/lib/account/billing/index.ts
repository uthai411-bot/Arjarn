// Billing, provider-agnostic: the four things the membership service asks of any payment provider.
// The service (service.ts) stores entitlements; these helpers only talk to the provider adapter.
// Relative imports only (bundled into the Accounts Durable Object).

import type { BillingEvent, Entitlement } from "../membership.ts";
import type { Plan } from "../plans.ts";
import type { BillingProvider } from "./types.ts";

export type { BillingProvider, CheckoutRequest } from "./types.ts";

const MAX_WEBHOOK = 64 * 1024;

/** Starts a hosted checkout for a family. Never handles card data: the provider's page does. */
export function createCheckout(
  p: BillingProvider,
  familyId: string,
  plan: Plan,
  o: { checkoutId: string; trialDays: number; customerId: string | null; returnUrl: string; current?: Entitlement },
) {
  return p.createCheckout({ familyId, plan, ...o });
}

/**
 * A provider's webhook: verify the signature first (the hook every adapter must implement), then turn
 * it into events. Returns null when the signature is missing or wrong: the caller answers 401 and
 * changes nothing. Bodies are capped; replays are filtered by the caller (event ids are stored once).
 */
export async function handleWebhook(p: BillingProvider, req: Request): Promise<BillingEvent[] | null> {
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > MAX_WEBHOOK) return null;
  const raw = await req.text();
  if (raw.length > MAX_WEBHOOK) return null;
  if (!(await p.verifyWebhook(req, raw))) return null;
  return p.parseWebhook(raw);
}

export const cancel = (p: BillingProvider, familyId: string, e: Entitlement) => p.cancel(familyId, e);
export const portalUrl = (p: BillingProvider, familyId: string, e: Entitlement) => p.portalUrl(familyId, e);
