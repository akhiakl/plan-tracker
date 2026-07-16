"use client";

import { useState } from "react";
import { Check, ChevronDown, CookingPot, Lock } from "lucide-react";
import { TASK_META } from "@/lib/task-meta";
import { cn } from "@/lib/utils";
import type { PlanTask } from "@/types";

interface TaskRowProps {
  task: PlanTask;
  done: boolean;
  /** Locked rows (future days) render dimmed and don't toggle. */
  locked?: boolean;
  onToggle: (taskId: string) => void;
}

/**
 * A big, tappable task row — the whole row is the toggle.
 * Completed rows glow green with a popping check. Meal-prep rows carry a
 * pot button that expands the recipes inline.
 */
export function TaskRow({ task, done, locked = false, onToggle }: TaskRowProps) {
  const meta = TASK_META[task.type];
  const hasRecipes = (task.recipes?.length ?? 0) > 0;
  const [recipesOpen, setRecipesOpen] = useState(false);

  return (
    <div
      className={cn(
        "rounded-2xl border transition-all",
        locked
          ? "border-border/40 bg-secondary/25 opacity-60"
          : done
            ? "border-success/50 bg-gradient-to-r from-success/20 to-success/5"
            : "border-border/70 bg-secondary/50",
      )}
    >
      <div className="flex items-center">
        <button
          type="button"
          role="checkbox"
          aria-checked={done}
          aria-disabled={locked}
          disabled={locked}
          onClick={() => onToggle(task.id)}
          className={cn(
            "flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-3 py-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
            locked ? "cursor-not-allowed" : "active:scale-[0.98]",
            !locked && !done && "hover:bg-accent/40",
          )}
        >
          <span
            className={cn(
              "flex size-11 shrink-0 items-center justify-center rounded-xl text-xl transition-colors",
              done && !locked ? "bg-success/25" : "bg-muted",
            )}
          >
            {meta.emoji}
          </span>

          <span className="min-w-0 flex-1">
            <span
              className={cn(
                "block truncate text-sm font-semibold transition-colors",
                done && !locked && "text-emerald-200",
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
              done && !locked
                ? "border-transparent bg-emerald-400 text-emerald-950"
                : "border-muted-foreground/40",
              locked && "border-muted-foreground/25",
            )}
          >
            {locked ? (
              <Lock className="size-3.5 text-muted-foreground/60" />
            ) : (
              done && <Check className="size-4 animate-pop" strokeWidth={3.5} />
            )}
          </span>
        </button>

        {hasRecipes && (
          <button
            type="button"
            onClick={() => setRecipesOpen((o) => !o)}
            aria-expanded={recipesOpen}
            aria-label="Show recipe"
            className="mr-2 flex size-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            <CookingPot className="size-4" />
            <ChevronDown
              className={cn(
                "size-3 transition-transform",
                recipesOpen && "rotate-180",
              )}
            />
          </button>
        )}
      </div>

      {hasRecipes && recipesOpen && (
        <div className="animate-fade-up flex flex-col gap-3 border-t border-border/50 px-4 pb-4 pt-3">
          {task.recipes!.map((recipe) => (
            <div key={recipe.name}>
              <p className="text-sm font-bold">{recipe.name}</p>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {recipe.ingredients.map((ing) => (
                  <span
                    key={ing}
                    className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground"
                  >
                    {ing}
                  </span>
                ))}
              </div>
              <ol className="mt-2 flex list-inside list-decimal flex-col gap-1 text-xs text-muted-foreground marker:font-semibold marker:text-emerald-300/80">
                {recipe.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
