import { Bookmark, ChevronRight, Navigation, X } from "lucide-react";
import { Fragment } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { findNearbyFish } from "@/lib/fish";
import { distanceKm } from "@/lib/geo";
import type { AccessProps, Selection } from "@/types";
import { FishList } from "./FishList";
import { FISH_SOURCE_NOTE, Heading, KIND_LABEL, Note, spotFacts } from "./info";

/** How many fish the preview shows before "See details". */
const PREVIEW_FISH = 3;

interface SpotSheetProps {
  selection: Selection | null;
  data: AppData;
  onSelect: (selection: Selection) => void;
  /** Open the full details screen. */
  onDetails: (props: AccessProps, coordinates: [number, number]) => void;
  /** Show the route to a spot on the map. */
  onDirections: (name: string, destination: [number, number]) => void;
  routing: boolean;
  isSaved: (id: number) => boolean;
  onToggleSave: (props: AccessProps, coordinates: [number, number]) => void;
  onClose: () => void;
}

/**
 * Preview for the tapped map pin. Non-modal so the map stays usable behind it
 * (no dark overlay; tapping another pin swaps the content).
 */
export function SpotSheet({ selection, data, onSelect, onDetails, onDirections, routing, isSaved, onToggleSave, onClose }: SpotSheetProps) {
  return (
    <Drawer modal={false} open={selection !== null} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent className="max-h-[62vh]">
        <Button variant="ghost" size="icon" className="absolute right-2 top-2 z-10 size-11" onClick={onClose} aria-label="Close">
          <X />
        </Button>
        {selection?.type === "access" && (
          <AccessPreview
            selection={selection}
            data={data}
            saved={isSaved(selection.props.id)}
            routing={routing}
            onDetails={onDetails}
            onDirections={onDirections}
            onToggleSave={onToggleSave}
          />
        )}
        {selection?.type === "lake" && <LakeDetails selection={selection} data={data} onSelect={onSelect} />}
      </DrawerContent>
    </Drawer>
  );
}

function AccessPreview({
  selection,
  data,
  saved,
  routing,
  onDetails,
  onDirections,
  onToggleSave,
}: {
  selection: Extract<Selection, { type: "access" }>;
  data: AppData;
  saved: boolean;
  routing: boolean;
  onDetails: SpotSheetProps["onDetails"];
  onDirections: SpotSheetProps["onDirections"];
  onToggleSave: SpotSheetProps["onToggleSave"];
}) {
  const { props, coordinates } = selection;
  const { fish } = findNearbyFish(coordinates, data.lakes.features, data.species);
  const facts = spotFacts(props);

  return (
    <>
      <DrawerHeader className="group-data-[vaul-drawer-direction=bottom]/drawer-content:text-left">
        <DrawerTitle className="pr-10 text-xl">{props.name || "Unnamed fishing spot"}</DrawerTitle>
        <DrawerDescription className="sr-only">Preview of this fishing spot</DrawerDescription>
        <div className="flex flex-wrap gap-1.5">
          <Badge>{KIND_LABEL[props.kind]}</Badge>
          {facts.map((fact) => (
            <Badge key={fact} variant="outline">{fact}</Badge>
          ))}
        </div>
      </DrawerHeader>
      <div data-vaul-no-drag className="overflow-y-auto px-4 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
        <div className="flex gap-2">
          <Button variant="outline" size="lg" className="flex-1" aria-pressed={saved} onClick={() => onToggleSave(props, coordinates)}>
            <Bookmark className={saved ? "fill-current" : undefined} /> {saved ? "Saved" : "Save"}
          </Button>
          <Button size="lg" className="flex-1" disabled={routing} onClick={() => onDirections(props.name, coordinates)}>
            <Navigation /> {routing ? "Finding route…" : "Directions"}
          </Button>
        </div>
        <Button variant="link" className="mt-1 px-0" onClick={() => onDetails(props, coordinates)}>
          See details <ChevronRight />
        </Button>
        <Heading>Fish recorded nearby</Heading>
        {fish.length > 0 ? (
          <FishList fish={fish.slice(0, PREVIEW_FISH)} />
        ) : (
          <Note>No sampled lakes within 10 km of this spot.</Note>
        )}
      </div>
    </>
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
