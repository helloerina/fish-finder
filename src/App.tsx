import { MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { FilterBar } from "@/features/map/FilterBar";
import { MapView, type MapViewHandle } from "@/features/map/MapView";
import { SpotSheet } from "@/features/spot/SpotSheet";
import { loadData, type AppData } from "@/lib/data";
import type { Selection, SpotFilter } from "@/types";

export default function App() {
  const [data, setData] = useState<AppData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<SpotFilter>("all");
  const [selection, setSelection] = useState<Selection | null>(null);
  const map = useRef<MapViewHandle | null>(null);

  useEffect(() => {
    loadData().then(setData).catch((e: Error) => setError(e.message));
  }, []);

  const locateMe = () => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => map.current?.flyTo([pos.coords.longitude, pos.coords.latitude], 10),
      () => alert("Couldn't get your location. You can still pan and zoom the map."),
    );
  };

  if (error) return <p className="p-6">Something went wrong loading the map data: {error}</p>;
  if (!data) return <p className="p-6 text-muted-foreground">Loading the map…</p>;

  return (
    <>
      <MapView data={data} filter={filter} onSelect={setSelection} onReady={(handle) => (map.current = handle)} />

      <header className="pointer-events-none fixed inset-x-0 top-0 z-10 flex flex-col gap-2 bg-gradient-to-b from-background from-80% to-transparent px-3 pb-3 pt-[calc(env(safe-area-inset-top)+0.625rem)]">
        <h1 className="text-2xl font-bold text-primary">Fish Finder</h1>
        <div className="pointer-events-auto">
          <FilterBar
            value={filter}
            onChange={(next) => {
              setFilter(next);
              setSelection(null);
            }}
          />
        </div>
      </header>

      <Button
        variant="accent"
        size="lg"
        onClick={locateMe}
        className="fixed bottom-[calc(env(safe-area-inset-bottom)+1rem)] right-3 z-10 shadow-[0_3px_0_var(--primary)]"
      >
        <MapPin /> Near me
      </Button>

      <SpotSheet selection={selection} data={data} onClose={() => setSelection(null)} />
    </>
  );
}
