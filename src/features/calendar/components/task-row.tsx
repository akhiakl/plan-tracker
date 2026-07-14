"use client";

import { Check } from "lucide-react";
import { TASK_META } from "@/lib/task-meta";
import { cn } from "@/lib/utils";
import type { PlanTask } from "@/types";

interface TaskRowProps {
  task: PlanTask;
  done: boolean;
  onToggle: (taskId: string) => void;
}

/**
 * A big, tappable task row — the whole row is the toggle.
 * Completed rows glow green with a popping check.
 */
export function TaskRow({ task, done, onToggle }: TaskRowProps) {
  const meta = TASK_META[task.type];

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={done}
      onClick={() => onToggle(task.id)}
      className={cn(
        "flex w-full items-center gap-3 rounded-2xl border px-3 py-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 active:scale-[0.98]",
        done
          ? "border-success/50 bg-gradient-to-r from-success/20 to-success/5"
          : "border-border/70 bg-secondary/50 hover:bg-accent/60",
      )}
    >
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-xl text-xl transition-colors",
          done ? "bg-success/25" : "bg-muted",
        )}
      >
        {meta.emoji}
      </span>

      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block truncate text-sm font-semibold transition-colors",
            done && "text-emerald-200",
          )}
        >
          {task.label}
        </span>
        <span className="block text-xs text-muted-foreground">
          {task.run?.qualifying
            ? "🎯 Qualifying run"
            : task.run?.timed
              ? "⏱️ Timed effort"
              : meta.label}
        </span>
      </span>

      <span
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-full border-2 transition-all",
          done
            ? "border-transparent bg-emerald-400 text-emerald-950"
            : "border-muted-foreground/40",
        )}
      >
        {done && <Check className="size-4 animate-pop" strokeWidth={3.5} />}
      </span>
    </button>
  );
}
