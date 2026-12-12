// Play together — the Fashion Show: players walk the runway one by one in their Style Studio look,
// then everyone gives stars. Pure rules, used by the room server (rooms.ts) and checked by the verify
// script. No imports, so wrangler, Node and the browser all load it.
//
// Family-safe rules: only inside a room; you can't give yourself stars; the stars each child gave
// stay on the server until the end (nobody sees who gave what); everyone who walks gets a small Bits
// prize on their own tablet, and the winner(s) get a badge. Every show is in the parent log.

export const SHOW_THEMES = [
  { id: "free", name: "Anything goes", icon: "✨" },
  { id: "space", name: "Space party", icon: "🚀" },
  { id: "beach", name: "Beach day", icon: "🏖️" },
  { id: "sports", name: "Sports day", icon: "⚽" },
  { id: "party", name: "Birthday party", icon: "🎂" },
  { id: "hero", name: "Super heroes", icon: "🦸" },
  { id: "animals", name: "Animal friends", icon: "🐾" },
  { id: "colour", name: "All one colour", icon: "🎨" },
  { id: "cosy", name: "Cosy winter", icon: "❄️" },
  { id: "school", name: "School day", icon: "🏫" },
] as const;

export const MAX_STARS = 3;

/** What every tablet sees. Stars are only shown once the show is done. */
export interface ShowView {
  /** when it started (with the room code, it names this show) */
  at: number;
  theme: number;
  phase: "walk" | "vote" | "done";
  /** who walks, in order (the players in the room when it started) */
  order: string[];
  /** whose turn it is to walk (an index into order) */
  turn: number;
  /** who has given stars to everyone else */
  voted: string[];
  /** total stars per player (only when done) */
  stars: Record<string, number>;
  /** most stars (only when done; a tie gives several winners) */
  winners: string[];
}

/** The server's copy: also who gave whom how many stars (never sent to tablets). */
export interface ShowState extends ShowView {
  votes: Record<string, Record<string, number>>;
}

export type ShowResult = { ok: true; show: ShowState | null; changed: boolean } | { ok: false; error: string };

export function showView(s: ShowState | null | undefined): ShowView | null {
  if (!s) return null;
  const { votes: _votes, ...view } = s;
  void _votes;
  return s.phase === "done" ? view : { ...view, stars: {}, winners: [] };
}

/** Everyone still here who walked has given stars to every other walker still here. */
function whoVoted(s: ShowState, here: Set<string>): string[] {
  const walkers = s.order.filter((id) => here.has(id));
  return walkers.filter((v) => walkers.every((t) => t === v || (s.votes[v]?.[t] ?? 0) > 0));
}

function finish(s: ShowState, here: Set<string>): ShowState {
  const stars: Record<string, number> = {};
  for (const id of s.order) stars[id] = 0;
  for (const [voter, given] of Object.entries(s.votes))
    if (here.has(voter)) for (const [t, n] of Object.entries(given)) if (t in stars) stars[t] += n;
  const top = Math.max(0, ...Object.values(stars));
  const winners = top > 0 ? s.order.filter((id) => stars[id] === top) : [];
  return { ...s, phase: "done", stars, winners };
}

/**
 * One request about the show. `members` are the players in the room (join order), `by` who asked.
 * Returns the new state; `changed` says whether tablets need to hear about it.
 */
export function showAct(s: ShowState | null | undefined, members: string[], host: string, by: string, op: unknown, now = Date.now()): ShowResult {
  const o = (op && typeof op === "object" ? op : {}) as Record<string, unknown>;
  const here = new Set(members);
  const cur = s ?? null;
  switch (o.act) {
    case "start": {
      if (cur && cur.phase !== "done") return { ok: false, error: "A Fashion Show is already on!" };
      if (members.length < 2) return { ok: false, error: "A Fashion Show needs at least 2 players in the room." };
      const theme = Number.isInteger(o.theme) && (o.theme as number) >= 0 && (o.theme as number) < SHOW_THEMES.length ? (o.theme as number) : 0;
      return { ok: true, changed: true, show: { at: now, theme, phase: "walk", order: [...members], turn: 0, voted: [], stars: {}, winners: [], votes: {} } };
    }
    case "next": {
      if (!cur || cur.phase !== "walk") return { ok: false, error: "Nobody is walking right now." };
      if (by !== cur.order[cur.turn] && by !== host) return { ok: false, error: "Wait for your turn!" };
      let turn = cur.turn + 1;
      while (turn < cur.order.length && !here.has(cur.order[turn])) turn++;
      return { ok: true, changed: true, show: turn >= cur.order.length ? { ...cur, turn, phase: "vote" } : { ...cur, turn } };
    }
    case "vote": {
      if (!cur || cur.phase !== "vote") return { ok: false, error: "It's not time for stars yet." };
      if (!cur.order.includes(by)) return { ok: false, error: "Only players who walked give stars." };
      const target = typeof o.target === "string" ? o.target : "";
      if (target === by) return { ok: false, error: "Give your stars to the others!" };
      if (!cur.order.includes(target) || !here.has(target)) return { ok: false, error: "That player isn't in the show." };
      if (!Number.isInteger(o.stars) || (o.stars as number) < 1 || (o.stars as number) > MAX_STARS) return { ok: false, error: "Pick 1, 2 or 3 stars." };
      const votes = { ...cur.votes, [by]: { ...cur.votes[by], [target]: o.stars as number } };
      let next: ShowState = { ...cur, votes };
      next = { ...next, voted: whoVoted(next, here) };
      // everyone has given stars: the show ends by itself
      if (next.voted.length === cur.order.filter((id) => here.has(id)).length) next = finish(next, here);
      return { ok: true, changed: true, show: next };
    }
    case "end": {
      if (!cur || cur.phase === "done") return { ok: false, error: "No show to end." };
      if (by !== host) return { ok: false, error: "Only the room owner can do that." };
      return { ok: true, changed: true, show: finish(cur, here) };
    }
    case "close": {
      if (!cur) return { ok: true, changed: false, show: null };
      if (cur.phase !== "done" && by !== host) return { ok: false, error: "Only the room owner can stop the show." };
      return { ok: true, changed: true, show: null };
    }
  }
  return { ok: false, error: "Bad show request." };
}

/** A player left the room: the show goes on without them. */
export function showLeave(s: ShowState | null | undefined, id: string, members: string[]): ShowState | null {
  if (!s || !s.order.includes(id)) return s ?? null;
  const here = new Set(members.filter((m) => m !== id));
  const order = s.order.filter((x) => x !== id);
  if (order.filter((x) => here.has(x)).length < 1) return null;
  let turn = s.order.slice(0, s.turn).filter((x) => x !== id).length;
  while (turn < order.length && !here.has(order[turn])) turn++;
  const votes = Object.fromEntries(Object.entries(s.votes).filter(([v]) => v !== id).map(([v, g]) => [v, Object.fromEntries(Object.entries(g).filter(([t]) => t !== id))]));
  let next: ShowState = { ...s, order, turn, votes };
  if (next.phase === "walk" && turn >= order.length) next = { ...next, phase: "vote" };
  if (next.phase === "vote") {
    next = { ...next, voted: whoVoted(next, here) };
    if (next.voted.length === order.filter((x) => here.has(x)).length) next = finish(next, here);
  }
  if (next.phase === "done") next = finish(next, here);
  return next;
}
