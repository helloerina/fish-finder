import { Bookmark, ExternalLink, Heart, Navigation, Share } from "lucide-react";
import { useState, type ElementType } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { AppData } from "@/lib/data";
import { findNearbyFish } from "@/lib/fish";
import { shareSpot } from "@/lib/share";
import type { AccessProps } from "@/types";
import { FishList } from "./FishList";
import { FISH_ON_LINE_URL, FISH_SOURCE_NOTE, Heading, KIND_LABEL, Note, spotFacts } from "./info";

export type SaveState = "none" | "saved" | "loved";

const SAVE_LABEL: Record<SaveState, string> = {
  none: "Save this spot",
  saved: "Saved. Tap again to love it",
  loved: "Loved. Tap again to go back to saved",
};

/** One control for Save and Love: first tap saves, then each tap switches between Saved and Loved. */
export function SaveLoveButton({ state, onClick }: { state: SaveState; onClick: () => void }) {
  const Icon = state === "loved" ? Heart : Bookmark;
  return (
    <Button variant="ghost" size="icon" className="size-11 shrink-0" onClick={onClick} aria-label={SAVE_LABEL[state]}>
      <Icon className={state === "none" ? "size-6" : "size-6 fill-current"} />
    </Button>
  );
}

/** Share a link to the spot. Sits at the top right of both the sheet and the details screen. */
export function ShareButton({ props }: { props: AccessProps }) {
  const [note, setNote] = useState<string | null>(null);

  const share = async () => {
    const result = await shareSpot(props);
    if (result === "copied") setNote("Link copied");
    else if (result === "failed") setNote("Couldn't share this spot");
    else return;
    setTimeout(() => setNote(null), 2500);
  };

  return (
    <div className="flex items-center gap-2">
      {note && <span role="status" className="text-xs text-muted-foreground">{note}</span>}
      <Button variant="ghost" size="icon" className="size-11" onClick={share} aria-label="Share this spot">
        <Share />
      </Button>
    </div>
  );
}

interface SpotContentProps {
  spot: { props: AccessProps; coordinates: [number, number] };
  data: AppData;
  state: SaveState;
  routing: boolean;
  onCycle: () => void;
  onDirections: () => void;
  /** Heading element; the sheet passes its dialog title so screen readers get one. */
  titleAs?: ElementType;
}

/** Everything about a spot, below the top bar. Shared by the map sheet and the full-screen details so they always match. */
export function SpotContent({ spot, data, state, routing, onCycle, onDirections, titleAs: Title = "h1" }: SpotContentProps) {
  const { props, coordinates } = spot;
  const { lakes, fish } = findNearbyFish(coordinates, data.lakes.features, data.species);
  const facts = spotFacts(props);

  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <Title className="pt-1.5 text-[22px] font-bold leading-tight">{props.name || "Unnamed fishing spot"}</Title>
        <SaveLoveButton state={state} onClick={onCycle} />
      </div>

      <div className="mt-1 flex flex-wrap gap-1.5">
        <Badge>{KIND_LABEL[props.kind]}</Badge>
        {facts.map((fact) => (
          <Badge key={fact} variant="outline">{fact}</Badge>
        ))}
      </div>

      <Button size="lg" className="mt-4 w-full" disabled={routing} onClick={onDirections}>
        <Navigation /> {routing ? "Finding route…" : "Directions"}
      </Button>

      <Heading>Fish recorded nearby</Heading>
      {fish.length > 0 ? (
        <>
          <FishList fish={fish} />
          <Note>
            Closest sampled waters: {lakes.map((l) => l.properties.name).join(", ")}. Not a guarantee of what's at this exact spot. {FISH_SOURCE_NOTE}
          </Note>
        </>
      ) : (
        <>
          <Card className="bg-muted p-4 text-sm shadow-none">
            No sampled lakes within 10 km of this spot. Ask at a local tackle shop or check Fish ON-Line for this water.
          </Card>
          <Button asChild variant="outline" size="lg" className="mt-3 w-full">
            <a href={FISH_ON_LINE_URL} target="_blank" rel="noreferrer">
              Open Fish ON-Line <ExternalLink />
            </a>
          </Button>
        </>
      )}
      <Note>Access point details are from Ontario open data last checked in 2015. Conditions may have changed.</Note>
    </>
  );
}
