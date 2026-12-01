import { List, LocateFixed, Map as MapIcon, Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { TabBar, type Tab } from "@/components/TabBar";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { LearnTab } from "@/features/learn/LearnTab";
import { SavedTab } from "@/features/saved/SavedTab";
import { NearbySuggestions, pickSuggestions } from "@/features/explore/NearbySuggestions";
import { SpotList } from "@/features/explore/SpotList";
import { FiltersSheet } from "@/features/map/FiltersSheet";
import { RouteCard } from "@/features/map/RouteCard";
import { MapView, type MapViewHandle } from "@/features/map/MapView";
import { SearchPanel } from "@/features/search/SearchPanel";
import { SpotDetails } from "@/features/spot/SpotDetails";
import { SpotSheet } from "@/features/spot/SpotSheet";
import { loadData, type AppData } from "@/lib/data";
import { activeFilterCount, buildIndex, closestSpots, filterAccess, lakesWithFish } from "@/lib/explore";
import type { Place } from "@/lib/geocode";
import { addRecent } from "@/lib/recent";
import { fetchRoute, type Route } from "@/lib/route";
import { useSaved } from "@/lib/saved";
import { spotIdFromUrl } from "@/lib/share";
import { NO_FILTER, type AccessProps, type LakeCollection, type LakeFeature, type Selection, type SpotFilter } from "@/types";

type LngLat = [number, number];
type View = "map" | "list";

/** Zoomed out further than this, "spots near you" means nothing, so we ask the visitor to zoom in. */
const SUGGEST_MIN_ZOOM = 8;

export default function App() {
  const [data, setData] = useState<AppData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("explore");
  const [view, setView] = useState<View>("map");
  const [filter, setFilter] = useState<SpotFilter>(NO_FILTER);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [fish, setFish] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [userLocation, setUserLocation] = useState<LngLat | null>(null);
  const [listOrigin, setListOrigin] = useState<LngLat | null>(null);
  const [route, setRoute] = useState<{ name: string; destination: LngLat; route: Route } | null>(null);
  const [routing, setRouting] = useState(false);
  const { saved, isSaved, toggleSaved, toggleLoved, remove } = useSaved();
  // The spot whose full details screen is open, if any.
  const [details, setDetails] = useState<{ props: AccessProps; coordinates: LngLat } | null>(null);
  // A spot from a shared link, opened once the data has loaded.
  const sharedSpotId = useRef(spotIdFromUrl());
  const sharedSpotAt = useRef<LngLat | null>(null);
  const map = useRef<MapViewHandle | null>(null);

  useEffect(() => {
    loadData()
      .then((loaded) => {
        setData(loaded);
        const id = sharedSpotId.current;
        const shared = id === null ? undefined : loaded.access.features.find((f) => f.properties.id === id);
        if (shared) {
          const coordinates = shared.geometry.coordinates as LngLat;
          sharedSpotAt.current = coordinates;
          setDetails({ props: shared.properties, coordinates });
        }
        if (id !== null) window.history.replaceState(null, "", window.location.pathname);
      })
      .catch((e: Error) => setError(e.message));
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

  // Suggested spots follow the map. They are measured from the middle of the screen and only update when the
  // map stops moving, and not while a spot is open (tapping a card moves the map, which would reshuffle them).
  const [mapView, setMapView] = useState<{ center: LngLat; zoom: number } | null>(null);
  const [suggestView, setSuggestView] = useState<{ center: LngLat; zoom: number } | null>(null);
  useEffect(() => {
    if (!selection && mapView) setSuggestView(mapView);
  }, [mapView, selection]);
  const zoomedOut = suggestView !== null && suggestView.zoom < SUGGEST_MIN_ZOOM;
  const suggestions = useMemo(
    () =>
      data && access && suggestView && !zoomedOut
        ? pickSuggestions(closestSpots(access.features, suggestView.center, 60), data)
        : [],
    [data, access, suggestView, zoomedOut],
  );

  // If the visitor already allowed location before, use it quietly. We never ask on load.
  useEffect(() => {
    navigator.permissions
      ?.query({ name: "geolocation" })
      .then((status) => {
        if (status.state === "granted") {
          navigator.geolocation.getCurrentPosition((pos) => setUserLocation([pos.coords.longitude, pos.coords.latitude]));
        }
      })
      .catch(() => {});
  }, []);

  const locateMe = () => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => {
        const here: LngLat = [pos.coords.longitude, pos.coords.latitude];
        setUserLocation(here);
        setSearching(false);
        showMap();
        map.current?.flyTo(here, 10);
      },
      () => alert("Couldn't get your location. You can still pan and zoom the map."),
    );
  };

  const getDirections = (name: string, destination: LngLat) => {
    const start = (from: LngLat) => {
      fetchRoute(from, destination)
        .then((found) => {
          setRoute({ name, destination, route: found });
          setSelection(null);
          setDetails(null);
          setTab("explore");
          setView("map");
          map.current?.fitTo(found.coordinates);
        })
        .catch(() => alert("Couldn't find a driving route to this spot."))
        .finally(() => setRouting(false));
    };
    setRouting(true);
    if (userLocation) return start(userLocation);
    if (!navigator.geolocation) {
      setRouting(false);
      return alert("Your device can't share its location, so we can't draw a route.");
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const here: LngLat = [pos.coords.longitude, pos.coords.latitude];
        setUserLocation(here);
        start(here);
      },
      () => {
        setRouting(false);
        alert("We need your location to draw a route. Allow location access and try again.");
      },
    );
  };

  const openDetails = (props: AccessProps, coordinates: LngLat) => {
    setSelection(null);
    setDetails({ props, coordinates });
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
    setSelection({ type: "lake", props: lake.properties, coordinates: lake.geometry.coordinates as LngLat });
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
        <MapView onMoveEnd={setMapView} access={access} lakes={lakes} showAllLakes={fish !== null} route={route?.route.coordinates ?? null} onSelect={setSelection} onBackgroundClick={() => setSelection(null)} onReady={(handle) => {
          map.current = handle;
          // Land on the shared spot once the visitor goes Back from its details.
          if (sharedSpotAt.current) handle.flyTo(sharedSpotAt.current, 12);
        }} />
      </div>

      {isExplore && (
        <>
          <header
            className={`fixed inset-x-0 top-0 z-10 flex flex-col gap-2 px-3 pb-2 pt-[calc(env(safe-area-inset-top)+0.625rem)] ${view === "list" ? "bg-background" : "pointer-events-none"}`}
          >
            <div className="pointer-events-auto flex gap-2">
              <button
                type="button"
                onClick={() => { setSelection(null); setSearching(true); }}
                className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-md border bg-background px-3 text-left text-sm text-muted-foreground shadow-xs"
              >
                <Search className="size-4 shrink-0" aria-hidden /> <span className="truncate">Search a fish, lake or town</span>
              </button>
              <Button variant="outline" size="icon" className="size-11 bg-background" onClick={locateMe} aria-label="Use my current location">
                <LocateFixed />
              </Button>
            </div>
            <div className="pointer-events-auto flex items-center justify-between gap-2">
              <Button variant="outline" size="lg" className="bg-background" onClick={() => setFiltersOpen(true)}>
                <SlidersHorizontal /> Filters
                {activeFilterCount(filter) > 0 && (
                  <span className="flex size-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                    {activeFilterCount(filter)}
                  </span>
                )}
              </Button>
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
              data={data}
              fromLabel={userLocation ? "you" : "the middle of the map"}
              onOpen={openDetails}
            />
          )}

          {view === "map" && !selection && !route && fish === null && !details && !searching && !filtersOpen && (
            <NearbySuggestions
              suggestions={suggestions}
              from={userLocation}
              zoomedOut={zoomedOut}
              onOpen={(props, coordinates) => {
                setSelection({ type: "access", props, coordinates });
                map.current?.flyTo(coordinates, 12);
              }}
            />
          )}

          <SpotSheet selection={selection} data={data} onSelect={setSelection} onDirections={getDirections} routing={routing} isSaved={isSaved} onToggleSave={toggleSaved} onClose={() => setSelection(null)} />
          {route && view === "map" && (
            <RouteCard name={route.name} destination={route.destination} route={route.route} onClose={() => setRoute(null)} />
          )}
          <FiltersSheet
            open={filtersOpen}
            value={filter}
            resultCount={access.features.length}
            onChange={(next) => { setFilter(next); setSelection(null); }}
            onClose={() => setFiltersOpen(false)}
          />
        </>
      )}

      {tab === "saved" && (
        <SavedTab
          saved={saved}
          onOpen={(spot) => openDetails(spot.props, spot.coordinates)}
          onLove={(spot) => toggleLoved(spot.props, spot.coordinates)}
          onDelete={(spot) => remove(spot.props.id)}
          onExplore={() => setTab("explore")}
        />
      )}

      {tab === "learn" && <LearnTab onFindSpot={() => setTab("explore")} />}

      {details && (
        <SpotDetails
          spot={details}
          data={data}
          saved={isSaved(details.props.id)}
          routing={routing}
          onToggleSave={() => toggleSaved(details.props, details.coordinates)}
          onDirections={() => getDirections(details.props.name, details.coordinates)}
          onBack={() => setDetails(null)}
        />
      )}

      <TabBar value={tab} onChange={(next) => { setDetails(null); setSelection(null); setTab(next); }} />

      {searching && (
        <SearchPanel
          index={index}
          origin={userLocation}
          onClose={() => setSearching(false)}
          onLocate={locateMe}
          onPickFish={pickFish}
          onPickLake={pickLake}
          onPickPlace={pickPlace}
        />
      )}
    </>
  );
}
