import { Bookmark, ClipboardList, X } from "lucide-react";
import { Fragment, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Checklist } from "@/features/spot/Checklist";
import { loadExperience } from "@/lib/profile";
import type { SavedSpot } from "@/lib/saved";

interface SavedTabProps {
  saved: SavedSpot[];
  onOpen: (spot: SavedSpot) => void;
  onRemove: (spot: SavedSpot) => void;
  onVisited: (spot: SavedSpot, visited: boolean) => void;
  onExplore: () => void;
}

const KIND_LABEL = { "Shoreline Access": "From shore", "Enhanced Shoreline Access": "From shore", "Boat Launch": "Boat launch" } as const;

export function SavedTab({ saved, onOpen, onRemove, onVisited, onExplore }: SavedTabProps) {
  const [showChecklist, setShowChecklist] = useState(false);

  return (
    <main className="fixed inset-0 z-10 overflow-y-auto bg-background px-4 pb-[calc(env(safe-area-inset-bottom)+5rem)] pt-[calc(env(safe-area-inset-top)+1rem)]">
      <h1 className="text-2xl font-semibold">Saved</h1>

      {saved.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
          <Bookmark className="size-10 text-muted-foreground" aria-hidden />
          <p className="font-medium">No saved spots yet</p>
          <p className="text-sm text-muted-foreground">Tap Save on any fishing spot and it will show up here, even without a signal.</p>
          <Button size="lg" onClick={onExplore}>Find a spot</Button>
        </div>
      ) : (
        <>
          <Button variant="outline" size="lg" className="mt-4 w-full justify-start" aria-expanded={showChecklist} onClick={() => setShowChecklist((v) => !v)}>
            <ClipboardList /> {showChecklist ? "Hide trip checklist" : "Show trip checklist"}
          </Button>
          {showChecklist && (
            <div className="mt-2">
              <Checklist experience={loadExperience() ?? "some"} />
            </div>
          )}

          <Card className="mt-4 gap-0 py-0">
            {saved.map((spot, i) => (
              <Fragment key={spot.props.id}>
                {i > 0 && <Separator />}
                <div className="flex items-center gap-1 pr-1">
                  <button type="button" onClick={() => onOpen(spot)} className="flex min-h-16 flex-1 flex-col items-start justify-center gap-1 px-4 py-2 text-left">
                    <span className="text-sm font-medium">{spot.props.name || "Unnamed fishing spot"}</span>
                    <Badge variant="outline">{KIND_LABEL[spot.props.kind]}</Badge>
                  </button>
                  <label className="flex min-h-11 items-center gap-2 px-2 text-xs">
                    <Checkbox checked={spot.visited} onCheckedChange={(checked) => onVisited(spot, checked === true)} />
                    Been here
                  </label>
                  <Button variant="ghost" size="icon" className="size-11" onClick={() => onRemove(spot)} aria-label={`Remove ${spot.props.name || "spot"} from saved`}>
                    <X />
                  </Button>
                </div>
              </Fragment>
            ))}
          </Card>
          <p className="mt-3 text-xs text-muted-foreground">Saved spots are stored on this device only.</p>
        </>
      )}
    </main>
  );
}
