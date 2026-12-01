import type { SpotFilter } from "@/types";

export type Goal = "relax" | "together" | "catch" | "learn";
export type Experience = "new" | "some" | "comfortable";
export type Mode = "shore" | "boat" | "unsure";

/** What a visitor told us during onboarding. Stored only on their own device. */
export interface Profile {
  goal: Goal;
  experience: Experience;
  mode: Mode;
}

const KEY = "fish-finder:profile:v1";

export function loadProfile(): Profile | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Profile) : null;
  } catch {
    return null;
  }
}

export function saveProfile(profile: Profile): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    // Storage can be blocked (private mode); the app still works for this visit.
  }
}

/** The map filter a visitor starts with, based on how they plan to fish. */
export function startingFilter(mode: Mode): SpotFilter {
  return mode === "shore" ? "shore" : mode === "boat" ? "boat" : "all";
}
