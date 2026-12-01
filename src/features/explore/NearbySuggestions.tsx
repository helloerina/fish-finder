import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { AppData } from "@/lib/data";
import { findNearbyFish } from "@/lib/fish";
import { distanceKm } from "@/lib/geo";
import { KIND_LABEL } from "@/features/spot/info";
import type { SpotDistance } from "@/lib/explore";
import type { AccessProps } from "@/types";

const MAX_FISH_CHIPS = 2;

export interface Suggestion extends SpotDistance {
  fish: string[];
}

/** The closest spots that have fish recorded nearby. Needs the lakes data, so it lives here and not in explore.ts. */
export function pickSuggestions(near: SpotDistance[], data: AppData, count = 3): Suggestion[] {
  const picked: Suggestion[] = [];
  for (const item of near) {
    const { fish } = findNearbyFish(item.spot.geometry.coordinates as [number, number], data.lakes.features, data.species);
    if (fish.length > 0) picked.push({ ...item, fish });
    if (picked.length === count) break;
  }
  return picked;
}

interface NearbySuggestionsProps {
  suggestions: Suggestion[];
  /** Where the visitor is, if known. Distances are from here; without it we show none. */
  from: [number, number] | null;
  /** Too far out to suggest anything useful: show a hint instead of cards. */
  zoomedOut: boolean;
  onOpen: (props: AccessProps, coordinates: [number, number]) => void;
}

/** Three suggested spots floating over the map. One shows at a time; swipe sideways for the others. */
export function NearbySuggestions({ suggestions, from, zoomedOut, onOpen }: NearbySuggestionsProps) {
  if (zoomedOut) {
    return (
      <p className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+5rem)] z-10 rounded-md border bg-background px-4 py-3 text-center text-sm shadow-md">
        Zoom in to see spots near you
      </p>
    );
  }
  if (suggestions.length === 0) return null;
  return (
    // key makes the strip start at the first card whenever the suggestions change

    <div
      key={suggestions.map((s) => s.spot.properties.id).join(",")}
      aria-label="Suggested spots"
      className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+5rem)] z-10 flex snap-x snap-mandatory scroll-px-3 gap-2.5 overflow-x-auto px-3 pb-1 [scrollbar-width:none]"
    >
      {suggestions.map(({ spot, fish }) => {
        const props = spot.properties;
        return (
          <Card
            key={props.id}
            className="w-[calc(100%-2.5rem)] max-w-sm shrink-0 snap-start gap-0 overflow-hidden py-0 shadow-md"
          >
            <button
              type="button"
              className="flex w-full text-left"
              onClick={() => onOpen(props, spot.geometry.coordinates as [number, number])}
            >
              {/* Placeholder until we have photos. */}
              <div aria-hidden className="flex w-24 shrink-0 items-center justify-center border-r border-dashed bg-muted text-xs text-muted-foreground">
                photo
              </div>
              <div className="flex min-w-0 flex-col gap-1.5 p-3">
                <span className="font-semibold leading-tight">{props.name || "Unnamed fishing spot"}</span>
                <span className="text-sm text-muted-foreground">
                  {from ? `${distanceKm(from, spot.geometry.coordinates as [number, number]).toFixed(1)} km · ` : ""}{KIND_LABEL[props.kind]}
                </span>
                <span className="flex flex-wrap gap-1.5">
                  {fish.slice(0, MAX_FISH_CHIPS).map((name) => (
                    <Badge key={name} variant="outline">{name}</Badge>
                  ))}
                  {fish.length > MAX_FISH_CHIPS && <Badge variant="outline">+{fish.length - MAX_FISH_CHIPS}</Badge>}
                  {props.fee === "No" && <Badge variant="secondary">Free</Badge>}
                  {props.fee === "Yes" && <Badge variant="secondary">Fee</Badge>}
                </span>
              </div>
            </button>
          </Card>
        );
      })}
    </div>
  );
}
