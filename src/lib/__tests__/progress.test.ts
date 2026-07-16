import { describe, expect, it } from "vitest";
import { generatePlan } from "@/lib/plan";
import {
  calcStreak,
  countQualifyingRuns,
  countStairSessions,
  dayCompletionPct,
  dayStatus,
  hasTimedRun,
  maxCompletedRunKm,
  overallCompletionPct,
  weekCompletionPct,
} from "@/lib/progress";
import type { CompletionMap, PlanDay } from "@/types";

const plan = generatePlan();

function completeDay(day: PlanDay, map: CompletionMap = {}): CompletionMap {
  for (const t of day.tasks) map[t.id] = "2026-07-15T10:00:00.000Z";
  return map;
}

function dayFor(date: string): PlanDay {
  const day = plan.find((d) => d.date === date);
  if (!day) throw new Error(`no plan day for ${date}`);
  return day;
}

describe("dayCompletionPct", () => {
  it("is 0 with no completions", () => {
    expect(dayCompletionPct(dayFor("2026-07-15"), {})).toBe(0);
  });

  it("rounds partial completion", () => {
    const day = dayFor("2026-07-15"); // Wednesday: 5 tasks
    const map: CompletionMap = { [day.tasks[0].id]: "x", [day.tasks[1].id]: "x" };
    expect(dayCompletionPct(day, map)).toBe(40);
  });

  it("is 100 when everything is done", () => {
    const day = dayFor("2026-07-15");
    expect(dayCompletionPct(day, completeDay(day))).toBe(100);
  });
});

describe("overallCompletionPct", () => {
  it("only counts elapsed days", () => {
    const day1 = dayFor("2026-07-15");
    const map = completeDay(day1);
    // On day 1, everything done → 100% even though the rest of the plan is empty.
    expect(overallCompletionPct(plan, map, "2026-07-15")).toBe(100);
    // Later, unfinished days drag it down.
    expect(overallCompletionPct(plan, map, "2026-07-20")).toBeLessThan(100);
  });
});

describe("calcStreak", () => {
  it("is 0 with nothing completed", () => {
    expect(calcStreak(plan, {}, "2026-07-15")).toBe(0);
  });

  it("counts consecutive fully-completed days ending today", () => {
    const map: CompletionMap = {};
    completeDay(dayFor("2026-07-15"), map);
    completeDay(dayFor("2026-07-16"), map);
    completeDay(dayFor("2026-07-17"), map);
    expect(calcStreak(plan, map, "2026-07-17")).toBe(3);
  });

  it("does not break on an in-progress today", () => {
    const map: CompletionMap = {};
    completeDay(dayFor("2026-07-15"), map);
    completeDay(dayFor("2026-07-16"), map);
    expect(calcStreak(plan, map, "2026-07-17")).toBe(2);
  });

  it("breaks on a missed day", () => {
    const map: CompletionMap = {};
    completeDay(dayFor("2026-07-15"), map);
    // 16th missed entirely.
    completeDay(dayFor("2026-07-17"), map);
    expect(calcStreak(plan, map, "2026-07-17")).toBe(1);
  });

  it("breaks on a partially-completed past day", () => {
    const map: CompletionMap = {};
    completeDay(dayFor("2026-07-15"), map);
    const thu = dayFor("2026-07-16");
    map[thu.tasks[0].id] = "x"; // partial
    completeDay(dayFor("2026-07-17"), map);
    expect(calcStreak(plan, map, "2026-07-17")).toBe(1);
  });
});

describe("countQualifyingRuns", () => {
  it("counts only completed qualifying runs", () => {
    expect(countQualifyingRuns(plan, {})).toBe(0);
    const map: CompletionMap = {};
    // Saturday week 3 timed 5km.
    const sat3 = dayFor("2026-08-01");
    const timed = sat3.tasks.find((t) => t.run?.qualifying)!;
    map[timed.id] = "x";
    expect(countQualifyingRuns(plan, map)).toBe(1);
    // A normal run doesn't count.
    const thu1 = dayFor("2026-07-16");
    map[thu1.tasks.find((t) => t.type === "run")!.id] = "x";
    expect(countQualifyingRuns(plan, map)).toBe(1);
  });
});

describe("timed & distance helpers", () => {
  it("detects timed runs and max distance", () => {
    expect(hasTimedRun(plan, {})).toBe(false);
    expect(maxCompletedRunKm(plan, {})).toBe(0);
    const map: CompletionMap = {};
    const thu1 = dayFor("2026-07-16"); // 3km run
    map[thu1.tasks.find((t) => t.type === "run")!.id] = "x";
    expect(maxCompletedRunKm(plan, map)).toBe(3);
    expect(hasTimedRun(plan, map)).toBe(false);
    const thu4 = dayFor("2026-08-06"); // 5km timed
    map[thu4.tasks.find((t) => t.type === "run")!.id] = "x";
    expect(maxCompletedRunKm(plan, map)).toBe(5);
    expect(hasTimedRun(plan, map)).toBe(true);
  });
});

describe("countStairSessions", () => {
  it("counts completed stair tasks by week, month, and total", () => {
    const map: CompletionMap = {};
    // Wednesday 15 Jul: 2 stair tasks. Friday 17 Jul: 2 stair tasks.
    const wed = dayFor("2026-07-15");
    const fri = dayFor("2026-07-17");
    for (const t of [...wed.tasks, ...fri.tasks]) {
      if (t.type === "stairs") map[t.id] = "x";
    }
    // Next week's Tuesday too.
    const nextTue = dayFor("2026-07-21");
    map[nextTue.tasks.find((t) => t.type === "stairs")!.id] = "x";

    const stats = countStairSessions(plan, map, "2026-07-15");
    expect(stats.thisWeek).toBe(4);
    expect(stats.thisMonth).toBe(5);
    expect(stats.total).toBe(5);
  });

  it("counts nothing when nothing is done", () => {
    expect(countStairSessions(plan, {}, "2026-07-15")).toEqual({
      thisWeek: 0,
      thisMonth: 0,
      total: 0,
    });
  });
});

describe("dayStatus", () => {
  const today = "2026-07-20";

  it("classifies days relative to today", () => {
    expect(dayStatus(dayFor("2026-07-20"), {}, today)).toBe("today");
    expect(dayStatus(dayFor("2026-07-25"), {}, today)).toBe("future");
    expect(dayStatus(dayFor("2026-07-15"), {}, today)).toBe("missed");

    const done = completeDay(dayFor("2026-07-15"));
    expect(dayStatus(dayFor("2026-07-15"), done, today)).toBe("complete");

    const partial: CompletionMap = {
      [dayFor("2026-07-15").tasks[0].id]: "x",
    };
    expect(dayStatus(dayFor("2026-07-15"), partial, today)).toBe("partial");
  });

  it("marks trek day with trek status while upcoming", () => {
    expect(dayStatus(dayFor("2026-08-15"), {}, today)).toBe("trek");
  });
});

describe("weekCompletionPct", () => {
  it("aggregates a training week", () => {
    expect(weekCompletionPct(plan, {}, 1)).toBe(0);
    const map: CompletionMap = {};
    for (const d of plan.filter((d) => d.week === 1)) completeDay(d, map);
    expect(weekCompletionPct(plan, map, 1)).toBe(100);
    expect(weekCompletionPct(plan, map, 2)).toBe(0);
  });
});
