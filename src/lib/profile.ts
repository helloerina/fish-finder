export type Experience = "new" | "some" | "comfortable";

const KEY = "fish-finder:experience:v1";

/** Skill level chosen on the Learn tab. Stored only on the visitor's own device. */
export function loadExperience(): Experience | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw === "new" || raw === "some" || raw === "comfortable" ? raw : null;
  } catch {
    return null;
  }
}

export function saveExperience(experience: Experience): void {
  try {
    localStorage.setItem(KEY, experience);
  } catch {
    // Storage can be blocked (private mode); the app still works for this visit.
  }
}
