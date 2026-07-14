"use client";

import { useEffect } from "react";
import { useApp } from "@/features/dashboard/state/app-provider";

/**
 * Celebration banner shown when an achievement unlocks.
 * Auto-dismisses; tapping dismisses immediately.
 */
export function UnlockToast() {
  const { celebration, dismissUnlock } = useApp();

  useEffect(() => {
    if (!celebration) return;
    const timer = setTimeout(dismissUnlock, 4000);
    return () => clearTimeout(timer);
  }, [celebration, dismissUnlock]);

  if (!celebration) return null;

  return (
    <button
      type="button"
      onClick={dismissUnlock}
      className="fixed inset-x-4 top-4 z-[60] mx-auto flex max-w-sm animate-pop items-center gap-3 rounded-2xl border border-gold/60 bg-popover/95 px-4 py-3 text-left shadow-2xl shadow-black/50 backdrop-blur-md"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gold/20 text-2xl">
        {celebration.emoji}
      </span>
      <span className="min-w-0">
        <span className="block text-[10px] font-bold uppercase tracking-widest text-gold">
          Achievement Unlocked
        </span>
        <span className="block truncate text-sm font-bold">
          {celebration.title}
        </span>
        <span className="block truncate text-xs text-muted-foreground">
          {celebration.description}
        </span>
      </span>
    </button>
  );
}
