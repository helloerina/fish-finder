import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { findNearbyFish } from "@/lib/fish";
import type { AppData } from "@/lib/data";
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
  <h3 className="mb-1.5 mt-5 text-base font-bold text-primary">{children}</h3>
);
const Note = ({ children }: { children: React.ReactNode }) => (
  <p className="mt-2 text-sm text-muted-foreground">{children}</p>
);

interface SpotSheetProps {
  selection: Selection | null;
  data: AppData;
  onClose: () => void;
}

export function SpotSheet({ selection, data, onClose }: SpotSheetProps) {
  return (
    <Sheet modal={false} open={selection !== null} onOpenChange={(open) => !open && onClose()}>
      {selection && (
        <SheetContent onInteractOutside={(e) => e.preventDefault()} aria-describedby={undefined}>
          {selection.type === "access" ? (
            <AccessDetails selection={selection} data={data} />
          ) : (
            <LakeDetails selection={selection} data={data} />
          )}
        </SheetContent>
      )}
    </Sheet>
  );
}

function AccessDetails({ selection, data }: { selection: Extract<Selection, { type: "access" }>; data: AppData }) {
  const { props, coordinates } = selection;
  const { lakes, fish } = findNearbyFish(coordinates, data.lakes.features, data.species);
  const facts = [
    yesNo(props.parking, "🅿️ Parking", "No parking"),
    yesNo(props.access, "♿ Accessible", "Not wheelchair accessible"),
    yesNo(props.fee, "💲 Fee", "Free"),
  ].filter(Boolean);

  return (
    <>
      <SheetTitle className="mr-12 text-2xl font-bold text-primary">{props.name || "Unnamed fishing spot"}</SheetTitle>
      <SheetDescription className="sr-only">Details about this fishing spot</SheetDescription>
      <Badge className="mt-1">{KIND_LABEL[props.kind]}</Badge>
      {facts.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {facts.map((fact) => (
            <li key={fact}><Badge variant="outline">{fact}</Badge></li>
          ))}
        </ul>
      )}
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
    </>
  );
}

function LakeDetails({ selection, data }: { selection: Extract<Selection, { type: "lake" }>; data: AppData }) {
  const { props } = selection;
  const fish = (data.species[props.id] ?? []).map(([name, maxMeals]) => ({ name, maxMeals }));
  return (
    <>
      <SheetTitle className="mr-12 text-2xl font-bold text-primary">{props.name}</SheetTitle>
      <SheetDescription className="text-sm text-muted-foreground">{props.desc}</SheetDescription>
      <Heading>Fish tested here</Heading>
      <FishList fish={fish} />
      <Note>
        From the Guide to Eating Ontario Fish (2026), general population. Catch and release is always okay.
      </Note>
    </>
  );
}
