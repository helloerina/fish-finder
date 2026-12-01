import { ChevronLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { AppData } from "@/lib/data";
import type { AccessProps } from "@/types";
import { ShareButton, SpotContent, type SaveState } from "./SpotContent";

interface SpotDetailsProps {
  spot: { props: AccessProps; coordinates: [number, number] };
  data: AppData;
  state: SaveState;
  routing: boolean;
  onCycle: () => void;
  onDirections: () => void;
  onBack: () => void;
}

/** Full-screen details for a fishing spot. Opened from a list row, Saved or a shared link. Same content as the map sheet. */
export function SpotDetails({ spot, data, state, routing, onCycle, onDirections, onBack }: SpotDetailsProps) {
  return (
    <div className="fixed inset-x-0 top-0 bottom-0 z-[15] overflow-y-auto bg-background px-5 pb-[calc(env(safe-area-inset-bottom)+5.5rem)] pt-[calc(env(safe-area-inset-top)+0.5rem)]">
      <div className="flex items-center justify-between">
        <Button variant="ghost" className="-ml-3" onClick={onBack}>
          <ChevronLeft /> Back
        </Button>
        <div className="-mr-2"><ShareButton props={spot.props} /></div>
      </div>
      <SpotContent spot={spot} data={data} state={state} routing={routing} onCycle={onCycle} onDirections={onDirections} />
    </div>
  );
}
