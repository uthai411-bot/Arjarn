// Which /api paths need a signed-in family member. Everything that costs money (the AI teachers) or
// touches family data (rooms, saves, AI spend) is closed to strangers. Shared by worker.ts and the
// checks (scripts/verify-accounts.mjs).

export type Need = "open" | "member" | "parent";

export function needFor(path: string): Need {
  if (path.startsWith("/api/account/")) return "open"; // the account service checks each endpoint itself
  if (path === "/api/ai-usage") return "parent";
  if (path.startsWith("/api/")) return "member";
  return "open";
}

/**
 * Own accounts (no family) are for the free English ladder: sign-in and cloud saves only. Everything that
 * costs money or belongs to a family (AI teacher, quiz maker, server voice, rooms) stays closed to them.
 */
export const closedToOwnAccount = (path: string): boolean => needFor(path) !== "open";
