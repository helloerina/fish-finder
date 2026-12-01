import type { AppData } from "@/lib/data";
import { NEARBY_RADIUS_KM } from "@/lib/fish";
import { distanceKm } from "@/lib/geo";
import type { AccessCollection, AccessFeature, AccessProps, LakeFeature, SpeciesByLake, SpotFilter } from "@/types";

type LngLat = [number, number];

/** Which lakes record each fish, built once from the species file. */
export interface SearchIndex {
  fish: { name: string; lakeIds: Set<string> }[];
  lakeById: Map<string, LakeFeature>;
}

export function buildIndex(lakes: LakeFeature[], species: SpeciesByLake): SearchIndex {
  const byFish = new Map<string, Set<string>>();
  for (const [lakeId, names] of Object.entries(species)) {
    for (const name of names) {
      if (!byFish.has(name)) byFish.set(name, new Set());
      byFish.get(name)!.add(lakeId);
    }
  }
  const fish = [...byFish].map(([name, lakeIds]) => ({ name, lakeIds })).sort((a, b) => a.name.localeCompare(b.name));
  return { fish, lakeById: new Map(lakes.map((lake) => [String(lake.properties.id), lake])) };
}

export function lakesWithFish(index: SearchIndex, fishName: string): LakeFeature[] {
  const entry = index.fish.find((f) => f.name === fishName);
  if (!entry) return [];
  return [...entry.lakeIds].map((id) => index.lakeById.get(id)).filter((l): l is LakeFeature => Boolean(l));
}

function matchesFilter({ kind, parking, fee, access }: AccessProps, filter: SpotFilter): boolean {
  if (filter.kind === "shore" && !kind.includes("Shoreline")) return false;
  if (filter.kind === "boat" && kind !== "Boat Launch") return false;
  if (filter.parking && parking !== "Yes") return false;
  if (filter.free && fee !== "No") return false;
  if (filter.accessible && access !== "Yes") return false;
  return true;
}

/** How many Filters-sheet choices are switched on (for the button badge). */
export function activeFilterCount(filter: SpotFilter): number {
  return [filter.kind !== "all", filter.parking, filter.free, filter.accessible].filter(Boolean).length;
}

/** Access points that pass the shore/boat filter and, if a fish is chosen, sit near a lake that records it. */
export function filterAccess(data: AppData, filter: SpotFilter, fishLakes: LakeFeature[] | null): AccessCollection {
  const degrees = NEARBY_RADIUS_KM / 80; // generous bounding box before the exact distance check
  const features = data.access.features.filter((spot) => {
    if (!matchesFilter(spot.properties, filter)) return false;
    if (!fishLakes) return true;
    const [lng, lat] = spot.geometry.coordinates as LngLat;
    return fishLakes.some((lake) => {
      const [lakeLng, lakeLat] = lake.geometry.coordinates as LngLat;
      return (
        Math.abs(lakeLng - lng) < degrees * 1.5 &&
        Math.abs(lakeLat - lat) < degrees &&
        distanceKm([lng, lat], [lakeLng, lakeLat]) <= NEARBY_RADIUS_KM
      );
    });
  });
  return { type: "FeatureCollection", features };
}

export interface SpotDistance {
  spot: AccessFeature;
  km: number;
}

/** The closest spots to a point, nearest first. */
export function closestSpots(spots: AccessFeature[], origin: LngLat, limit = 40): SpotDistance[] {
  return spots
    .map((spot) => ({ spot, km: distanceKm(origin, spot.geometry.coordinates as LngLat) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, limit);
}

export interface NearYou {
  fish: { name: string; lakeCount: number }[];
  lakes: { lake: LakeFeature; km: number }[];
}

const NEAR_YOU_KM = 50;

/** Search suggestions based on where the visitor is (or province-wide when we don't know). */
export function nearYou(index: SearchIndex, origin: LngLat | null): NearYou {
  if (!origin) {
    const fish = index.fish.map((f) => ({ name: f.name, lakeCount: f.lakeIds.size })).sort((a, b) => b.lakeCount - a.lakeCount);
    return { fish: fish.slice(0, 3), lakes: [] };
  }
  const near = [...index.lakeById.values()]
    .map((lake) => ({ lake, km: distanceKm(origin, lake.geometry.coordinates as LngLat) }))
    .filter((item) => item.km <= NEAR_YOU_KM)
    .sort((a, b) => a.km - b.km);
  const nearIds = new Set(near.map((item) => String(item.lake.properties.id)));
  const fish = index.fish
    .map((f) => ({ name: f.name, lakeCount: [...f.lakeIds].filter((id) => nearIds.has(id)).length }))
    .filter((f) => f.lakeCount > 0)
    .sort((a, b) => b.lakeCount - a.lakeCount);
  return { fish: fish.slice(0, 3), lakes: near.slice(0, 2) };
}

export interface SearchHits {
  fish: { name: string; lakeCount: number }[];
  lakes: LakeFeature[];
}

const norm = (text: string) => text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** Fish and lakes whose names match what was typed. Names that start with it come first. */
export function searchLocal(index: SearchIndex, query: string): SearchHits {
  const q = norm(query.trim());
  if (q.length < 2) return { fish: [], lakes: [] };
  const rank = (name: string) => (norm(name).startsWith(q) ? 0 : 1);
  const hit = (name: string) => norm(name).includes(q);
  const fish = index.fish
    .filter((f) => hit(f.name))
    .sort((a, b) => rank(a.name) - rank(b.name) || b.lakeIds.size - a.lakeIds.size)
    .slice(0, 4)
    .map((f) => ({ name: f.name, lakeCount: f.lakeIds.size }));
  const lakes = [...index.lakeById.values()]
    .filter((lake) => hit(lake.properties.name))
    .sort((a, b) => rank(a.properties.name) - rank(b.properties.name) || a.properties.name.localeCompare(b.properties.name))
    .slice(0, 6);
  return { fish, lakes };
}
