import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { AppData } from "@/lib/data";
import { findNearbyFish } from "@/lib/fish";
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
  /** Only true when we know where the visitor is; otherwise the distance would be from a made-up point. */
  showDistance: boolean;
  onOpen: (props: AccessProps, coordinates: [number, number]) => void;
}

/** Three suggested spots floating over the map. One shows at a time; swipe sideways for the others. */
export function NearbySuggestions({ suggestions, showDistance, onOpen }: NearbySuggestionsProps) {
  if (suggestions.length === 0) return null;
  return (
    <div
      aria-label="Suggested spots"
      className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+5rem)] z-10 flex snap-x snap-mandatory scroll-px-3 gap-2.5 overflow-x-auto px-3 pb-1 [scrollbar-width:none]"
    >
      {suggestions.map(({ spot, km, fish }) => {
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
                  {showDistance ? `${km.toFixed(1)} km · ` : ""}{KIND_LABEL[props.kind]}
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
