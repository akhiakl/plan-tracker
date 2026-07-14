import type { TaskType } from "@/types";

/** Emoji + display metadata per task type — the visual language of the app. */
export const TASK_META: Record<TaskType, { emoji: string; label: string }> = {
  run: { emoji: "🏃", label: "Run" },
  walk: { emoji: "🚶", label: "Walk" },
  stairs: { emoji: "🪜", label: "Stairs" },
  meal: { emoji: "🍱", label: "Meal" },
  mealPrep: { emoji: "🍳", label: "Meal Prep" },
  water: { emoji: "💧", label: "Water" },
  protein: { emoji: "💪", label: "Protein" },
  travel: { emoji: "🚗", label: "Travel" },
  stretch: { emoji: "🧘", label: "Stretch" },
  planning: { emoji: "🗓️", label: "Planning" },
  trek: { emoji: "🏔️", label: "Trek" },
};

/** Priority order when a calendar cell can only fit a few icons. */
const CELL_ICON_PRIORITY: TaskType[] = [
  "trek",
  "run",
  "stairs",
  "walk",
  "mealPrep",
  "meal",
  "travel",
  "water",
  "protein",
  "stretch",
  "planning",
];

export function cellIcons(types: TaskType[], max: number): string[] {
  const unique = [...new Set(types)];
  unique.sort(
    (a, b) => CELL_ICON_PRIORITY.indexOf(a) - CELL_ICON_PRIORITY.indexOf(b),
  );
  return unique.slice(0, max).map((t) => TASK_META[t].emoji);
}
