"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { PROFILE } from "@/data/profile";
import { evaluateAchievements } from "@/lib/achievements";
import { canEditDay, daysUntilTrek, taskDate, toDateKey } from "@/lib/plan";
import {
  calcStreak,
  countQualifyingRuns,
  countStairSessions,
  hasTimedRun,
  maxCompletedRunKm,
  overallCompletionPct,
} from "@/lib/progress";
import { createRepositories } from "@/repositories";
import type {
  AchievementDef,
  CompletionMap,
  DashboardStats,
  PlanDay,
  UnlockedMap,
  WeightSettings,
} from "@/types";

interface AppState {
  ready: boolean;
  today: string;
  plan: PlanDay[];
  completions: CompletionMap;
  weight: WeightSettings;
  unlocked: UnlockedMap;
  stats: DashboardStats;
  /** Most recent unlock to celebrate; cleared via dismissUnlock. */
  celebration: AchievementDef | null;
  toggleTask: (taskId: string) => void;
  setWeight: (weight: WeightSettings) => void;
  dismissUnlock: () => void;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const repos = useRef(createRepositories());
  const [ready, setReady] = useState(false);
  const [today, setToday] = useState(() => toDateKey(new Date()));
  const [plan, setPlan] = useState<PlanDay[]>([]);
  const [completions, setCompletions] = useState<CompletionMap>({});
  const [weight, setWeightState] = useState<WeightSettings>({
    currentKg: 74,
    targetKg: 71,
  });
  const [unlocked, setUnlocked] = useState<UnlockedMap>({});
  const [celebrationQueue, setCelebrationQueue] = useState<AchievementDef[]>([]);

  // Hydrate from repositories on mount (client only).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { calendar, progress } = repos.current;
      const [planDays, savedCompletions, savedWeight, savedUnlocked] =
        await Promise.all([
          calendar.getPlanDays(),
          progress.getCompletions(),
          progress.getWeight(),
          progress.getUnlockedAchievements(),
        ]);
      if (cancelled) return;
      setPlan(planDays);
      setCompletions(savedCompletions);
      setWeightState(savedWeight);
      setUnlocked(savedUnlocked);
      setToday(toDateKey(new Date()));
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep "today" fresh if the app stays open across midnight.
  useEffect(() => {
    const interval = setInterval(
      () => setToday(toDateKey(new Date())),
      60_000,
    );
    return () => clearInterval(interval);
  }, []);

  const stats: DashboardStats = useMemo(
    () => ({
      streak: calcStreak(plan, completions, today),
      overallPct: overallCompletionPct(plan, completions, today),
      qualifyingRuns: countQualifyingRuns(plan, completions),
      qualifyingGoal: PROFILE.goals.qualifyingRuns,
      stairs: countStairSessions(plan, completions, today),
      daysUntilTrek: daysUntilTrek(today),
    }),
    [plan, completions, today],
  );

  const checkAchievements = useCallback(
    (
      nextCompletions: CompletionMap,
      nextWeight: WeightSettings,
    ) => {
      const ctx = {
        stairTotal: countStairSessions(plan, nextCompletions, today).total,
        qualifyingRuns: countQualifyingRuns(plan, nextCompletions),
        timedRunCompleted: hasTimedRun(plan, nextCompletions),
        maxRunKm: maxCompletedRunKm(plan, nextCompletions),
        weight: nextWeight,
        overallPct: overallCompletionPct(plan, nextCompletions, today),
      };
      const { unlocked: nextUnlocked, newlyUnlocked } = evaluateAchievements(
        ctx,
        unlocked,
      );
      if (newlyUnlocked.length === 0) return;
      setUnlocked(nextUnlocked);
      void repos.current.progress.saveUnlockedAchievements(nextUnlocked);
      setCelebrationQueue((q) => [...q, ...newlyUnlocked]);
    },
    [plan, today, unlocked],
  );

  const toggleTask = useCallback(
    (taskId: string) => {
      // Validation: future days are locked — you can't tick ahead.
      if (!canEditDay(taskDate(taskId), today)) return;
      const next = { ...completions };
      if (next[taskId]) {
        delete next[taskId];
      } else {
        next[taskId] = new Date().toISOString();
      }
      setCompletions(next);
      void repos.current.progress.saveCompletions(next);
      checkAchievements(next, weight);
    },
    [completions, checkAchievements, weight, today],
  );

  const setWeight = useCallback(
    (next: WeightSettings) => {
      setWeightState(next);
      void repos.current.progress.saveWeight(next);
      checkAchievements(completions, next);
    },
    [checkAchievements, completions],
  );

  const dismissUnlock = useCallback(() => {
    setCelebrationQueue((q) => q.slice(1));
  }, []);

  const value: AppState = {
    ready,
    today,
    plan,
    completions,
    weight,
    unlocked,
    stats,
    celebration: celebrationQueue[0] ?? null,
    toggleTask,
    setWeight,
    dismissUnlock,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
