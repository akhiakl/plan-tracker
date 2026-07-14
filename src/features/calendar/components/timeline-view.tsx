"use client";

import { useMemo } from "react";
import { format, parseISO } from "date-fns";
import { WEEK_THEMES } from "@/data/plan-config";
import { dayCompletionPct, dayStatus, weekCompletionPct } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { useApp } from "@/features/dashboard/state/app-provider";
import type { PlanDay } from "@/types";

interface TimelineViewProps {
  onSelectDay: (day: PlanDay) => void;
}

export function TimelineView({ onSelectDay }: TimelineViewProps) {
  const { plan, completions, today } = useApp();

  const weeks = useMemo(() => {
    const byWeek = new Map<number, PlanDay[]>();
    for (const day of plan) {
      const list = byWeek.get(day.week) ?? [];
      list.push(day);
      byWeek.set(day.week, list);
    }
    return [...byWeek.entries()].sort(([a], [b]) => a - b);
  }, [plan]);

  return (
    <div className="flex flex-col gap-3">
      <h2 className="px-1 text-lg font-bold tracking-tight">
        Road to Hamta Pass
      </h2>
      {weeks.map(([week, days]) => {
        const pct = weekCompletionPct(plan, completions, week);
        const first = days[0];
        const last = days[days.length - 1];
        const isCurrent = days.some((d) => d.date === today);

        return (
          <div
            key={week}
            className={cn(
              "rounded-2xl border bg-card/70 p-4 transition-colors",
              isCurrent ? "border-sky-400/60 ring-1 ring-sky-400/40" : "border-border/60",
            )}
          >
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-bold">Week {week}</span>
                <span className="text-xs font-medium text-muted-foreground">
                  {WEEK_THEMES[week] ?? "Training"}
                </span>
              </div>
              <span className="text-xs text-muted-foreground">
                {format(parseISO(first.date), "d MMM")} –{" "}
                {format(parseISO(last.date), "d MMM")}
              </span>
            </div>

            {/* One segment per day — a contribution-graph strip. */}
            <div className="flex gap-1">
              {days.map((day) => {
                const status = dayStatus(day, completions, today);
                const dayPct = dayCompletionPct(day, completions);
                return (
                  <button
                    key={day.date}
                    type="button"
                    onClick={() => onSelectDay(day)}
                    aria-label={`${day.date}: ${dayPct}%`}
                    title={`${format(parseISO(day.date), "EEE d MMM")} · ${dayPct}%`}
                    className={cn(
                      "h-7 flex-1 rounded-md transition-all hover:scale-y-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                      status === "complete" && "bg-emerald-400/90",
                      status === "partial" && "bg-amber-400/70",
                      status === "missed" && "bg-destructive/40",
                      status === "today" &&
                        (dayPct === 100
                          ? "bg-emerald-400/90 ring-2 ring-sky-400"
                          : dayPct > 0
                            ? "bg-amber-400/70 ring-2 ring-sky-400"
                            : "bg-muted ring-2 ring-sky-400"),
                      status === "future" && "bg-muted",
                      status === "trek" && "bg-gold/80",
                    )}
                  />
                );
              })}
            </div>

            <div className="mt-2 flex items-center justify-between">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                {days.some((d) => d.tasks.some((t) => t.run?.qualifying)) && (
                  <span>🎯 Qualifying run week</span>
                )}
                {days.some((d) => d.isTrekDay) && (
                  <span className="font-semibold text-gold">🏔️ Trek day</span>
                )}
              </div>
              <span
                className={cn(
                  "text-sm font-bold tabular-nums",
                  pct === 100 ? "text-emerald-300" : "text-foreground",
                )}
              >
                {pct}%
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
