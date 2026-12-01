import { distanceKm } from "@/lib/geo";
import type { LakeFeature, SpeciesByLake } from "@/types";

export type EatTone = "avoid" | "rare" | "limited" | "good";

export interface EatAdvice {
  label: string;
  tone: EatTone;
}

/** Turn "meals per month" from the Fish Guide into plain language. */
export function eatAdvice(maxMealsPerMonth: number): EatAdvice {
  if (maxMealsPerMonth === 0) return { label: "Do not eat", tone: "avoid" };
  if (maxMealsPerMonth <= 2) return { label: "Eat rarely", tone: "rare" };
  if (maxMealsPerMonth <= 4) return { label: "Some limits", tone: "limited" };
  return { label: "Eat freely", tone: "good" };
}

export const NEARBY_RADIUS_KM = 10;
const MAX_NEARBY_LAKES = 3;

export interface NearbyFish {
  lakes: LakeFeature[];
  /** Species tested within range, with the most generous advice across nearby lakes. */
  fish: { name: string; maxMeals: number }[];
}

/** Find the closest tested lakes to a point and merge their species lists. */
export function findNearbyFish(
  point: [number, number],
  lakes: LakeFeature[],
  speciesByLake: SpeciesByLake,
): NearbyFish {
  const nearest = lakes
    .map((lake) => ({ lake, km: distanceKm(point, lake.geometry.coordinates as [number, number]) }))
    .filter((item) => item.km <= NEARBY_RADIUS_KM)
    .sort((a, b) => a.km - b.km)
    .slice(0, MAX_NEARBY_LAKES);

  const merged = new Map<string, number>();
  for (const { lake } of nearest) {
    for (const [name, maxMeals] of speciesByLake[lake.properties.id] ?? []) {
      merged.set(name, Math.max(merged.get(name) ?? -1, maxMeals));
    }
  }

  return {
    lakes: nearest.map((item) => item.lake),
    fish: [...merged.entries()]
      .map(([name, maxMeals]) => ({ name, maxMeals }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  };
}
