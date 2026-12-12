// The payment-provider interface. Membership logic (membership.ts) never talks to a provider directly:
// a provider adapter turns "start a checkout", "cancel", "where is the billing portal" into API calls,
// and turns the provider's webhooks into provider-neutral BillingEvents. Adding Omise, 2C2P, GB Prime
// Pay, Stripe, Apple or Google = one new file implementing BillingProvider (docs/membership.md).
//
// No provider SDKs and no secrets in this repository: an adapter reads its keys from wrangler secrets.
// Relative imports only (bundled into the Accounts Durable Object).

import type { BillingEvent, Entitlement, Source } from "../membership.ts";
import type { Plan } from "../plans.ts";

export interface CheckoutRequest {
  /** our own id for this checkout (kept in the `checkouts` table, so the webhook finds the family) */
  checkoutId: string;
  familyId: string;
  plan: Plan;
  /** trial days to give (0 if the family already had a trial) */
  trialDays: number;
  /** the provider's customer id from an earlier purchase, if any */
  customerId: string | null;
  /** where the provider sends the parent back to (our parent page) */
  returnUrl: string;
  /** set when the family already pays: an upgrade/downgrade, not a new subscription */
  current?: Entitlement;
}

export interface BillingProvider {
  /** "fake" (dev and checks only), "omise", "2c2p", "gbprimepay", "stripe", "apple", "google" */
  readonly id: string;
  readonly source: Source;
  /** true = simulates payments; must never be used on the live site */
  readonly testOnly: boolean;

  /** A hosted checkout page for the parent (we never see card numbers). */
  createCheckout(req: CheckoutRequest): Promise<{ url: string; providerRef?: string }>;

  /**
   * Signature verification hook. MUST return false unless the request provably comes from the
   * provider (HMAC over the raw body with the webhook secret, or the provider's signed JWS for
   * Apple / Google). Unverified webhooks are dropped with 401 and change nothing.
   */
  verifyWebhook(req: Request, rawBody: string): Promise<boolean>;

  /** A verified webhook body as provider-neutral events (empty = nothing we care about). */
  parseWebhook(rawBody: string): BillingEvent[];

  /** Stop renewing (access continues to the end of the paid period). May return the event to apply now. */
  cancel(familyId: string, e: Entitlement): Promise<{ ok: boolean; events?: BillingEvent[] }>;

  /** The provider's own page for receipts and the card on file, if it has one. */
  portalUrl(familyId: string, e: Entitlement): Promise<string | null>;
}
