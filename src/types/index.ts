/** Core domain types for Hamta Pass Prep. */

export type TaskType =
  | "run"
  | "walk"
  | "stairs"
  | "meal"
  | "mealPrep"
  | "water"
  | "protein"
  | "travel"
  | "stretch"
  | "planning"
  | "trek";

export interface RunMeta {
  /** Distance in kilometres. */
  km: number;
  /** True for timed efforts (time-trial style runs). */
  timed: boolean;
  /** True if completing this task counts as a qualifying run. */
  qualifying: boolean;
}

export interface Recipe {
  name: string;
  ingredients: string[];
  steps: string[];
}

export interface PlanTask {
  /** Stable id: `${dateKey}:${slug}` — safe to persist. */
  id: string;
  type: TaskType;
  label: string;
  run?: RunMeta;
  /** Quick recipes attached to meal-prep tasks. */
  recipes?: Recipe[];
}

export interface PlanDay {
  /** Date key formatted as yyyy-MM-dd. */
  date: string;
  /** 1-based training week number. */
  week: number;
  /** Short headline for the day, e.g. "Travel Day". */
  title: string;
  /** Meal-plan rotation for the week this day belongs to. */
  mealWeek: MealWeekId;
  tasks: PlanTask[];
  isTrekDay: boolean;
}

export type MealWeekId = "A" | "B" | "C" | "D";

export interface MealWeekPlan {
  id: MealWeekId;
  label: string;
  emoji: string;
  /** Dishes prepped on Monday evening. */
  mondayPrep: string[];
  /** Dishes prepped on Wednesday evening. */
  wednesdayPrep: string[];
  /** Weekday lunches. */
  lunches: {
    tuesday: string;
    wednesday: string;
    thursday: string;
    friday: string;
  };
  /** Groceries to pick up before the week starts. */
  buyList: string[];
}

/** taskId -> ISO timestamp of completion. */
export type CompletionMap = Record<string, string>;

/** achievementId -> ISO timestamp of unlock. */
export type UnlockedMap = Record<string, string>;

export interface WeightSettings {
  currentKg: number;
  targetKg: number;
}

export type DayStatus =
  | "future"
  | "today"
  | "complete"
  | "partial"
  | "missed"
  | "trek";

export interface AchievementContext {
  stairTotal: number;
  qualifyingRuns: number;
  timedRunCompleted: boolean;
  /** Max run distance (km) among completed non-walk run tasks. */
  maxRunKm: number;
  weight: WeightSettings;
  /** Overall completion % across elapsed plan days (0–100). */
  overallPct: number;
}

export interface AchievementDef {
  id: string;
  emoji: string;
  title: string;
  description: string;
  test: (ctx: AchievementContext) => boolean;
}

export interface StairStats {
  thisWeek: number;
  thisMonth: number;
  total: number;
}

export interface DashboardStats {
  streak: number;
  overallPct: number;
  qualifyingRuns: number;
  qualifyingGoal: number;
  stairs: StairStats;
  daysUntilTrek: number;
}
