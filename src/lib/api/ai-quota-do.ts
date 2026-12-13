// Spending guard for the AI teachers, so the family's Anthropic budget is never overrun.
// One Durable Object keeps: calls today (whole site and per network address, reset each UTC day)
// and estimated dollars spent this month (from real token counts, reset each UTC month).
// It also counts working-board picture checks per child (and per question) each day (board-check.ts).

import { CHECKS_PER_QUESTION, IMAGE_CHECKS_PER_CHILD_DAY } from "./board-check.ts";

export const DAILY_TOTAL = 500;
export const DAILY_PER_IP = 200;
/** Monthly budget is $100; stop at $90 so estimate error and the last calls in flight stay inside it. */
export const MONTHLY_USD = 90;

interface State {
  day: string;
  total: number;
  ips: Record<string, number>;
  /** picture checks today: "who" and "who|question" -> count */
  img?: Record<string, number>;
  month: string;
  usd: number;
}

interface DOState {
  storage: { get<T>(key: string): Promise<T | undefined>; put<T>(key: string, value: T): Promise<void> };
  blockConcurrencyWhile<T>(f: () => Promise<T>): Promise<T>;
}

export class AiQuota {
  private state: DOState;
  constructor(state: DOState) {
    this.state = state;
  }

  private async load(): Promise<State> {
    const now = new Date().toISOString();
    const day = now.slice(0, 10);
    const month = now.slice(0, 7);
    const s = (await this.state.storage.get<State>("s")) ?? { day, total: 0, ips: {}, month, usd: 0 };
    if (s.day !== day) Object.assign(s, { day, total: 0, ips: {}, img: {} });
    if (s.month !== month) Object.assign(s, { month, usd: 0 });
    return s;
  }

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    return this.state.blockConcurrencyWhile(async () => {
      const s = await this.load();
      if (url.pathname === "/spend") {
        const usd = Number(url.searchParams.get("usd"));
        if (Number.isFinite(usd) && usd > 0 && usd < 5) s.usd += usd;
        await this.state.storage.put("s", s);
        return Response.json({ ok: true });
      }
      if (url.pathname === "/image") {
        // one working-board picture check: per child per day, and per question per day
        const who = url.searchParams.get("who")?.slice(0, 64) || "unknown";
        const q = `${who}|${url.searchParams.get("q")?.slice(0, 80) || "?"}`;
        const img = (s.img ??= {});
        if ((img[who] ?? 0) >= IMAGE_CHECKS_PER_CHILD_DAY) return Response.json({ ok: false, why: "daily_checks_used" });
        if ((img[q] ?? 0) >= CHECKS_PER_QUESTION) return Response.json({ ok: false, why: "question_checks_used" });
        img[who] = (img[who] ?? 0) + 1;
        img[q] = (img[q] ?? 0) + 1;
        await this.state.storage.put("s", s);
        return Response.json({ ok: true });
      }
      if (url.pathname === "/status") return Response.json({ month: s.month, usd: Math.round(s.usd * 100) / 100, budget: MONTHLY_USD, today: s.total });
      const ip = url.searchParams.get("ip")?.slice(0, 64) || "unknown";
      const mine = s.ips[ip] ?? 0;
      if (s.usd >= MONTHLY_USD) return Response.json({ ok: false, why: "monthly_budget" });
      if (s.total >= DAILY_TOTAL || mine >= DAILY_PER_IP) return Response.json({ ok: false, why: "daily_limit" });
      s.total += 1;
      s.ips[ip] = mine + 1;
      await this.state.storage.put("s", s);
      return Response.json({ ok: true });
    });
  }
}
