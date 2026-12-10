// Botopia — the family on this device: shared team stars, levels made by brothers and sisters,
// and Arena challenges. Everything is read from the other children's saves on this browser;
// nothing leaves the device and there is no chat.
//
// Teamwork first: everyone's stars fill ONE team bar. There is no ranking table, because the
// children are 5 to 12 years old and the youngest would always come last.

import type { Profile } from "@/types";
import { loadProfiles } from "@/lib/storage";
import { type BotopiaSave, type CustomLevel, type MadeGame, activeProfile, arenaStars, peekSave, totalStars } from "./save";

export interface Member {
  profile: Profile;
  save: BotopiaSave | null;
  me: boolean;
}

/** Everyone in the family, in the order the parent set up the profiles (never sorted by score). */
export function family(mySave?: BotopiaSave | null): Member[] {
  const me = activeProfile();
  return loadProfiles().map((profile) => ({
    profile,
    save: profile.id === me && mySave ? mySave : peekSave(profile.id),
    me: profile.id === me,
  }));
}

export const memberStars = (s: BotopiaSave | null) => (s ? totalStars(s) + arenaStars(s) : 0);

export function teamStars(members: Member[]): number {
  return members.reduce((t, m) => t + memberStars(m.save), 0);
}

export interface FamilyLevel {
  owner: Member;
  level: CustomLevel;
}

export function familyLevels(members: Member[]): FamilyLevel[] {
  return members.flatMap((owner) => (owner.save?.made ?? []).map((level) => ({ owner, level })));
}

export interface FamilyGame {
  owner: Member;
  game: MadeGame;
}

export function familyGames(members: Member[]): FamilyGame[] {
  return members.flatMap((owner) => (owner.save?.games ?? []).map((game) => ({ owner, game })));
}

/** Family members who won the trophy of this game. */
export function winnersOf(members: Member[], ownerId: string, gameId: string): Member[] {
  return members.filter((m) => !m.me && m.save?.gamePlays?.[`${ownerId}/${gameId}`]?.done);
}

/** Who in the family finished this level (and their best). */
export function playersOf(members: Member[], ownerId: string, levelId: string) {
  return members.flatMap((m) => {
    const r = m.save?.played?.[`${ownerId}/${levelId}`];
    return r?.done && !m.me ? [{ member: m, best: r.best }] : [];
  });
}

/** Family members who won this Arena, with the energy to beat. */
export function arenaChallengers(members: Member[], id: number) {
  return members.flatMap((m) => {
    const r = m.save?.arena?.[id];
    return !m.me && r?.done && r.best != null ? [{ member: m, best: r.best, py: r.py }] : [];
  });
}
