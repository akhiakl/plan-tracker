import { isSameISOWeek, isSameMonth, parseISO } from "date-fns";
import type {
  CompletionMap,
  DayStatus,
  PlanDay,
  StairStats,
} from "@/types";

/** Percentage (0–100, rounded) of a day's tasks that are complete. */
export function dayCompletionPct(day: PlanDay, completions: CompletionMap): number {
  if (day.tasks.length === 0) return 0;
  const done = day.tasks.filter((t) => completions[t.id]).length;
  return Math.round((done / day.tasks.length) * 100);
}

/**
 * Overall completion % across elapsed plan days (start → today inclusive).
 * Days after today don't count against the user.
 */
export function overallCompletionPct(
  days: PlanDay[],
  completions: CompletionMap,
  today: string,
): number {
  const elapsed = days.filter((d) => d.date <= today);
  const total = elapsed.reduce((sum, d) => sum + d.tasks.length, 0);
  if (total === 0) return 0;
  const done = elapsed.reduce(
    (sum, d) => sum + d.tasks.filter((t) => completions[t.id]).length,
    0,
  );
  return Math.round((done / total) * 100);
}

/**
 * Current streak: consecutive fully-completed plan days ending at today.
 * An incomplete today doesn't break the streak — it just doesn't count yet.
 */
export function calcStreak(
  days: PlanDay[],
  completions: CompletionMap,
  today: string,
): number {
  const past = days.filter((d) => d.date <= today);
  past.sort((a, b) => (a.date < b.date ? -1 : 1));

  let streak = 0;
  for (let i = past.length - 1; i >= 0; i--) {
    const day = past[i];
    const complete = dayCompletionPct(day, completions) === 100;
    if (complete) {
      streak++;
    } else if (day.date === today) {
      continue; // today still in progress — don't break the streak
    } else {
      break;
    }
  }
  return streak;
}

/** Count of completed qualifying runs (timed 5km efforts). */
export function countQualifyingRuns(
  days: PlanDay[],
  completions: CompletionMap,
): number {
  return days.reduce(
    (sum, d) =>
      sum +
      d.tasks.filter((t) => t.run?.qualifying && completions[t.id]).length,
    0,
  );
}

/** True once any timed run has been completed. */
export function hasTimedRun(days: PlanDay[], completions: CompletionMap): boolean {
  return days.some((d) =>
    d.tasks.some((t) => t.run?.timed && completions[t.id]),
  );
}

/** Longest distance (km) among completed run-type tasks. 0 when none. */
export function maxCompletedRunKm(
  days: PlanDay[],
  completions: CompletionMap,
): number {
  let max = 0;
  for (const d of days) {
    for (const t of d.tasks) {
      if (t.type === "run" && t.run && completions[t.id]) {
        max = Math.max(max, t.run.km);
      }
    }
  }
  return max;
}

/** Stair sessions completed this ISO week / this month / in total. */
export function countStairSessions(
  days: PlanDay[],
  completions: CompletionMap,
  today: string,
): StairStats {
  const ref = parseISO(today);
  const stats: StairStats = { thisWeek: 0, thisMonth: 0, total: 0 };
  for (const d of days) {
    const done = d.tasks.filter(
      (t) => t.type === "stairs" && completions[t.id],
    ).length;
    if (done === 0) continue;
    const date = parseISO(d.date);
    stats.total += done;
    if (isSameISOWeek(date, ref)) stats.thisWeek += done;
    if (isSameMonth(date, ref)) stats.thisMonth += done;
  }
  return stats;
}

/** Visual status of a calendar day, relative to `today`. */
export function dayStatus(
  day: PlanDay,
  completions: CompletionMap,
  today: string,
): DayStatus {
  if (day.isTrekDay && day.date >= today) return "trek";
  const pct = dayCompletionPct(day, completions);
  if (day.date === today) return "today";
  if (day.date > today) return "future";
  if (pct === 100) return "complete";
  if (pct > 0) return "partial";
  return "missed";
}

/** Completion % for one training week (all its plan days). */
export function weekCompletionPct(
  days: PlanDay[],
  completions: CompletionMap,
  week: number,
): number {
  const weekDays = days.filter((d) => d.week === week);
  const total = weekDays.reduce((sum, d) => sum + d.tasks.length, 0);
  if (total === 0) return 0;
  const done = weekDays.reduce(
    (sum, d) => sum + d.tasks.filter((t) => completions[t.id]).length,
    0,
  );
  return Math.round((done / total) * 100);
}
