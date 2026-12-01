import type { AccessProps } from "@/types";

/** Shared links always use the permanent address, even when sent from a preview deploy. */
const SHARE_ORIGIN = "https://fish-finder-phi.vercel.app";

export const spotLink = (id: number) => `${SHARE_ORIGIN}/?spot=${id}`;

/** The spot id from a shared link, if the page was opened from one. */
export function spotIdFromUrl(): number | null {
  const raw = new URLSearchParams(window.location.search).get("spot");
  const id = raw ? Number(raw) : NaN;
  return Number.isInteger(id) ? id : null;
}

/** Opens the phone's share sheet; falls back to copying the link. Returns what happened. */
export async function shareSpot(props: AccessProps): Promise<"shared" | "copied" | "failed"> {
  const url = spotLink(props.id);
  const title = props.name || "Fishing spot";
  try {
    if (navigator.share) {
      await navigator.share({ title, text: `${title} on Fish Finder`, url });
      return "shared";
    }
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch (error) {
    // Closing the share sheet counts as an AbortError; that isn't a failure.
    return error instanceof DOMException && error.name === "AbortError" ? "shared" : "failed";
  }
}
