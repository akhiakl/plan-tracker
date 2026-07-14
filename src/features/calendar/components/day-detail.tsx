"use client";

import { useMemo } from "react";
import { format, parseISO } from "date-fns";
import { MEAL_WEEKS } from "@/data/plan-config";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { ProgressRing } from "@/components/ui/progress-ring";
import { useMediaQuery } from "@/lib/hooks/use-media-query";
import { dayCompletionPct } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { useApp } from "@/features/dashboard/state/app-provider";
import type { PlanDay } from "@/types";
import { TaskRow } from "./task-row";

interface DayDetailProps {
  day: PlanDay | null;
  onClose: () => void;
}

/**
 * Day details open as a right-side drawer on desktop and a bottom sheet on
 * mobile. Checkboxes save instantly — there is no Save button anywhere.
 */
export function DayDetail({ day, onClose }: DayDetailProps) {
  const { completions, toggleTask, today } = useApp();
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const pct = useMemo(
    () => (day ? dayCompletionPct(day, completions) : 0),
    [day, completions],
  );

  if (!day) return null;

  const date = parseISO(day.date);
  const doneCount = day.tasks.filter((t) => completions[t.id]).length;
  const isToday = day.date === today;
  const mealWeek = MEAL_WEEKS[day.mealWeek];

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={isDesktop ? "right" : "bottom"}
        className="overflow-y-auto"
      >
        <div className="flex flex-col gap-5 p-5 pb-8">
          <div className="flex items-center gap-4 pr-8">
            <div className="relative flex items-center justify-center">
              <ProgressRing value={pct} size={64} strokeWidth={6} />
              <span
                className={cn(
                  "absolute text-sm font-bold tabular-nums",
                  pct === 100 ? "text-emerald-300" : "text-foreground",
                )}
              >
                {pct}%
              </span>
            </div>
            <div className="min-w-0">
              <SheetTitle className="text-xl font-bold leading-tight">
                {format(date, "EEEE")}
                {isToday && (
                  <span className="ml-2 rounded-full bg-sky-400/20 px-2 py-0.5 text-xs font-semibold text-sky-300 align-middle">
                    Today
                  </span>
                )}
              </SheetTitle>
              <SheetDescription>
                {format(date, "d MMMM yyyy")} · {day.title}
              </SheetDescription>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {doneCount} of {day.tasks.length} done · Week {day.week} ·{" "}
                {day.mealWeek === "A" ? "🥚" : "🍗"} {mealWeek.label}
              </p>
            </div>
          </div>

          {pct === 100 && (
            <div className="animate-fade-up rounded-2xl border border-success/40 bg-gradient-to-r from-success/20 to-transparent px-4 py-3 text-sm font-semibold text-emerald-200">
              {day.isTrekDay
                ? "🏔️ Hamta Pass, here you come!"
                : "🎉 Day complete — streak fuel secured!"}
            </div>
          )}

          <div className="flex flex-col gap-2.5">
            {day.tasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                done={Boolean(completions[task.id])}
                onToggle={toggleTask}
              />
            ))}
          </div>

          {day.isTrekDay && (
            <p className="text-center text-sm text-muted-foreground">
              Everything you did this month was for today. Walk tall. 🏔️
            </p>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
