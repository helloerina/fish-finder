import { Fish } from "lucide-react";
import { Fragment } from "react";

import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export function FishList({ fish }: { fish: string[] }) {
  return (
    <Card className="gap-0 py-0">
      {fish.map((name, i) => (
        <Fragment key={name}>
          {i > 0 && <Separator />}
          <div className="flex min-h-14 items-center gap-3 px-4 text-sm">
            {/* Placeholder until real fish icons are drawn. */}
            <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
              <Fish className="size-5" aria-hidden />
            </div>
            {name}
          </div>
        </Fragment>
      ))}
    </Card>
  );
}
