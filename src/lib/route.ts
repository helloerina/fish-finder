type LngLat = [number, number];

export interface Route {
  coordinates: LngLat[];
  km: number;
  minutes: number;
}

const TOKEN = import.meta.env.VITE_MAPBOX_TOKEN as string;

/** Driving route between two points from the Mapbox Directions service. */
export async function fetchRoute(from: LngLat, to: LngLat): Promise<Route> {
  const url =
    `https://api.mapbox.com/directions/v5/mapbox/driving/${from.join(",")};${to.join(",")}` +
    `?geometries=geojson&overview=full&access_token=${TOKEN}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Route lookup failed (${res.status})`);
  const json = (await res.json()) as { routes: { geometry: { coordinates: LngLat[] }; distance: number; duration: number }[] };
  const best = json.routes[0];
  if (!best) throw new Error("No driving route found");
  return { coordinates: best.geometry.coordinates, km: best.distance / 1000, minutes: best.duration / 60 };
}

export function formatDuration(minutes: number): string {
  const total = Math.round(minutes);
  if (total < 60) return `${total} min`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}
