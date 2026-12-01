import { useCallback, useState } from "react";

import type { AccessProps } from "@/types";

export interface SavedSpot {
  props: AccessProps;
  coordinates: [number, number];
  /** Ticked when the visitor has been to this spot. */
  visited: boolean;
}

const KEY = "fish-finder:saved:v1";

function load(): SavedSpot[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as SavedSpot[]) : [];
  } catch {
    return [];
  }
}

function persist(spots: SavedSpot[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(spots));
  } catch {
    // Storage can be blocked (private mode); saved spots then last for this visit only.
  }
}

/** Saved spots, kept on this device only. */
export function useSaved() {
  const [saved, setSaved] = useState<SavedSpot[]>(load);

  const update = useCallback((change: (spots: SavedSpot[]) => SavedSpot[]) => {
    setSaved((current) => {
      const next = change(current);
      persist(next);
      return next;
    });
  }, []);

  const isSaved = useCallback((id: number) => saved.some((s) => s.props.id === id), [saved]);

  const toggleSaved = useCallback(
    (props: AccessProps, coordinates: [number, number]) =>
      update((spots) =>
        spots.some((s) => s.props.id === props.id)
          ? spots.filter((s) => s.props.id !== props.id)
          : [{ props, coordinates, visited: false }, ...spots],
      ),
    [update],
  );

  const setVisited = useCallback(
    (id: number, visited: boolean) => update((spots) => spots.map((s) => (s.props.id === id ? { ...s, visited } : s))),
    [update],
  );

  return { saved, isSaved, toggleSaved, setVisited };
}
