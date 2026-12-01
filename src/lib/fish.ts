import { distanceKm } from "@/lib/geo";
import type { LakeFeature, SpeciesByLake } from "@/types";

export const NEARBY_RADIUS_KM = 10;
const MAX_NEARBY_LAKES = 3;

export interface NearbyFish {
  /** The closest sampled lakes, nearest first. */
  lakes: LakeFeature[];
  /** Species recorded at those lakes, A–Z, without duplicates. */
  fish: string[];
}

/** Find the closest sampled lakes to a point and merge their species lists. */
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

  const species = new Set<string>();
  for (const { lake } of nearest) {
    for (const name of speciesByLake[lake.properties.id] ?? []) species.add(name);
  }

  return { lakes: nearest.map((item) => item.lake), fish: [...species].sort((a, b) => a.localeCompare(b)) };
}
