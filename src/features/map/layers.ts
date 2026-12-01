import type { ExpressionSpecification } from "mapbox-gl";
import type { SpotFilter } from "@/types";

export const SOURCE = { access: "access", lakes: "lakes" } as const;
export const LAYER = {
  lakes: "lakes",
  clusters: "access-clusters",
  clusterCount: "access-cluster-count",
  access: "access-points",
} as const;

const NOT_CLUSTER: ExpressionSpecification = ["!", ["has", "point_count"]];
const IS_SHORE: ExpressionSpecification = ["in", "Shoreline", ["get", "kind"]];
const IS_BOAT: ExpressionSpecification = ["==", ["get", "kind"], "Boat Launch"];

/** Map filter expression for a given on-screen filter choice. */
export function accessFilter(filter: SpotFilter): ExpressionSpecification {
  if (filter === "shore") return ["all", NOT_CLUSTER, IS_SHORE];
  if (filter === "boat") return ["all", NOT_CLUSTER, IS_BOAT];
  return NOT_CLUSTER;
}
