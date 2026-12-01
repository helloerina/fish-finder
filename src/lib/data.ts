import type { AccessCollection, LakeCollection, SpeciesByLake } from "@/types";

export interface AppData {
  access: AccessCollection;
  lakes: LakeCollection;
  species: SpeciesByLake;
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`);
  return res.json() as Promise<T>;
}

export async function loadData(): Promise<AppData> {
  const [access, lakes, species] = await Promise.all([
    getJson<AccessCollection>("/data/access.geojson"),
    getJson<LakeCollection>("/data/spots.geojson"),
    getJson<SpeciesByLake>("/data/species.json"),
  ]);
  return { access, lakes, species };
}
