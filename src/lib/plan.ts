import {
  addDays,
  differenceInCalendarDays,
  format,
  getDay,
  parseISO,
} from "date-fns";
import {
  MEAL_WEEKS,
  PLAN_START,
  RECIPES,
  SATURDAY_EFFORTS,
  THURSDAY_RUNS,
  TRACKING_START,
  TREK_DATE,
} from "@/data/plan-config";
import type { MealWeekId, PlanDay, PlanTask, TaskType } from "@/types";

export const DATE_KEY_FORMAT = "yyyy-MM-dd";

export function toDateKey(date: Date): string {
  return format(date, DATE_KEY_FORMAT);
}

function slugify(label: string): string {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function task(
  dateKey: string,
  type: TaskType,
  label: string,
  run?: PlanTask["run"],
): PlanTask {
  return { id: `${dateKey}:${slugify(label)}`, type, label, ...(run ? { run } : {}) };
}

export function weekNumberFor(dateKey: string, planStart = PLAN_START): number {
  return (
    Math.floor(
      differenceInCalendarDays(parseISO(dateKey), parseISO(planStart)) / 7,
    ) + 1
  );
}

const MEAL_ROTATION: MealWeekId[] = ["A", "B", "C", "D"];

/** 4-week rotation: A → B → C → D, then back to A (week 5 = trek week). */
export function mealWeekFor(weekNumber: number): MealWeekId {
  return MEAL_ROTATION[(weekNumber - 1) % MEAL_ROTATION.length];
}

/** Meal-prep task for a set of dishes, with their recipes attached. */
function prepTask(dateKey: string, dishes: string[]): PlanTask {
  return {
    ...task(dateKey, "mealPrep", `Meal Prep · ${dishes.join(" + ")}`),
    recipes: dishes.map((d) => RECIPES[d]).filter(Boolean),
  };
}

function clampWeek<T>(table: Record<number, T>, week: number): T {
  return table[Math.min(Math.max(week, 1), 5)];
}

function buildTasks(
  dateKey: string,
  weekday: number,
  week: number,
  mealWeek: MealWeekId,
): { title: string; tasks: PlanTask[] } {
  const meals = MEAL_WEEKS[mealWeek];
  switch (weekday) {
    case 1: // Monday — travel back to apartment
      return {
        title: "Travel Day",
        tasks: [
          task(dateKey, "travel", "Travel to Apartment"),
          task(dateKey, "walk", "20 Min Walk"),
          prepTask(dateKey, meals.mondayPrep),
        ],
      };
    case 2: // Tuesday
      return {
        title: "Stairs + Run",
        tasks: [
          task(dateKey, "stairs", "B2 → 5th Floor Stairs"),
          task(dateKey, "run", "Run/Walk Session", {
            km: 2,
            timed: false,
            qualifying: false,
          }),
          task(dateKey, "meal", `Lunch · ${meals.lunches.tuesday}`),
          task(dateKey, "protein", "Protein Goal"),
          task(dateKey, "water", "Water Goal"),
        ],
      };
    case 3: // Wednesday
      return {
        title: "Stairs + Prep",
        tasks: [
          task(dateKey, "stairs", "B2 → 5th Floor Stairs"),
          task(dateKey, "stairs", "Lunch Stair Session"),
          task(dateKey, "walk", "30 Min Walk"),
          task(dateKey, "meal", `Lunch · ${meals.lunches.wednesday}`),
          prepTask(dateKey, meals.wednesdayPrep),
        ],
      };
    case 4: {
      // Thursday — running day
      const run = clampWeek(THURSDAY_RUNS, week);
      return {
        title: "Running Day",
        tasks: [
          task(dateKey, "run", run.label, {
            km: run.km,
            timed: run.timed,
            qualifying: run.qualifying,
          }),
          task(dateKey, "meal", `Lunch · ${meals.lunches.thursday}`),
          task(dateKey, "water", "Water Goal"),
        ],
      };
    }
    case 5: // Friday
      return {
        title: "Stairs + Walk",
        tasks: [
          task(dateKey, "stairs", "B2 → 5th Floor Stairs"),
          task(dateKey, "stairs", "Lunch Stair Session"),
          task(dateKey, "walk", "45 Min Walk"),
          task(dateKey, "meal", `Lunch · ${meals.lunches.friday}`),
        ],
      };
    case 6: {
      // Saturday — long effort + travel home
      const effort = clampWeek(SATURDAY_EFFORTS, week);
      return {
        title: "Long Effort",
        tasks: [
          task(
            dateKey,
            effort.type,
            effort.label,
            effort.type === "run"
              ? { km: effort.km, timed: effort.timed, qualifying: effort.qualifying }
              : undefined,
          ),
          task(dateKey, "travel", "Travel Home"),
        ],
      };
    }
    default: // Sunday — recovery at home
      return {
        title: "Recovery",
        tasks: [
          task(dateKey, "walk", "Recovery Walk"),
          task(dateKey, "stretch", "Stretching"),
          task(dateKey, "planning", "Weekly Planning"),
        ],
      };
  }
}

/**
 * Generates the static plan through `trekDate` (inclusive). Week numbering
 * is anchored to `planStart` (a Monday), but days before `trackingStart`
 * are omitted entirely — they were never trackable. Trek day overrides the
 * normal weekday template.
 */
export function generatePlan(
  planStart = PLAN_START,
  trekDate = TREK_DATE,
  trackingStart = TRACKING_START,
): PlanDay[] {
  const start = parseISO(planStart);
  const totalDays = differenceInCalendarDays(parseISO(trekDate), start) + 1;
  const days: PlanDay[] = [];

  for (let i = 0; i < totalDays; i++) {
    const date = addDays(start, i);
    const dateKey = toDateKey(date);
    if (dateKey < trackingStart) continue;
    const week = Math.floor(i / 7) + 1;
    const mealWeek = mealWeekFor(week);
    const isTrekDay = dateKey === trekDate;

    if (isTrekDay) {
      days.push({
        date: dateKey,
        week,
        title: "Trek Day",
        mealWeek,
        isTrekDay: true,
        tasks: [task(dateKey, "trek", "Hamta Pass — Go Time!")],
      });
      continue;
    }

    const { title, tasks } = buildTasks(dateKey, getDay(date), week, mealWeek);
    days.push({ date: dateKey, week, title, mealWeek, isTrekDay: false, tasks });
  }

  return days;
}

export function daysUntilTrek(today: string, trekDate = TREK_DATE): number {
  return Math.max(0, differenceInCalendarDays(parseISO(trekDate), parseISO(today)));
}

/** Extracts the yyyy-MM-dd date key embedded in a task id. */
export function taskDate(taskId: string): string {
  return taskId.slice(0, 10);
}

/**
 * Validation: a day is editable only once it has arrived. Future days are
 * locked — no ticking ahead.
 */
export function canEditDay(dateKey: string, today: string): boolean {
  return dateKey <= today;
}
