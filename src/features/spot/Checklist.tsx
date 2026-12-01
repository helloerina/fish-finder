import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import type { Experience } from "@/lib/profile";
import { Fragment } from "react";

const BASICS = [
  "Fishing licence (if you're 18–64)",
  "Rod, hooks and bait",
  "Sunscreen, hat and water",
  "Life jacket if you're near deep water",
  "Tell someone where you're going",
];

/** Extra steps for people who haven't fished before. */
const FIRST_TIMER = [
  "Ask a friend or a tackle shop to show you one basic knot",
  "Pick a calm, shallow spot for your first try",
];

export function Checklist({ experience }: { experience: Experience }) {
  const items = experience === "new" ? [...FIRST_TIMER, ...BASICS] : BASICS;
  return (
    <Card className="gap-0 py-0">
      {items.map((item, i) => (
        <Fragment key={item}>
          {i > 0 && <Separator />}
          <label className="flex min-h-11 items-center gap-3 px-4 py-2 text-sm">
            <Checkbox />
            {item}
          </label>
        </Fragment>
      ))}
    </Card>
  );
}
