// Cloud accounts on the home computer (`next dev`). On Cloudflare, worker.ts sends /api/account/* to
// the Accounts Durable Object instead; both run src/lib/account/service.ts.

import { devAccounts, devIp } from "@/lib/account/dev-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const handle = (req: Request) => devAccounts().handle(req, devIp(req));
export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
