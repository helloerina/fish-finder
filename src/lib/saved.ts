import { useCallback, useState } from "react";

import type { AccessProps } from "@/types";

export interface SavedSpot {
  props: AccessProps;
  coordinates: [number, number];
  /** Marked as a favourite. */
  loved: boolean;
}

const KEY = "fish-finder:saved:v1";

function load(): SavedSpot[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<SavedSpot>[]) : [];
    // Older saves have no `loved` field.
    return parsed.map((s) => ({ props: s.props!, coordinates: s.coordinates!, loved: s.loved === true }));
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

/** Saved and loved spots, kept on this device only. Loving a spot also saves it. */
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
  const isLoved = useCallback((id: number) => saved.some((s) => s.props.id === id && s.loved), [saved]);

  const toggleSaved = useCallback(
    (props: AccessProps, coordinates: [number, number]) =>
      update((spots) =>
        spots.some((s) => s.props.id === props.id)
          ? spots.filter((s) => s.props.id !== props.id)
          : [{ props, coordinates, loved: false }, ...spots],
      ),
    [update],
  );

  const toggleLoved = useCallback(
    (props: AccessProps, coordinates: [number, number]) =>
      update((spots) =>
        spots.some((s) => s.props.id === props.id)
          ? spots.map((s) => (s.props.id === props.id ? { ...s, loved: !s.loved } : s))
          : [{ props, coordinates, loved: true }, ...spots],
      ),
    [update],
  );

  /** One control, three states: not saved -> saved -> loved -> not saved. */
  const cycle = useCallback(
    (props: AccessProps, coordinates: [number, number]) =>
      update((spots) => {
        const current = spots.find((s) => s.props.id === props.id);
        if (!current) return [{ props, coordinates, loved: false }, ...spots];
        if (!current.loved) return spots.map((s) => (s.props.id === props.id ? { ...s, loved: true } : s));
        return spots.filter((s) => s.props.id !== props.id);
      }),
    [update],
  );

  const remove = useCallback((id: number) => update((spots) => spots.filter((s) => s.props.id !== id)), [update]);

  return { saved, isSaved, isLoved, toggleSaved, toggleLoved, cycle, remove };
}
