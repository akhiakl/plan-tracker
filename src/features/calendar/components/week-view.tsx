"use client";

import { useMemo, useState } from "react";
import {
  addWeeks,
  eachDayOfInterval,
  endOfWeek,
  format,
  isSameWeek,
  parseISO,
  startOfWeek,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toDateKey } from "@/lib/plan";
import { dayCompletionPct, dayStatus } from "@/lib/progress";
import { cellIcons } from "@/lib/task-meta";
import { cn } from "@/lib/utils";
import { useApp } from "@/features/dashboard/state/app-provider";
import type { PlanDay } from "@/types";

interface WeekViewProps {
  onSelectDay: (day: PlanDay) => void;
}

export function WeekView({ onSelectDay }: WeekViewProps) {
  const { plan, completions, today } = useApp();
  const [weekStart, setWeekStart] = useState(() =>
    startOfWeek(parseISO(today), { weekStartsOn: 1 }),
  );

  const planByDate = useMemo(
    () => new Map(plan.map((d) => [d.date, d])),
    [plan],
  );

  const days = useMemo(
    () =>
      eachDayOfInterval({
        start: weekStart,
        end: endOfWeek(weekStart, { weekStartsOn: 1 }),
      }),
    [weekStart],
  );

  const canGoPrev =
    plan.length > 0 && plan[0].date < toDateKey(weekStart);
  const canGoNext =
    plan.length > 0 &&
    plan[plan.length - 1].date >
      toDateKey(endOfWeek(weekStart, { weekStartsOn: 1 }));
  const isThisWeek = isSameWeek(weekStart, parseISO(today), {
    weekStartsOn: 1,
  });

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between px-1">
        <Button
          variant="ghost"
          size="icon"
          disabled={!canGoPrev}
          onClick={() => setWeekStart((w) => addWeeks(w, -1))}
          aria-label="Previous week"
        >
          <ChevronLeft className="size-5" />
        </Button>
        <h2 className="text-lg font-bold tracking-tight">
          {isThisWeek ? "This Week" : `Week of ${format(weekStart, "d MMM")}`}
        </h2>
        <Button
          variant="ghost"
          size="icon"
          disabled={!canGoNext}
          onClick={() => setWeekStart((w) => addWeeks(w, 1))}
          aria-label="Next week"
        >
          <ChevronRight className="size-5" />
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        {days.map((date) => {
          const key = toDateKey(date);
          const day = planByDate.get(key);
          if (!day) {
            return (
              <div
                key={key}
                className="flex items-center gap-3 rounded-xl border border-border/40 bg-secondary/20 px-4 py-3 text-sm text-muted-foreground/50"
              >
                <span className="w-12 font-semibold">{format(date, "EEE")}</span>
                <span>Off plan</span>
              </div>
            );
          }

          const status = dayStatus(day, completions, today);
          const pct = dayCompletionPct(day, completions);
          const icons = cellIcons(
            day.tasks.map((t) => t.type),
            4,
          );

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectDay(day)}
              className={cn(
                "flex items-center gap-3 rounded-xl border bg-card/70 px-3 py-3 text-left transition-all hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 active:scale-[0.99] sm:px-4",
                status === "today" && "border-sky-400/70 ring-1 ring-sky-400/50",
                status === "complete" && "border-success/50 bg-success/10",
                status === "partial" && "border-warning/40",
                status === "missed" && "border-destructive/40",
                status === "future" && "border-border/50",
                status === "trek" && "border-gold/70 bg-gold/10",
              )}
            >
              <div className="flex w-12 shrink-0 flex-col items-center">
                <span className="text-[10px] font-semibold uppercase text-muted-foreground">
                  {format(date, "EEE")}
                </span>
                <span
                  className={cn(
                    "text-lg font-bold leading-tight",
                    status === "today" && "text-sky-300",
                    status === "trek" && "text-gold",
                  )}
                >
                  {format(date, "d")}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-semibold">
                    {day.title}
                  </span>
                  <span className="text-sm">{icons.join(" ")}</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      pct === 100
                        ? "bg-gradient-to-r from-emerald-500 to-emerald-300"
                        : "bg-gradient-to-r from-amber-500 to-amber-300",
                    )}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <span
                className={cn(
                  "w-11 shrink-0 text-right text-sm font-bold tabular-nums",
                  pct === 100
                    ? "text-emerald-300"
                    : pct > 0
                      ? "text-amber-300"
                      : "text-muted-foreground",
                )}
              >
                {pct}%
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
