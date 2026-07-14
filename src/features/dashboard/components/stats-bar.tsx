"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useApp } from "@/features/dashboard/state/app-provider";

interface StatProps {
  emoji: string;
  label: string;
  value: string;
  sub?: string;
  highlight?: boolean;
}

function Stat({ emoji, label, value, sub, highlight }: StatProps) {
  return (
    <Card className={cn(highlight && "border-success/40")}>
      <CardContent className="flex flex-col gap-0.5 p-2.5 sm:p-3">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {emoji} {label}
        </span>
        <span
          className={cn(
            "text-base font-bold leading-tight tabular-nums sm:text-lg",
            highlight && "text-emerald-300",
          )}
        >
          {value}
        </span>
        {sub && (
          <span className="text-[10px] text-muted-foreground">{sub}</span>
        )}
      </CardContent>
    </Card>
  );
}

export function StatsBar() {
  const { stats, weight } = useApp();
  const remaining = Math.max(0, weight.currentKg - weight.targetKg);

  return (
    <section
      aria-label="Progress stats"
      className="grid grid-cols-3 gap-2 sm:grid-cols-6"
    >
      <Stat
        emoji="🔥"
        label="Streak"
        value={`${stats.streak}d`}
        highlight={stats.streak >= 3}
      />
      <Stat emoji="📅" label="Complete" value={`${stats.overallPct}%`} />
      <Stat
        emoji="🏃"
        label="Qual. Runs"
        value={`${Math.min(stats.qualifyingRuns, stats.qualifyingGoal)} / ${stats.qualifyingGoal}`}
        highlight={stats.qualifyingRuns >= stats.qualifyingGoal}
      />
      <Stat
        emoji="🪜"
        label="Stairs"
        value={`${stats.stairs.total}`}
        sub={`wk ${stats.stairs.thisWeek} · mo ${stats.stairs.thisMonth}`}
      />
      <Stat
        emoji="⚖️"
        label="Weight"
        value={`${weight.currentKg}kg`}
        sub={
          remaining > 0
            ? `${remaining.toFixed(1)}kg to ${weight.targetKg}`
            : "🎉 at goal"
        }
        highlight={remaining <= 0}
      />
      <Stat emoji="🏔️" label="To Trek" value={`${stats.daysUntilTrek}d`} />
    </section>
  );
}
