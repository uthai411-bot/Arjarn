// Botopia stories: every few islands are one short story (an Arc) with its own cast, a card to collect on each
// island and a finale. Text is bilingual ({th, en}); the arcs for each grade live in story-data/.
// Story cards, mini-game bests and the parent's "motivation" switch are stored in the save (see save.ts).

import type { GradeId } from "./curriculum.ts";
import type { BotopiaSave } from "./save.ts";
import { ARCS_G1 } from "./story-data/g1.ts";
import { ARCS_G2 } from "./story-data/g2.ts";
import { ARCS_G3 } from "./story-data/g3.ts";
import { ARCS_G4 } from "./story-data/g4.ts";

export interface Bi {
  th: string;
  en: string;
}

/** One spoken line. `who` is a cast id of the arc, or "nano" for the child's robot. */
export interface Line extends Bi {
  who: string;
}

export interface CastMember {
  id: string;
  name: Bi;
  emoji: string;
  /** speech-bubble colour */
  color: string;
}

/** A collectible story card (a sticker in the Story Book). */
export interface StoryCard {
  id: string;
  name: Bi;
  emoji: string;
  /** one friendly sentence shown on the card */
  blurb: Bi;
}

export interface IslandStory {
  /** island id (see curriculum.ts) */
  island: number;
  /** 2-4 lines before the island's first level */
  intro: Line[];
  /** 2-3 lines after the island's last level is done (the cliffhanger for the next island, or the end) */
  outro: Line[];
  /** the card this island gives (an id from the arc's cards) */
  card: string;
}

export interface Arc {
  id: string;
  title: Bi;
  /** one-line pitch shown on the Story Book */
  pitch: Bi;
  emoji: string;
  color: string;
  grade: GradeId;
  cast: CastMember[];
  /** one card per island plus the finale card, in order */
  cards: StoryCard[];
  /** islands in play order, each with its intro, outro and card */
  islands: IslandStory[];
  /** after the last island: the happy ending */
  finale: Line[];
  finaleCard: string;
}

export const ARCS: Arc[] = [...ARCS_G1, ...ARCS_G2, ...ARCS_G3, ...ARCS_G4];

export const arcOfIsland = (island: number): Arc | undefined => ARCS.find((a) => a.islands.some((s) => s.island === island));
export const storyOfIsland = (island: number): IslandStory | undefined => ARCS.flatMap((a) => a.islands).find((s) => s.island === island);
export const castOf = (arc: Arc, who: string): CastMember => arc.cast.find((c) => c.id === who) ?? { id: "nano", name: { th: "นาโน", en: "Nano" }, emoji: "🤖", color: "#7c4dff" };

export interface StoryState {
  /** card ids the child collected */
  cards: string[];
  /** island ids whose intro has been shown */
  seen: number[];
  /** island ids whose ending has been shown and card given */
  done: number[];
}

export const blankStory = (): StoryState => ({ cards: [], seen: [], done: [] });

/** Keep only well-formed story data (older saves have none). */
export function cleanStory(v: unknown): StoryState {
  const o = (v && typeof v === "object" ? v : {}) as Partial<StoryState>;
  const strs = (a: unknown) => (Array.isArray(a) ? [...new Set(a.filter((x): x is string => typeof x === "string"))] : []);
  const nums = (a: unknown) => (Array.isArray(a) ? [...new Set(a.filter((x): x is number => typeof x === "number"))] : []);
  return { cards: strs(o.cards), seen: nums(o.seen), done: nums(o.done) };
}

/** Mark an island's intro as seen (returns true when this is the first time). */
export function markIntroSeen(s: BotopiaSave, island: number): boolean {
  s.story = cleanStory(s.story);
  if (s.story.seen.includes(island)) return false;
  s.story.seen.push(island);
  return true;
}

/**
 * Show the ending of an island whose 5 levels are all done: gives the island's card (and the arc's finale card
 * after its last island). Returns what to show, or null when the island is not finished or already shown.
 */
export function finishIslandStory(s: BotopiaSave, island: number, levelNs: number[]): { arc: Arc; story: IslandStory; card: StoryCard; finale: boolean; finaleCard: StoryCard | null } | null {
  const arc = arcOfIsland(island);
  const story = storyOfIsland(island);
  if (!arc || !story) return null;
  s.story = cleanStory(s.story);
  if (s.story.done.includes(island)) return null;
  if (!levelNs.every((n) => s.levels[n]?.done)) return null;
  s.story.done.push(island);
  const card = arc.cards.find((c) => c.id === story.card);
  if (!card) return null;
  if (!s.story.cards.includes(card.id)) s.story.cards.push(card.id);
  const finale = arc.islands.every((i) => s.story!.done.includes(i.island));
  const finaleCard = finale ? (arc.cards.find((c) => c.id === arc.finaleCard) ?? null) : null;
  if (finaleCard && !s.story.cards.includes(finaleCard.id)) s.story.cards.push(finaleCard.id);
  return { arc, story, card, finale, finaleCard };
}

export function arcProgress(s: BotopiaSave, arc: Arc): { done: number; total: number; cards: number; cardTotal: number } {
  const st = cleanStory(s.story);
  return { done: arc.islands.filter((i) => st.done.includes(i.island)).length, total: arc.islands.length, cards: arc.cards.filter((c) => st.cards.includes(c.id)).length, cardTotal: arc.cards.length };
}
