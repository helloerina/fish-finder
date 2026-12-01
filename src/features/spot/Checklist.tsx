import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Fragment } from "react";

const ITEMS = [
  "Fishing licence (if you're 18–64)",
  "Rod, hooks and bait",
  "Sunscreen, hat and water",
  "Life jacket if you're near deep water",
  "Tell someone where you're going",
];

export function Checklist() {
  return (
    <Card className="gap-0 py-0">
      {ITEMS.map((item, i) => (
        <Fragment key={item}>
          {i > 0 && <Separator />}
          <label className="flex min-h-11 items-center gap-3 px-4 text-sm">
            <Checkbox />
            {item}
          </label>
        </Fragment>
      ))}
    </Card>
  );
}
