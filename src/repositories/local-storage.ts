import { MEAL_WEEKS } from "@/data/plan-config";
import { DEFAULT_WEIGHT } from "@/data/profile";
import { generatePlan } from "@/lib/plan";
import type {
  CompletionMap,
  MealWeekId,
  MealWeekPlan,
  PlanDay,
  UnlockedMap,
  WeightSettings,
} from "@/types";
import type {
  CalendarRepository,
  MealRepository,
  ProgressRepository,
} from "./types";

const KEYS = {
  completions: "hamta:v1:completions",
  weight: "hamta:v1:weight",
  achievements: "hamta:v1:achievements",
} as const;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable — the in-memory state stays authoritative.
  }
}

/** Plan is statically generated; a backend would serve it instead. */
export class StaticCalendarRepository implements CalendarRepository {
  async getPlanDays(): Promise<PlanDay[]> {
    return generatePlan();
  }
}

export class StaticMealRepository implements MealRepository {
  async getMealWeek(id: MealWeekId): Promise<MealWeekPlan> {
    return MEAL_WEEKS[id];
  }
}

export class LocalStorageProgressRepository implements ProgressRepository {
  async getCompletions(): Promise<CompletionMap> {
    return readJson<CompletionMap>(KEYS.completions, {});
  }
  async saveCompletions(completions: CompletionMap): Promise<void> {
    writeJson(KEYS.completions, completions);
  }
  async getWeight(): Promise<WeightSettings> {
    return readJson<WeightSettings>(KEYS.weight, DEFAULT_WEIGHT);
  }
  async saveWeight(weight: WeightSettings): Promise<void> {
    writeJson(KEYS.weight, weight);
  }
  async getUnlockedAchievements(): Promise<UnlockedMap> {
    return readJson<UnlockedMap>(KEYS.achievements, {});
  }
  async saveUnlockedAchievements(unlocked: UnlockedMap): Promise<void> {
    writeJson(KEYS.achievements, unlocked);
  }
}
