import { useState } from "react";

import { cn } from "@/lib/utils";
import { GuideShell } from "./GuideShell";

const KNOTS = {
  clinch: {
    name: "Clinch",
    steps: [
      { title: "Thread the line", text: "Pass the end of the line through the hook's eye and pull about 15 cm (6 in) through." },
      { title: "Wrap", text: "Twist the loose end around the main line 5 to 7 times." },
      { title: "Tuck", text: "Pass the end back through the small loop beside the hook's eye." },
      { title: "Tighten", text: "Wet the knot with water, pull the main line slowly until it snugs down, then trim the extra end." },
    ],
  },
  palomar: {
    name: "Palomar",
    steps: [
      { title: "Double the line", text: "Fold about 15 cm (6 in) of line into a loop and pass the loop through the hook's eye." },
      { title: "Tie a loose knot", text: "Tie a simple overhand knot with the doubled line, so the hook hangs from it. Don't tighten it yet." },
      { title: "Loop over the hook", text: "Pass the open loop over the whole hook and let it fall down behind the eye." },
      { title: "Tighten", text: "Wet the knot with water, pull both ends of the line slowly until it snugs down, then trim the extra end." },
    ],
  },
} as const;

type KnotId = keyof typeof KNOTS;

export function KnotsGuide({ onBack }: { onBack: () => void }) {
  const [knot, setKnot] = useState<KnotId>("clinch");

  return (
    <GuideShell title="Basic knots" onBack={onBack}>
      <div role="tablist" className="flex border-b">
        {(Object.keys(KNOTS) as KnotId[]).map((id) => (
          <button
            key={id}
            role="tab"
            aria-selected={knot === id}
            onClick={() => setKnot(id)}
            className={cn(
              "-mb-px mr-6 min-h-11 border-b-2 px-1 text-[15px] font-medium",
              knot === id ? "border-foreground font-semibold" : "border-transparent text-muted-foreground",
            )}
          >
            {KNOTS[id].name}
          </button>
        ))}
      </div>

      {/* Placeholder until real illustrations or video are added. */}
      <div aria-hidden className="flex h-44 items-center justify-center rounded-xl border border-dashed bg-muted text-sm text-muted-foreground">
        Illustration coming soon
      </div>

      <ol className="space-y-4">
        {KNOTS[knot].steps.map((step, i) => (
          <li key={step.title} className="flex gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{i + 1}</span>
            <div>
              <p className="font-semibold">{step.title}</p>
              <p className="text-sm text-muted-foreground">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </GuideShell>
  );
}
