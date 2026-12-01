import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { Experience } from "@/lib/profile";
import { cn } from "@/lib/utils";

export const LEVELS: { id: Experience; title: string; hint: string }[] = [
  { id: "new", title: "Never fished", hint: "Brand new to this" },
  { id: "some", title: "A few times", hint: "I know a little" },
  { id: "comfortable", title: "Comfortable", hint: "I just need to brush up" },
];

interface LevelPickerProps {
  initial: Experience | null;
  onDone: (level: Experience) => void;
  onSkip: () => void;
}

/** Asks how much the visitor has fished, so the Learn hub can pick where to start. */
export function LevelPicker({ initial, onDone, onSkip }: LevelPickerProps) {
  const [level, setLevel] = useState<Experience | null>(initial);

  return (
    <div className="flex min-h-[calc(100dvh-8rem)] flex-col">
      <div className="flex justify-end">
        <Button variant="ghost" onClick={onSkip}>Skip</Button>
      </div>
      <div className="flex flex-1 flex-col justify-center gap-4">
        <h1 className="text-3xl font-bold leading-tight">Let's find where to start</h1>
        <p className="text-muted-foreground">How much have you fished? We'll pick the guides that fit. You can change this any time.</p>
        <div role="radiogroup" aria-label="How much have you fished?" className="flex flex-col gap-2.5">
          {LEVELS.map(({ id, title, hint }) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={level === id}
              onClick={() => setLevel(id)}
              className={cn(
                "flex min-h-[4.25rem] flex-col justify-center rounded-xl border px-4 py-3 text-left",
                level === id ? "border-primary bg-primary text-primary-foreground" : "bg-card",
              )}
            >
              <span className="font-semibold">{title}</span>
              <span className={cn("text-sm", level === id ? "opacity-80" : "text-muted-foreground")}>{hint}</span>
            </button>
          ))}
        </div>
      </div>
      <Button size="lg" className="min-h-12" disabled={!level} onClick={() => level && onDone(level)}>
        Start learning
      </Button>
    </div>
  );
}
