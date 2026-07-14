"use client";

import { useMemo, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toDateKey } from "@/lib/plan";
import { dayCompletionPct, dayStatus } from "@/lib/progress";
import { useApp } from "@/features/dashboard/state/app-provider";
import type { PlanDay } from "@/types";
import { DayCell } from "./day-cell";

const WEEKDAY_LABELS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

interface MonthViewProps {
  onSelectDay: (day: PlanDay) => void;
}

export function MonthView({ onSelectDay }: MonthViewProps) {
  const { plan, completions, today } = useApp();
  const [month, setMonth] = useState(() => startOfMonth(parseISO(today)));

  const planByDate = useMemo(
    () => new Map(plan.map((d) => [d.date, d])),
    [plan],
  );

  const gridDays = useMemo(() => {
    return eachDayOfInterval({
      start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
      end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
    });
  }, [month]);

  const canGoPrev = useMemo(
    () => plan.length > 0 && plan[0].date < toDateKey(startOfMonth(month)),
    [plan, month],
  );
  const canGoNext = useMemo(
    () =>
      plan.length > 0 &&
      plan[plan.length - 1].date > toDateKey(endOfMonth(month)),
    [plan, month],
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between px-1">
        <Button
          variant="ghost"
          size="icon"
          disabled={!canGoPrev}
          onClick={() => setMonth((m) => addMonths(m, -1))}
          aria-label="Previous month"
        >
          <ChevronLeft className="size-5" />
        </Button>
        <h2 className="text-lg font-bold tracking-tight">
          {format(month, "MMMM yyyy")}
        </h2>
        <Button
          variant="ghost"
          size="icon"
          disabled={!canGoNext}
          onClick={() => setMonth((m) => addMonths(m, 1))}
          aria-label="Next month"
        >
          <ChevronRight className="size-5" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1 px-0.5 sm:gap-1.5">
        {WEEKDAY_LABELS.map((label) => (
          <div
            key={label}
            className="pb-1 text-center text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:text-xs"
          >
            {label}
          </div>
        ))}
        {gridDays.map((date) => {
          const key = toDateKey(date);
          const day = planByDate.get(key);
          const inMonth = isSameMonth(date, month);

          if (!day || !inMonth) {
            return (
              <div
                key={key}
                className="flex min-h-[72px] items-start justify-center pt-1.5 text-[11px] font-medium text-muted-foreground/25 sm:min-h-[88px] sm:text-xs"
              >
                {inMonth ? format(date, "d") : ""}
              </div>
            );
          }

          return (
            <DayCell
              key={key}
              day={day}
              status={dayStatus(day, completions, today)}
              pct={dayCompletionPct(day, completions)}
              onSelect={onSelectDay}
            />
          );
        })}
      </div>
    </div>
  );
}
