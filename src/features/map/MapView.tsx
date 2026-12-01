import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { useEffect, useRef } from "react";

import type { AccessCollection, AccessProps, LakeCollection, LakeProps, Selection } from "@/types";
import { ONTARIO_CENTER } from "@/lib/geo";
import { LAYER, NOT_CLUSTER, SOURCE } from "./layers";

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

type LngLat = [number, number];

/** Lakes are hidden when zoomed far out, unless the visitor is looking at one fish's lakes. */
const LAKE_MIN_ZOOM = 7;

const routeData = (route: LngLat[] | null): GeoJSON.Feature<GeoJSON.LineString> => ({
  type: "Feature",
  properties: {},
  geometry: { type: "LineString", coordinates: route ?? [] },
});

export interface MapViewHandle {
  flyTo: (center: LngLat, zoom: number) => void;
  /** Zoom so every given point is visible. */
  fitTo: (points: LngLat[]) => void;
  getCenter: () => LngLat;
}

interface MapViewProps {
  /** Spots to draw. The parent filters; this component only displays. */
  access: AccessCollection;
  lakes: LakeCollection;
  /** Show every lake at all zoom levels (used when viewing the lakes for one fish). */
  showAllLakes: boolean;
  /** A route to draw as a line, or null for none. */
  route: LngLat[] | null;
  onSelect: (selection: Selection) => void;
  /** Called when the visitor taps empty map, so the open sheet can close. */
  onBackgroundClick: () => void;
  /** Called each time the map stops moving, with where it is looking. */
  onMoveEnd?: (view: { center: LngLat; zoom: number }) => void;
  /** Receives controls once the map is ready, so other UI can move it. */
  onReady?: (handle: MapViewHandle) => void;
}

