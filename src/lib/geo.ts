/** Distance in kilometres between two [lng, lat] points (haversine formula). */
export function distanceKm(a: [number, number], b: [number, number]): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b[1] - a[1]) * rad) / 2) ** 2 +
    Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(((b[0] - a[0]) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** Roughly the middle of the fishing country, used until we know where the visitor is. */
export const ONTARIO_CENTER: [number, number] = [-80.5, 45.0];
