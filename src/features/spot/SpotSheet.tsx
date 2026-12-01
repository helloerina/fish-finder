import { Badge } from "@/components/ui/badge";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import type { AppData } from "@/lib/data";
import { findNearbyFish } from "@/lib/fish";
import type { AccessProps, Flag, Selection } from "@/types";
import { Checklist } from "./Checklist";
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

interface SpotSheetProps {
  selection: Selection | null;
  data: AppData;
  onClose: () => void;
}

/**
 * Details for the tapped map pin. Non-modal so the map stays usable behind it
 * (no dark overlay; tapping another pin swaps the content).
 */
export function SpotSheet({ selection, data, onClose }: SpotSheetProps) {
  return (
    <Drawer modal={false} open={selection !== null} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent className="max-h-[62vh]">
        {selection?.type === "access" && <AccessDetails selection={selection} data={data} />}
        {selection?.type === "lake" && <LakeDetails selection={selection} data={data} />}
      </DrawerContent>
    </Drawer>
  );
}

function AccessDetails({ selection, data }: { selection: Extract<Selection, { type: "access" }>; data: AppData }) {
  const { props, coordinates } = selection;
  const { lakes, fish } = findNearbyFish(coordinates, data.lakes.features, data.species);
  const facts = [
    yesNo(props.parking, "Parking", "No parking"),
    yesNo(props.access, "Accessible", "Not wheelchair accessible"),
    yesNo(props.fee, "Fee", "Free"),
  ].filter(Boolean);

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
        <Heading>Fish tested nearby</Heading>
        {fish.length > 0 ? <FishList fish={fish} /> : <Note>No fish testing within 10 km of this spot.</Note>}
        {lakes.length > 0 && (
          <Note>
            Based on {lakes.map((l) => l.properties.name).join(", ")}. These are the closest tested waters, not a
            guarantee of what lives at this exact spot. Catch and release is always okay.
          </Note>
        )}
        <Heading>First trip checklist</Heading>
        <Checklist />
        <Note>Access point details are from Ontario open data last checked in 2015 — conditions may have changed.</Note>
      </div>
    </>
  );
}

function LakeDetails({ selection, data }: { selection: Extract<Selection, { type: "lake" }>; data: AppData }) {
  const { props } = selection;
  const fish = (data.species[props.id] ?? []).map(([name, maxMeals]) => ({ name, maxMeals }));
  return (
    <>
      <DrawerHeader className="group-data-[vaul-drawer-direction=bottom]/drawer-content:text-left">
        <DrawerTitle className="text-xl">{props.name}</DrawerTitle>
        <DrawerDescription>{props.desc}</DrawerDescription>
      </DrawerHeader>
      <div data-vaul-no-drag className="overflow-y-auto px-4 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
        <Heading>Fish tested here</Heading>
        <FishList fish={fish} />
        <Note>From the Guide to Eating Ontario Fish (2026), general population. Catch and release is always okay.</Note>
      </div>
    </>
  );
}
