import { Fragment } from "react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { KIND_LABEL } from "@/features/spot/info";
import type { AppData } from "@/lib/data";
import type { SpotDistance } from "@/lib/explore";
import { findNearbyFish } from "@/lib/fish";
import type { AccessProps } from "@/types";

interface SpotListProps {
  spots: SpotDistance[];
  data: AppData;
  /** Whether distances are measured from the visitor or from the middle of the map. */
  fromLabel: string;
  onOpen: (props: AccessProps, coordinates: [number, number]) => void;
}

const FISH_SHOWN = 2;
const formatKm = (km: number) => (km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km)} km`);
const feeLabel = (fee: AccessProps["fee"]) => (fee === "Yes" ? "Fee" : fee === "No" ? "Free" : "Fee unknown");

/** The same spots as the map, as a list sorted by distance. Tapping a row opens its full details. */
export function SpotList({ spots, data, fromLabel, onOpen }: SpotListProps) {
  return (
    <div className="fixed inset-0 z-[5] overflow-y-auto bg-background px-3 pb-[calc(env(safe-area-inset-bottom)+5rem)] pt-[calc(env(safe-area-inset-top)+8.5rem)]">
      <p className="pb-2 text-xs text-muted-foreground">Closest to {fromLabel}</p>
      {spots.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">No spots match these filters.</p>
      ) : (
        <Card className="gap-0 py-0">
          {spots.map(({ spot, km }, i) => {
            const coordinates = spot.geometry.coordinates as [number, number];
            const { fish } = findNearbyFish(coordinates, data.lakes.features, data.species);
            return (
              <Fragment key={spot.properties.id}>
                {i > 0 && <Separator />}
                <button type="button" className="flex min-h-16 w-full flex-col items-start gap-1.5 px-4 py-3 text-left hover:bg-accent" onClick={() => onOpen(spot.properties, coordinates)}>
                  <span className="text-sm font-semibold">{spot.properties.name || "Unnamed fishing spot"}</span>
                  <span className="text-xs text-muted-foreground">{formatKm(km)} · {KIND_LABEL[spot.properties.kind]}</span>
                  <span className="flex flex-wrap gap-1.5">
                    {fish.slice(0, FISH_SHOWN).map((name) => <Badge key={name} variant="outline">{name}</Badge>)}
                    {fish.length > FISH_SHOWN && <Badge variant="outline">+{fish.length - FISH_SHOWN}</Badge>}
                    <Badge variant="secondary">{feeLabel(spot.properties.fee)}</Badge>
                  </span>
                </button>
              </Fragment>
            );
          })}
        </Card>
      )}
    </div>
  );
}
