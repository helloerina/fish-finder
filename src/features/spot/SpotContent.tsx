import { Bookmark, ExternalLink, Navigation, Share } from "lucide-react";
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

/** Bookmark: tap to save the spot, tap again to remove it. */
export function SaveButton({ saved, onClick }: { saved: boolean; onClick: () => void }) {
  return (
    <Button variant="ghost" size="icon" className="size-9" onClick={onClick} aria-pressed={saved} aria-label={saved ? "Saved. Tap to remove" : "Save this spot"}>
      <Bookmark className={saved ? "size-5 fill-current" : "size-5"} />
    </Button>
  );
}

/** Share a link to the spot. Sits next to the bookmark. */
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
    <>
      <Button variant="ghost" size="icon" className="size-9" onClick={share} aria-label="Share this spot">
        <Share className="size-5" />
      </Button>
      {note && <span role="status" className="sr-only">{note}</span>}
    </>
  );
}

interface SpotContentProps {
  spot: { props: AccessProps; coordinates: [number, number] };
  data: AppData;
  saved: boolean;
  routing: boolean;
  onToggleSave: () => void;
  onDirections: () => void;
  /** Heading element; the sheet passes its dialog title so screen readers get one. */
  titleAs?: ElementType;
}

/** Everything about a spot, below the top bar. Shared by the map sheet and the full-screen details so they always match. */
export function SpotContent({ spot, data, saved, routing, onToggleSave, onDirections, titleAs: Title = "h1" }: SpotContentProps) {
  const { props, coordinates } = spot;
  const { lakes, fish } = findNearbyFish(coordinates, data.lakes.features, data.species);
  const facts = spotFacts(props);

  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <Title className="text-[22px] font-bold leading-tight">{props.name || "Unnamed fishing spot"}</Title>
        <div className="-mr-2 flex shrink-0"><SaveButton saved={saved} onClick={onToggleSave} /><ShareButton props={props} /></div>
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
