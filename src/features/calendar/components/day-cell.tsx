"use client";

import { cn } from "@/lib/utils";
import { cellIcons } from "@/lib/task-meta";
import type { DayStatus, PlanDay } from "@/types";

interface DayCellProps {
  day: PlanDay;
  status: DayStatus;
  pct: number;
  onSelect: (day: PlanDay) => void;
}

/**
 * Background fill that gets greener as the day fills up —
 * the GitHub-contributions effect.
 */
function fillFor(status: DayStatus, pct: number): string | undefined {
  if (status === "complete") {
    return "oklch(0.77 0.17 162 / 0.42)";
  }
  if (pct > 0 && (status === "partial" || status === "today")) {
    return `oklch(0.77 0.17 162 / ${(0.08 + (pct / 100) * 0.3).toFixed(3)})`;
  }
  return undefined;
}

export function DayCell({ day, status, pct, onSelect }: DayCellProps) {
  const dayNum = Number(day.date.slice(8, 10));
  const icons = cellIcons(
    day.tasks.map((t) => t.type),
    3,
  );

  return (
    <button
      type="button"
      onClick={() => onSelect(day)}
      aria-label={`${day.date} — ${day.title}, ${pct}% complete`}
      style={{ background: fillFor(status, pct) }}
      className={cn(
        "group relative flex min-h-[72px] flex-col items-center justify-between rounded-xl border p-1 pb-1.5 pt-1.5 text-center transition-all sm:min-h-[88px] sm:p-2",
        "hover:scale-[1.04] hover:shadow-lg hover:shadow-black/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 active:scale-[0.97]",
        status === "future" && "border-border/50 bg-secondary/25 text-muted-foreground",
        status === "today" && "border-sky-400/80 ring-2 ring-sky-400/60 animate-glow",
        status === "complete" && "border-success/50",
        status === "partial" && "border-warning/40",
        status === "missed" && "border-destructive/40 bg-destructive/10",
        status === "trek" &&
          "border-gold/70 bg-gradient-to-br from-gold/25 to-gold/5 shadow-[0_0_14px_-2px_var(--gold)]",
      )}
    >
      <span
        className={cn(
          "text-[11px] font-semibold leading-none sm:text-xs",
          status === "today" && "text-sky-300",
          status === "complete" && "text-emerald-200",
          status === "trek" && "text-gold",
        )}
      >
        {dayNum}
      </span>

      <span className="flex items-center justify-center gap-px text-[10px] leading-none sm:gap-0.5 sm:text-xs">
        {status === "trek" ? (
          <span className="text-sm sm:text-base">🏔️</span>
        ) : (
          icons.map((icon, i) => <span key={i}>{icon}</span>)
        )}
      </span>

      {status === "trek" ? (
        <span className="text-[8px] font-bold uppercase tracking-wide text-gold sm:text-[9px]">
          Trek
        </span>
      ) : status === "future" ? (
        <span className="h-1 w-6 rounded-full bg-muted sm:w-8" />
      ) : (
        <span
          className={cn(
            "text-[9px] font-bold leading-none tabular-nums sm:text-[10px]",
            pct === 100
              ? "text-emerald-300"
              : pct > 0
                ? "text-amber-300"
                : "text-muted-foreground",
          )}
        >
          {pct === 100 ? "✓ 100%" : `${pct}%`}
        </span>
      )}
    </button>
  );
}
