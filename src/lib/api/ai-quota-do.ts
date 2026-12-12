// Daily cap on AI teacher calls, so an open link can't run up the Anthropic bill. One Durable
// Object keeps today's counts (whole site and per network address); counts reset each UTC day.

export const DAILY_TOTAL = 500;
export const DAILY_PER_IP = 200;

interface Day {
  day: string;
  total: number;
  ips: Record<string, number>;
}

interface DOState {
  storage: { get<T>(key: string): Promise<T | undefined>; put<T>(key: string, value: T): Promise<void> };
  blockConcurrencyWhile<T>(f: () => Promise<T>): Promise<T>;
}

export class AiQuota {
  constructor(private state: DOState) {}

  async fetch(req: Request): Promise<Response> {
    const ip = new URL(req.url).searchParams.get("ip")?.slice(0, 64) || "unknown";
    const today = new Date().toISOString().slice(0, 10);
    return this.state.blockConcurrencyWhile(async () => {
      let d = (await this.state.storage.get<Day>("d")) ?? { day: today, total: 0, ips: {} };
      if (d.day !== today) d = { day: today, total: 0, ips: {} };
      const mine = d.ips[ip] ?? 0;
      if (d.total >= DAILY_TOTAL || mine >= DAILY_PER_IP) return Response.json({ ok: false });
      d.total += 1;
      d.ips[ip] = mine + 1;
      await this.state.storage.put("d", d);
      return Response.json({ ok: true, left: DAILY_TOTAL - d.total });
    });
  }
}
