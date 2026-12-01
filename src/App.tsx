import { MapPin, SlidersHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { FilterBar } from "@/features/map/FilterBar";
import { MapView, type MapViewHandle } from "@/features/map/MapView";
import { Onboarding } from "@/features/onboarding/Onboarding";
import { SpotSheet } from "@/features/spot/SpotSheet";
import { loadData, type AppData } from "@/lib/data";
import { loadProfile, saveProfile, startingFilter, type Profile } from "@/lib/profile";
import type { Selection, SpotFilter } from "@/types";

export default function App() {
  const [data, setData] = useState<AppData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(() => loadProfile());
  // First-time visitors start in onboarding; it can be skipped or reopened later.
  const [onboarding, setOnboarding] = useState(() => loadProfile() === null);
  const [filter, setFilter] = useState<SpotFilter>(() => {
    const saved = loadProfile();
    return saved ? startingFilter(saved.mode) : "all";
  });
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

  const completeOnboarding = (answers: Profile) => {
    saveProfile(answers);
    setProfile(answers);
    setFilter(startingFilter(answers.mode));
    setSelection(null);
    setOnboarding(false);
  };

  if (error) return <p className="p-6">Something went wrong loading the map data: {error}</p>;
  if (!data) return <p className="p-6 text-muted-foreground">Loading the map…</p>;

  return (
    <>
      <MapView data={data} filter={filter} onSelect={setSelection} onReady={(handle) => (map.current = handle)} />

      <header className="pointer-events-none fixed inset-x-0 top-0 z-10 flex flex-col gap-2 px-3 pt-[calc(env(safe-area-inset-top)+0.625rem)]">
        <div className="flex items-center justify-between">
          <h1 className="w-fit rounded-md bg-background px-3 py-1 text-lg font-semibold shadow-xs">Fish Finder</h1>
          <Button variant="outline" size="sm" className="pointer-events-auto bg-background" onClick={() => setOnboarding(true)}>
            <SlidersHorizontal /> My answers
          </Button>
        </div>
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
        size="lg"
        onClick={locateMe}
        className="fixed bottom-[calc(env(safe-area-inset-bottom)+1rem)] right-3 z-10 shadow-md"
      >
        <MapPin /> Near me
      </Button>

      <SpotSheet selection={selection} data={data} profile={profile} onClose={() => setSelection(null)} />

      {onboarding && (
        <Onboarding initial={profile} onDone={completeOnboarding} onSkip={() => setOnboarding(false)} />
      )}
    </>
  );
}
