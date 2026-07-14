# 🏔️ Hamta Pass Prep

A calendar-first trek preparation tracker for Hamta Pass. Open the app, check
today, tap what you did, close the app — under 10 seconds.

Think **GitHub Contributions × Apple Reminders × Habit Tracker**, as a
beautiful trekking calendar. Every completed task makes the month greener.

## Features

- **Month view** (primary) — every day is a rich cell: task icons, completion
  %, and a status color that turns greener as you complete tasks. Trek day
  glows gold.
- **Week view** — the current week as large tappable rows with progress bars.
- **Timeline view** — the 5-week road to the trek as contribution-style
  strips, one segment per day.
- **Day details** — tap any date: a right-side drawer on desktop, a bottom
  sheet on mobile. Big tappable task rows, instant save, no Save button.
- **Static training plan** through 15 August: stairs (B2 → 5th floor), a
  running progression (3km → 4km → 5km → timed 5km), walks, water/protein
  goals, and an alternating A/B meal-prep plan.
- **Streaks, stats & achievements** — current streak, completion %, qualifying
  runs (0/3), stair sessions (week/month/total), weight-to-goal, days to trek.
  12 achievements unlock automatically with a celebration toast.
- **Offline-first** — everything persists to LocalStorage. No backend, no
  auth, no forms, no notes.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript strict · Tailwind CSS v4 ·
shadcn/ui-style components (Radix primitives) · date-fns v4 · Lucide ·
Vitest.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
npm run test       # vitest unit tests (plan, progress, achievements)
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
npm run build      # production build
```

## Architecture

Feature-based layout, ready to grow into a backed product:

```
src/
  app/               # Next.js App Router entry (layout, page, theme)
  components/ui/     # shadcn-style primitives (button, sheet, dialog, tabs…)
  features/
    calendar/        # month/week/timeline views, day cells, day detail sheet
    dashboard/       # header, stats bar, settings, app state provider
    achievements/    # achievements gallery + unlock toast
  lib/               # pure domain logic: plan generation, progress, streaks
  types/             # shared domain types
  data/              # static config: profile, plan window, meal plans
  repositories/      # repository pattern — LocalStorage today, API tomorrow
```

The repository layer (`CalendarRepository`, `MealRepository`,
`ProgressRepository`) is async-interfaced; swap the LocalStorage
implementations in `src/repositories/index.ts` for HTTP-backed ones without
touching any feature code.

All tracking logic (calendar generation, completion %, streaks, qualifying
runs, stair counting, achievement unlocking) lives in pure functions under
`src/lib/` and is covered by tests in `src/lib/__tests__/`.
