import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Fragment } from "react";

export function FishList({ fish }: { fish: string[] }) {
  return (
    <Card className="gap-0 py-0">
      {fish.map((name, i) => (
        <Fragment key={name}>
          {i > 0 && <Separator />}
          <div className="flex min-h-11 items-center px-4 text-sm">{name}</div>
        </Fragment>
      ))}
    </Card>
  );
}
