// Membership rules (pure, no storage): a family's entitlement, how billing events and time change it,
// and can(family, feature), the one question the app asks before gated content. Used by the server
// (service.ts, the Accounts Durable Object), the browser (access.ts) and the checks. Relative imports only.
//
// Membership OFF (the default): can() is always true and AI quotas stay as they are today.
// See docs/membership.md.

import { FREE_TIER, GRACE_DAYS, PLANS, TRIAL_REMINDER_DAYS, type PlanId } from "./plans.ts";

const DAY = 86_400_000;

export type Status = "none" | "trialing" | "active" | "past_due" | "grace" | "canceled" | "expired";
export const STATUSES: Status[] = ["none", "trialing", "active", "past_due", "grace", "canceled", "expired"];
/** where the subscription was bought (manual = granted by the owner, e.g. friends and testers) */
export type Source = "web" | "apple" | "google" | "manual";
export const SOURCES: Source[] = ["web", "apple", "google", "manual"];

export interface Entitlement {
  plan: PlanId;
  status: Status;
  /** end of the paid (or trial) period, ms; null = no end (a manual grant without an end date) */
  periodEnd: number | null;
  trialEnd: number | null;
  /** the parent cancelled: access continues until periodEnd, then it ends (no renewal) */
  cancelAtEnd: boolean;
  source: Source | null;
  /** the payment provider's own ids (opaque strings, never card data) */
  customerId: string | null;
  subscriptionId: string | null;
  updated: number;
}

export const NO_ENTITLEMENT: Entitlement = {
  plan: "free",
  status: "none",
  periodEnd: null,
  trialEnd: null,
  cancelAtEnd: false,
  source: null,
  customerId: null,
  subscriptionId: null,
  updated: 0,
};

/** A provider-neutral billing event. Every provider adapter turns its own webhooks into these. */
export type BillingEventType =
  | "checkout_completed" // first payment (or trial start) of a subscription
  | "renewed" // a period was paid
  | "payment_failed" // a renewal payment failed; the provider will retry
  | "plan_changed" // upgrade / downgrade between paid plans
  | "cancel_requested" // the parent cancelled: no renewal, access until the period ends
  | "resumed" // the parent took the cancellation back before the period ended
  | "expired" // the provider says the subscription is over
  | "refunded" // money returned: access ends now
  | "manual_grant" // the owner granted a plan (admin script)
  | "manual_revoke"; // the owner took a manual grant back

export interface BillingEvent {
  /** the provider's event id, used once (replays are ignored) */
  eventId: string;
  familyId: string;
  type: BillingEventType;
  plan?: PlanId;
  periodEnd?: number | null;
  trialEnd?: number | null;
  source?: Source;
  customerId?: string | null;
  subscriptionId?: string | null;
}

/** Statuses that keep the plan's content. past_due and grace keep it so a failed card never locks a child out mid-week. */
const ACCESS: Status[] = ["trialing", "active", "past_due", "grace", "canceled"];

/** What a billing event does to an entitlement. Unknown or out-of-order events leave it as it is. */
export function applyEvent(e: Entitlement, ev: BillingEvent, now: number): Entitlement {
  const n: Entitlement = { ...e, updated: now };
  const ids = () => {
    if (ev.customerId !== undefined) n.customerId = ev.customerId;
    if (ev.subscriptionId !== undefined) n.subscriptionId = ev.subscriptionId;
    if (ev.source) n.source = ev.source;
  };
  switch (ev.type) {
    case "checkout_completed": {
      if (!ev.plan) return e;
      ids();
      n.plan = ev.plan;
      n.cancelAtEnd = false;
      n.trialEnd = ev.trialEnd ?? null;
      n.periodEnd = ev.periodEnd ?? ev.trialEnd ?? null;
      n.status = n.trialEnd && n.trialEnd > now ? "trialing" : "active";
      return n;
    }
    case "renewed":
      if (e.status === "none") return e;
      ids();
      if (ev.plan) n.plan = ev.plan;
      n.periodEnd = ev.periodEnd ?? e.periodEnd;
      n.trialEnd = null;
      n.status = n.cancelAtEnd ? "canceled" : "active";
      return n;
    case "payment_failed":
      if (!["active", "trialing", "past_due", "grace"].includes(e.status)) return e;
      n.status = e.status === "grace" ? "grace" : "past_due";
      return n;
    case "plan_changed":
      if (!ev.plan || !ACCESS.includes(e.status)) return e;
      n.plan = ev.plan;
      if (ev.periodEnd !== undefined) n.periodEnd = ev.periodEnd;
      return n;
    case "cancel_requested":
      if (!ACCESS.includes(e.status)) return e;
      n.cancelAtEnd = true;
      n.status = "canceled";
      return n;
    case "resumed":
      if (e.status !== "canceled" || (e.periodEnd !== null && e.periodEnd <= now)) return e;
      n.cancelAtEnd = false;
      n.status = e.trialEnd && e.trialEnd > now ? "trialing" : "active";
      return n;
    case "expired":
    case "refunded":
    case "manual_revoke":
      if (e.status === "none") return e;
      n.status = "expired";
      n.cancelAtEnd = false;
      return n;
    case "manual_grant":
      if (!ev.plan) return e;
      n.plan = ev.plan;
      n.status = "active";
      n.source = "manual";
      n.periodEnd = ev.periodEnd ?? null;
      n.trialEnd = null;
      n.cancelAtEnd = false;
      n.customerId = null;
      n.subscriptionId = null;
      return n;
  }
  return e;
}

