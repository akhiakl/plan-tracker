"use client";

import { format, parseISO } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { ACHIEVEMENTS } from "@/lib/achievements";
import { cn } from "@/lib/utils";
import { useApp } from "@/features/dashboard/state/app-provider";

interface AchievementsDialogProps {
  open: boolean;
  onClose: () => void;
}

export function AchievementsDialog({ open, onClose }: AchievementsDialogProps) {
  const { unlocked } = useApp();
  const unlockedCount = Object.keys(unlocked).length;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto">
        <DialogTitle>🏅 Achievements</DialogTitle>
        <DialogDescription>
          {unlockedCount} of {ACHIEVEMENTS.length} unlocked
        </DialogDescription>

        <div className="mt-4 grid grid-cols-1 gap-2">
          {ACHIEVEMENTS.map((a) => {
            const unlockedAt = unlocked[a.id];
            return (
              <div
                key={a.id}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border px-3 py-2.5 transition-colors",
                  unlockedAt
                    ? "border-gold/50 bg-gradient-to-r from-gold/15 to-transparent"
                    : "border-border/50 bg-secondary/30 opacity-60",
                )}
              >
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-xl text-xl",
                    unlockedAt ? "bg-gold/20" : "bg-muted grayscale",
                  )}
                >
                  {a.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "text-sm font-semibold",
                      unlockedAt && "text-gold",
                    )}
                  >
                    {a.title}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {a.description}
                  </p>
                </div>
                {unlockedAt && (
                  <span className="shrink-0 text-[10px] font-medium text-muted-foreground">
                    {format(parseISO(unlockedAt), "d MMM")}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
