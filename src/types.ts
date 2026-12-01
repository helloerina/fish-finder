import type { Feature, FeatureCollection, Point } from "geojson";

export type AccessKind = "Boat Launch" | "Shoreline Access" | "Enhanced Shoreline Access";
export type Flag = "Yes" | "No" | "Unknown";

export interface AccessProps {
  id: number;
  name: string;
  kind: AccessKind;
  parking: Flag;
  access: Flag;
  fee: Flag;
}

export interface LakeProps {
  id: number;
  name: string;
  desc: string;
}

export type AccessFeature = Feature<Point, AccessProps>;
export type LakeFeature = Feature<Point, LakeProps>;
export type AccessCollection = FeatureCollection<Point, AccessProps>;
export type LakeCollection = FeatureCollection<Point, LakeProps>;

/** Species names recorded at each tested lake, keyed by lake id. */
export type SpeciesByLake = Record<string, string[]>;

export type SpotFilter = "all" | "shore" | "boat";

export type Selection =
  | { type: "access"; props: AccessProps; coordinates: [number, number] }
  | { type: "lake"; props: LakeProps };
