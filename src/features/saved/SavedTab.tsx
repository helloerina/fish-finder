import { Bookmark, Heart } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { KIND_LABEL } from "@/features/spot/info";
import type { SavedSpot } from "@/lib/saved";
import { cn } from "@/lib/utils";
import { SwipeRow } from "./SwipeRow";

type Tab = "all" | "loved";

interface SavedTabProps {
  saved: SavedSpot[];
  onOpen: (spot: SavedSpot) => void;
  onLove: (spot: SavedSpot) => void;
  onDelete: (spot: SavedSpot) => void;
  onExplore: () => void;
}

export function SavedTab({ saved, onOpen, onLove, onDelete, onExplore }: SavedTabProps) {
  const [tab, setTab] = useState<Tab>("all");
  const shown = tab === "loved" ? saved.filter((s) => s.loved) : saved;

  return (
    <main className="fixed inset-0 z-10 overflow-y-auto bg-background px-4 pb-[calc(env(safe-area-inset-bottom)+5rem)] pt-[calc(env(safe-area-inset-top)+1rem)]">
      <h1 className="text-2xl font-semibold">Saved</h1>

      {saved.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
          <Bookmark className="size-10 text-muted-foreground" aria-hidden />
          <p className="font-medium">No saved spots yet</p>
          <p className="text-sm text-muted-foreground">Tap Save on any fishing spot and it will show up here.</p>
          <Button size="lg" onClick={onExplore}>Find a spot</Button>
        </div>
      ) : (
        <>
          <div role="tablist" className="mt-3 flex border-b">
            {(["all", "loved"] as const).map((id) => (
              <button
                key={id}
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={cn(
                  "-mb-px mr-6 min-h-11 border-b-2 px-1 text-[15px] font-medium",
                  tab === id ? "border-foreground font-semibold" : "border-transparent text-muted-foreground",
                )}
              >
                {id === "all" ? "All" : "Loved"}
              </button>
            ))}
          </div>

          {shown.length === 0 ? (
            <p className="px-4 py-12 text-center text-sm text-muted-foreground">
              No loved spots yet. Swipe a spot right, or tap Love on its details screen.
            </p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2.5">
              {shown.map((spot) => (
                <li key={spot.props.id}>
                  <SwipeRow loved={spot.loved} onOpen={() => onOpen(spot)} onLove={() => onLove(spot)} onDelete={() => onDelete(spot)}>
                    <div className="flex items-center gap-3 p-4">
                      <div className="flex-1">
                        <p className="font-semibold">{spot.props.name || "Unnamed fishing spot"}</p>
                        <p className="text-sm text-muted-foreground">{KIND_LABEL[spot.props.kind]}</p>
                      </div>
                      {spot.loved && <Heart className="size-5 fill-current" aria-label="Loved" />}
                    </div>
                  </SwipeRow>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-xs text-muted-foreground">
            Tap a spot to see details. Swipe right to love, left to delete. Saved on this device only.
          </p>
        </>
      )}
    </main>
  );
}
