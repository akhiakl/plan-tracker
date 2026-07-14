import {
  LocalStorageProgressRepository,
  StaticCalendarRepository,
  StaticMealRepository,
} from "./local-storage";
import type {
  CalendarRepository,
  MealRepository,
  ProgressRepository,
} from "./types";

/**
 * Composition root for data access. Swap these constructors for API-backed
 * implementations when a backend arrives — feature code only sees the
 * interfaces.
 */
export function createRepositories(): {
  calendar: CalendarRepository;
  meals: MealRepository;
  progress: ProgressRepository;
} {
  return {
    calendar: new StaticCalendarRepository(),
    meals: new StaticMealRepository(),
    progress: new LocalStorageProgressRepository(),
  };
}

export type { CalendarRepository, MealRepository, ProgressRepository };
