import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { SpotDistance } from "@/lib/explore";
import type { Selection } from "@/types";
import { Fragment } from "react";

interface SpotListProps {
  spots: SpotDistance[];
  /** Whether distances are measured from the visitor or from the middle of the map. */
  fromLabel: string;
  onSelect: (selection: Selection) => void;
}

const KIND_LABEL = { "Shoreline Access": "From shore", "Enhanced Shoreline Access": "From shore", "Boat Launch": "Boat launch" } as const;

const formatKm = (km: number) => (km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km)} km`);

/** The same spots as the map, as a list sorted by distance. */
export function SpotList({ spots, fromLabel, onSelect }: SpotListProps) {
  return (
    <div className="fixed inset-0 z-[5] overflow-y-auto bg-background px-3 pb-[calc(env(safe-area-inset-bottom)+5rem)] pt-[calc(env(safe-area-inset-top)+8.5rem)]">
      <p className="pb-2 text-xs text-muted-foreground">Closest to {fromLabel}</p>
      {spots.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">No spots match these filters.</p>
      ) : (
        <Card className="gap-0 py-0">
          {spots.map(({ spot, km }, i) => (
            <Fragment key={spot.properties.id}>
              {i > 0 && <Separator />}
              <button
                type="button"
                className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left hover:bg-accent"
                onClick={() => onSelect({ type: "access", props: spot.properties, coordinates: spot.geometry.coordinates as [number, number] })}
              >
                <span className="flex-1 text-sm font-medium">{spot.properties.name || "Unnamed fishing spot"}</span>
                <Badge variant="outline">{KIND_LABEL[spot.properties.kind]}</Badge>
                <span className="w-14 text-right text-xs text-muted-foreground">{formatKm(km)}</span>
              </button>
            </Fragment>
          ))}
        </Card>
      )}
    </div>
  );
}
