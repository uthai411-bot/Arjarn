import { CareerId, Mission, MissionProgress, Profile, Stage } from "@/types";
import { reportDone } from "@/lib/schedule/events";

export type StageStatus = "locked" | "available" | "completed";

export function isStageComplete(profile: Profile, careerId: CareerId, stage: Stage): boolean {
  const stageProgress = profile.progress[careerId]?.[stage.id];
  if (!stageProgress) return false;
  return stage.missions.every((m) => stageProgress[m.id]?.completed);
}

export function stageStatus(
  profile: Profile,
  careerId: CareerId,
  stages: Stage[],
  index: number
): StageStatus {
  const stage = stages[index];
  if (isStageComplete(profile, careerId, stage)) return "completed";
  if (index === 0) return "available";
  const prevStage = stages[index - 1];
  return isStageComplete(profile, careerId, prevStage) ? "available" : "locked";
}

export function stageStars(profile: Profile, careerId: CareerId, stage: Stage): number {
  const stageProgress = profile.progress[careerId]?.[stage.id];
  if (!stageProgress) return 0;
  return stage.missions.reduce((sum, m) => sum + (stageProgress[m.id]?.stars ?? 0), 0);
}

export function stageMaxStars(stage: Stage): number {
  return stage.missions.length * 3;
}

export function missionProgress(
  profile: Profile,
  careerId: CareerId,
  stageId: string,
  missionId: string
): MissionProgress | undefined {
  return profile.progress[careerId]?.[stageId]?.[missionId];
}

export function totalStars(profile: Profile): number {
  let total = 0;
  for (const stages of Object.values(profile.progress)) {
    for (const missions of Object.values(stages)) {
      for (const mission of Object.values(missions)) {
        total += mission.stars;
      }
    }
  }
  return total;
}

export function totalMissionsCompleted(profile: Profile): number {
  let total = 0;
  for (const stages of Object.values(profile.progress)) {
    for (const missions of Object.values(stages)) {
      total += Object.values(missions).filter((m) => m.completed).length;
    }
  }
  return total;
}

export function completionDates(profile: Profile): string[] {
  const dates = new Set<string>();
  for (const stages of Object.values(profile.progress)) {
    for (const missions of Object.values(stages)) {
      for (const mission of Object.values(missions)) {
        if (mission.completed) dates.add(mission.completedAt);
      }
    }
  }
  return Array.from(dates);
}

function todayISODate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function saveMissionResult(
  profile: Profile,
  careerId: CareerId,
  stageId: string,
  mission: Mission,
  stars: number
): Profile {
  const existing = missionProgress(profile, careerId, stageId, mission.id);
  const bestStars = Math.max(existing?.stars ?? 0, stars);
  const careerProgress = { ...(profile.progress[careerId] ?? {}) };
  const stageProgress = { ...(careerProgress[stageId] ?? {}) };
  stageProgress[mission.id] = { completed: true, stars: bestStars, completedAt: todayISODate() };
  careerProgress[stageId] = stageProgress;
  const updated = { ...profile, progress: { ...profile.progress, [careerId]: careerProgress } };
  // Family Schedule: a finished career mission counts as learning when every subject counts
  reportDone({ kind: "school", id: `mission:${careerId}/${mission.id}` });
  return updated;
}

export function starsFromScore(correct: number, total: number): number {
  if (total === 0) return 0;
  const ratio = correct / total;
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.6) return 2;
  return 1;
}
