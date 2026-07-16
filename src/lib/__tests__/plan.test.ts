import { describe, expect, it } from "vitest";
import { MEAL_WEEKS, TRACKING_START, TREK_DATE } from "@/data/plan-config";
import {
  canEditDay,
  daysUntilTrek,
  generatePlan,
  mealWeekFor,
  taskDate,
  weekNumberFor,
} from "@/lib/plan";

describe("generatePlan", () => {
  const plan = generatePlan();

  it("spans from tracking start through trek day inclusive", () => {
    expect(plan[0].date).toBe(TRACKING_START);
    expect(plan[plan.length - 1].date).toBe(TREK_DATE);
    expect(plan).toHaveLength(32); // Jul 15 → Aug 15, 2026
  });

  it("omits days before tracking start — they were never trackable", () => {
    expect(plan.some((d) => d.date < TRACKING_START)).toBe(false);
  });

  it("gives every day at least one task — no empty cells", () => {
    for (const day of plan) {
      expect(day.tasks.length).toBeGreaterThan(0);
    }
  });

  it("builds Monday as a travel day with prep and walk", () => {
    const monday = plan.find((d) => d.date === "2026-07-20")!;
    expect(monday.title).toBe("Travel Day");
    const types = monday.tasks.map((t) => t.type);
    expect(types).toContain("travel");
    expect(types).toContain("walk");
    expect(types).toContain("mealPrep");
  });

  it("progresses Thursday runs 3km → 4km → 5km → timed → timed", () => {
    const thursdays = plan.filter(
      (d) => d.title === "Running Day" && !d.isTrekDay,
    );
    const labels = thursdays.map(
      (d) => d.tasks.find((t) => t.type === "run")!.label,
    );
    expect(labels).toEqual([
      "3km Run",
      "4km Run",
      "5km Run",
      "5km Timed Run",
      "5km Timed Run",
    ]);
  });

  it("marks timed 5km efforts as qualifying runs", () => {
    const qualifying = plan.flatMap((d) =>
      d.tasks.filter((t) => t.run?.qualifying),
    );
    // Thu wk4, Thu wk5, Sat wk3, Sat wk4 (Sat wk5 is trek day itself).
    expect(qualifying).toHaveLength(4);
    for (const t of qualifying) {
      expect(t.run?.timed).toBe(true);
      expect(t.run?.km).toBe(5);
    }
  });

  it("rotates meal weeks A → B → C → D → A and uses the right lunches", () => {
    expect([1, 2, 3, 4, 5].map(mealWeekFor)).toEqual(["A", "B", "C", "D", "A"]);
    const week2Tuesday = plan.find((d) => d.date === "2026-07-21")!;
    expect(
      week2Tuesday.tasks.some((t) => t.label.includes("Chicken + Rice")),
    ).toBe(true);
    const week3Tuesday = plan.find((d) => d.date === "2026-07-28")!;
    expect(
      week3Tuesday.tasks.some((t) => t.label.includes("Egg Curry + Rice")),
    ).toBe(true);
    const week4Tuesday = plan.find((d) => d.date === "2026-08-04")!;
    expect(
      week4Tuesday.tasks.some((t) =>
        t.label.includes("Chicken Ularthiyathu + Rice"),
      ),
    ).toBe(true);
  });

  it("attaches recipes to every meal-prep task", () => {
    const prepTasks = plan.flatMap((d) =>
      d.tasks.filter((t) => t.type === "mealPrep"),
    );
    expect(prepTasks.length).toBeGreaterThan(0);
    for (const t of prepTasks) {
      expect(t.recipes && t.recipes.length).toBeGreaterThan(0);
      for (const recipe of t.recipes!) {
        expect(recipe.ingredients.length).toBeGreaterThan(0);
        expect(recipe.steps.length).toBeGreaterThan(0);
      }
    }
  });

  it("gives every meal week a buy list", () => {
    for (const week of Object.values(MEAL_WEEKS)) {
      expect(week.buyList.length).toBeGreaterThan(0);
    }
  });

  it("overrides trek day with a single trek task", () => {
    const trekDay = plan.find((d) => d.isTrekDay)!;
    expect(trekDay.date).toBe(TREK_DATE);
    expect(trekDay.tasks).toHaveLength(1);
    expect(trekDay.tasks[0].type).toBe("trek");
  });

  it("assigns stable, unique task ids", () => {
    const ids = plan.flatMap((d) => d.tasks.map((t) => t.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(generatePlan().flatMap((d) => d.tasks.map((t) => t.id))).toEqual(ids);
  });

  it("computes week numbers from the plan start", () => {
    expect(weekNumberFor("2026-07-13")).toBe(1);
    expect(weekNumberFor("2026-07-19")).toBe(1);
    expect(weekNumberFor("2026-07-20")).toBe(2);
    expect(weekNumberFor(TREK_DATE)).toBe(5);
  });
});

describe("edit validation", () => {
  it("allows editing today and the past, never the future", () => {
    expect(canEditDay("2026-07-15", "2026-07-15")).toBe(true);
    expect(canEditDay("2026-07-15", "2026-07-20")).toBe(true);
    expect(canEditDay("2026-07-16", "2026-07-15")).toBe(false);
    expect(canEditDay(TREK_DATE, "2026-07-15")).toBe(false);
  });

  it("extracts the day from a task id", () => {
    expect(taskDate("2026-07-16:3km-run")).toBe("2026-07-16");
  });
});

describe("daysUntilTrek", () => {
  it("counts calendar days and floors at zero", () => {
    expect(daysUntilTrek("2026-08-14")).toBe(1);
    expect(daysUntilTrek("2026-08-15")).toBe(0);
    expect(daysUntilTrek("2026-08-20")).toBe(0);
    expect(daysUntilTrek("2026-07-14")).toBe(32);
  });
});
