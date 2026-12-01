import { useEffect, useState } from "react";

export interface Place {
  name: string;
  detail: string;
  center: [number, number];
}

const TOKEN = import.meta.env.VITE_MAPBOX_TOKEN as string;
// Rough box around Ontario so results stay relevant.
const ONTARIO_BBOX = "-95.2,41.6,-74.3,56.9";

/** Town and region names from Mapbox's geocoder, looked up after a short pause in typing. */
export function usePlaces(query: string): Place[] {
  const [places, setPlaces] = useState<Place[]>([]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 3) {
      setPlaces([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      const url =
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(q)}.json` +
        `?access_token=${TOKEN}&country=ca&bbox=${ONTARIO_BBOX}&types=place,locality,district&limit=3`;
      fetch(url, { signal: controller.signal })
        .then((res) => (res.ok ? res.json() : { features: [] }))
        .then((json: { features: { text: string; place_name: string; center: [number, number] }[] }) =>
          setPlaces(json.features.map((f) => ({ name: f.text, detail: f.place_name.replace(`${f.text}, `, ""), center: f.center }))),
        )
        .catch(() => setPlaces([]));
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return places;
}
