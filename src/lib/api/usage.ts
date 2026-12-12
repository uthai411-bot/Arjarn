// Estimated Anthropic cost of one call, from the token counts the API returns.
// claude-sonnet-4-6 list prices per million tokens: input $3, output $15, cache write $3.75, cache read $0.30.

export interface ApiUsage {
  input_tokens?: number | null;
  output_tokens?: number | null;
  cache_creation_input_tokens?: number | null;
  cache_read_input_tokens?: number | null;
}

export type OnUsage = (usd: number) => Promise<unknown> | void;

export function costUsd(u: ApiUsage): number {
  const n = (x?: number | null) => x ?? 0;
  return (n(u.input_tokens) * 3 + n(u.output_tokens) * 15 + n(u.cache_creation_input_tokens) * 3.75 + n(u.cache_read_input_tokens) * 0.3) / 1e6;
}
