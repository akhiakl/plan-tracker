import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS, evaluateAchievements } from "@/lib/achievements";
import type { AchievementContext } from "@/types";

const baseCtx: AchievementContext = {
  stairTotal: 0,
  qualifyingRuns: 0,
  timedRunCompleted: false,
  maxRunKm: 0,
  weight: { currentKg: 74, targetKg: 71 },
  overallPct: 0,
};

describe("evaluateAchievements", () => {
  it("unlocks nothing at the starting state", () => {
    const { unlocked, newlyUnlocked } = evaluateAchievements(baseCtx, {});
    expect(newlyUnlocked).toHaveLength(0);
    expect(Object.keys(unlocked)).toHaveLength(0);
  });

  it("unlocks stair milestones at 1, 10 and 25 sessions", () => {
    const at1 = evaluateAchievements({ ...baseCtx, stairTotal: 1 }, {});
    expect(at1.newlyUnlocked.map((a) => a.id)).toEqual(["first-stairs"]);

    const at10 = evaluateAchievements({ ...baseCtx, stairTotal: 10 }, {});
    expect(at10.newlyUnlocked.map((a) => a.id)).toEqual([
      "first-stairs",
      "stairs-10",
    ]);

    const at25 = evaluateAchievements({ ...baseCtx, stairTotal: 25 }, {});
    expect(at25.newlyUnlocked.map((a) => a.id)).toContain("stairs-25");
  });

  it("unlocks run milestones by distance and timing", () => {
    const ran3 = evaluateAchievements({ ...baseCtx, maxRunKm: 3 }, {});
    expect(ran3.newlyUnlocked.map((a) => a.id)).toEqual(["run-3k"]);

    const ran5timed = evaluateAchievements(
      { ...baseCtx, maxRunKm: 5, timedRunCompleted: true, qualifyingRuns: 1 },
      {},
    );
    const ids = ran5timed.newlyUnlocked.map((a) => a.id);
    expect(ids).toContain("run-3k");
    expect(ids).toContain("run-5k");
    expect(ids).toContain("first-timed");
    expect(ids).toContain("first-qualifying");
    expect(ids).not.toContain("qualifying-3");
  });

  it("unlocks weight milestones as weight drops", () => {
    const at72_5 = evaluateAchievements(
      { ...baseCtx, weight: { currentKg: 72.5, targetKg: 71 } },
      {},
    );
    expect(at72_5.newlyUnlocked.map((a) => a.id)).toEqual(["weight-73"]);

    const atGoal = evaluateAchievements(
      { ...baseCtx, weight: { currentKg: 71, targetKg: 71 } },
      {},
    );
    expect(atGoal.newlyUnlocked.map((a) => a.id)).toEqual([
      "weight-73",
      "weight-72",
      "weight-goal",
    ]);
  });

  it("requires 3 qualifying runs and 80% completion for trek-ready", () => {
    const notReady = evaluateAchievements(
      { ...baseCtx, qualifyingRuns: 3, overallPct: 60 },
      {},
    );
    expect(notReady.newlyUnlocked.map((a) => a.id)).not.toContain("trek-ready");

    const ready = evaluateAchievements(
      { ...baseCtx, qualifyingRuns: 3, overallPct: 85 },
      {},
    );
    expect(ready.newlyUnlocked.map((a) => a.id)).toContain("trek-ready");
  });

  it("never re-unlocks or revokes an achievement", () => {
    const first = evaluateAchievements({ ...baseCtx, stairTotal: 1 }, {});
    // Condition no longer true (hypothetically) — stays unlocked, not re-announced.
    const second = evaluateAchievements(baseCtx, first.unlocked);
    expect(second.newlyUnlocked).toHaveLength(0);
    expect(second.unlocked["first-stairs"]).toBe(first.unlocked["first-stairs"]);
  });

  it("preserves the original unlock timestamp", () => {
    const first = evaluateAchievements(
      { ...baseCtx, stairTotal: 1 },
      {},
      "2026-07-14T08:00:00.000Z",
    );
    const again = evaluateAchievements(
      { ...baseCtx, stairTotal: 10 },
      first.unlocked,
      "2026-07-20T08:00:00.000Z",
    );
    expect(again.unlocked["first-stairs"]).toBe("2026-07-14T08:00:00.000Z");
    expect(again.unlocked["stairs-10"]).toBe("2026-07-20T08:00:00.000Z");
  });

  it("defines all twelve achievements", () => {
    expect(ACHIEVEMENTS).toHaveLength(12);
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(12);
  });
});
