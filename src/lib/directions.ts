/** A Google Maps link with turn-by-turn directions to a spot. */
export function directionsUrl([lng, lat]: [number, number]): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}
