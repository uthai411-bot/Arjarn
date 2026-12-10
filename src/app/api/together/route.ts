// Play together: every action a child takes in a room (see src/lib/together/protocol.ts).
// Runs on the home computer only; rooms live in its memory.

import { handle } from "@/lib/together/rooms";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: unknown;
  try {
    const text = await req.text();
    if (text.length > 8000) return Response.json({ ok: false, error: "Too big." }, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return Response.json({ ok: false, error: "Bad request." }, { status: 400 });
  }
  const r = handle(body);
  return Response.json(r, { status: r.ok ? 200 : 400 });
}
