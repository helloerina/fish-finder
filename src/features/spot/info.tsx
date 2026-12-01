import type { AccessProps, Flag } from "@/types";

export const KIND_LABEL: Record<AccessProps["kind"], string> = {
  "Shoreline Access": "From shore",
  "Enhanced Shoreline Access": "From shore · dock or pier",
  "Boat Launch": "Boat launch",
};

const yesNo = (flag: Flag, yes: string, no: string) => (flag === "Yes" ? yes : flag === "No" ? no : null);

/** Short facts about a spot, skipping anything the data doesn't know. */
export const spotFacts = (props: AccessProps) =>
  [
    yesNo(props.parking, "Parking", "No parking"),
    yesNo(props.access, "Accessible", "Not wheelchair accessible"),
    yesNo(props.fee, "Fee", "Free"),
  ].filter((fact): fact is string => fact !== null);

export const FISH_SOURCE_NOTE =
  "Species come from the Guide to Eating Ontario Fish (2026), which lists fish that were sampled for testing. A lake may have other species too.";

export const FISH_ON_LINE_URL = "https://www.lioapplications.lrc.gov.on.ca/fishonline/Index.html?viewer=FishONLine.FishONLine&locale=en-CA";

export const Heading = ({ children }: { children: React.ReactNode }) => (
  <h3 className="mb-2 mt-5 text-sm font-semibold">{children}</h3>
);
export const Note = ({ children }: { children: React.ReactNode }) => (
  <p className="mt-2 text-xs text-muted-foreground">{children}</p>
);
