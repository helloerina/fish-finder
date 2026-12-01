import { Bookmark, Navigation, X } from "lucide-react";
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
import type { AccessProps, Flag, Selection } from "@/types";
import { FishList } from "./FishList";

const KIND_LABEL: Record<AccessProps["kind"], string> = {
  "Shoreline Access": "From shore",
  "Enhanced Shoreline Access": "From shore · dock or pier",
  "Boat Launch": "Boat launch",
};

const yesNo = (flag: Flag, yes: string, no: string) => (flag === "Yes" ? yes : flag === "No" ? no : null);

const Heading = ({ children }: { children: React.ReactNode }) => (
  <h3 className="mb-2 mt-5 text-sm font-semibold">{children}</h3>
);
const Note = ({ children }: { children: React.ReactNode }) => (
  <p className="mt-2 text-xs text-muted-foreground">{children}</p>
);

const FISH_SOURCE_NOTE =
  "Species come from the Guide to Eating Ontario Fish (2026), which lists fish that were sampled for testing. A lake may have other species too.";

interface SpotSheetProps {
  selection: Selection | null;
  data: AppData;
  onSelect: (selection: Selection) => void;
  /** Show the route to a spot on the map. */
  onDirections: (name: string, destination: [number, number]) => void;
  routing: boolean;
  isSaved: (id: number) => boolean;
  onToggleSave: (props: AccessProps, coordinates: [number, number]) => void;
  onClose: () => void;
}

/**
 * Details for the tapped map pin. Non-modal so the map stays usable behind it
 * (no dark overlay; tapping another pin swaps the content).
 */
export function SpotSheet({ selection, data, onSelect, onDirections, routing, isSaved, onToggleSave, onClose }: SpotSheetProps) {
  return (
    <Drawer modal={false} open={selection !== null} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent className="max-h-[62vh]">
        <Button variant="ghost" size="icon" className="absolute right-2 top-2 z-10 size-11" onClick={onClose} aria-label="Close">
          <X />
        </Button>
        {selection?.type === "access" && <AccessDetails selection={selection} data={data} onDirections={onDirections} routing={routing} saved={isSaved(selection.props.id)} onToggleSave={onToggleSave} />}
        {selection?.type === "lake" && <LakeDetails selection={selection} data={data} onSelect={onSelect} />}
      </DrawerContent>
    </Drawer>
  );
}

function AccessDetails({
  selection,
  data,
  onDirections,
  routing,
  saved,
  onToggleSave,
}: {
  selection: Extract<Selection, { type: "access" }>;
  data: AppData;
  onDirections: SpotSheetProps["onDirections"];
  routing: boolean;
  saved: boolean;
  onToggleSave: SpotSheetProps["onToggleSave"];
}) {
  const { props, coordinates } = selection;
  const { lakes, fish } = findNearbyFish(coordinates, data.lakes.features, data.species);
  const facts = [
    yesNo(props.parking, "Parking", "No parking"),
    yesNo(props.access, "Accessible", "Not wheelchair accessible"),
    yesNo(props.fee, "Fee", "Free"),
  ].filter(Boolean);

  const fishSection = (
    <section>
      <Heading>Fish recorded nearby</Heading>
      {fish.length > 0 ? <FishList fish={fish} /> : <Note>No sampled lakes within 10 km of this spot.</Note>}
      {lakes.length > 0 && (
        <Note>
          Based on {lakes.map((l) => l.properties.name).join(", ")} — the closest sampled waters, not a guarantee of
          what's at this exact spot. {FISH_SOURCE_NOTE}
        </Note>
      )}
    </section>
  );

  return (
    <>
      <DrawerHeader className="group-data-[vaul-drawer-direction=bottom]/drawer-content:text-left">
        <DrawerTitle className="text-xl">{props.name || "Unnamed fishing spot"}</DrawerTitle>
        <DrawerDescription className="sr-only">Details about this fishing spot</DrawerDescription>
        <div className="flex flex-wrap gap-1.5">
          <Badge>{KIND_LABEL[props.kind]}</Badge>
          {facts.map((fact) => (
            <Badge key={fact} variant="outline">{fact}</Badge>
          ))}
        </div>
      </DrawerHeader>
      <div data-vaul-no-drag className="overflow-y-auto px-4 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
        <div className="mt-1 flex gap-2">
          <Button size="lg" className="flex-1" disabled={routing} onClick={() => onDirections(props.name, coordinates)}>
            <Navigation /> {routing ? "Finding route…" : "Directions"}
          </Button>
          <Button variant="outline" size="lg" className="flex-1" aria-pressed={saved} onClick={() => onToggleSave(props, coordinates)}>
            <Bookmark className={saved ? "fill-current" : undefined} /> {saved ? "Saved" : "Save"}
          </Button>
        </div>
        {fishSection}
        <Note>Access point details are from Ontario open data last checked in 2015 — conditions may have changed.</Note>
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