/**
 * What time alone does: a trial with no payment ends, a missed renewal goes into grace, grace and
 * cancelled periods run out. Applied whenever an entitlement is read, so no timers are needed.
 */
export function tick(e: Entitlement, now: number): Entitlement {
  const end = e.periodEnd;
  const to = (status: Status): Entitlement => ({ ...e, status, cancelAtEnd: status === "expired" ? false : e.cancelAtEnd, updated: now });
  switch (e.status) {
    case "trialing":
      return e.trialEnd !== null && now >= e.trialEnd ? to("expired") : e;
    case "active":
      if (end === null || now < end) return e;
      // a manual grant simply ends; a paid plan whose renewal notice has not come yet gets the grace days
      return e.source === "manual" ? to("expired") : now >= end + GRACE_DAYS * DAY ? to("expired") : to("grace");
    case "past_due":
      if (end === null || now < end) return e;
      return now >= end + GRACE_DAYS * DAY ? to("expired") : to("grace");
    case "grace":
      return end === null || now >= end + GRACE_DAYS * DAY ? to("expired") : e;
    case "canceled":
      return end === null || now >= end ? to("expired") : e;
  }
  return e;
}

export const hasAccess = (e: Entitlement): boolean => ACCESS.includes(e.status);
/** The plan whose content the family gets right now (after tick). */
export const effectivePlan = (e: Entitlement): PlanId => (hasAccess(e) ? e.plan : "free");

/** Gentle reminder for the parent: the trial ends within TRIAL_REMINDER_DAYS (shown once on the parent page). */
export const trialEndsSoon = (e: Entitlement, now: number): boolean =>
  e.status === "trialing" && e.trialEnd !== null && !e.cancelAtEnd && e.trialEnd - now <= TRIAL_REMINDER_DAYS * DAY && e.trialEnd > now;

// ------------------------------------------------------------------ can(family, feature)

/** What the app knows about a family's membership (from /api/account/me). */
export interface Access {
  /** MEMBERSHIP_ENABLED on the server. false = everything is allowed, nothing is shown. */
  enabled: boolean;
  /** the plan whose content the family has now */
  plan: PlanId;
}
export const OPEN_ACCESS: Access = { enabled: false, plan: "free" };

export type Feature =
  | { kind: "island"; id: number }
  /** level = 0-based position of the level in the course */
  | { kind: "school"; course: string; level: number }
  | { kind: "job_case"; id: string }
  | { kind: "build"; blueprint: string }
  | { kind: "live_rooms" }
  | { kind: "ai_tutor" };

export function can(family: Access | null | undefined, f: Feature): boolean {
  if (!family || !family.enabled) return true;
  const plan = PLANS[family.plan] ?? PLANS.free;
  if (plan.content === "all") return true;
  switch (f.kind) {
    case "island":
      return FREE_TIER.islands.includes(f.id);
    case "school":
      return FREE_TIER.schoolCoursesFree.includes(f.course) || f.level < FREE_TIER.schoolLevelsPerCourse;
    case "job_case":
      return FREE_TIER.jobCases.includes(f.id);
    case "build":
      return FREE_TIER.build.includes(f.blueprint);
    case "live_rooms":
      return FREE_TIER.liveRooms;
    case "ai_tutor":
      return true; // everyone gets some; the number per day is aiDailyQuota()
  }
  return false;
}

/** AI tutor messages per child per day; null = no per-child quota (membership off: today's family cap only). */
export function aiDailyQuota(family: Access | null | undefined): number | null {
  if (!family || !family.enabled) return null;
  return (PLANS[family.plan] ?? PLANS.free).aiTutorDailyPerChild;
}

/** Most children a family may have; null = the normal account limit (membership off). */
export function maxChildrenFor(family: Access | null | undefined): number | null {
  if (!family || !family.enabled) return null;
  return (PLANS[family.plan] ?? PLANS.free).maxChildren;
}
