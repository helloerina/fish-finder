import { Bookmark, ChevronLeft, ExternalLink, Heart, Navigation, Share } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { AppData } from "@/lib/data";
import { findNearbyFish } from "@/lib/fish";
import { shareSpot } from "@/lib/share";
import { cn } from "@/lib/utils";
import type { AccessProps } from "@/types";
import { FishList } from "./FishList";
import { FISH_ON_LINE_URL, FISH_SOURCE_NOTE, Heading, KIND_LABEL, Note, spotFacts } from "./info";

interface SpotDetailsProps {
  spot: { props: AccessProps; coordinates: [number, number] };
  data: AppData;
  saved: boolean;
  loved: boolean;
  routing: boolean;
  onToggleSave: () => void;
  onToggleLove: () => void;
  onDirections: () => void;
  onBack: () => void;
}

/** A plain icon-and-label action, used for Save, Love and Share. */
function Action({ icon: Icon, label, active, onClick }: { icon: typeof Heart; label: string; active?: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className="flex min-h-11 items-center gap-1.5 rounded-md pr-1 text-sm font-medium">
      <Icon className={cn("size-[18px]", active && "fill-current")} aria-hidden /> {label}
    </button>
  );
}

/** Full-screen details for a fishing spot. Opened from a list row, the preview sheet, Saved or a shared link. */
export function SpotDetails({ spot, data, saved, loved, routing, onToggleSave, onToggleLove, onDirections, onBack }: SpotDetailsProps) {
  const [shareNote, setShareNote] = useState<string | null>(null);
  const { props, coordinates } = spot;
  const { lakes, fish } = findNearbyFish(coordinates, data.lakes.features, data.species);
  const facts = spotFacts(props);

  const share = async () => {
    const result = await shareSpot(props);
    if (result === "copied") setShareNote("Link copied");
    else if (result === "failed") setShareNote("Couldn't share this spot");
    else return;
    setTimeout(() => setShareNote(null), 2500);
  };

  return (
    <div className="fixed inset-x-0 top-0 bottom-0 z-[15] overflow-y-auto bg-background px-5 pb-[calc(env(safe-area-inset-bottom)+5.5rem)] pt-[calc(env(safe-area-inset-top)+0.5rem)]">
      <Button variant="ghost" className="-ml-3" onClick={onBack}>
        <ChevronLeft /> Back
      </Button>

      <h1 className="mt-1 text-[22px] font-bold leading-tight">{props.name || "Unnamed fishing spot"}</h1>

      <div className="mt-1 flex items-center gap-5">
        <Action icon={Bookmark} label={saved ? "Saved" : "Save"} active={saved} onClick={onToggleSave} />
        <Action icon={Heart} label={loved ? "Loved" : "Love"} active={loved} onClick={onToggleLove} />
        <Action icon={Share} label="Share" onClick={share} />
      </div>
      {shareNote && <p role="status" className="text-xs text-muted-foreground">{shareNote}</p>}

      <div className="mt-2 flex flex-wrap gap-1.5">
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
    </div>
  );
}
