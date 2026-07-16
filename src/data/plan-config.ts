import type { MealWeekId, MealWeekPlan, Recipe } from "@/types";

/**
 * The static training window. The plan starts on the Monday of trek-minus-5
 * weeks and runs through trek day itself.
 */
export const PLAN_START = "2026-07-13"; // Monday, 5 weeks out — anchors week numbering
export const TREK_DATE = "2026-08-15"; // Hamta Pass departure

/**
 * First trackable day. The plan was set up on the evening of 14 July, so
 * tracking begins the next morning — days before this don't exist in the
 * calendar and can't be ticked.
 */
export const TRACKING_START = "2026-07-15";

/** Quick recipes keyed by dish name — attached to meal-prep tasks. */
export const RECIPES: Record<string, Recipe> = {
  Rice: {
    name: "Rice",
    ingredients: ["Rice · 3 cups"],
    steps: [
      "Rinse rice until water runs clear",
      "Cook with 1:2 rice-to-water",
      "Portion into 3 lunch boxes and refrigerate",
    ],
  },
  "Cherupayar Curry": {
    name: "Cherupayar Curry",
    ingredients: [
      "Cherupayar (green gram) · 1 cup",
      "Onion · 1, Green chilli · 2",
      "Garlic · 3 cloves, Turmeric · ½ tsp",
      "Grated coconut · ½ cup",
      "Curry leaves, coconut oil, salt",
    ],
    steps: [
      "Pressure cook cherupayar 4 whistles with turmeric",
      "Sauté onion, chilli and garlic in coconut oil",
      "Add cooked gram, simmer 5 min",
      "Finish with crushed coconut and curry leaves",
    ],
  },
  "Dry Chana Masala": {
    name: "Dry Chana Masala",
    ingredients: [
      "Chana (soaked overnight) · 1 cup",
      "Onion · 2, Tomato · 1",
      "Ginger-garlic paste · 1 tbsp",
      "Chilli powder, garam masala",
      "Curry leaves, oil, salt",
    ],
    steps: [
      "Pressure cook soaked chana 5 whistles",
      "Sauté onion golden, add ginger-garlic and tomato",
      "Add spice powders, then chana; toss dry",
      "Finish with curry leaves",
    ],
  },
  "Kerala Chicken Curry": {
    name: "Kerala Chicken Curry",
    ingredients: [
      "Chicken · 750 g",
      "Onion · 3, Tomato · 2",
      "Ginger-garlic paste · 1½ tbsp",
      "Chilli, coriander & garam masala",
      "Coconut milk · 1 cup",
      "Curry leaves, coconut oil",
    ],
    steps: [
      "Sauté onions golden in coconut oil",
      "Add ginger-garlic, spices, then tomato",
      "Add chicken, cover and simmer 20 min",
      "Pour coconut milk, finish with curry leaves",
    ],
  },
  "Egg Podimas": {
    name: "Egg Podimas",
    ingredients: [
      "Eggs · 6",
      "Onion · 1, Green chilli · 2",
      "Ginger · 1 inch, Turmeric · ¼ tsp",
      "Curry leaves, coconut oil",
    ],
    steps: [
      "Hard-boil and grate the eggs",
      "Sauté onion, chilli and ginger",
      "Add turmeric, toss in grated egg",
      "Finish with curry leaves",
    ],
  },
  "Kerala Egg Curry": {
    name: "Kerala Egg Curry",
    ingredients: [
      "Eggs · 6",
      "Onion · 2, Tomato · 1",
      "Ginger-garlic paste · 1 tbsp",
      "Chilli, coriander & garam masala",
      "Coconut milk · 1 cup",
      "Curry leaves, coconut oil",
    ],
    steps: [
      "Hard-boil eggs, halve them",
      "Make masala: onion → ginger-garlic → spices → tomato",
      "Add coconut milk, simmer 5 min",
      "Slide eggs into the gravy, finish with curry leaves",
    ],
  },
  "Egg Bhurji": {
    name: "Egg Bhurji",
    ingredients: [
      "Eggs · 6",
      "Onion · 1, Tomato · 1, Green chilli · 2",
      "Turmeric · ¼ tsp, black pepper",
    ],
    steps: [
      "Sauté onion and chilli, add tomato",
      "Add turmeric, crack in eggs",
      "Scramble on high till just set, season with pepper",
    ],
  },
  "Chicken Ularthiyathu": {
    name: "Chicken Ularthiyathu",
    ingredients: [
      "Chicken · 750 g",
      "Shallots · 15, Coconut slices · ¼ cup",
      "Black pepper (crushed) · 2 tsp",
      "Ginger-garlic paste · 1½ tbsp",
      "Garam masala, curry leaves, coconut oil",
    ],
    steps: [
      "Marinate chicken with pepper, ginger-garlic and salt (15 min)",
      "Sauté shallots and coconut slices in coconut oil",
      "Add chicken, cover and cook 15 min",
      "Open-roast with extra pepper and curry leaves till dark and dry",
    ],
  },
  "Egg Roast": {
    name: "Egg Roast",
    ingredients: [
      "Eggs · 6",
      "Onion · 3, Tomato · 1",
      "Chilli powder · 1 tsp, garam masala",
      "Curry leaves, coconut oil",
    ],
    steps: [
      "Hard-boil eggs",
      "Caramelise sliced onions slowly (10 min)",
      "Add spices and tomato, cook to a thick masala",
      "Coat eggs in the masala, finish with curry leaves",
    ],
  },
};

