import type { Experience, Goal, Mode } from "@/lib/profile";

export interface Option<T extends string> {
  value: T;
  label: string;
  hint: string;
}

export const GOALS: Option<Goal>[] = [
  { value: "relax", label: "Relax outdoors", hint: "A calm day by the water" },
  { value: "together", label: "Time with family or friends", hint: "Easy to get to, easy to share" },
  { value: "catch", label: "Catch something", hint: "Know what might bite" },
  { value: "learn", label: "Learn to fish", hint: "Start from the basics" },
];

export const EXPERIENCE: Option<Experience>[] = [
  { value: "new", label: "Never fished", hint: "Brand new to this" },
  { value: "some", label: "A few times", hint: "I know a little" },
  { value: "comfortable", label: "Comfortable", hint: "I just need places" },
];

export const MODES: Option<Mode>[] = [
  { value: "shore", label: "From shore", hint: "No boat needed — the easiest way to start" },
  { value: "boat", label: "From a boat", hint: "Spots with a boat launch" },
  { value: "unsure", label: "Not sure yet", hint: "Show me everything" },
];

export const MODE_EXPLAINER =
  "Fishing from shore means standing on the bank, a dock or a pier. A boat launch is a ramp where you put a boat in the water. Most beginners start from shore. You can change this any time.";
