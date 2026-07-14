import type {
  AchievementContext,
  AchievementDef,
  UnlockedMap,
} from "@/types";

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: "first-stairs",
    emoji: "🪜",
    title: "First Stair Session",
    description: "B2 to the 5th floor — the climb begins.",
    test: (c) => c.stairTotal >= 1,
  },
  {
    id: "stairs-10",
    emoji: "🪜",
    title: "10 Stair Sessions",
    description: "Double digits. Legs of steel loading…",
    test: (c) => c.stairTotal >= 10,
  },
  {
    id: "stairs-25",
    emoji: "🏢",
    title: "25 Stair Sessions",
    description: "You basically live in the stairwell now.",
    test: (c) => c.stairTotal >= 25,
  },
  {
    id: "run-3k",
    emoji: "🏃",
    title: "First 3km Run",
    description: "The engine has started.",
    test: (c) => c.maxRunKm >= 3,
  },
  {
    id: "run-5k",
    emoji: "🏃",
    title: "First 5km Run",
    description: "Full trek distance covered.",
    test: (c) => c.maxRunKm >= 5,
  },
  {
    id: "first-timed",
    emoji: "⏱️",
    title: "First Timed Run",
    description: "Racing the clock now.",
    test: (c) => c.timedRunCompleted,
  },
  {
    id: "first-qualifying",
    emoji: "🎯",
    title: "First Qualifying Run",
    description: "One down, two to go.",
    test: (c) => c.qualifyingRuns >= 1,
  },
  {
    id: "qualifying-3",
    emoji: "🏅",
    title: "3 Qualifying Runs",
    description: "Officially trek fit.",
    test: (c) => c.qualifyingRuns >= 3,
  },
  {
    id: "weight-73",
    emoji: "⚖️",
    title: "Weight Below 73",
    description: "First kilo gone.",
    test: (c) => c.weight.currentKg < 73,
  },
  {
    id: "weight-72",
    emoji: "⚖️",
    title: "Weight Below 72",
    description: "Momentum is real.",
    test: (c) => c.weight.currentKg < 72,
  },
  {
    id: "weight-goal",
    emoji: "🎉",
    title: "Goal Weight Achieved",
    description: "Target weight reached. Trek mode engaged.",
    test: (c) => c.weight.currentKg <= c.weight.targetKg,
  },
  {
    id: "trek-ready",
    emoji: "🏔️",
    title: "Trek Ready",
    description: "3 qualifying runs + 80% plan completion. See you at the pass.",
    test: (c) => c.qualifyingRuns >= 3 && c.overallPct >= 80,
  },
];

/**
 * Returns the unlocked map with any newly-earned achievements added.
 * Achievements never re-lock once earned.
 */
export function evaluateAchievements(
  ctx: AchievementContext,
  unlocked: UnlockedMap,
  now: string = new Date().toISOString(),
): { unlocked: UnlockedMap; newlyUnlocked: AchievementDef[] } {
  const next: UnlockedMap = { ...unlocked };
  const newlyUnlocked: AchievementDef[] = [];
  for (const def of ACHIEVEMENTS) {
    if (!next[def.id] && def.test(ctx)) {
      next[def.id] = now;
      newlyUnlocked.push(def);
    }
  }
  return { unlocked: next, newlyUnlocked };
}