export const MEAL_WEEKS: Record<MealWeekId, MealWeekPlan> = {
  A: {
    id: "A",
    label: "Vegetarian + Eggs",
    emoji: "🌱",
    mondayPrep: ["Cherupayar Curry", "Rice"],
    wednesdayPrep: ["Dry Chana Masala"],
    lunches: {
      tuesday: "Dal + Rice",
      wednesday: "Dal + Rice + Eggs",
      thursday: "Chana + Rice",
      friday: "Chana Egg Fried Rice",
    },
    buyList: [
      "Cherupayar (green gram) · 250 g",
      "Chana · 250 g",
      "Toor dal · 250 g",
      "Eggs · 1 dozen",
      "Onions, tomatoes, green chillies",
      "Grated coconut, curry leaves",
      "Rice (check stock)",
    ],
  },
  B: {
    id: "B",
    label: "Chicken Week",
    emoji: "🍗",
    mondayPrep: ["Kerala Chicken Curry", "Rice"],
    wednesdayPrep: ["Egg Podimas"],
    lunches: {
      tuesday: "Chicken + Rice",
      wednesday: "Chicken + Rice",
      thursday: "Egg Podimas Rice",
      friday: "Egg Fried Rice",
    },
    buyList: [
      "Chicken · 750 g – 1 kg",
      "Eggs · 1 dozen",
      "Coconut milk · 1 pack",
      "Onions, tomatoes, ginger, garlic",
      "Curry leaves",
      "Rice (check stock)",
    ],
  },
  C: {
    id: "C",
    label: "Egg Week",
    emoji: "🥚",
    mondayPrep: ["Kerala Egg Curry", "Rice"],
    wednesdayPrep: ["Egg Bhurji"],
    lunches: {
      tuesday: "Egg Curry + Rice",
      wednesday: "Egg Curry + Rice",
      thursday: "Egg Bhurji Rice",
      friday: "Masala Omelette + Rice",
    },
    buyList: [
      "Eggs · 2 dozen",
      "Coconut milk · 1 pack",
      "Onions · 1 kg, tomatoes",
      "Green chillies, ginger, garlic",
      "Curry leaves",
      "Rice (check stock)",
    ],
  },
  D: {
    id: "D",
    label: "Pepper Chicken Week",
    emoji: "🌶️",
    mondayPrep: ["Chicken Ularthiyathu", "Rice"],
    wednesdayPrep: ["Egg Roast"],
    lunches: {
      tuesday: "Chicken Ularthiyathu + Rice",
      wednesday: "Chicken Ularthiyathu + Rice",
      thursday: "Egg Roast + Rice",
      friday: "Chicken Egg Fried Rice",
    },
    buyList: [
      "Chicken · 750 g – 1 kg",
      "Eggs · 1 dozen",
      "Shallots · 500 g",
      "Black pepper, coconut slices",
      "Onions, tomatoes, curry leaves",
      "Rice (check stock)",
    ],
  },
};

interface WeekRun {
  label: string;
  km: number;
  timed: boolean;
  qualifying: boolean;
}

/** Thursday running-day progression, by 1-based week number. */
export const THURSDAY_RUNS: Record<number, WeekRun> = {
  1: { label: "3km Run", km: 3, timed: false, qualifying: false },
  2: { label: "4km Run", km: 4, timed: false, qualifying: false },
  3: { label: "5km Run", km: 5, timed: false, qualifying: false },
  4: { label: "5km Timed Run", km: 5, timed: true, qualifying: true },
  5: { label: "5km Timed Run", km: 5, timed: true, qualifying: true },
};

/** Saturday long-effort progression, by 1-based week number. */
export const SATURDAY_EFFORTS: Record<
  number,
  WeekRun & { type: "run" | "walk" }
> = {
  1: { label: "5km Walk", km: 5, timed: false, qualifying: false, type: "walk" },
  2: { label: "5km Run/Walk", km: 5, timed: false, qualifying: false, type: "run" },
  3: { label: "Timed 5km", km: 5, timed: true, qualifying: true, type: "run" },
  4: { label: "Timed 5km", km: 5, timed: true, qualifying: true, type: "run" },
  5: { label: "Proof Run", km: 5, timed: true, qualifying: true, type: "run" },
};

/** Display themes for the timeline view. */
export const WEEK_THEMES: Record<number, string> = {
  1: "Base",
  2: "Build",
  3: "Distance",
  4: "Time Trial",
  5: "Trek Week",
};
