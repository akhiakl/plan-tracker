import type { WeightSettings } from "@/types";

/** Static user profile — becomes account data once a backend exists. */
export const PROFILE = {
  heightCm: 164,
  office: {
    parking: "B2",
    floor: "5th Floor",
  },
  goals: {
    qualifyingRuns: 3,
    fiveKmTargetMinutes: 35,
  },
} as const;

export const DEFAULT_WEIGHT: WeightSettings = {
  currentKg: 74,
  targetKg: 71,
};
