import { List, Map as MapIcon, MapPin, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { TabBar, type Tab } from "@/components/TabBar";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SpotList } from "@/features/explore/SpotList";
import { FilterBar } from "@/features/map/FilterBar";
import { MapView, type MapViewHandle } from "@/features/map/MapView";
import { SearchPanel } from "@/features/search/SearchPanel";
import { SpotSheet } from "@/features/spot/SpotSheet";
import { loadData, type AppData } from "@/lib/data";
import { buildIndex, closestSpots, filterAccess, lakesWithFish } from "@/lib/explore";
import type { Place } from "@/lib/geocode";
import { addRecent } from "@/lib/recent";
import type { LakeCollection, LakeFeature, Selection, SpotFilter } from "@/types";

type LngLat = [number, number];
type View = "map" | "list";

const COMING_NEXT: Record<Exclude<Tab, "explore">, string> = {
  saved: "Your saved spots will show up here.",
  learn: "Guides and checklists for getting started are coming soon.",
};

export default function App() {
  const [data, setData] = useState<AppData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("explore");
  const [view, setView] = useState<View>("map");
  const [filter, setFilter] = useState<SpotFilter>("all");
  const [fish, setFish] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [userLocation, setUserLocation] = useState<LngLat | null>(null);
  const [listOrigin, setListOrigin] = useState<LngLat | null>(null);
  const map = useRef<MapViewHandle | null>(null);

  useEffect(() => {
    loadData().then(setData).catch((e: Error) => setError(e.message));
  }, []);

  const index = useMemo(() => (data ? buildIndex(data.lakes.features, data.species) : null), [data]);
  const fishLakes = useMemo(() => (index && fish ? lakesWithFish(index, fish) : null), [index, fish]);
  const access = useMemo(() => (data ? filterAccess(data, filter, fishLakes) : null), [data, filter, fishLakes]);
  const lakes = useMemo<LakeCollection | null>(
    () => (data ? (fishLakes ? { type: "FeatureCollection", features: fishLakes } : data.lakes) : null),
    [data, fishLakes],
  );
  const listOriginOrUser = userLocation ?? listOrigin;
  const listSpots = useMemo(
    () => (access && listOriginOrUser ? closestSpots(access.features, listOriginOrUser) : []),
    [access, listOriginOrUser],
  );

  const locateMe = () => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => {
        const here: LngLat = [pos.coords.longitude, pos.coords.latitude];
        setUserLocation(here);
        map.current?.flyTo(here, 10);
      },
      () => alert("Couldn't get your location. You can still pan and zoom the map."),
    );
  };

  const showMap = () => {
    setView("map");
    setSelection(null);
  };

  const pickFish = (name: string) => {
    addRecent({ kind: "fish", label: name });
    setFish(name);
    setSearching(false);
    showMap();
    if (index) {
      map.current?.fitTo(lakesWithFish(index, name).map((l) => l.geometry.coordinates as LngLat));
    }
  };

  const pickLake = (lake: LakeFeature) => {
    addRecent({ kind: "lake", label: lake.properties.name, lakeId: String(lake.properties.id) });
    setFish(null);
    setSearching(false);
    showMap();
    map.current?.flyTo(lake.geometry.coordinates as LngLat, 12);
    setSelection({ type: "lake", props: lake.properties });
  };

  const pickPlace = (place: Place) => {
    addRecent({ kind: "place", label: place.name, center: place.center });
    setSearching(false);
    showMap();
    map.current?.flyTo(place.center, 10);
  };

  const changeView = (next: View) => {
    if (next === "list") {
      setListOrigin(map.current?.getCenter() ?? null);
      setSelection(null);
    }
    setView(next);
  };

  if (error) return <p className="p-6">Something went wrong loading the map data: {error}</p>;
  if (!data || !index || !access || !lakes) return <p className="p-6 text-muted-foreground">Loading the map…</p>;

  const isExplore = tab === "explore";

  return (
    <>
      {/* Kept mounted behind the other tabs so the map keeps its position. */}
      <div className={isExplore ? undefined : "invisible"}>
        <MapView access={access} lakes={lakes} showAllLakes={fish !== null} onSelect={setSelection} onReady={(handle) => (map.current = handle)} />
      </div>

      {isExplore && (
        <>
          <header
            className={`fixed inset-x-0 top-0 z-10 flex flex-col gap-2 px-3 pb-2 pt-[calc(env(safe-area-inset-top)+0.625rem)] ${view === "list" ? "bg-background" : "pointer-events-none"}`}
          >
            <button
              type="button"
              onClick={() => setSearching(true)}
              className="pointer-events-auto flex h-11 w-full items-center gap-2 rounded-md border bg-background px-3 text-left text-sm text-muted-foreground shadow-xs"
            >
              <Search className="size-4" aria-hidden /> Search a fish, lake or town
            </button>
            <div className="pointer-events-auto flex items-center justify-between gap-2">
              <FilterBar value={filter} onChange={(next) => { setFilter(next); setSelection(null); }} />
              <ToggleGroup
                type="single"
                variant="outline"
                value={view}
                onValueChange={(next) => next && changeView(next as View)}
                aria-label="Map or list"
              >
                <ToggleGroupItem value="map" aria-label="Map" className="min-h-11 bg-background data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"><MapIcon /></ToggleGroupItem>
                <ToggleGroupItem value="list" aria-label="List" className="min-h-11 bg-background data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"><List /></ToggleGroupItem>
              </ToggleGroup>
            </div>
            {fish && (
              <Button variant="secondary" size="sm" className="pointer-events-auto w-fit shadow-xs" onClick={() => setFish(null)}>
                {fish} · {fishLakes?.length ?? 0} lakes <X aria-label="Clear fish" />
              </Button>
            )}
          </header>

          {view === "list" && (
            <SpotList
              spots={listSpots}
              fromLabel={userLocation ? "you" : "the middle of the map"}
              onSelect={(s) => { setSelection(s); }}
            />
          )}

          {view === "map" && (
            <Button
              size="lg"
              onClick={locateMe}
              className="fixed bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] right-3 z-10 shadow-md"
            >
              <MapPin /> Near me
            </Button>
          )}

          <SpotSheet selection={selection} data={data} onClose={() => setSelection(null)} />
        </>
      )}

      {!isExplore && (
        <main className="fixed inset-0 z-10 flex items-center justify-center bg-background p-6 pb-20 text-center text-muted-foreground">
          {COMING_NEXT[tab]}
        </main>
      )}

      <TabBar value={tab} onChange={setTab} />

      {searching && (
        <SearchPanel
          index={index}
          origin={userLocation}
          onClose={() => setSearching(false)}
          onPickFish={pickFish}
          onPickLake={pickLake}
          onPickPlace={pickPlace}
        />
      )}
    </>
  );
}
