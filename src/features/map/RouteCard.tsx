import { ExternalLink, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { directionsUrl } from "@/lib/directions";
import { formatDuration, type Route } from "@/lib/route";

interface RouteCardProps {
  name: string;
  destination: [number, number];
  route: Route;
  onClose: () => void;
}

/** Summary shown while a route is drawn on the map. */
export function RouteCard({ name, destination, route, onClose }: RouteCardProps) {
  return (
    <Card className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] z-10 gap-2 p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{name || "Unnamed fishing spot"}</p>
          <p className="text-sm text-muted-foreground">
            {formatDuration(route.minutes)} · {Math.round(route.km)} km by car
          </p>
        </div>
        <Button variant="ghost" size="icon" className="-mr-2 -mt-2 size-11" onClick={onClose} aria-label="Close route">
          <X />
        </Button>
      </div>
      <Button asChild variant="outline" size="lg">
        <a href={directionsUrl(destination)} target="_blank" rel="noreferrer">
          <ExternalLink /> Open in Maps for turn-by-turn
        </a>
      </Button>
    </Card>
  );
}
