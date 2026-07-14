import type { MealWeekPlan } from "@/types";

/**
 * The static training window. The plan starts on the Monday of trek-minus-5
 * weeks and runs through trek day itself.
 */
export const PLAN_START = "2026-07-13"; // Monday, 5 weeks out
export const TREK_DATE = "2026-08-15"; // Hamta Pass departure

export const MEAL_WEEKS: Record<"A" | "B", MealWeekPlan> = {
  A: {
    id: "A",
    label: "Vegetarian + Eggs",
    mondayPrep: ["Cherupayar Curry", "Rice"],
    wednesdayPrep: ["Dry Chana Masala"],
    lunches: {
      tuesday: "Dal + Rice",
      wednesday: "Dal + Rice + Eggs",
      thursday: "Chana + Rice",
      friday: "Chana Egg Fried Rice",
    },
  },
  B: {
    id: "B",
    label: "Chicken Week",
    mondayPrep: ["Kerala Chicken Curry", "Rice"],
    wednesdayPrep: ["Egg Podimas"],
    lunches: {
      tuesday: "Chicken + Rice",
      wednesday: "Chicken + Rice",
      thursday: "Egg Podimas Rice",
      friday: "Egg Fried Rice",
    },
  },
};

interface WeekRun {
  label: string;
  km: number;
  timed: boolean;
  qualifying: boolean;
}

/** Thursday running-day progression, by 1-based week number. */
export const THURSDAY_RUNS: Record<number, WeekRun> = {
  1: { label: "3km Run", km: 3, timed: false, qualifying: false },
  2: { label: "4km Run", km: 4, timed: false, qualifying: false },
  3: { label: "5km Run", km: 5, timed: false, qualifying: false },
  4: { label: "5km Timed Run", km: 5, timed: true, qualifying: true },
  5: { label: "5km Timed Run", km: 5, timed: true, qualifying: true },
};

/** Saturday long-effort progression, by 1-based week number. */
export const SATURDAY_EFFORTS: Record<
  number,
  WeekRun & { type: "run" | "walk" }
> = {
  1: { label: "5km Walk", km: 5, timed: false, qualifying: false, type: "walk" },
  2: { label: "5km Run/Walk", km: 5, timed: false, qualifying: false, type: "run" },
  3: { label: "Timed 5km", km: 5, timed: true, qualifying: true, type: "run" },
  4: { label: "Timed 5km", km: 5, timed: true, qualifying: true, type: "run" },
  5: { label: "Proof Run", km: 5, timed: true, qualifying: true, type: "run" },
};

/** Display themes for the timeline view. */
export const WEEK_THEMES: Record<number, string> = {
  1: "Base",
  2: "Build",
  3: "Distance",
  4: "Time Trial",
  5: "Trek Week",
};
