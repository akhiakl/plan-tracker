"use client";

import { useState } from "react";
import { CalendarDays, ListTodo, Route } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DayDetail } from "@/features/calendar/components/day-detail";
import { MonthView } from "@/features/calendar/components/month-view";
import { TimelineView } from "@/features/calendar/components/timeline-view";
import { WeekView } from "@/features/calendar/components/week-view";
import { AchievementsDialog } from "@/features/achievements/components/achievements-dialog";
import { UnlockToast } from "@/features/achievements/components/unlock-toast";
import { useApp } from "@/features/dashboard/state/app-provider";
import type { PlanDay } from "@/types";
import { AppHeader } from "./app-header";
import { SettingsDialog } from "./settings-dialog";
import { StatsBar } from "./stats-bar";

function LoadingSplash() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3">
      <span className="animate-pop text-5xl">🏔️</span>
      <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
        Hamta Pass Prep
      </p>
    </div>
  );
}

export function Dashboard() {
  const { ready } = useApp();
  const [selectedDay, setSelectedDay] = useState<PlanDay | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [achievementsOpen, setAchievementsOpen] = useState(false);

  if (!ready) return <LoadingSplash />;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-3 pb-4 sm:px-6">
      <AppHeader
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenAchievements={() => setAchievementsOpen(true)}
      />

      <Tabs defaultValue="month" className="flex flex-1 flex-col gap-3">
        <TabsList className="self-center">
          <TabsTrigger value="month">
            <CalendarDays className="size-4" /> Month
          </TabsTrigger>
          <TabsTrigger value="week">
            <ListTodo className="size-4" /> Week
          </TabsTrigger>
          <TabsTrigger value="timeline">
            <Route className="size-4" /> Timeline
          </TabsTrigger>
        </TabsList>

        <TabsContent
          value="month"
          className="flex flex-1 flex-col justify-center"
        >
          <MonthView onSelectDay={setSelectedDay} />
        </TabsContent>
        <TabsContent value="week" className="flex-1">
          <WeekView onSelectDay={setSelectedDay} />
        </TabsContent>
        <TabsContent value="timeline" className="flex-1">
          <TimelineView onSelectDay={setSelectedDay} />
        </TabsContent>
      </Tabs>

      <div className="mt-auto pt-4">
        <StatsBar />
      </div>

      <DayDetail day={selectedDay} onClose={() => setSelectedDay(null)} />
      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <AchievementsDialog
        open={achievementsOpen}
        onClose={() => setAchievementsOpen(false)}
      />
      <UnlockToast />
    </div>
  );
}
