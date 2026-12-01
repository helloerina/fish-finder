import { ChevronLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { AppData } from "@/lib/data";
import type { AccessProps } from "@/types";
import { SpotContent } from "./SpotContent";

interface SpotDetailsProps {
  spot: { props: AccessProps; coordinates: [number, number] };
  data: AppData;
  saved: boolean;
  routing: boolean;
  onToggleSave: () => void;
  onDirections: () => void;
  onBack: () => void;
}

/** Full-screen details for a fishing spot. Opened from a list row, Saved or a shared link. Same content as the map sheet. */
export function SpotDetails({ spot, data, saved, routing, onToggleSave, onDirections, onBack }: SpotDetailsProps) {
  return (
    <div className="fixed inset-x-0 top-0 bottom-0 z-[15] overflow-y-auto bg-background px-5 pb-[calc(env(safe-area-inset-bottom)+5.5rem)] pt-[calc(env(safe-area-inset-top)+0.5rem)]">
      <Button variant="ghost" className="-ml-3" onClick={onBack}>
        <ChevronLeft /> Back
      </Button>
      <SpotContent spot={spot} data={data} saved={saved} routing={routing} onToggleSave={onToggleSave} onDirections={onDirections} />
    </div>
  );
}
