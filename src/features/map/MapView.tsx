import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { useEffect, useRef } from "react";

import type { AppData } from "@/lib/data";
import type { AccessProps, LakeProps, Selection, SpotFilter } from "@/types";
import { accessFilter, LAYER, SOURCE } from "./layers";

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

const ONTARIO_CENTER: [number, number] = [-80.5, 45.0];

export interface MapViewHandle {
  flyTo: (center: [number, number], zoom: number) => void;
}

interface MapViewProps {
  data: AppData;
  filter: SpotFilter;
  onSelect: (selection: Selection) => void;
  /** Receives controls once the map is ready, so other UI (e.g. "Near me") can move it. */
  onReady?: (handle: MapViewHandle) => void;
}

export function MapView({ data, filter, onSelect, onReady }: MapViewProps) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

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
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "bottom-left");

    map.on("load", () => {
      map.addSource(SOURCE.lakes, { type: "geojson", data: data.lakes });
      map.addSource(SOURCE.access, { type: "geojson", data: data.access, cluster: true, clusterRadius: 40, clusterMaxZoom: 9 });

      map.addLayer({ id: LAYER.lakes, type: "circle", source: SOURCE.lakes, minzoom: 7, paint: {
        "circle-radius": 5, "circle-color": "#7fb3d5", "circle-stroke-color": "#22305a", "circle-stroke-width": 1.5 } });
      map.addLayer({ id: LAYER.clusters, type: "circle", source: SOURCE.access, filter: ["has", "point_count"], paint: {
        "circle-color": "#22305a", "circle-radius": ["step", ["get", "point_count"], 16, 25, 22, 100, 28] } });
      map.addLayer({ id: LAYER.clusterCount, type: "symbol", source: SOURCE.access, filter: ["has", "point_count"],
        layout: { "text-field": "{point_count_abbreviated}", "text-size": 13 }, paint: { "text-color": "#ffffff" } });
      map.addLayer({ id: LAYER.access, type: "circle", source: SOURCE.access, filter: accessFilter("all"), paint: {
        "circle-radius": 9,
        "circle-color": ["case", ["in", "Shoreline", ["get", "kind"]], "#e0603a", "#22305a"],
        "circle-stroke-color": "#ffffff", "circle-stroke-width": 2 } });

      map.on("click", LAYER.clusters, (e) => {
        const feature = e.features?.[0];
        if (!feature || feature.properties?.cluster_id === undefined) return;
        const source = map.getSource(SOURCE.access) as mapboxgl.GeoJSONSource;
        source.getClusterExpansionZoom(feature.properties.cluster_id, (err, zoom) => {
          if (err || zoom == null) return;
          map.easeTo({ center: (feature.geometry as GeoJSON.Point).coordinates as [number, number], zoom });
        });
      });

      map.on("click", LAYER.access, (e) => {
        const feature = e.features?.[0];
        if (!feature) return;
        const coordinates = (feature.geometry as GeoJSON.Point).coordinates as [number, number];
        onSelectRef.current({ type: "access", props: feature.properties as AccessProps, coordinates });
        map.easeTo({ center: coordinates, offset: [0, -120] });
      });

      map.on("click", LAYER.lakes, (e) => {
        const feature = e.features?.[0];
        if (feature) onSelectRef.current({ type: "lake", props: feature.properties as LakeProps });
      });

      for (const layer of [LAYER.clusters, LAYER.access, LAYER.lakes]) {
        map.on("mouseenter", layer, () => (map.getCanvas().style.cursor = "pointer"));
        map.on("mouseleave", layer, () => (map.getCanvas().style.cursor = ""));
      }

      onReady?.({ flyTo: (center, zoom) => map.flyTo({ center, zoom }) });
    });

    return () => map.remove();
    // The map is created once; data is static for the lifetime of the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply the filter whenever it changes.
  useEffect(() => {
    const map = mapRef.current;
    if (map?.getLayer(LAYER.access)) map.setFilter(LAYER.access, accessFilter(filter));
    else map?.once("load", () => map.setFilter(LAYER.access, accessFilter(filter)));
  }, [filter]);

  // Mapbox's stylesheet forces its container to `position: relative`, which would override
  // Tailwind's `fixed`. So the full-screen sizing lives on a wrapper, and the map fills it.
  return (
    <div className="fixed inset-0">
      <div ref={container} className="size-full" />
    </div>
  );
}
