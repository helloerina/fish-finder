import { ChevronRight } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { loadExperience, saveExperience, type Experience } from "@/lib/profile";
import { KnotsGuide } from "./KnotsGuide";
import { LEVELS, LevelPicker } from "./LevelPicker";
import { RulesGuide } from "./RulesGuide";
import { TripChecklist } from "./TripChecklist";

type GuideId = "trip" | "knots" | "rules";

const GUIDES: Record<GuideId, { title: string; summary: string }> = {
  trip: { title: "Your first trip", summary: "What to pack and what to do when you get there. About 5 minutes." },
  knots: { title: "Basic knots", summary: "Two knots, step by step" },
  rules: { title: "Rules and licences", summary: "Official sources, linked" },
};

/** Which guide is featured under "Start here" for each skill level. */
const START_HERE: Record<Experience, GuideId> = { new: "trip", some: "knots", comfortable: "rules" };

export function LearnTab({ onFindSpot }: { onFindSpot: () => void }) {
  const [level, setLevel] = useState<Experience | null>(loadExperience);
  // The first visit asks for a skill level; skipping goes straight to the hub.
  const [asking, setAsking] = useState(() => loadExperience() === null);
  const [guide, setGuide] = useState<GuideId | null>(null);

  const chooseLevel = (next: Experience) => {
    saveExperience(next);
    setLevel(next);
    setAsking(false);
  };

  const back = () => setGuide(null);
  let content: React.ReactNode;

  if (asking) {
    content = <LevelPicker initial={level} onDone={chooseLevel} onSkip={() => setAsking(false)} />;
  } else if (guide === "trip") {
    content = <TripChecklist experience={level} onBack={back} onFindSpot={onFindSpot} />;
  } else if (guide === "knots") {
    content = <KnotsGuide onBack={back} />;
  } else if (guide === "rules") {
    content = <RulesGuide onBack={back} />;
  } else {
    const featured = START_HERE[level ?? "some"];
    const others = (Object.keys(GUIDES) as GuideId[]).filter((id) => id !== featured);
    const levelTitle = LEVELS.find((l) => l.id === level)?.title;
    content = (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Learn</h1>
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Your level: <b className="text-foreground">{levelTitle ?? "Not set"}</b></span>
          <Button variant="ghost" onClick={() => setAsking(true)}>Change</Button>
        </div>

        <h2 className="text-sm font-semibold">Start here</h2>
        <Card className="gap-2 p-4">
          <Badge className="w-fit">{level === "new" ? "First trip" : "Recommended"}</Badge>
          <h3 className="font-semibold">{GUIDES[featured].title}</h3>
          <p className="text-sm text-muted-foreground">{GUIDES[featured].summary}</p>
          <Button size="lg" className="mt-1 w-full" onClick={() => setGuide(featured)}>Start</Button>
        </Card>

        <h2 className="text-sm font-semibold">More guides</h2>
        <div className="flex flex-col gap-2.5">
          {others.map((id) => (
            <button key={id} type="button" onClick={() => setGuide(id)} className="flex items-center gap-3 rounded-xl border bg-card p-4 text-left">
              <div className="flex-1">
                <p className="font-semibold">{GUIDES[id].title}</p>
                <p className="text-sm text-muted-foreground">{GUIDES[id].summary}</p>
              </div>
              <ChevronRight className="size-5 text-muted-foreground" aria-hidden />
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <main className="fixed inset-0 z-10 overflow-y-auto bg-background px-4 pb-[calc(env(safe-area-inset-bottom)+5rem)] pt-[calc(env(safe-area-inset-top)+0.75rem)]">
      {content}
    </main>
  );
}
