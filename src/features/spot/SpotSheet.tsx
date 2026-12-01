import { Fragment } from "react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import type { AppData } from "@/lib/data";
import { distanceKm } from "@/lib/geo";
import type { AccessProps, Selection } from "@/types";
import { FishList } from "./FishList";
import { FISH_SOURCE_NOTE, Heading, KIND_LABEL, Note } from "./info";
import { ShareButton, SpotContent, type SaveState } from "./SpotContent";

interface SpotSheetProps {
  selection: Selection | null;
  data: AppData;
  onSelect: (selection: Selection) => void;
  /** Show the route to a spot on the map. */
  onDirections: (name: string, destination: [number, number]) => void;
  routing: boolean;
  stateOf: (id: number) => SaveState;
  onCycle: (props: AccessProps, coordinates: [number, number]) => void;
  onClose: () => void;
}

/**
 * Sheet for the tapped map pin. Non-modal with no overlay, so the map stays
 * movable behind it. Shows the same content as the full-screen details.
 */
export function SpotSheet({ selection, data, onSelect, onDirections, routing, stateOf, onCycle, onClose }: SpotSheetProps) {
  return (
    <Drawer modal={false} open={selection !== null} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent overlay={false} className="max-h-[62vh]">
        {selection?.type === "access" && (
          <div data-vaul-no-drag className="overflow-y-auto px-4 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
            <DrawerDescription className="sr-only">Details for this fishing spot</DrawerDescription>
            <div className="flex justify-end"><ShareButton props={selection.props} /></div>
            <SpotContent
              spot={selection}
              data={data}
              state={stateOf(selection.props.id)}
              routing={routing}
              titleAs={DrawerTitle}
              onCycle={() => onCycle(selection.props, selection.coordinates)}
              onDirections={() => onDirections(selection.props.name, selection.coordinates)}
            />
          </div>
        )}
        {selection?.type === "lake" && <LakeDetails selection={selection} data={data} onSelect={onSelect} />}
      </DrawerContent>
    </Drawer>
  );
}

const SPOTS_NEAR_LAKE_KM = 5;

function LakeDetails({
  selection,
  data,
  onSelect,
}: {
  selection: Extract<Selection, { type: "lake" }>;
  data: AppData;
  onSelect: (selection: Selection) => void;
}) {
  const { props } = selection;
  const fish = [...(data.species[props.id] ?? [])].sort((a, b) => a.localeCompare(b));
  const spots = data.access.features
    .map((spot) => ({ spot, km: distanceKm(selection.coordinates, spot.geometry.coordinates as [number, number]) }))
    .filter((item) => item.km <= SPOTS_NEAR_LAKE_KM)
    .sort((a, b) => a.km - b.km)
    .slice(0, 5);
  return (
    <>
      <DrawerHeader className="group-data-[vaul-drawer-direction=bottom]/drawer-content:text-left">
        <DrawerTitle className="text-xl">{props.name}</DrawerTitle>
        <DrawerDescription>{props.desc}</DrawerDescription>
        <div><Badge>Lake</Badge></div>
      </DrawerHeader>
      <div data-vaul-no-drag className="overflow-y-auto px-4 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
        <Heading>Fish recorded here</Heading>
        <FishList fish={fish} />
        <Note>{FISH_SOURCE_NOTE}</Note>
        <Heading>Places to fish nearby</Heading>
        {spots.length > 0 ? (
          <Card className="gap-0 py-0">
            {spots.map(({ spot, km }, i) => (
              <Fragment key={spot.properties.id}>
                {i > 0 && <Separator />}
                <button
                  type="button"
                  className="flex min-h-12 w-full items-center gap-3 px-4 text-left text-sm hover:bg-accent"
                  onClick={() => onSelect({ type: "access", props: spot.properties, coordinates: spot.geometry.coordinates as [number, number] })}
                >
                  <span className="flex-1">{spot.properties.name || "Unnamed fishing spot"}</span>
                  <Badge variant="outline">{KIND_LABEL[spot.properties.kind]}</Badge>
                  <span className="w-12 text-right text-xs text-muted-foreground">{km.toFixed(1)} km</span>
                </button>
              </Fragment>
            ))}
          </Card>
        ) : (
          <Note>No access points within {SPOTS_NEAR_LAKE_KM} km of this lake.</Note>
        )}
      </div>
    </>
  );
}
