"use client";

import { Settings, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useApp } from "@/features/dashboard/state/app-provider";

interface AppHeaderProps {
  onOpenSettings: () => void;
  onOpenAchievements: () => void;
}

export function AppHeader({ onOpenSettings, onOpenAchievements }: AppHeaderProps) {
  const { stats, unlocked } = useApp();
  const unlockedCount = Object.keys(unlocked).length;

  return (
    <header className="flex flex-wrap items-center gap-2 px-1 py-3 sm:gap-3">
      <div className="min-w-0 flex-1">
        <h1 className="bg-gradient-to-r from-emerald-300 via-sky-300 to-emerald-300 bg-clip-text text-lg font-black uppercase tracking-wide text-transparent sm:text-xl">
          Hamta Pass Prep
        </h1>
        <div className="mt-0.5 flex items-center gap-2 text-xs font-semibold sm:text-sm">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border border-warning/40 bg-warning/10 px-2 py-0.5",
              stats.streak > 0 ? "text-amber-300" : "text-muted-foreground",
            )}
          >
            🔥 {stats.streak} Day Streak
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/40 bg-sky-400/10 px-2 py-0.5 text-sky-300">
            🏔️ {stats.daysUntilTrek} Days To Trek
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenAchievements}
          aria-label="Achievements"
          className="relative"
        >
          <Trophy className="size-5 text-gold" />
          {unlockedCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-gold text-[9px] font-bold text-black">
              {unlockedCount}
            </span>
          )}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenSettings}
          aria-label="Settings"
        >
          <Settings className="size-5 text-muted-foreground" />
        </Button>
      </div>
    </header>
  );
}
