import { CareerId, Profile, Stage } from "@/types";

export type StageStatus = "locked" | "available" | "completed";

export function stageStatus(
  profile: Profile,
  careerId: CareerId,
  stages: Stage[],
  index: number
): StageStatus {
  const stage = stages[index];
  const progress = profile.progress[careerId]?.[stage.id];
  if (progress?.completed) return "completed";
  if (index === 0) return "available";
  const prevStage = stages[index - 1];
  const prevProgress = profile.progress[careerId]?.[prevStage.id];
  return prevProgress?.completed ? "available" : "locked";
}

export function totalStars(profile: Profile): number {
  let total = 0;
  for (const stages of Object.values(profile.progress)) {
    for (const stage of Object.values(stages)) {
      total += stage.stars;
    }
  }
  return total;
}
