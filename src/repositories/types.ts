import type {
  CompletionMap,
  MealWeekId,
  MealWeekPlan,
  PlanDay,
  UnlockedMap,
  WeightSettings,
} from "@/types";

/**
 * Repository contracts. All methods are async so the LocalStorage
 * implementations can later be swapped for HTTP/database-backed ones
 * without touching feature code.
 */

export interface CalendarRepository {
  getPlanDays(): Promise<PlanDay[]>;
}

export interface MealRepository {
  getMealWeek(id: MealWeekId): Promise<MealWeekPlan>;
}

export interface ProgressRepository {
  getCompletions(): Promise<CompletionMap>;
  saveCompletions(completions: CompletionMap): Promise<void>;
  getWeight(): Promise<WeightSettings>;
  saveWeight(weight: WeightSettings): Promise<void>;
  getUnlockedAchievements(): Promise<UnlockedMap>;
  saveUnlockedAchievements(unlocked: UnlockedMap): Promise<void>;
}