export function MapView({ access, lakes, showAllLakes, route, onSelect, onBackgroundClick, onMoveEnd, onReady }: MapViewProps) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const latest = useRef({ access, lakes, showAllLakes, route, onSelect, onBackgroundClick, onMoveEnd });
  latest.current = { access, lakes, showAllLakes, route, onSelect, onBackgroundClick, onMoveEnd };

  // Create the map once.
  useEffect(() => {
    if (!container.current) return;
    const map = new mapboxgl.Map({
      container: container.current,
      style: "mapbox://styles/mapbox/outdoors-v12",
      center: ONTARIO_CENTER,
      zoom: 5.4,
    });
    mapRef.current = map;

    map.on("load", () => {
      const initial = latest.current;
      map.addSource(SOURCE.lakes, { type: "geojson", data: initial.lakes });
      map.addSource(SOURCE.access, { type: "geojson", data: initial.access, cluster: true, clusterRadius: 40, clusterMaxZoom: 9 });

      map.addSource(SOURCE.route, { type: "geojson", data: routeData(initial.route) });
      map.addLayer({ id: LAYER.route, type: "line", source: SOURCE.route, layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#2563eb", "line-width": 5, "line-opacity": 0.85 } });
      map.addLayer({ id: LAYER.lakes, type: "circle", source: SOURCE.lakes, minzoom: initial.showAllLakes ? 0 : LAKE_MIN_ZOOM, paint: {
        "circle-radius": 5, "circle-color": "#7fb3d5", "circle-stroke-color": "#22305a", "circle-stroke-width": 1.5 } });
      map.addLayer({ id: LAYER.clusters, type: "circle", source: SOURCE.access, filter: ["has", "point_count"], paint: {
        "circle-color": "#22305a", "circle-radius": ["step", ["get", "point_count"], 16, 25, 22, 100, 28] } });
      map.addLayer({ id: LAYER.clusterCount, type: "symbol", source: SOURCE.access, filter: ["has", "point_count"],
        layout: { "text-field": "{point_count_abbreviated}", "text-size": 13 }, paint: { "text-color": "#ffffff" } });
      map.addLayer({ id: LAYER.access, type: "circle", source: SOURCE.access, filter: NOT_CLUSTER, paint: {
        "circle-radius": 9,
        "circle-color": ["case", ["in", "Shoreline", ["get", "kind"]], "#e0603a", "#22305a"],
        "circle-stroke-color": "#ffffff", "circle-stroke-width": 2 } });

      map.on("click", LAYER.clusters, (e) => {
        const feature = e.features?.[0];
        if (!feature || feature.properties?.cluster_id === undefined) return;
        const source = map.getSource(SOURCE.access) as mapboxgl.GeoJSONSource;
        source.getClusterExpansionZoom(feature.properties.cluster_id, (err, zoom) => {
          if (err || zoom == null) return;
          map.easeTo({ center: (feature.geometry as GeoJSON.Point).coordinates as LngLat, zoom });
        });
      });

      map.on("click", LAYER.access, (e) => {
        const feature = e.features?.[0];
        if (!feature) return;
        const coordinates = (feature.geometry as GeoJSON.Point).coordinates as LngLat;
        latest.current.onSelect({ type: "access", props: feature.properties as AccessProps, coordinates });
        map.easeTo({ center: coordinates, offset: [0, -120] });
      });

      map.on("click", LAYER.lakes, (e) => {
        const feature = e.features?.[0];
        if (!feature) return;
        const coordinates = (feature.geometry as GeoJSON.Point).coordinates as LngLat;
        latest.current.onSelect({ type: "lake", props: feature.properties as LakeProps, coordinates });
      });

      map.on("click", (e) => {
        const hit = map.queryRenderedFeatures(e.point, { layers: [LAYER.clusters, LAYER.access, LAYER.lakes] });
        if (hit.length === 0) latest.current.onBackgroundClick();
      });

      for (const layer of [LAYER.clusters, LAYER.access, LAYER.lakes]) {
        map.on("mouseenter", layer, () => (map.getCanvas().style.cursor = "pointer"));
        map.on("mouseleave", layer, () => (map.getCanvas().style.cursor = ""));
      }

      const reportView = () => latest.current.onMoveEnd?.({ center: map.getCenter().toArray() as LngLat, zoom: map.getZoom() });
      map.on("moveend", reportView);
      reportView();

      onReady?.({
        // Offset so the pin sits in the map area left visible above the bottom sheet.
        flyTo: (center, zoom) => map.flyTo({ center, zoom, offset: [0, -Math.round(window.innerHeight * 0.2)] }),
        fitTo: (points) => {
          if (points.length === 0) return;
          const bounds = points.reduce((b, p) => b.extend(p), new mapboxgl.LngLatBounds(points[0], points[0]));
          map.fitBounds(bounds, { padding: { top: 170, bottom: 220, left: 40, right: 40 }, maxZoom: 11 });
        },
        getCenter: () => map.getCenter().toArray() as LngLat,
      });
    });

    return () => map.remove();
    // The map is created once; later changes arrive through the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Swap in the filtered spots. Using setData (rather than a layer filter) keeps cluster counts honest.
  useEffect(() => {
    const map = mapRef.current;
    if (!map?.getSource(SOURCE.access)) return; // the first data is added on load
    (map.getSource(SOURCE.access) as mapboxgl.GeoJSONSource).setData(access);
  }, [access]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map?.getSource(SOURCE.lakes)) return;
    (map.getSource(SOURCE.lakes) as mapboxgl.GeoJSONSource).setData(lakes);
  }, [lakes]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map?.getSource(SOURCE.route)) return;
    (map.getSource(SOURCE.route) as mapboxgl.GeoJSONSource).setData(routeData(route));
  }, [route]);

  useEffect(() => {
    const map = mapRef.current;
    if (map?.getLayer(LAYER.lakes)) map.setLayerZoomRange(LAYER.lakes, showAllLakes ? 0 : LAKE_MIN_ZOOM, 24);
  }, [showAllLakes]);

  // Mapbox's stylesheet forces its container to `position: relative`, which would override
  // Tailwind's `fixed`. So the full-screen sizing lives on a wrapper, and the map fills it.
  return (
    <div className="fixed inset-0">
      <div ref={container} className="size-full" />
    </div>
  );
}
