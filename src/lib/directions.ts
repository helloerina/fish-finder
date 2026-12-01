/** A link that opens the phone's maps app with directions to a spot (Apple Maps on iOS, Google Maps elsewhere). */
export function directionsUrl([lng, lat]: [number, number]): string {
  const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return isApple
    ? `https://maps.apple.com/?daddr=${lat},${lng}&dirflg=d`
    : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}
