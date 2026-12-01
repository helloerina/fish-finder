import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import type { Experience } from "@/lib/profile";
import { Fragment } from "react";
import { GuideShell } from "./GuideShell";

const KEY = "fish-finder:trip-checklist:v1";

const BASICS = [
  { id: "licence", label: "Fishing licence (needed at ages 18 to 64)" },
  { id: "gear", label: "Rod, hooks and bait" },
  { id: "sun", label: "Sunscreen, hat and water" },
  { id: "lifejacket", label: "Life jacket if you're near deep water" },
  { id: "tell", label: "Tell someone where you're going" },
  { id: "phone", label: "Phone charged" },
];

/** Extra steps for people who haven't fished before. */
const FIRST_TIMER = [
  { id: "knot", label: "Ask a friend or a tackle shop to show you one basic knot" },
  { id: "calm", label: "Pick a calm, shallow spot for your first try" },
];

function loadChecked(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
}

interface TripChecklistProps {
  experience: Experience | null;
  onBack: () => void;
  onFindSpot: () => void;
}

export function TripChecklist({ experience, onBack, onFindSpot }: TripChecklistProps) {
  const items = experience === "new" ? [...FIRST_TIMER, ...BASICS] : BASICS;
  const [checked, setChecked] = useState<string[]>(loadChecked);

  const toggle = (id: string, on: boolean) => {
    const next = on ? [...checked, id] : checked.filter((c) => c !== id);
    setChecked(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Storage can be blocked; ticks then last for this visit only.
    }
  };

  const done = items.filter((i) => checked.includes(i.id)).length;

  return (
    <GuideShell title="Your first trip" onBack={onBack}>
      <p className="text-sm text-muted-foreground">{done} of {items.length} packed. Ticks stay on this device.</p>
      <Progress value={(done / items.length) * 100} aria-label="Packing progress" />
      <Card className="gap-0 py-0">
        {items.map((item, i) => (
          <Fragment key={item.id}>
            {i > 0 && <Separator />}
            <label className="flex min-h-13 items-center gap-3 px-4 py-2 text-sm">
              <Checkbox checked={checked.includes(item.id)} onCheckedChange={(on) => toggle(item.id, on === true)} />
              {item.label}
            </label>
          </Fragment>
        ))}
      </Card>
      <Button size="lg" className="w-full" onClick={onFindSpot}>Find a spot</Button>
    </GuideShell>
  );
}
