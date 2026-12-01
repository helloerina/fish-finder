import { ChevronLeft } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Experience, Goal, Mode, Profile } from "@/lib/profile";
import { EXPERIENCE, GOALS, MODE_EXPLAINER, MODES, type Option } from "./options";

interface OnboardingProps {
  initial?: Profile | null;
  onDone: (profile: Profile) => void;
  onSkip: () => void;
}

interface Answers {
  goal?: Goal;
  experience?: Experience;
  mode?: Mode;
}

const STEPS = [
  { key: "goal", title: "What brings you out?", options: GOALS },
  { key: "experience", title: "How much have you fished?", options: EXPERIENCE },
  { key: "mode", title: "Shore or boat?", options: MODES },
] as const;

/** Three quick questions, then a short recap. Every answer changes what the app shows next. */
export function Onboarding({ initial, onDone, onSkip }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>(initial ?? {});

  const isRecap = step === STEPS.length;
  const current = STEPS[step];
  const selected = current ? answers[current.key] : undefined;

  const choose = (value: string) => setAnswers((prev) => ({ ...prev, [current.key]: value }));
  const finish = () => {
    if (answers.goal && answers.experience && answers.mode) {
      onDone({ goal: answers.goal, experience: answers.experience, mode: answers.mode });
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-background px-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] pt-[calc(env(safe-area-inset-top)+1rem)]">
      <div className="flex items-center justify-between">
        {step > 0 ? (
          <Button variant="ghost" size="icon" aria-label="Back" onClick={() => setStep(step - 1)}>
            <ChevronLeft />
          </Button>
        ) : (
          <span className="size-11" />
        )}
        <Button variant="ghost" onClick={onSkip}>Skip</Button>
      </div>
      <Progress value={((Math.min(step, STEPS.length) + 1) / (STEPS.length + 1)) * 100} className="mt-1" aria-label="Progress" />

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 py-6">
        {isRecap ? (
          <Recap answers={answers} />
        ) : (
          <>
            <h1 className="text-2xl font-semibold">{current.title}</h1>
            <div role="radiogroup" aria-label={current.title} className="flex flex-col gap-3">
              {(current.options as readonly Option<string>[]).map((option) => (
                <Button
                  key={option.value}
                  role="radio"
                  aria-checked={selected === option.value}
                  variant={selected === option.value ? "default" : "outline"}
                  onClick={() => choose(option.value)}
                  className="h-auto min-h-14 w-full flex-col items-start gap-0.5 whitespace-normal py-3 text-left"
                >
                  <span className="text-base font-medium">{option.label}</span>
                  <span className="text-sm font-normal opacity-80">{option.hint}</span>
                </Button>
              ))}
            </div>
            {current.key === "mode" && selected === "unsure" && (
              <Card className="p-4 text-sm text-muted-foreground">{MODE_EXPLAINER}</Card>
            )}
          </>
        )}
      </div>

      <div className="mx-auto w-full max-w-md">
        {isRecap ? (
          <Button size="lg" className="w-full" onClick={finish}>Show me the map</Button>
        ) : (
          <Button size="lg" className="w-full" disabled={!selected} onClick={() => setStep(step + 1)}>Continue</Button>
        )}
      </div>
    </div>
  );
}

function Recap({ answers }: { answers: Answers }) {
  const GOAL_PHRASE: Record<Profile["goal"], string> = {
    relax: "relax outdoors",
    together: "spend time with family or friends",
    catch: "catch something",
    learn: "learn to fish",
  };
  const EXPERIENCE_PHRASE: Record<Profile["experience"], string> = {
    new: "never fished before",
    some: "fished a few times",
    comfortable: "fished plenty",
  };
  const modeText =
    answers.mode === "shore" ? "from shore" : answers.mode === "boat" ? "from a boat" : "from shore or a boat";
  return (
    <>
      <h1 className="text-2xl font-semibold">Here's your plan</h1>
      <Card className="gap-2 p-5 text-base">
        <p>
          You're here to <strong>{answers.goal && GOAL_PHRASE[answers.goal]}</strong>, and you've <strong>{answers.experience && EXPERIENCE_PHRASE[answers.experience]}</strong>.
        </p>
        <p>We'll start with spots to fish {modeText}, and tailor the details to match.</p>
      </Card>
    </>
  );
}
