import { ArrowLeft, Clock, Fish, LocateFixed, MapPin, Waves } from "lucide-react";
import { useMemo, useState } from "react";

import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { nearYou, searchLocal, type SearchIndex } from "@/lib/explore";
import { usePlaces, type Place } from "@/lib/geocode";
import { loadRecent, type RecentSearch } from "@/lib/recent";
import type { LakeFeature } from "@/types";

type LngLat = [number, number];

interface SearchPanelProps {
  index: SearchIndex;
  /** Where the visitor is, if they've shared it. Used for the "Near you" suggestions. */
  origin: LngLat | null;
  onClose: () => void;
  onLocate: () => void;
  onPickFish: (name: string) => void;
  onPickLake: (lake: LakeFeature) => void;
  onPickPlace: (place: Place) => void;
}

function Row({ icon: Icon, title, hint, onClick }: { icon: typeof Fish; title: string; hint?: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex min-h-12 w-full items-center gap-3 rounded-md px-2 text-left text-sm hover:bg-accent">
      <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden />
      <span className="flex-1">{title}</span>
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </button>
  );
}

const Heading = ({ children }: { children: React.ReactNode }) => (
  <h2 className="px-2 pb-1 pt-4 text-xs font-medium uppercase tracking-wide text-muted-foreground">{children}</h2>
);

const lakeCount = (n: number) => `${n} ${n === 1 ? "lake" : "lakes"}`;

/** Full-screen search: suggestions while empty, then matching fish, lakes and towns as you type. */
export function SearchPanel({ index, origin, onClose, onLocate, onPickFish, onPickLake, onPickPlace }: SearchPanelProps) {
  const [query, setQuery] = useState("");
  const recent = useMemo(loadRecent, []);
  const suggestions = useMemo(() => nearYou(index, origin), [index, origin]);
  const hits = useMemo(() => searchLocal(index, query), [index, query]);
  const places = usePlaces(query);
  const typing = query.trim().length >= 2;
  const noResults = typing && hits.fish.length === 0 && hits.lakes.length === 0 && places.length === 0;

  const pickRecent = (item: RecentSearch) => {
    if (item.kind === "fish") onPickFish(item.label);
    else if (item.kind === "lake") {
      const lake = item.lakeId ? index.lakeById.get(item.lakeId) : undefined;
      if (lake) onPickLake(lake);
    } else if (item.center) onPickPlace({ name: item.label, detail: "", center: item.center });
  };

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-background" role="dialog" aria-label="Search">
      <div className="flex items-center gap-2 px-3 pb-2 pt-[calc(env(safe-area-inset-top)+0.625rem)]">
        <button type="button" onClick={onClose} aria-label="Close search" className="flex size-11 shrink-0 items-center justify-center rounded-md hover:bg-accent">
          <ArrowLeft className="size-5" />
        </button>
        <Input
          autoFocus
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a fish, lake or town"
          aria-label="Search a fish, lake or town"
          className="h-11 text-base"
        />
      </div>
      <Separator />

      <div className="flex-1 overflow-y-auto px-3 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
        <Row icon={LocateFixed} title="Use my current location" onClick={onLocate} />
        {!typing && (
          <>
            {recent.length > 0 && (
              <>
                <Heading>Recent</Heading>
                {recent.map((item) => (
                  <Row key={`${item.kind}-${item.label}`} icon={Clock} title={item.label} onClick={() => pickRecent(item)} />
                ))}
              </>
            )}
            <Heading>{origin ? "Near you" : "Popular in Ontario"}</Heading>
            {suggestions.fish.map((f) => (
              <Row key={f.name} icon={Fish} title={f.name} hint={lakeCount(f.lakeCount)} onClick={() => onPickFish(f.name)} />
            ))}
            {suggestions.lakes.map(({ lake, km }) => (
              <Row key={lake.properties.id} icon={Waves} title={lake.properties.name} hint={`${Math.round(km)} km`} onClick={() => onPickLake(lake)} />
            ))}
          </>
        )}

        {hits.fish.length > 0 && (
          <>
            <Heading>Fish</Heading>
            {hits.fish.map((f) => (
              <Row key={f.name} icon={Fish} title={f.name} hint={lakeCount(f.lakeCount)} onClick={() => onPickFish(f.name)} />
            ))}
          </>
        )}
        {hits.lakes.length > 0 && (
          <>
            <Heading>Lakes</Heading>
            {hits.lakes.map((lake) => (
              <Row key={lake.properties.id} icon={Waves} title={lake.properties.name} onClick={() => onPickLake(lake)} />
            ))}
          </>
        )}
        {places.length > 0 && (
          <>
            <Heading>Places</Heading>
            {places.map((place) => (
              <Row key={place.name + place.detail} icon={MapPin} title={place.name} hint={place.detail} onClick={() => onPickPlace(place)} />
            ))}
          </>
        )}

        {noResults && (
          <div className="px-2 py-10 text-center">
            <p className="font-medium">Nothing found for "{query.trim()}"</p>
            <p className="mt-1 text-sm text-muted-foreground">Check the spelling, or try a fish like walleye or a town like Barrie.</p>
          </div>
        )}
      </div>
    </div>
  );
}
