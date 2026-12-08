"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { islandHref, levelIdOf } from "@/lib/game/world";
import { findIsland, gradeHref } from "@/lib/game/grades";
import {
  EMPTY_PROGRESS,
  WorldProgress,
  isIslandUnlocked,
  isLevelUnlocked,
  islandStars,
  loadWorldProgress,
  saveWorldProgress,
} from "@/lib/game/worldProgress";
import RobotLevel from "./RobotLevel";
import ShelfLevel from "./ShelfLevel";
import DataLevel from "./DataLevel";
import CodeLevel from "./CodeLevel";
import PuzzleLevel from "./PuzzleLevel";
import LogicLevel from "./LogicLevel";
import FsmLevel from "./FsmLevel";
import TuringLevel from "./TuringLevel";
import LmcLevel from "./LmcLevel";
import TextRobotLevel from "./TextRobotLevel";
import { BitAvatar } from "./GameArt";

interface State {
  loaded: boolean;
  progress: WorldProgress;
  current: number;
}

export default function IslandPlayer({ islandId }: { islandId: string }) {
  const found = findIsland(islandId);
  const [state, setState] = useState<State>({ loaded: false, progress: EMPTY_PROGRESS, current: 0 });

  useEffect(() => {
    // localStorage isn't available during SSR, so saved progress loads after mount.
    const progress = loadWorldProgress();
    const island = findIsland(islandId)?.island;
    const firstUnfinished = island
      ? island.levels.findIndex((_, i) => !progress.stars[levelIdOf(island, i)])
      : 0;
    const current = island ? (firstUnfinished === -1 ? island.levels.length - 1 : firstUnfinished) : 0;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({ loaded: true, progress, current });
  }, [islandId]);

  if (!found) return null;
  const { island, index: islandIndex, grade } = found;
  const WORLD = grade.islands;
  const worldHref = gradeHref(grade.id);
  const { progress, current } = state;

  if (!state.loaded) {
    return <div className="min-h-screen bg-gradient-to-b from-[#BDE7FF] via-[#E6F6FF] to-[#FFF7E6]" />;
  }

  if (!isIslandUnlocked(WORLD, islandIndex, progress)) {
    const prev = WORLD[islandIndex - 1];
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#BDE7FF] via-[#E6F6FF] to-[#FFF7E6] p-4">
        <div className="w-full max-w-md rounded-[32px] bg-white p-6 text-center shadow-xl">
          <div className="mx-auto w-fit">
            <BitAvatar size={100} />
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-navy">🔒 {island.title.en}</h1>
          <p className="font-semibold text-muted">{island.title.th}</p>
          <p className="mt-3 text-sm text-muted">
            Beat the boss of {prev.title.en} first! · ชนะด่านบอสของ{prev.title.th}ก่อนนะ
          </p>
          <Link href={islandHref(prev.id)} className="k-btn k-purple mt-5 block px-6 py-2.5 font-extrabold">
            Go to {prev.title.en} ▶
          </Link>
        </div>
      </div>
    );
  }

  const entryId = levelIdOf(island, current);
  const hasNext = current < island.levels.length - 1;
  const nextIslandDef = WORLD[islandIndex + 1];
  const nextIsland = nextIslandDef ? { href: islandHref(nextIslandDef.id), title: nextIslandDef.title } : null;

  const handleWin = (stars: number) => {
    setState((s) => {
      const best = Math.max(stars, s.progress.stars[entryId] ?? 0);
      const progress = { ...s.progress, stars: { ...s.progress.stars, [entryId]: best } };
      saveWorldProgress(progress);
      return { ...s, progress };
    });
  };

  const goTo = (i: number) => {
    if (isLevelUnlocked(island, i, progress)) setState((s) => ({ ...s, current: i }));
  };

  const totalStars = islandStars(island, progress.stars);

  const levelMap = (
    <div className="rounded-3xl bg-white/80 px-4 py-3 shadow-sm">
      <div className="mb-2 flex items-center justify-between text-xs font-extrabold text-navy">
        <span>
          {island.emoji} Island map · แผนที่เกาะ
        </span>
        <span className="text-[#B7791F]">
          ⭐ {totalStars}/{island.levels.length * 3}
        </span>
      </div>
      <div className="flex items-center overflow-x-auto pb-1">
        {island.levels.map((l, i) => {
          const id = levelIdOf(island, i);
          const stars = progress.stars[id] ?? 0;
          const unlocked = isLevelUnlocked(island, i, progress);
          const isCurrent = i === current;
          return (
            <div key={id} className="flex items-center">
              {i > 0 && (
                <div className={`h-1.5 w-6 shrink-0 rounded-full sm:w-10 ${unlocked ? "bg-[#86D85F]" : "bg-[#E3E7F1]"}`} />
              )}
              <button
                type="button"
                onClick={() => goTo(i)}
                disabled={!unlocked}
                aria-label={`${l.title.en}${unlocked ? "" : " (locked)"}`}
                aria-current={isCurrent ? "step" : undefined}
                className={`relative flex shrink-0 flex-col items-center justify-center rounded-full font-extrabold transition ${
                  l.boss ? "h-14 w-14 text-lg" : "h-12 w-12"
                } ${
                  isCurrent
                    ? "bg-purple text-white ring-4 ring-[#C9C3F5]"
                    : stars
                      ? "bg-[#22C55E] text-white"
                      : unlocked
                        ? "bg-white text-purple ring-2 ring-purple/40"
                        : "bg-[#E3E7F1] text-[#9AA3B5]"
                }`}
              >
                {unlocked ? (l.boss ? "👑" : i + 1) : "🔒"}
                {stars > 0 && (
                  <span className="absolute -bottom-2 rounded-full bg-white px-1 text-[10px] leading-4 text-[#E09A00] shadow">
                    {"★".repeat(stars)}
                  </span>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  const shell = {
    levelNumber: current + 1,
    totalLevels: island.levels.length,
    islandTitle: island.title,
    skillLabel: island.skill,
    levelMap,
    hasNext,
    nextIsland,
    worldHref,
    onWin: handleWin,
    onNext: () => goTo(current + 1),
  };

  if (island.kind === "robot")
    return <RobotLevel key={entryId} island={island} entry={island.levels[current]} {...shell} />;
  if (island.kind === "data") return <DataLevel key={entryId} entry={island.levels[current]} {...shell} />;
  if (island.kind === "code") return <CodeLevel key={entryId} entry={island.levels[current]} {...shell} />;
  if (island.kind === "puzzle") return <PuzzleLevel key={entryId} entry={island.levels[current]} {...shell} />;
  if (island.kind === "logic") return <LogicLevel key={entryId} entry={island.levels[current]} {...shell} />;
  if (island.kind === "fsm") return <FsmLevel key={entryId} entry={island.levels[current]} {...shell} />;
  if (island.kind === "turing") return <TuringLevel key={entryId} entry={island.levels[current]} {...shell} />;
  if (island.kind === "lmc") return <LmcLevel key={entryId} entry={island.levels[current]} {...shell} />;
  if (island.kind === "textrobot") return <TextRobotLevel key={entryId} entry={island.levels[current]} {...shell} />;
  return <ShelfLevel key={entryId} entry={island.levels[current]} {...shell} />;
}
