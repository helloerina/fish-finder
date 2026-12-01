import type { ExpressionSpecification } from "mapbox-gl";

export const SOURCE = { access: "access", lakes: "lakes", route: "route" } as const;
export const LAYER = {
  lakes: "lakes",
  clusters: "access-clusters",
  clusterCount: "access-cluster-count",
  access: "access-points",
  route: "route-line",
} as const;

/** Matches single spots only (clusters carry a point_count). */
export const NOT_CLUSTER: ExpressionSpecification = ["!", ["has", "point_count"]];
