import type { Goal } from "@/lib/profile";
import type { AccessProps } from "@/types";

/** Short, factual reasons a spot might suit what the visitor said they want. Only uses recorded data. */
export function spotHighlights(spot: AccessProps, goal: Goal): string[] {
  const shore = spot.kind.includes("Shoreline");
  const notes: string[] = [];

  if (goal === "together" || goal === "learn") {
    if (shore) notes.push("No boat needed");
    if (spot.parking === "Yes") notes.push("Parking on site");
    if (spot.access === "Yes") notes.push("Wheelchair accessible");
    if (spot.fee === "No") notes.push("Free to use");
  } else if (goal === "relax") {
    if (shore) notes.push("Fish from the shore, no boat needed");
    if (spot.parking === "Yes") notes.push("Parking on site");
  } else {
    if (spot.kind === "Boat Launch") notes.push("Boat launch for reaching more water");
    if (shore) notes.push("Fish straight from the shore");
  }
  return notes;
}
